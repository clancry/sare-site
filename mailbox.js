// Mirrors the contact@ inbox into the back office: keeps the latest messages, notifies on new ones.
// Uses the same Gmail account and app password as outgoing mail (IMAP, imap.gmail.com:993).
import fs from "node:fs";
import path from "node:path";
import { ImapFlow } from "imapflow";
import { simpleParser } from "mailparser";

let FILE, store = { lastUid: 0, uidValidity: null, items: [] }, client = null, onNew = () => {}, me = "", status = "off", lastError = "";
const KEEP = 400;

function load() { try { store = { ...store, ...JSON.parse(fs.readFileSync(FILE, "utf8")) }; } catch {} }
function save() { const t = FILE + ".tmp"; fs.writeFileSync(t, JSON.stringify(store)); fs.renameSync(t, FILE); }
const addr = a => (a?.value || []).map(x => ({ name: x.name || "", address: (x.address || "").toLowerCase() }));

export function init({ DATA_DIR, user, pass, host = "imap.gmail.com", self = [], notify }) {
  FILE = path.join(DATA_DIR, "mail.json"); load();
  onNew = notify || onNew; me = (user || "").toLowerCase();
  const own = new Set([me, ...self.map(s => String(s).toLowerCase().replace(/.*<|>.*/g, "").trim())].filter(Boolean));
  if (!user || !pass) { status = "off"; return; }
  let backoff = 5e3;
  const run = async () => {
    try {
      status = "connecting";
      client = new ImapFlow({ host, port: 993, secure: true, auth: { user, pass }, logger: false, emitLogs: false });
      client.on("error", e => { lastError = e.message; });
      await client.connect();
      const box = await client.mailboxOpen("INBOX");
      if (store.uidValidity && String(store.uidValidity) !== String(box.uidValidity)) store.lastUid = 0;
      store.uidValidity = String(box.uidValidity);
      status = "on"; lastError = ""; backoff = 5e3;
      const first = !store.lastUid;
      await sync(own, first);
      client.on("exists", () => sync(own, false).catch(e => console.error("mailbox sync", e.message)));
      // IDLE keeps the connection open; Gmail drops it after ~29 min, then we reconnect.
      await new Promise(resolve => client.on("close", resolve));
    } catch (e) { lastError = e.message; console.error("mailbox", e.message); }
    status = "reconnecting"; client = null;
    setTimeout(run, backoff); backoff = Math.min(backoff * 2, 5 * 60e3);
  };
  run();
  setInterval(() => { if (client && status === "on") sync(own, false).catch(() => {}); }, 120e3).unref();
}

let syncing = false;
async function sync(own, first) {
  if (syncing || !client) return; syncing = true;
  try {
    const range = first ? Math.max(1, (client.mailbox.exists || 1) - 39) + ":*" : `${store.lastUid + 1}:*`;
    const opts = first ? {} : { uid: true };
    const fresh = [];
    for await (const m of client.fetch(range, { uid: true, flags: true, source: true, internalDate: true }, opts)) {
      if (m.uid <= store.lastUid) continue;
      store.lastUid = Math.max(store.lastUid, m.uid);
      let p; try { p = await simpleParser(m.source, { skipImageLinks: true, skipTextToHtml: true }); } catch { continue; }
      const from = addr(p.from)[0] || { name: "", address: "" };
      const text = (p.text || (p.html ? String(p.html).replace(/<style[\s\S]*?<\/style>|<script[\s\S]*?<\/script>/gi, "").replace(/<br\s*\/?>|<\/p>|<\/div>|<\/tr>/gi, "\n").replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&#39;|&rsquo;/g, "’").replace(/&quot;/g, '"') : "")).replace(/\n{3,}/g, "\n\n").trim();
      const item = {
        uid: m.uid, msgId: p.messageId || "", refs: [].concat(p.references || []).slice(-10),
        from, to: addr(p.to), cc: addr(p.cc), replyTo: addr(p.replyTo)[0] || null,
        subject: p.subject || "(sans objet)", date: (p.date || m.internalDate || new Date()).toISOString(),
        text: text.slice(0, 30000), snippet: text.replace(/\s+/g, " ").slice(0, 160),
        files: (p.attachments || []).filter(a => !a.related).map(a => ({ name: a.filename || "pièce jointe", size: a.size || 0, type: a.contentType || "" })).slice(0, 20),
        seen: first ? true : m.flags?.has("\\Seen") || false, own: own.has(from.address)
      };
      store.items.push(item); if (!first && !item.own) fresh.push(item);
    }
    store.items.sort((a, b) => b.date.localeCompare(a.date)); if (store.items.length > KEEP) store.items.length = KEEP;
    save();
    for (const it of fresh) { try { await onNew(it); } catch (e) { console.error("mail notify", e.message); } }
  } finally { syncing = false; }
}

export const state = () => ({ status, error: lastError, account: me });
export function list() { return store.items.filter(x => !x.own && !x.deleted).map(({ text, refs, ...x }) => x); }
export function get(uid) { return store.items.find(x => x.uid === Number(uid) && !x.deleted) || null; }
export function unread() { return store.items.filter(x => !x.own && !x.deleted && !x.seen).length; }
export async function markSeen(uid, seen = true) {
  const it = get(uid); if (!it) return false; it.seen = seen; save();
  if (client && status === "on") client.messageFlagsAdd(String(it.uid), ["\\Seen"], { uid: true }).catch(() => {});
  return true;
}
export function hide(uid) { const it = get(uid); if (!it) return false; it.deleted = true; save(); return true; }
export function addReply(uid, entry) { const it = get(uid); if (!it) return; (it.replies ||= []).push(entry); save(); }
