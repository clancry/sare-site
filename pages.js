// Server-rendered SEO landing pages (EN / FR / ES): superyacht services, boat transfers,
// last-minute charters and one guide per island. Content for islands comes from the site's own translations.
import fs from "node:fs";
import path from "node:path";

const SITE = "https://www.sare-exclusive.com";
const LANGS = ["en", "fr", "es"];
let I18N = {}, SPA = {}, BUSY = () => [];
const esc = s => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const pre = l => (l === "en" ? "" : "/" + l);

/* ---------------- shared words ---------------- */
const W = {
  en: { home: "Home", yacht: "The yacht", charter: "Day charter", tender: "Tender yacht", book: "Book", guides: "Guides", islands: "Island guides", services: "Superyacht services", transfer: "Boat transfers", last: "Last-minute charter",
    ctaBook: "Check availability", ctaTender: "Request the tender", ctaWa: "WhatsApp us", crew: "Our crew speaks English, French and Spanish.", from: "from", perBoat: "per boat, up to 14 guests", base: "Departures from Porto Cupecoy, Sint Maarten",
    mustDo: "Not to be missed", beaches: "Beaches", dining: "Where to eat", sights: "To see", activities: "To do", anchor: "Anchoring & formalities", dayTrip: "Spend the day there with SARE", voyage: "Reach it on a Caribbean voyage",
    dayTripText: "Our Nor-Tech 450 takes you there and back in a day, with your captain, fuel and soft drinks included.", voyageText: "Too far for a day trip: we plan it as a multi-day voyage, island to island.", otherIslands: "Other island guides",
    free: "Available", next: "Next available dates", none: "Our next dates are filling up: send us your preferred day and we will find a solution.", updated: "Live availability, updated every few minutes.", rights: "SARE · Caribbean Breeze", alsoKnown: "SARE (pronounced “Sarah”) Yacht Charter" },
  fr: { home: "Accueil", yacht: "Le yacht", charter: "Location à la journée", tender: "Tender yacht", book: "Réserver", guides: "Guides", islands: "Guides des îles", services: "Services superyacht", transfer: "Transferts en bateau", last: "Location de dernière minute",
    ctaBook: "Voir les disponibilités", ctaTender: "Demander le tender", ctaWa: "Écrire sur WhatsApp", crew: "Notre équipage parle français, anglais et espagnol.", from: "à partir de", perBoat: "par bateau, jusqu’à 14 personnes", base: "Départs de Porto Cupecoy, Sint Maarten",
    mustDo: "À ne pas manquer", beaches: "Plages", dining: "Où manger", sights: "À voir", activities: "À faire", anchor: "Mouillage et formalités", dayTrip: "Y passer la journée avec SARE", voyage: "Y aller en croisière dans les Caraïbes",
    dayTripText: "Notre Nor-Tech 450 vous y emmène et vous ramène dans la journée, capitaine, carburant et boissons fraîches compris.", voyageText: "Trop loin pour une journée : nous l’organisons en croisière de plusieurs jours, d’île en île.", otherIslands: "Les autres guides",
    free: "Disponible", next: "Prochaines dates disponibles", none: "Nos prochaines dates se remplissent : envoyez-nous le jour souhaité, nous trouverons une solution.", updated: "Disponibilités en direct, mises à jour toutes les quelques minutes.", rights: "SARE · Caribbean Breeze", alsoKnown: "SARE (prononcé « Sarah ») Yacht Charter" },
  es: { home: "Inicio", yacht: "El yate", charter: "Alquiler por día", tender: "Tender yate", book: "Reservar", guides: "Guías", islands: "Guías de las islas", services: "Servicios para superyates", transfer: "Traslados en barco", last: "Alquiler de última hora",
    ctaBook: "Ver disponibilidad", ctaTender: "Solicitar el tender", ctaWa: "Escríbenos por WhatsApp", crew: "Nuestra tripulación habla español, inglés y francés.", from: "desde", perBoat: "por barco, hasta 14 personas", base: "Salidas desde Porto Cupecoy, Sint Maarten",
    mustDo: "Imprescindibles", beaches: "Playas", dining: "Dónde comer", sights: "Qué ver", activities: "Qué hacer", anchor: "Fondeo y trámites", dayTrip: "Pasar el día allí con SARE", voyage: "Llegar en una travesía por el Caribe",
    dayTripText: "Nuestro Nor-Tech 450 le lleva y le trae en el día, con capitán, combustible y refrescos incluidos.", voyageText: "Demasiado lejos para un día: lo organizamos como travesía de varios días, de isla en isla.", otherIslands: "Otras guías",
    free: "Disponible", next: "Próximas fechas disponibles", none: "Nuestras próximas fechas se están llenando: envíenos el día deseado y encontraremos una solución.", updated: "Disponibilidad en directo, actualizada cada pocos minutos.", rights: "SARE · Caribbean Breeze", alsoKnown: "SARE (se pronuncia «Sarah») Yacht Charter" }
};

/* ---------------- handcrafted pages ---------------- */
const SERVICES = {
  slugs: { en: "/superyacht-services-st-maarten", fr: "/fr/services-superyacht-saint-martin", es: "/es/servicios-superyate-san-martin" },
  img: "p-profile-wide.jpg",
  en: { title: "Superyacht Services St Maarten & St Barth · Chase Boat & Tender | SARE", desc: "Yacht services in St Maarten, St Barth and Anguilla: a 45 ft chase boat with captain for guest transfers, excursions, provisioning, crew runs and clearance support.",
    h1: "Superyacht services in St Maarten and St Barth", lede: "A dedicated chase boat and captain for your yacht, from the first guest arrival to the last ride home. Fast, dry and discreet, on the Caribbean’s busiest superyacht waters.",
    sections: [
      ["Chase boat & tender", "Our Nor-Tech 450 Sport follows the mothership for the whole charter: shore runs, beach clubs, restaurants and villas, day or night. The yacht keeps its anchorage, your guests keep their rhythm."],
      ["Guest transfers", "Guests met at Princess Juliana (SXM), St Barth (SBH) or Anguilla (AXA), luggage handled, then straight to the yacht by sea. The fastest way from a long-haul flight to the aft deck."],
      ["Excursions", "Lunch on Anguilla, a swim at Colombier, snorkelling at Tintamarre, a sunset run along St Barth. A 35-knot cruise speed turns the whole area into a short hop."],
      ["Provisioning & errands", "Groceries, flowers, wine, ice, urgent spare parts: we fetch whatever the yacht needs from Sint Maarten’s marinas and chandleries or from Gustavia."],
      ["Crew logistics", "Crew changes, laundry, shopping runs and appointments ashore, without tying up the yacht’s own tender."],
      ["Clearance support", "We coordinate with the yacht’s crew for customs and immigration between the Dutch side, the French side, St Barth and Anguilla."]],
    whyTitle: "Why a Nor-Tech 450 rather than a day boat", why: ["Deep-V offshore hull built for the St Maarten – St Barth channel when the trades pick up.", "4 × Mercury Verado V10 425, 1,700 hp, 35 knots cruising.", "An enclosed cabin with private head, shade and a large sun lounge for up to 14 guests.", "45 ft (13.72 m) long, 12 ft beam: a stable platform for transfers and beach landings."],
    termsTitle: "How it works", terms: ["We provide the boat, an experienced local captain and peace of mind, for a day, a week or the whole season.", "Fuel, customs and running maintenance during the charter are at the yacht’s expense.", "One handler for the whole charter, reachable around the clock."] },
  fr: { title: "Services superyacht Saint-Martin & Saint-Barth · Chase boat et tender | SARE", desc: "Services aux yachts à Saint-Martin, Saint-Barth et Anguilla : un chase boat de 45 pieds avec capitaine pour les transferts, excursions, avitaillement, navettes équipage et clearance.",
    h1: "Services superyacht à Saint-Martin et Saint-Barth", lede: "Un chase boat et un capitaine dédiés à votre yacht, de l’arrivée du premier invité au dernier retour à bord. Rapide, sec et discret, sur les eaux les plus fréquentées des Caraïbes.",
    sections: [
      ["Chase boat et tender", "Notre Nor-Tech 450 Sport accompagne le yacht pendant toute la croisière : allers-retours à terre, beach clubs, restaurants et villas, de jour comme de nuit. Le yacht garde son mouillage, vos invités gardent leur rythme."],
      ["Transferts des invités", "Accueil à l’aéroport Princess Juliana (SXM), Saint-Barth (SBH) ou Anguilla (AXA), bagages pris en charge, puis directement au yacht par la mer. Le chemin le plus court entre un long-courrier et le pont arrière."],
      ["Excursions", "Déjeuner à Anguilla, baignade à Colombier, snorkeling à Tintamarre, coucher de soleil le long de Saint-Barth. À 35 nœuds de croisière, toute la zone est à quelques minutes."],
      ["Avitaillement et courses", "Épicerie, fleurs, vins, glace, pièces urgentes : nous allons chercher ce dont le yacht a besoin dans les marinas et shipchandlers de Sint Maarten ou à Gustavia."],
      ["Logistique équipage", "Relèves d’équipage, blanchisserie, courses et rendez-vous à terre, sans immobiliser l’annexe du yacht."],
      ["Aide à la clearance", "Nous coordonnons avec l’équipage les formalités de douane et d’immigration entre la partie hollandaise, la partie française, Saint-Barth et Anguilla."]],
    whyTitle: "Pourquoi un Nor-Tech 450 plutôt qu’un bateau de promenade", why: ["Une carène Deep-V offshore conçue pour le canal Saint-Martin – Saint-Barth quand l’alizé forcit.", "4 Mercury Verado V10 425, 1 700 ch, 35 nœuds de croisière.", "Une cabine fermée avec toilettes, de l’ombre et un grand bain de soleil, jusqu’à 14 personnes.", "13,72 m (45 pieds), 3,66 m de large : une plateforme stable pour les transferts et les débarquements sur la plage."],
    termsTitle: "Le principe", terms: ["Nous fournissons le bateau, un capitaine local expérimenté et la tranquillité d’esprit, pour une journée, une semaine ou toute la saison.", "Le carburant, la douane et l’entretien courant pendant la prestation sont à la charge du yacht.", "Un interlocuteur unique pendant toute la croisière, joignable jour et nuit."] },
  es: { title: "Servicios para superyates en San Martín y San Bartolomé · Chase boat y tender | SARE", desc: "Servicios para yates en San Martín, San Bartolomé y Anguila: un chase boat de 45 pies con capitán para traslados, excursiones, avituallamiento, logística de tripulación y trámites.",
    h1: "Servicios para superyates en San Martín y San Bartolomé", lede: "Un chase boat y un capitán dedicados a su yate, desde la llegada del primer invitado hasta el último regreso a bordo. Rápido, seco y discreto, en las aguas más concurridas del Caribe.",
    sections: [
      ["Chase boat y tender", "Nuestro Nor-Tech 450 Sport acompaña al yate durante todo el chárter: idas y vueltas a tierra, beach clubs, restaurantes y villas, de día o de noche. El yate mantiene su fondeo y sus invitados, su ritmo."],
      ["Traslados de invitados", "Recibimos a sus invitados en los aeropuertos de Princess Juliana (SXM), San Bartolomé (SBH) o Anguila (AXA), nos ocupamos del equipaje y les llevamos al yate por mar. El camino más corto entre un vuelo largo y la cubierta de popa."],
      ["Excursiones", "Almuerzo en Anguila, baño en Colombier, snorkel en Tintamarre, atardecer frente a San Bartolomé. A 35 nudos de crucero, toda la zona queda a pocos minutos."],
      ["Avituallamiento y recados", "Comida, flores, vino, hielo, repuestos urgentes: traemos lo que el yate necesite de las marinas de Sint Maarten o de Gustavia."],
      ["Logística de tripulación", "Cambios de tripulación, lavandería, compras y citas en tierra, sin inmovilizar la auxiliar del yate."],
      ["Apoyo con los trámites", "Coordinamos con la tripulación las formalidades de aduana e inmigración entre el lado holandés, el lado francés, San Bartolomé y Anguila."]],
    whyTitle: "Por qué un Nor-Tech 450 y no una lancha de paseo", why: ["Casco Deep-V offshore pensado para el canal San Martín – San Bartolomé cuando sopla el alisio.", "4 Mercury Verado V10 425, 1.700 CV, 35 nudos de crucero.", "Cabina cerrada con baño, sombra y un amplio solárium para hasta 14 personas.", "13,72 m (45 pies) de eslora y 3,66 m de manga: una plataforma estable para traslados y desembarcos en la playa."],
    termsTitle: "Cómo funciona", terms: ["Ponemos el barco, un capitán local con experiencia y la tranquilidad, por un día, una semana o toda la temporada.", "El combustible, la aduana y el mantenimiento corriente durante el servicio corren a cargo del yate.", "Un único interlocutor durante todo el chárter, disponible día y noche."] }
};

const TRANSFER = {
  slugs: { en: "/boat-transfer-st-martin-st-barth-anguilla", fr: "/fr/transfert-bateau-saint-martin-saint-barth-anguilla", es: "/es/traslado-barco-san-martin-san-bartolome-anguila" },
  img: "front-run.jpg",
  en: { title: "Private Boat Transfer St Martin to St Barth & Anguilla | SARE", desc: "Private boat transfer between St Martin (SXM), St Barth and Anguilla on a 45 ft Nor-Tech with captain: door-to-dock, luggage handled, from €1,350 per boat for up to 14 guests.",
    h1: "Private boat transfers between St Martin, St Barth and Anguilla", lede: "Skip the ferry queue and the small-plane luggage limits. Land at Princess Juliana, board our Nor-Tech 450 and step off in Gustavia or Road Bay a short crossing later.",
    stepsTitle: "Door to dock", steps: [["Arrival", "We meet you at SXM airport, your hotel or your villa, with your luggage."], ["Boarding", "Departure from Porto Cupecoy or the nearest dock, captain and crew ready."], ["Crossing", "A dry, fast crossing in an offshore hull, shade and a cabin with private head on board."], ["Arrival", "Drop-off at Gustavia quay, Road Bay, your villa’s beach or your yacht."]],
    faqTitle: "Good to know", faq: [["Do I need a passport?", "Yes. St Barth and Anguilla are separate jurisdictions; we handle the clearance formalities with you."], ["How much luggage?", "Far more than a small plane allows: suitcases, golf bags and surfboards are welcome."], ["Can you pick us up at the airport?", "Yes, we coordinate with your flight and a driver to the nearest dock."], ["Return trip?", "Book both legs together, or ask us for a same-day return with a stop on the way."]] },
  fr: { title: "Transfert privé en bateau Saint-Martin – Saint-Barth & Anguilla | SARE", desc: "Transfert privé en bateau entre Saint-Martin (SXM), Saint-Barth et Anguilla à bord d’un Nor-Tech de 45 pieds avec capitaine : bagages pris en charge, à partir de 1 350 € par bateau jusqu’à 14 personnes.",
    h1: "Transferts privés en bateau entre Saint-Martin, Saint-Barth et Anguilla", lede: "Oubliez la file du ferry et les limites de bagages des petits avions. Atterrissez à Princess Juliana, embarquez sur notre Nor-Tech 450 et posez le pied à Gustavia ou Road Bay peu après.",
    stepsTitle: "De la porte au quai", steps: [["Accueil", "Nous venons vous chercher à l’aéroport SXM, à votre hôtel ou votre villa, avec vos bagages."], ["Embarquement", "Départ de Porto Cupecoy ou du ponton le plus proche, capitaine prêt."], ["Traversée", "Une traversée rapide et sèche sur une carène offshore, de l’ombre et une cabine avec toilettes à bord."], ["Arrivée", "Débarquement au quai de Gustavia, à Road Bay, sur la plage de votre villa ou à votre yacht."]],
    faqTitle: "Bon à savoir", faq: [["Faut-il un passeport ?", "Oui. Saint-Barth et Anguilla sont des juridictions distinctes ; nous gérons les formalités de clearance avec vous."], ["Combien de bagages ?", "Bien plus qu’en petit avion : valises, sacs de golf et planches sont les bienvenus."], ["Pouvez-vous nous prendre à l’aéroport ?", "Oui, nous nous calons sur votre vol avec un chauffeur jusqu’au ponton le plus proche."], ["Et le retour ?", "Réservez les deux trajets ensemble, ou demandez un aller-retour dans la journée avec une escale."]] },
  es: { title: "Traslado privado en barco San Martín – San Bartolomé y Anguila | SARE", desc: "Traslado privado en barco entre San Martín (SXM), San Bartolomé y Anguila en un Nor-Tech de 45 pies con capitán: equipaje incluido, desde 1.350 € por barco para hasta 14 personas.",
    h1: "Traslados privados en barco entre San Martín, San Bartolomé y Anguila", lede: "Olvídese de la cola del ferry y del límite de equipaje de las avionetas. Aterrice en Princess Juliana, suba a nuestro Nor-Tech 450 y desembarque en Gustavia o Road Bay poco después.",
    stepsTitle: "De la puerta al muelle", steps: [["Recogida", "Le recogemos en el aeropuerto SXM, su hotel o su villa, con su equipaje."], ["Embarque", "Salida desde Porto Cupecoy o el muelle más cercano, con el capitán listo."], ["Travesía", "Una travesía rápida y seca en un casco offshore, con sombra y cabina con baño a bordo."], ["Llegada", "Desembarco en el muelle de Gustavia, Road Bay, la playa de su villa o su yate."]],
    faqTitle: "Información útil", faq: [["¿Necesito pasaporte?", "Sí. San Bartolomé y Anguila son jurisdicciones distintas; gestionamos los trámites con usted."], ["¿Cuánto equipaje?", "Mucho más que en avioneta: maletas, bolsas de golf y tablas son bienvenidas."], ["¿Pueden recogernos en el aeropuerto?", "Sí, coordinamos con su vuelo y un conductor hasta el muelle más cercano."], ["¿Y la vuelta?", "Reserve los dos trayectos juntos o pida una ida y vuelta en el día con una escala."]] }
};

const LAST = {
  slugs: { en: "/last-minute-boat-charter-st-martin-st-barth", fr: "/fr/location-bateau-derniere-minute-saint-martin", es: "/es/alquiler-barco-ultima-hora-san-martin" },
  img: "p-aerial-beach.jpg",
  en: { title: "Last-Minute Boat Charter St Martin & St Barth · Live Availability | SARE", desc: "Last-minute private boat charter from St Martin to St Barth, Anguilla, Pinel and Tintamarre. See our next free dates live and book a day with captain on a 45 ft Nor-Tech.",
    h1: "Last-minute boat charter in St Martin and St Barth", lede: "Decided this morning that tomorrow should be a day at sea? Our calendar is live: pick one of the free dates below and we confirm within hours.",
    ideasTitle: "A day you can still book this week", ideas: [["Saint-Barth", "Gustavia, lunch at Shell Beach or Saint-Jean, a swim at Colombier."], ["Anguilla", "Clearance at Road Bay, Sandy Island and Prickly Pear, the whitest sand in the region."], ["Pinel & Tintamarre", "Two protected islets on our doorstep: turtles, lunch under the palms."]] },
  fr: { title: "Location de bateau dernière minute Saint-Martin & Saint-Barth · Dispos en direct | SARE", desc: "Location de bateau privé de dernière minute depuis Saint-Martin vers Saint-Barth, Anguilla, Pinel et Tintamarre. Nos prochaines dates libres en direct, journée avec capitaine sur un Nor-Tech de 45 pieds.",
    h1: "Location de bateau de dernière minute à Saint-Martin et Saint-Barth", lede: "Vous avez décidé ce matin que demain serait une journée en mer ? Notre calendrier est en direct : choisissez une des dates libres ci-dessous, nous confirmons dans les heures qui suivent.",
    ideasTitle: "Une journée encore possible cette semaine", ideas: [["Saint-Barth", "Gustavia, déjeuner à Shell Beach ou Saint-Jean, baignade à Colombier."], ["Anguilla", "Clearance à Road Bay, Sandy Island et Prickly Pear, le sable le plus blanc de la région."], ["Pinel et Tintamarre", "Deux îlots protégés à notre porte : tortues et déjeuner sous les palmiers."]] },
  es: { title: "Alquiler de barco de última hora en San Martín y San Bartolomé · Disponibilidad en directo | SARE", desc: "Alquiler de barco privado de última hora desde San Martín a San Bartolomé, Anguila, Pinel y Tintamarre. Vea nuestras próximas fechas libres en directo y reserve un día con capitán en un Nor-Tech de 45 pies.",
    h1: "Alquiler de barco de última hora en San Martín y San Bartolomé", lede: "¿Ha decidido esta mañana que mañana será un día en el mar? Nuestro calendario está en directo: elija una de las fechas libres y confirmamos en pocas horas.",
    ideasTitle: "Un día que aún puede reservar esta semana", ideas: [["San Bartolomé", "Gustavia, almuerzo en Shell Beach o Saint-Jean, baño en Colombier."], ["Anguila", "Trámites en Road Bay, Sandy Island y Prickly Pear, la arena más blanca de la zona."], ["Pinel y Tintamarre", "Dos islotes protegidos a nuestra puerta: tortugas y almuerzo bajo las palmeras."]] }
};

/* ---------------- islands ---------------- */
const ISL = ["stmartin", "stbarth", "anguilla", "saba", "statia", "stkitts", "antigua", "montserrat", "guadeloupe", "dominica", "martinique", "stlucia", "grenadines", "grenada", "barbados", "bvi", "usvi", "puertorico", "turks", "bahamas"];
const ISLUG = { stmartin: "st-martin", stbarth: "st-barth", anguilla: "anguilla", saba: "saba", statia: "st-eustatius", stkitts: "st-kitts-nevis", antigua: "antigua", montserrat: "montserrat", guadeloupe: "guadeloupe", dominica: "dominica", martinique: "martinique", stlucia: "st-lucia", grenadines: "grenadines", grenada: "grenada", barbados: "barbados", bvi: "british-virgin-islands", usvi: "us-virgin-islands", puertorico: "puerto-rico", turks: "turks-caicos", bahamas: "bahamas" };
const IDIR = { en: "/islands/", fr: "/fr/iles/", es: "/es/islas/" };
const IPLACES = { stmartin: ["sxm", "stmartin", "pinel", "tintamarre"], stbarth: ["stbarth", "fourchue"], anguilla: ["anguilla"] };
const DAYTRIP = new Set(["stmartin", "stbarth", "anguilla"]);
const IIMG = { stmartin: "p-anchor-beach.jpg", stbarth: "p-aerial-beach.jpg", anguilla: "p-stern-beach.jpg" };
const ITITLE = { en: n => `${n} by Boat · Island Guide, Beaches & Restaurants | SARE`, fr: n => `${n} en bateau · Guide de l’île, plages et restaurants | SARE`, es: n => `${n} en barco · Guía de la isla, playas y restaurantes | SARE` };
const IH1 = { en: n => `${n}: the island guide`, fr: n => `${n} : le guide de l’île`, es: n => `${n}: la guía de la isla` };

/* ---------------- layout ---------------- */
function spaLink(l, view) { // view index in heads order: home,yacht,charter,tender,voyages,crew,clearance,book
  const keys = Object.keys(SPA), per = 8, li = ["en", "fr", "es", "ru", "pt", "nl"].indexOf(l);
  return keys[li * per + view] || "/";
}
const WA = l => `https://wa.me/19549551740?text=${encodeURIComponent({ en: "Hello SARE, I'd like information about a charter.", fr: "Bonjour SARE, je souhaite des informations pour une location.", es: "Hola SARE, quisiera información sobre un alquiler." }[l])}`;

function layout(l, { title, desc, path: p, alt, img, jsonld, body }) {
  const w = W[l];
  const hreflang = LANGS.map(x => `<link rel="alternate" hreflang="${x}" href="${SITE}${alt[x]}">`).join("") + `<link rel="alternate" hreflang="x-default" href="${SITE}${alt.en}">`;
  const nav = [[w.yacht, spaLink(l, 1)], [w.charter, spaLink(l, 2)], [w.tender, spaLink(l, 3)], [w.services, SERVICES.slugs[l]], [w.islands, IDIR[l] + "st-barth"]];
  const langs = LANGS.map(x => `<a href="${alt[x]}"${x === l ? ' aria-current="true"' : ""}>${x.toUpperCase()}</a>`).join("");
  return `<!doctype html><html lang="${l}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}"><link rel="canonical" href="${SITE}${p}">${hreflang}
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:image" content="${SITE}/img/${img}"><meta property="og:url" content="${SITE}${p}"><meta property="og:type" content="article"><meta property="og:site_name" content="SARE Caribbean Breeze"><meta name="twitter:card" content="summary_large_image"><meta name="theme-color" content="#25252c">
<link rel="icon" href="/img/app-192.png"><link rel="preload" href="/fonts/SilkSerif-Light.otf" as="font" type="font/otf" crossorigin>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@300;400;500&display=swap" rel="stylesheet">
<script type="application/ld+json">${JSON.stringify(jsonld).replace(/</g, "\\u003c")}</script>
<style>${CSS}</style></head><body>
<header class="top"><div class="in"><a class="brand" href="${spaLink(l, 0)}">SARE<small>Caribbean Breeze</small></a><nav>${nav.map(([t, h]) => `<a href="${h}">${esc(t)}</a>`).join("")}</nav><div class="langs">${langs}</div><a class="cta" href="${spaLink(l, 7)}">${esc(w.book)}</a></div></header>
${body}
<footer class="foot"><div class="in"><div><div class="brand">SARE<small>Caribbean Breeze</small></div><p>${esc(w.base)}<br>+1 954 955 1740 · contact@sare-exclusive.com</p><p class="small">${esc(w.alsoKnown)}</p></div>
<div><h4>${esc(w.guides)}</h4><a href="${SERVICES.slugs[l]}">${esc(w.services)}</a><a href="${TRANSFER.slugs[l]}">${esc(w.transfer)}</a><a href="${LAST.slugs[l]}">${esc(w.last)}</a></div>
<div><h4>${esc(w.islands)}</h4>${["stmartin", "stbarth", "anguilla", "stkitts", "antigua", "bvi"].map(k => `<a href="${IDIR[l]}${ISLUG[k]}">${esc(islandName(l, k))}</a>`).join("")}</div>
<div><h4>SARE</h4><a href="${spaLink(l, 1)}">${esc(w.yacht)}</a><a href="${spaLink(l, 2)}">${esc(w.charter)}</a><a href="${spaLink(l, 3)}">${esc(w.tender)}</a><a href="${spaLink(l, 7)}">${esc(w.book)}</a></div></div>
<div class="in rights">© ${new Date().getFullYear()} ${esc(w.rights)}</div></footer>
<a class="wa" href="${WA(l)}" target="_blank" rel="noopener" aria-label="WhatsApp">WhatsApp</a>
</body></html>`;
}
const hero = (img, eyebrow, h1, lede) => `<section class="hero"><img src="/img/${img}" alt="" fetchpriority="high"><div class="veil"></div><div class="in"><p class="eyebrow">${esc(eyebrow)}</p><h1>${esc(h1)}</h1><p class="lede">${esc(lede)}</p></div></section>`;
const ctas = (l, primary, href) => `<div class="ctas"><a class="btn" href="${href}">${esc(primary)}</a><a class="btn line" href="${WA(l)}" target="_blank" rel="noopener">${esc(W[l].ctaWa)}</a></div>`;
const crumbs = (l, items) => ({ "@type": "BreadcrumbList", itemListElement: items.map(([n, u], i) => ({ "@type": "ListItem", position: i + 1, name: n, item: SITE + u })) });
const BIZ = { "@type": ["LocalBusiness", "TravelAgency"], "@id": SITE + "/#business", name: "SARE Caribbean Breeze", alternateName: ["SARE Yacht Charter", "Sarah Yacht Charter", "SARE Exclusive"], url: SITE + "/", telephone: "+1 954 955 1740", email: "contact@sare-exclusive.com", knowsLanguage: ["en", "fr", "es"], address: { "@type": "PostalAddress", streetAddress: "Porto Cupecoy", addressLocality: "Cupecoy", addressCountry: "SX" }, areaServed: ["Sint Maarten", "Saint-Martin", "Saint-Barthélemy", "Anguilla"] };

function islandName(l, k) { return I18N[l]?.explore?.islands?.[k]?.name || k; }

/* ---------------- renderers ---------------- */
function renderServices(l) {
  const c = SERVICES[l], w = W[l], p = SERVICES.slugs[l];
  const body = hero(SERVICES.img, w.services, c.h1, c.lede) + `<main class="in">
${ctas(l, w.ctaTender, spaLink(l, 3))}<p class="note">${esc(w.crew)}</p>
<section class="grid3">${c.sections.map(([t, x]) => `<article><h2>${esc(t)}</h2><p>${esc(x)}</p></article>`).join("")}</section>
<section class="split"><figure><img src="/img/p-aerial-quarter.jpg" alt="${esc("Nor-Tech 450 Sport")}" loading="lazy"></figure><div><h2>${esc(c.whyTitle)}</h2><ul>${c.why.map(x => `<li>${esc(x)}</li>`).join("")}</ul><h2>${esc(c.termsTitle)}</h2><ul>${c.terms.map(x => `<li>${esc(x)}</li>`).join("")}</ul><p><a class="more" href="/docs/SARE-Tender-${l === "fr" ? "FR" : "EN"}.pdf">PDF · ${esc(w.tender)}</a></p></div></section>
${ctas(l, w.ctaTender, spaLink(l, 3))}</main>`;
  return layout(l, { title: c.title, desc: c.desc, path: p, alt: SERVICES.slugs, img: SERVICES.img, body,
    jsonld: { "@context": "https://schema.org", "@graph": [BIZ, { "@type": "Service", name: c.h1, serviceType: "Superyacht tender and chase boat", provider: { "@id": BIZ["@id"] }, areaServed: BIZ.areaServed, url: SITE + p, description: c.desc }, crumbs(l, [[w.home, spaLink(l, 0)], [w.services, p]])] } });
}
function renderTransfer(l) {
  const c = TRANSFER[l], w = W[l], p = TRANSFER.slugs[l], routes = I18N[l]?.charter?.transferRoutes || [];
  const eur = n => { const g = String(n).replace(/\B(?=(\d{3})+(?!\d))/g, l === "en" ? "," : l === "fr" ? "\u202f" : "."); return l === "en" ? "€" + g : g + " €"; };
  const body = hero(TRANSFER.img, w.transfer, c.h1, c.lede) + `<main class="in">
<section class="routes">${routes.map(([r, n]) => `<div class="route"><h2>${esc(r)}</h2><p class="price">${esc(w.from)} <b>${esc(eur(n))}</b></p><p class="small">${esc(w.perBoat)}</p></div>`).join("")}</section>
${ctas(l, w.ctaBook, spaLink(l, 7))}<p class="note">${esc(w.crew)}</p>
<section><h2>${esc(c.stepsTitle)}</h2><ol class="steps">${c.steps.map(([t, x]) => `<li><h3>${esc(t)}</h3><p>${esc(x)}</p></li>`).join("")}</ol></section>
<section class="split"><figure><img src="/img/p-cockpit.jpg" alt="" loading="lazy"></figure><div><h2>${esc(c.faqTitle)}</h2>${c.faq.map(([q, a]) => `<details open><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("")}</div></section></main>`;
  return layout(l, { title: c.title, desc: c.desc, path: p, alt: TRANSFER.slugs, img: TRANSFER.img, body,
    jsonld: { "@context": "https://schema.org", "@graph": [BIZ, { "@type": "Service", name: c.h1, serviceType: "Private boat transfer", provider: { "@id": BIZ["@id"] }, areaServed: BIZ.areaServed, offers: routes.map(([r, n]) => ({ "@type": "Offer", name: r, price: n, priceCurrency: "EUR" })) },
      { "@type": "FAQPage", mainEntity: c.faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) }, crumbs(l, [[w.home, spaLink(l, 0)], [w.transfer, p]])] } });
}
function freeDays(n = 21) {
  const busy = new Set(BUSY()), out = [], d = new Date(Date.now() - 4 * 3600e3);
  for (let i = 1; out.length < 10 && i <= n; i++) { const x = new Date(d.getTime() + i * 864e5).toISOString().slice(0, 10); if (!busy.has(x)) out.push(x); }
  return out;
}
function renderLast(l) {
  const c = LAST[l], w = W[l], p = LAST.slugs[l], days = freeDays();
  const fmt = iso => new Date(iso + "T12:00:00Z").toLocaleDateString({ en: "en-US", fr: "fr-FR", es: "es-ES" }[l], { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });
  const body = hero(LAST.img, w.last, c.h1, c.lede) + `<main class="in">
<section><h2>${esc(w.next)}</h2>${days.length ? `<div class="days">${days.map(d => `<a class="day" href="${spaLink(l, 7)}"><b>${esc(fmt(d))}</b><span>${esc(w.free)}</span></a>`).join("")}</div>` : `<p>${esc(w.none)}</p>`}<p class="small">${esc(w.updated)}</p></section>
${ctas(l, w.ctaBook, spaLink(l, 7))}<p class="note">${esc(w.crew)}</p>
<section><h2>${esc(c.ideasTitle)}</h2><div class="grid3">${c.ideas.map(([t, x]) => `<article><h3>${esc(t)}</h3><p>${esc(x)}</p></article>`).join("")}</div></section></main>`;
  return layout(l, { title: c.title, desc: c.desc, path: p, alt: LAST.slugs, img: LAST.img, body,
    jsonld: { "@context": "https://schema.org", "@graph": [BIZ, { "@type": "Service", name: c.h1, serviceType: "Private boat charter", provider: { "@id": BIZ["@id"] }, areaServed: BIZ.areaServed }, crumbs(l, [[w.home, spaLink(l, 0)], [w.last, p]])] } });
}
function renderIsland(l, k) {
  const w = W[l], d = I18N[l]?.explore?.islands?.[k]; if (!d) return null;
  const p = IDIR[l] + ISLUG[k], alt = Object.fromEntries(LANGS.map(x => [x, IDIR[x] + ISLUG[k]])), img = IIMG[k] || "p-profile-wide.jpg";
  const places = (IPLACES[k] || []).map(pk => I18N[l]?.places?.[pk]).filter(Boolean);
  const list = (title, arr) => arr?.length ? `<div><h3>${esc(title)}</h3><ul class="kv">${arr.map(([a, b]) => `<li><b>${esc(a)}</b>${b ? `<span>${esc(b)}</span>` : ""}</li>`).join("")}</ul></div>` : "";
  const placeHtml = places.map(pl => `<section class="place"><h2>${esc(pl.name)}${pl.side ? ` <small>${esc(pl.side)}</small>` : ""}</h2><p>${esc(pl.blurb)}</p><div class="cols">${list(w.beaches, pl.beaches)}${list(w.dining, pl.dining)}${list(w.sights, pl.sights)}${list(w.activities, pl.activities)}</div>${pl.anchor ? `<p class="small"><b>${esc(w.anchor)} · </b>${esc(pl.anchor)}</p>` : ""}</section>`).join("");
  const trip = DAYTRIP.has(k);
  const others = ISL.filter(x => x !== k).map(x => `<a href="${IDIR[l]}${ISLUG[x]}">${esc(islandName(l, x))}</a>`).join("");
  const body = hero(img, d.country, IH1[l](d.name), d.tagline) + `<main class="in">
<section><h2>${esc(w.mustDo)}</h2><ol class="must">${(d.must || []).map(([a, b]) => `<li><h3>${esc(a)}</h3><p>${esc(b)}</p></li>`).join("")}</ol></section>
${placeHtml}
<section class="band"><h2>${esc(trip ? w.dayTrip : w.voyage)}</h2><p>${esc(trip ? w.dayTripText : w.voyageText)}</p>${ctas(l, trip ? w.ctaBook : w.ctaBook, trip ? spaLink(l, 2) : spaLink(l, 4))}<p class="note">${esc(w.crew)}</p></section>
<section><h2>${esc(w.otherIslands)}</h2><div class="chips">${others}</div></section></main>`;
  return layout(l, { title: ITITLE[l](d.name), desc: `${d.tagline} ${(d.must || []).slice(0, 3).map(m => m[0]).join(" · ")}.`.slice(0, 300), path: p, alt, img, body,
    jsonld: { "@context": "https://schema.org", "@graph": [BIZ, { "@type": "TouristDestination", name: d.name, description: d.tagline, url: SITE + p, includesAttraction: (d.must || []).map(([a, b]) => ({ "@type": "TouristAttraction", name: a, description: b })) }, crumbs(l, [[w.home, spaLink(l, 0)], [w.islands, IDIR[l] + "st-barth"], [d.name, p]])] } });
}

/* ---------------- routing ---------------- */
const ROUTES = new Map();
export function init({ PUB, HEADS, busy }) {
  SPA = HEADS; BUSY = busy || BUSY;
  for (const l of LANGS) { try { I18N[l] = JSON.parse(fs.readFileSync(path.join(PUB, "i18n", l + ".json"), "utf8")); } catch {} }
  for (const l of LANGS) {
    ROUTES.set(SERVICES.slugs[l], () => renderServices(l));
    ROUTES.set(TRANSFER.slugs[l], () => renderTransfer(l));
    ROUTES.set(LAST.slugs[l], () => renderLast(l));
    for (const k of ISL) ROUTES.set(IDIR[l] + ISLUG[k], () => renderIsland(l, k));
    ROUTES.set(IDIR[l].replace(/\/$/, ""), "redirect:" + IDIR[l] + "st-barth");
  }
}
export function match(p) { const r = ROUTES.get(p.replace(/\/$/, "") || "/"); return r || null; }
export function footerLinks(lang) {
  const l = LANGS.includes(lang) ? lang : "en", w = W[l], a = (h, t) => `<a href="${h}" style="color:inherit;text-decoration:none;opacity:.85">${esc(t)}</a>`;
  return `<h4 style="margin:0 0 6px">${esc(w.guides)}</h4>` + a(SERVICES.slugs[l], w.services) + a(TRANSFER.slugs[l], w.transfer) + a(LAST.slugs[l], w.last) + a(IDIR[l] + "st-barth", islandName(l, "stbarth")) + a(IDIR[l] + "anguilla", islandName(l, "anguilla")) + a(IDIR[l] + "st-martin", islandName(l, "stmartin"));
}
export const isDynamic = p => /last-minute|derniere-minute|ultima-hora/.test(p);
export function sitemapXml() {
  const today = new Date().toISOString().slice(0, 10);
  const groups = [SERVICES.slugs, TRANSFER.slugs, LAST.slugs, ...ISL.map(k => Object.fromEntries(LANGS.map(l => [l, IDIR[l] + ISLUG[k]])))];
  return groups.flatMap(g => LANGS.map(l => `<url><loc>${SITE}${g[l]}</loc><lastmod>${today}</lastmod>${LANGS.map(x => `<xhtml:link rel="alternate" hreflang="${x}" href="${SITE}${g[x]}"/>`).join("")}<xhtml:link rel="alternate" hreflang="x-default" href="${SITE}${g.en}"/></url>`)).join("\n");
}

const CSS = `@font-face{font-family:"Silk Serif";font-weight:300;font-display:swap;src:url(/fonts/SilkSerif-Light.otf) format("opentype")}
@font-face{font-family:"Silk Serif";font-weight:400;font-display:swap;src:url(/fonts/SilkSerif-Regular.otf) format("opentype")}
:root{--hull:#25252c;--ink:#1d1d1b;--slate:#54677f;--mist:#c8ccdb;--stone:#dad6d0;--paper:#f5f3ef;--muted:#5b616b;--serif:"Silk Serif",Georgia,serif;--sans:Montserrat,Arial,sans-serif}
*{box-sizing:border-box;min-width:0}body{margin:0;background:var(--paper);color:var(--ink);font:16px/1.65 var(--sans);font-weight:300;overflow-x:clip}
a{color:inherit}img{max-width:100%;display:block}
.in{max-width:1180px;margin:0 auto;padding-left:max(5vw,16px);padding-right:max(5vw,16px)}
.top{background:var(--hull);color:#f1efea;position:sticky;top:0;z-index:20}.top .in{display:flex;align-items:center;gap:24px;height:68px}
.brand{font:300 26px/1 var(--serif);letter-spacing:.18em;text-decoration:none;display:flex;flex-direction:column}.brand small{font:400 9px var(--sans);letter-spacing:.32em;text-transform:uppercase;color:var(--mist);margin-top:4px}
.top nav{display:flex;gap:22px;margin-left:auto;font-size:13px;letter-spacing:.04em}.top nav a{text-decoration:none;opacity:.85}.top nav a:hover{opacity:1}
.langs{display:flex;gap:8px;font-size:12px}.langs a{text-decoration:none;opacity:.55}.langs a[aria-current]{opacity:1;border-bottom:1px solid}
.cta{background:#f1efea;color:var(--hull);text-decoration:none;font-weight:500;font-size:12px;letter-spacing:.12em;text-transform:uppercase;padding:11px 18px}
.hero{position:relative;color:#f1efea;min-height:min(70vh,620px);display:flex;align-items:flex-end}.hero img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.hero .veil{position:absolute;inset:0;background:linear-gradient(0deg,rgba(24,24,28,.9) 0%,rgba(24,24,28,.6) 55%,rgba(24,24,28,.25) 100%)}.hero h1,.hero .lede,.hero .eyebrow{text-shadow:0 2px 14px rgba(0,0,0,.45)}.hero .in{position:relative;padding-block:56px;width:100%}
.eyebrow{font-size:12px;letter-spacing:.24em;text-transform:uppercase;color:var(--mist);margin:0 0 12px}
h1{font:300 clamp(36px,5.4vw,64px)/1.05 var(--serif);margin:0;max-width:20ch;letter-spacing:-.01em}
.lede{font-size:clamp(17px,1.6vw,20px);max-width:60ch;margin:18px 0 0;color:#e7e5df}
main{padding-block:48px 72px}main section{margin-top:56px}
h2{font:300 clamp(28px,3vw,38px)/1.15 var(--serif);color:var(--hull);margin:0 0 16px}h2 small{font:400 13px var(--sans);letter-spacing:.08em;color:var(--slate);margin-left:8px}
h3{font:500 15px/1.4 var(--sans);letter-spacing:.02em;margin:0 0 6px;color:var(--hull)}
p{margin:0 0 12px}.small{font-size:13px;color:var(--muted)}.note{font-size:14px;color:var(--slate);margin-top:12px}
.ctas{display:flex;gap:12px;flex-wrap:wrap;margin-top:8px}.btn{display:inline-block;background:var(--hull);color:#f1efea;text-decoration:none;font-weight:500;font-size:13px;letter-spacing:.12em;text-transform:uppercase;padding:15px 24px}
.btn.line{background:transparent;color:var(--hull);border:1px solid var(--hull)}
.grid3{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:32px 40px}.grid3 article{border-top:1px solid #d9d5ce;padding-top:20px}.grid3 article h2{font-size:26px}
.split{display:grid;grid-template-columns:1fr 1fr;gap:48px;align-items:start}.split figure{margin:0}.split img{aspect-ratio:4/3;object-fit:cover;width:100%}
ul{padding-left:18px}li{margin-bottom:8px}
.routes{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,280px),1fr));gap:16px;margin-top:0}.route{background:#fff;border:1px solid #e3dfd8;padding:24px}.route h2{font-size:28px;margin-bottom:6px}.price{font-size:18px}.price b{font:400 30px var(--serif);color:var(--hull)}
.steps{list-style:none;padding:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr));gap:24px;counter-reset:s}.steps li{border-top:2px solid var(--hull);padding-top:16px}
details{border-top:1px solid #d9d5ce;padding:14px 0}summary{font-weight:500;cursor:pointer;color:var(--hull)}details p{margin:8px 0 0;color:var(--muted)}
.days{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:10px;margin-bottom:10px}.day{background:#fff;border:1px solid #e3dfd8;padding:14px;text-decoration:none;display:flex;flex-direction:column}.day b{font:400 20px var(--serif);color:var(--hull);text-transform:capitalize}.day span{font-size:12px;color:#2f6b47;letter-spacing:.06em}.day:hover{border-color:var(--hull)}
.must{list-style:none;padding:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr));gap:24px 36px}.must li{border-top:1px solid #d9d5ce;padding-top:16px}
.place{background:#fff;border:1px solid #e3dfd8;padding:clamp(20px,3vw,36px)}.cols{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,230px),1fr));gap:20px 32px;margin:18px 0}
.kv{list-style:none;padding:0}.kv li{margin-bottom:10px}.kv b{display:block;font-weight:500;color:var(--hull)}.kv span{font-size:14px;color:var(--muted)}
.band{background:var(--hull);color:#f1efea;padding:clamp(28px,4vw,48px)}.band h2{color:#f1efea}.band .btn{background:#f1efea;color:var(--hull)}.band .btn.line{background:transparent;color:#f1efea;border-color:#f1efea}.band .note{color:var(--mist)}
.chips{display:flex;flex-wrap:wrap;gap:8px}.chips a{border:1px solid #cfcac2;padding:8px 14px;font-size:14px;text-decoration:none;background:#fff}.chips a:hover{border-color:var(--hull)}
.more{font-weight:500;color:var(--slate)}
.foot{background:var(--hull);color:#cfd1d8;padding-top:48px;font-size:14px}.foot .in{display:grid;grid-template-columns:2fr 1fr 1fr 1fr;gap:32px}.foot h4{font:500 12px var(--sans);letter-spacing:.18em;text-transform:uppercase;color:var(--mist);margin:0 0 12px}.foot a{display:block;text-decoration:none;margin-bottom:6px;color:#e7e5df}.foot .brand{color:#f1efea;margin-bottom:14px}.foot .small{color:#9ea2ad}
.rights{display:block!important;padding-block:24px;margin-top:32px;border-top:1px solid #3a3a44;font-size:12px;color:#9ea2ad}
.wa{position:fixed;right:max(18px,env(safe-area-inset-right));bottom:max(18px,env(safe-area-inset-bottom));background:#25d366;color:#fff;text-decoration:none;font-weight:500;font-size:13px;padding:12px 16px;border-radius:24px;box-shadow:0 6px 18px rgba(0,0,0,.2)}
@media(max-width:900px){.top nav{display:none}.split{grid-template-columns:1fr}.foot .in{grid-template-columns:1fr 1fr}}
@media(max-width:520px){.wa{font-size:0;width:52px;height:52px;padding:0;border-radius:26px;background:#25d366 url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 24 24%27 fill=%27white%27%3E%3Cpath d=%27M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.4 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .1-3.2-.7-2.7-1.1-4.4-3.8-4.5-4-.1-.2-1.1-1.4-1.1-2.7s.7-1.9.9-2.2c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 1.9c.1.2.1.3 0 .5l-.3.5-.4.4c-.1.1-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.3 2.4 1.5.3.1.5.1.6-.1l.9-1c.2-.3.4-.2.6-.1l1.8.9c.3.1.5.2.5.3.1.2.1.7-.1 1.3z%27/%3E%3C/svg%3E") center/26px no-repeat}.langs{margin-left:auto}.cta{padding:10px 12px}.foot .in{grid-template-columns:1fr}}`;
