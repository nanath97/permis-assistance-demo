/* =========================================================
   Dashboard Permis — démo d'espace de gestion
   Données fictives, stockées uniquement dans le navigateur (localStorage).
   Aucun envoi réel de message, aucune base de données.
   ========================================================= */

const STORAGE_KEY = 'permis-assistance-demo-v1';

const STATUTS = [
  { id: 'Nouveau', cls: 'nouveau' },
  { id: 'En cours', cls: 'encours' },
  { id: 'Pièces manquantes', cls: 'pieces' },
  { id: 'Clos', cls: 'clos' },
];

const SERVICES = [
  { name: 'Stage de récupération de points', price: 250 },
  { name: 'Recours suspension de permis', price: 450 },
  { name: 'Recours annulation / invalidation', price: 590 },
  { name: 'Dossier visite médicale + commission', price: 180 },
  { name: 'Accompagnement repassage du permis', price: 390 },
  { name: "Contestation d'avis de contravention", price: 120 },
];

const PIECES = [
  'Permis de conduire (recto / verso)',
  "Carte d'identité ou passeport",
  'Justificatif de domicile (- de 3 mois)',
  "Relevé d'information intégral (RII)",
  'Lettre 48SI / décision préfectorale',
  "Photo d'identité (code e-photo)",
  'Avis médical',
];

const DOC_TYPES = ['Permis de conduire', "Carte d'identité", 'Justificatif de domicile', 'Relevé RII', 'Lettre 48SI', 'Photo e-photo', 'Avis médical', 'Autre'];

const AVATAR_COLORS = ['#3d5a73', '#2c5f5d', '#7a4b4b', '#8a6a3a', '#55607a', '#4f6b52', '#6b5770', '#5a6b7a'];

/* ---------- Utilitaires ---------- */
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

const ICONS = {
  dashboard: '<rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  link: '<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>',
  eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/>',
  file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h5"/>',
  lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
};
const icon = name => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${ICONS[name]}</svg>`;
const BRAND = 'Dashboard Permis';

function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
const pad = n => String(n).padStart(2, '0');
function localISO(date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}
/** Date relative à aujourd'hui → la démo reste "fraîche" quel que soit le jour d'ouverture */
function rel(days, h = 10, m = 0) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  d.setHours(h, m, 0, 0);
  return localISO(d);
}
const euro = n => new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(n || 0);
const fmtDate = (iso, opts = { day: 'numeric', month: 'long', year: 'numeric' }) => iso ? new Date(iso).toLocaleDateString('fr-FR', opts) : '—';
const fmtTime = iso => new Date(iso).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
const fmtSize = b => b < 1024 ? b + ' o' : b < 1048576 ? Math.round(b / 1024) + ' Ko' : (b / 1048576).toFixed(1) + ' Mo';
const uid = () => Math.random().toString(36).slice(2, 10);
const token = () => Array.from(crypto.getRandomValues(new Uint8Array(12)), b => b.toString(16).padStart(2, '0')).join('');
const statutCls = s => (STATUTS.find(x => x.id === s) || STATUTS[0]).cls;
const initials = c => ((c.prenom[0] || '') + (c.nom[0] || '')).toUpperCase();
const avatarColor = c => AVATAR_COLORS[[...c.id].reduce((a, ch) => a + ch.charCodeAt(0), 0) % AVATAR_COLORS.length];

function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toast._t);
  toast._t = setTimeout(() => t.classList.remove('show'), 2400);
}

/* ---------- Données fictives ---------- */
function seed() {
  const doc = (name, type, size, daysAgo, source = 'admin') => ({ id: uid(), name, type, size, date: rel(-daysAgo, 11, 20), source });
  return [
    {
      id: 'c1', token: 'a7f3c91e5b2d4086f1e9c3a2', nom: 'Martin', prenom: 'Sophie', naissance: '1985-03-14',
      adresse: '12 rue des Lilas, 69003 Lyon', tel: '06 12 34 56 78', email: 'sophie.martin@exemple.fr',
      service: 'Stage de récupération de points', prix: 250, encaisse: 250, statut: 'En cours',
      piecesRecues: [0, 1, 2, 3, 5], rdv: rel(2, 10, 0), createdAt: rel(-14),
      notes: "Il lui reste 4 points. Stage réservé à Villeurbanne les 2 jours qui suivent le RDV.\nPréfère être contactée par WhatsApp après 18h.",
      documents: [doc('permis_recto_verso.pdf', 'Permis de conduire', 412000, 12, 'client'), doc('CNI_Sophie_Martin.jpg', "Carte d'identité", 1830000, 12, 'client'), doc('RII_2026.pdf', 'Relevé RII', 96000, 6)],
    },
    {
      id: 'c2', token: 'b81e4d07c6a9f2e35d1b8c40', nom: 'Benali', prenom: 'Karim', naissance: '1979-11-02',
      adresse: '8 avenue Jean Jaurès, 13005 Marseille', tel: '07 61 22 48 93', email: 'k.benali@exemple.fr',
      service: 'Recours annulation / invalidation', prix: 590, encaisse: 200, statut: 'Pièces manquantes',
      piecesRecues: [1, 2], rdv: rel(6, 14, 30), createdAt: rel(-21),
      notes: "Lettre 48SI reçue il y a 3 semaines → attention au délai de recours de 2 mois.\nAcompte de 200 € versé, solde à l'audience.",
      documents: [doc('carte_identite.pdf', "Carte d'identité", 655000, 19, 'client'), doc('facture_EDF.pdf', 'Justificatif de domicile', 233000, 19, 'client')],
    },
    {
      id: 'c3', token: 'c5d29a1f8e7b30c6a4f2d9e1', nom: 'Dubois', prenom: 'Julie', naissance: '1992-07-21',
      adresse: '3 place du Marché, 44000 Nantes', tel: '06 45 78 12 09', email: 'julie.dubois92@exemple.fr',
      service: 'Dossier visite médicale + commission', prix: 180, encaisse: 0, statut: 'Nouveau',
      piecesRecues: [], rdv: rel(9, 9, 30), createdAt: rel(-1),
      notes: 'Premier contact par téléphone hier. Suspension de 3 mois suite à contrôle alcoolémie.',
      documents: [],
    },
    {
      id: 'c4', token: 'd0e6b3c8a1f94d27e5c0b6a3', nom: 'Lefèvre', prenom: 'Thomas', naissance: '1988-01-30',
      adresse: '27 boulevard Victor Hugo, 59000 Lille', tel: '06 98 03 57 21', email: 'thomas.lefevre@exemple.fr',
      service: 'Accompagnement repassage du permis', prix: 390, encaisse: 390, statut: 'Clos',
      piecesRecues: [0, 1, 2, 3, 4, 5, 6], rdv: rel(-12, 11, 0), createdAt: rel(-75),
      notes: 'Permis obtenu ✔ — dossier terminé. Client très satisfait, peut recommander.',
      documents: [doc('permis_annule.pdf', 'Permis de conduire', 380000, 70), doc('CNI_recto_verso.pdf', "Carte d'identité", 520000, 70, 'client'), doc('avis_medical.pdf', 'Avis médical', 140000, 40, 'client'), doc('ephoto_code.png', 'Photo e-photo', 88000, 38, 'client')],
    },
    {
      id: 'c5', token: 'e9a74f2b0c5d18e6a3b7c4f0', nom: 'Haddad', prenom: 'Nadia', naissance: '1996-05-09',
      adresse: '54 rue de la République, 33000 Bordeaux', tel: '07 84 30 66 15', email: 'nadia.haddad@exemple.fr',
      service: "Contestation d'avis de contravention", prix: 120, encaisse: 60, statut: 'En cours',
      piecesRecues: [0, 1, 3], rdv: rel(1, 9, 15), createdAt: rel(-9),
      notes: "Flash à 56 km/h en zone 50 — elle n'était pas la conductrice (véhicule prêté).",
      documents: [doc('avis_contravention.jpg', 'Autre', 2100000, 8, 'client'), doc('permis.pdf', 'Permis de conduire', 301000, 8, 'client')],
    },
    {
      id: 'c6', token: 'f2c8e05a9d3b71f4c6e0a8d2', nom: 'Moreau', prenom: 'Lucas', naissance: '2001-09-17',
      adresse: '9 impasse des Tilleuls, 31400 Toulouse', tel: '06 07 91 44 38', email: 'lucas.moreau01@exemple.fr',
      service: 'Stage de récupération de points', prix: 250, encaisse: 0, statut: 'Pièces manquantes',
      piecesRecues: [1], rdv: rel(4, 16, 0), createdAt: rel(-6),
      notes: "Jeune permis (probatoire), plus que 2 points. Urgent : relancer pour le RII.",
      documents: [doc('cni_lucas.jpg', "Carte d'identité", 1450000, 5, 'client')],
    },
    {
      id: 'c7', token: '0a3d6e9c2f5b84a1d7e3c6f9', nom: 'Garnier', prenom: 'Céline', naissance: '1974-12-03',
      adresse: '15 allée des Peupliers, 67000 Strasbourg', tel: '06 52 17 83 40', email: 'celine.garnier@exemple.fr',
      service: 'Recours suspension de permis', prix: 450, encaisse: 0, statut: 'Nouveau',
      piecesRecues: [], rdv: '', createdAt: rel(0, 8, 45),
      notes: 'Demande arrivée ce matin via le formulaire du site. À rappeler pour fixer un RDV.',
      documents: [],
    },
    {
      id: 'c8', token: '1b4e7f0a3c6d95b2e8f4a7c0', nom: 'Rousseau', prenom: 'Antoine', naissance: '1983-04-25',
      adresse: '41 rue Nationale, 37000 Tours', tel: '07 23 56 89 02', email: 'a.rousseau@exemple.fr',
      service: 'Dossier visite médicale + commission', prix: 180, encaisse: 180, statut: 'En cours',
      piecesRecues: [0, 1, 2, 4, 5], rdv: rel(15, 10, 30), createdAt: rel(-11),
      notes: 'Commission médicale réservée. Lui rappeler de venir à jeun pour la prise de sang.',
      documents: [doc('permis_AR.pdf', 'Permis de conduire', 290000, 10), doc('justif_domicile.pdf', 'Justificatif de domicile', 175000, 10, 'client'), doc('48SI.pdf', 'Lettre 48SI', 210000, 9, 'client')],
    },
  ];
}

/* ---------- Stockage ---------- */
let clients = load();
function load() {
  try {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (Array.isArray(data) && data.length) return data;
  } catch (e) { /* ignore */ }
  const s = seed();
  localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
  return s;
}
function save() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(clients));
  const s = $('.saved');
  if (s) { s.classList.add('show'); clearTimeout(save._t); save._t = setTimeout(() => s.classList.remove('show'), 1200); }
}
function resetDemo() {
  if (!confirm('Réinitialiser la démo ? Les modifications seront perdues.')) return;
  localStorage.removeItem(STORAGE_KEY);
  clients = load();
  location.hash = '#/';
  render();
  toast('Démo réinitialisée');
}
const getClient = id => clients.find(c => c.id === id);
const depotLink = c => `${location.origin}${location.pathname}#/depot/${c.token}`;

/* ---------- Relances ---------- */
function missingPieces(c) {
  return PIECES.filter((_, i) => !c.piecesRecues.includes(i));
}
function reminders(c) {
  if (!c.rdv) return [];
  const rdv = new Date(c.rdv);
  const jour = fmtDate(c.rdv, { weekday: 'long', day: 'numeric', month: 'long' });
  const heure = fmtTime(c.rdv);
  const manquantes = missingPieces(c);
  const listeManq = manquantes.length ? manquantes.map(p => '• ' + p).join('\n') : '';
  const defs = [
    {
      j: 7, lvl: 1, label: 'Rappel doux',
      text: `Bonjour ${c.prenom}, petit rappel : votre rendez-vous est prévu le ${jour} à ${heure}. ` +
        (manquantes.length ? `Pensez à préparer vos documents, vous pouvez les déposer via votre lien personnel. ` : `Votre dossier est complet, merci ! `) +
        `À bientôt 🙂`,
    },
    {
      j: 3, lvl: 2, label: 'Rappel ferme',
      text: `Bonjour ${c.prenom}, votre rendez-vous approche : ${jour} à ${heure}.\n` +
        (manquantes.length ? `Il manque encore les pièces suivantes :\n${listeManq}\nSans ces documents, votre dossier ne pourra pas avancer. Merci de les déposer au plus vite via votre lien sécurisé.` : `Merci de confirmer votre présence en répondant à ce message.`),
    },
    {
      j: 1, lvl: 3, label: 'Dernier rappel',
      text: `⚠️ IMPORTANT – ${c.prenom}, votre rendez-vous a lieu DEMAIN à ${heure}. Votre présence est indispensable : en cas d'absence non prévenue, le dossier sera suspendu.` +
        (manquantes.length ? `\nDocuments toujours manquants (${manquantes.length}) : à déposer AUJOURD'HUI.` : '') +
        `\nMerci de confirmer immédiatement par retour de message.`,
    },
  ];
  return defs.map(d => {
    const when = new Date(rdv);
    when.setDate(when.getDate() - d.j);
    when.setHours(d.j === 1 ? 18 : 9, 0, 0, 0);
    return { ...d, when, sent: when < new Date() };
  });
}

/* ---------- Routage ---------- */
function parseRoute() {
  const h = location.hash.replace(/^#/, '') || '/';
  const [path, query = ''] = h.split('?');
  const parts = path.split('/').filter(Boolean);
  return { parts, params: new URLSearchParams(query) };
}

function render() {
  const { parts, params } = parseRoute();
  const app = $('#app');
  document.title = parts[0] === 'depot' ? 'Lyndia Assistance' : BRAND;
  if (parts[0] === 'depot') return renderDepot(app, parts[1]);

  let page = 'dashboard', html;
  if (parts[0] === 'clients' && parts[1]) { page = 'clients'; html = pageClient(parts[1]); }
  else if (parts[0] === 'clients') { page = 'clients'; html = pageClients(params); }
  else html = pageDashboard();

  app.innerHTML = layout(page, html);
  bind(parts, params);
  window.scrollTo(0, 0);
}

function layout(active, content) {
  return `
  <div class="layout">
    <aside class="sidebar">
      <a href="#/" class="brand"><span class="brand-logo">DP</span><span>${BRAND}<small>Espace de gestion</small></span></a>
      <nav class="nav">
        <a href="#/" class="${active === 'dashboard' ? 'active' : ''}">${icon('dashboard')}<span class="lbl-long">Tableau de bord</span></a>
        <a href="#/clients" class="${active === 'clients' ? 'active' : ''}">${icon('users')}<span class="lbl-long">Clients</span></a>
      </nav>
      <div class="sidebar-foot">
        Version de démonstration<br>Données fictives, aucun envoi réel.
        <br><button id="reset">Réinitialiser la démo</button>
      </div>
    </aside>
    <main class="main">${content}</main>
  </div>`;
}

/* ---------- Page : Tableau de bord ---------- */
function pageDashboard() {
  const counts = STATUTS.map(s => ({ ...s, n: clients.filter(c => c.statut === s.id).length }));
  const encaisse = clients.reduce((a, c) => a + Number(c.encaisse || 0), 0);
  const total = clients.reduce((a, c) => a + Number(c.prix || 0), 0);
  const aVenir = total - encaisse;
  const now = new Date();
  const upcoming = clients.filter(c => c.rdv && new Date(c.rdv) >= now).sort((a, b) => new Date(a.rdv) - new Date(b.rdv)).slice(0, 5);
  const in7 = new Date(); in7.setDate(in7.getDate() + 7);
  const nextReminders = clients.flatMap(c => reminders(c).filter(r => !r.sent && r.when <= in7).map(r => ({ ...r, c })))
    .sort((a, b) => a.when - b.when).slice(0, 6);
  const today = new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });

  return `
    <div class="page-head">
      <div><h1>Bonjour Lyndia</h1><p class="muted">Nous sommes le ${today}. Voici l'état de vos dossiers.</p></div>
      <button class="btn btn-primary" data-new>${icon('plus')}Nouveau client</button>
    </div>

    <div class="grid grid-4">
      ${counts.map(s => `
        <a class="card stat st-${s.cls}" href="#/clients?statut=${encodeURIComponent(s.id)}">
          <span class="label">${s.id}</span>
          <span class="value">${s.n}</span>
          <span class="muted small">dossier${s.n > 1 ? 's' : ''}</span>
        </a>`).join('')}
    </div>

    <div class="grid grid-3-2" style="margin-top:16px">
      <div class="stack">
        <div class="card">
          <div class="card-head"><h2>Prochains rendez-vous</h2><a href="#/clients" class="small">Tous les clients →</a></div>
          <div class="list">
            ${upcoming.length ? upcoming.map(c => `
              <a class="list-item" href="#/clients/${c.id}">
                <div class="date-box"><b>${new Date(c.rdv).getDate()}</b><span>${fmtDate(c.rdv, { month: 'short' }).replace('.', '')}</span></div>
                <div class="grow">
                  <div class="ellipsis"><b>${esc(c.prenom)} ${esc(c.nom)}</b></div>
                  <div class="muted small ellipsis">${fmtDate(c.rdv, { weekday: 'long' })} à ${fmtTime(c.rdv)} · ${esc(c.service)}</div>
                </div>
                <span class="pill s-${statutCls(c.statut)}">${c.statut}</span>
              </a>`).join('') : '<div class="empty">Aucun rendez-vous à venir.</div>'}
          </div>
        </div>
        <div class="card">
          <div class="card-head"><h2>Relances prévues (7 prochains jours)</h2></div>
          <div class="list">
            ${nextReminders.length ? nextReminders.map(r => `
              <a class="list-item" href="#/clients/${r.c.id}">
                <div class="grow">
                  <div class="ellipsis"><b>J-${r.j}</b> · ${esc(r.c.prenom)} ${esc(r.c.nom)}</div>
                  <div class="muted small">${fmtDate(r.when, { weekday: 'short', day: 'numeric', month: 'short' })} à ${fmtTime(r.when)} · ${r.label}</div>
                </div>
                <span class="channel ch-mail">Mail</span><span class="channel ch-wa">WhatsApp</span>
              </a>`).join('') : '<div class="empty">Aucune relance cette semaine.</div>'}
          </div>
        </div>
      </div>

      <div class="stack">
        <div class="card money">
          <span class="muted small">Montant encaissé</span>
          <span class="value" style="color:var(--s-clos)">${euro(encaisse)}</span>
          <div class="progress"><span style="width:${total ? Math.round(encaisse / total * 100) : 0}%"></span></div>
          <span class="muted small" style="margin-top:6px">${total ? Math.round(encaisse / total * 100) : 0} % du total facturé (${euro(total)})</span>
        </div>
        <div class="card money">
          <span class="muted small">Montant à venir</span>
          <span class="value" style="color:var(--s-encours)">${euro(aVenir)}</span>
          <span class="muted small">${clients.filter(c => c.prix - c.encaisse > 0).length} client(s) avec un solde restant</span>
        </div>
        <div class="card">
          <h2 style="margin-bottom:10px">À traiter en priorité</h2>
          <div class="list">
            ${clients.filter(c => c.statut === 'Pièces manquantes').map(c => `
              <a class="list-item" href="#/clients/${c.id}">
                <div class="grow"><b>${esc(c.prenom)} ${esc(c.nom)}</b><div class="muted small">${missingPieces(c).length} pièce(s) manquante(s)</div></div>
                <span class="arrow">→</span>
              </a>`).join('') || '<div class="empty">Rien d\'urgent pour le moment.</div>'}
          </div>
        </div>
      </div>
    </div>`;
}

/* ---------- Page : Liste des clients ---------- */
function pageClients(params) {
  const statut = params.get('statut') || '';
  const q = params.get('q') || '';
  return `
    <div class="page-head">
      <div><h1>Clients</h1><p class="muted">${clients.length} dossiers au total</p></div>
      <button class="btn btn-primary" data-new>${icon('plus')}Nouveau client</button>
    </div>
    <div class="toolbar">
      <div class="search"><input id="q" type="search" placeholder="Rechercher un nom, un email, un téléphone…" value="${esc(q)}" autocomplete="off"></div>
    </div>
    <div class="chips" style="margin-bottom:16px">
      <button class="chip ${!statut ? 'active' : ''}" data-statut="">Tous<span class="count">${clients.length}</span></button>
      ${STATUTS.map(s => `<button class="chip ${statut === s.id ? 'active' : ''}" data-statut="${s.id}">${s.id}<span class="count">${clients.filter(c => c.statut === s.id).length}</span></button>`).join('')}
    </div>
    <div class="card table" id="client-table"></div>`;
}

function clientRows(statut, q) {
  const norm = s => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s/g, '');
  const nq = norm(q);
  const list = clients
    .filter(c => !statut || c.statut === statut)
    .filter(c => !nq || norm(`${c.prenom}${c.nom}${c.nom}${c.prenom}${c.email}${c.tel}`).includes(nq))
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  if (!list.length) return '<div class="empty" style="padding:40px">Aucun client ne correspond à votre recherche.</div>';
  return `
    <div class="row head"><span>Client</span><span>Service</span><span>Rendez-vous</span><span>Reste dû</span><span>Statut</span></div>
    ${list.map(c => `
      <a class="row" href="#/clients/${c.id}">
        <div class="who">
          <span class="avatar" style="background:${avatarColor(c)}">${initials(c)}</span>
          <div style="min-width:0"><div class="ellipsis"><b>${esc(c.prenom)} ${esc(c.nom)}</b></div><div class="muted small ellipsis">${esc(c.tel)}</div></div>
        </div>
        <div class="hide-m ellipsis small">${esc(c.service)}<div class="muted">${euro(c.prix)}</div></div>
        <div class="hide-m small">${c.rdv ? `${fmtDate(c.rdv, { day: 'numeric', month: 'short' })} · ${fmtTime(c.rdv)}` : '<span class="muted">Non fixé</span>'}</div>
        <div class="hide-m small">${c.prix - c.encaisse > 0 ? euro(c.prix - c.encaisse) : '<span style="color:var(--s-clos)">Réglé ✔</span>'}</div>
        <div><span class="pill s-${statutCls(c.statut)}">${c.statut}</span></div>
      </a>`).join('')}`;
}

/* ---------- Page : Fiche client ---------- */
function pageClient(id) {
  const c = getClient(id);
  if (!c) return `<a class="back" href="#/clients">← Retour aux clients</a><div class="card empty">Client introuvable.</div>`;
  const reste = Number(c.prix || 0) - Number(c.encaisse || 0);
  const manq = missingPieces(c);
  const rem = reminders(c);
  const rdvPast = c.rdv && new Date(c.rdv) < new Date();
  const field = (k, label, type = 'text', cls = '') => `<label class="field ${cls}">${label}<input type="${type}" data-field="${k}" value="${esc(c[k])}"></label>`;

  return `
    <a class="back" href="#/clients">← Retour aux clients</a>
    <div class="sheet-head">
      <span class="avatar" style="background:${avatarColor(c)}">${initials(c)}</span>
      <div>
        <h1>${esc(c.prenom)} ${esc(c.nom)}</h1>
        <div class="muted small">Dossier créé le ${fmtDate(c.createdAt)} · <span class="pill s-${statutCls(c.statut)}">${c.statut}</span> <span class="saved">✓ Enregistré</span></div>
      </div>
      <div class="sheet-actions">
        <a class="btn" href="#/depot/${c.token}" target="_blank" rel="noopener">${icon('eye')}Voir la page client</a>
        <button class="btn" id="send-mail">${icon('mail')}Envoyer un email</button>
        <button class="btn btn-primary" id="copy-link">${icon('link')}Copier le lien de dépôt</button>
      </div>
    </div>

    <div class="grid grid-3-2">
      <div class="stack">
        <div class="card">
          <div class="card-head"><h2>Informations personnelles</h2></div>
          <div class="form-grid">
            ${field('nom', 'Nom')}${field('prenom', 'Prénom')}
            ${field('naissance', 'Date de naissance', 'date')}${field('tel', 'Téléphone', 'tel')}
            ${field('email', 'Email', 'email', 'full')}
            ${field('adresse', 'Adresse', 'text', 'full')}
          </div>
        </div>

        <div class="card">
          <div class="card-head"><h2>Statut du dossier</h2></div>
          <div class="status-select">
            ${STATUTS.map(s => `<button class="s-${s.cls} ${c.statut === s.id ? 'on' : ''}" data-set-statut="${s.id}">${s.id}</button>`).join('')}
          </div>
          <div class="card-head" style="margin:20px 0 0"><h3>Pièces du dossier</h3><span class="muted small">${PIECES.length - manq.length} / ${PIECES.length} reçues</span></div>
          <div class="checklist">
            ${PIECES.map((p, i) => {
              const ok = c.piecesRecues.includes(i);
              return `<label class="check ${ok ? 'done' : ''}"><input type="checkbox" data-piece="${i}" ${ok ? 'checked' : ''}><span>${p}</span></label>`;
            }).join('')}
          </div>
          ${c.statut === 'Pièces manquantes' && manq.length ? `<div class="missing-box"><b>${manq.length} pièce(s) manquante(s)</b> — elles seront rappelées automatiquement dans les relances J-3 et J-1.</div>` : ''}
        </div>

        <div class="card">
          <div class="card-head"><h2>Documents</h2><span class="muted small">${c.documents.length} fichier(s)</span></div>
          <div class="list">
            ${c.documents.length ? [...c.documents].reverse().map(d => docItem(d, true)).join('') : '<div class="empty">Aucun document pour le moment.</div>'}
          </div>
          <div class="upload-row">
            <select id="doc-type">${DOC_TYPES.map(t => `<option>${t}</option>`).join('')}</select>
            <button class="btn" id="upload-btn">${icon('upload')}Ajouter des fichiers</button>
            <input type="file" id="file-input" multiple hidden>
          </div>
          <p class="muted small" style="margin:10px 0 0">Upload simulé : seuls le nom et la taille du fichier sont conservés dans cette démo.</p>
        </div>
      </div>

      <div class="stack">
        <div class="card">
          <div class="card-head"><h2>Service & paiement</h2></div>
          <label class="field">Service<select data-field="service">
            ${SERVICES.map(s => `<option ${s.name === c.service ? 'selected' : ''}>${s.name}</option>`).join('')}
          </select></label>
          <div class="form-grid" style="margin-top:12px">
            <label class="field">Prix (€)<input type="number" min="0" step="10" data-field="prix" value="${c.prix}"></label>
            <label class="field">Déjà encaissé (€)<input type="number" min="0" step="10" data-field="encaisse" value="${c.encaisse}"></label>
          </div>
          <div style="margin-top:14px">
            <div class="price-line"><span class="muted">Encaissé</span><b style="color:var(--s-clos)">${euro(c.encaisse)}</b></div>
            <div class="price-line"><span class="muted">Reste à percevoir</span><b style="color:${reste > 0 ? 'var(--s-encours)' : 'var(--s-clos)'}">${reste > 0 ? euro(reste) : 'Réglé ✔'}</b></div>
          </div>
        </div>

        <div class="card">
          <div class="card-head"><h2>Rendez-vous & relances</h2></div>
          <label class="field">Date et heure du rendez-vous<input type="datetime-local" id="rdv" value="${esc(c.rdv)}"></label>
          ${!c.rdv ? '<div class="empty">Saisissez une date de rendez-vous pour voir les relances prévues.</div>' :
            rdvPast ? `<div class="empty">Rendez-vous passé (${fmtDate(c.rdv)}). Toutes les relances ont été envoyées.</div>` : ''}
          ${c.rdv ? `<div class="reminders">${rem.map(r => `
            <div class="reminder lvl-${r.lvl} ${r.sent ? 'sent' : ''}">
              <div class="reminder-top">
                <b>J-${r.j}</b><span class="lvl">${r.label}</span>
                <span class="channel ch-mail">Mail</span><span class="channel ch-wa">WhatsApp</span>
                <span class="state">${r.sent ? 'Envoyée' : 'Programmée'} · ${fmtDate(r.when, { day: 'numeric', month: 'short' })} ${fmtTime(r.when)}</span>
              </div>
              <p>${esc(r.text)}</p>
            </div>`).join('')}</div>
            <p class="muted small" style="margin:10px 0 0">Aperçu uniquement : aucun message n'est réellement envoyé dans cette démo.</p>` : ''}
        </div>

        <div class="card">
          <div class="card-head"><h2>Notes personnelles</h2><span class="muted small">Visibles par vous seule</span></div>
          <textarea data-field="notes" placeholder="Vos notes sur ce dossier…">${esc(c.notes)}</textarea>
        </div>
      </div>
    </div>`;
}

function docItem(d, admin) {
  const ext = (d.name.split('.').pop() || '').toLowerCase();
  const cls = ext === 'pdf' ? 'ext-pdf' : ['jpg', 'jpeg', 'png', 'heic', 'webp', 'gif'].includes(ext) ? 'ext-img' : ['doc', 'docx', 'odt'].includes(ext) ? 'ext-doc' : 'ext-other';
  return `
    <div class="doc">
      <span class="doc-icon ${cls}">${esc(ext.slice(0, 4).toUpperCase() || 'FIC')}</span>
      <div class="grow">
        <div class="ellipsis"><b>${esc(d.name)}</b></div>
        <div class="muted small">${esc(d.type)} · ${fmtSize(d.size)} · ${fmtDate(d.date, { day: 'numeric', month: 'short' })}</div>
      </div>
      ${d.source === 'client' ? '<span class="tag client">Déposé par le client</span>' : ''}
      ${admin ? `<button class="btn btn-ghost" data-del-doc="${d.id}" title="Supprimer">✕</button>` : ''}
    </div>`;
}

/* ---------- Page publique de dépôt ---------- */
function renderDepot(app, tok) {
  const c = clients.find(x => x.token === tok);
  const brand = `<div class="brand"><span class="brand-logo">LA</span><span>Lyndia Assistance<small>Dépôt sécurisé de documents</small></span></div>`;
  if (!c) {
    app.innerHTML = `<div class="public">${brand}<div class="card public-card"><h1>Lien invalide</h1><p class="muted">Ce lien de dépôt n'existe pas ou a expiré. Merci de contacter votre assistante.</p></div></div>`;
    return;
  }
  const sessionFiles = [];
  app.innerHTML = `
    <div class="public">
      ${brand}
      <div class="card public-card">
        <h1>Bonjour ${esc(c.prenom)} ${esc(c.nom)}</h1>
        <p class="muted" style="margin:0">Déposez ici les documents demandés pour votre dossier <b>« ${esc(c.service)} »</b>. Vous pouvez envoyer des photos prises avec votre téléphone ou des fichiers PDF.</p>
        <label class="field" style="margin-top:20px">Type de document
          <select id="pub-type">${DOC_TYPES.map(t => `<option>${t}</option>`).join('')}</select>
        </label>
        <div class="dropzone" id="drop">
          ${icon('file')}
          <b>Touchez pour choisir vos fichiers</b>
          <span class="muted small">ou glissez-les ici · PDF, JPG, PNG</span>
        </div>
        <input type="file" id="pub-file" multiple accept=".pdf,.jpg,.jpeg,.png,.heic,image/*" hidden>
        <div class="sent-list" id="sent"></div>
        <div class="secure">${icon('lock')}Lien personnel et confidentiel — vos documents ne sont visibles que par votre assistante.</div>
      </div>
      <p class="demo-banner">Démo : l'envoi est simulé, aucun fichier n'est réellement transmis.</p>
    </div>`;

  const input = $('#pub-file'), drop = $('#drop');
  const handle = files => {
    const type = $('#pub-type').value;
    [...files].forEach(f => {
      c.documents.push({ id: uid(), name: f.name, type, size: f.size, date: localISO(new Date()), source: 'client' });
      sessionFiles.push(f.name);
    });
    save();
    $('#sent').innerHTML = sessionFiles.map(n => `<div class="sent-item">✓ <span class="ellipsis">${esc(n)}</span> — bien reçu</div>`).join('') +
      `<p class="muted small" style="text-align:center;margin-top:12px">Merci ! Vous pouvez ajouter d'autres documents ou fermer cette page.</p>`;
    toast(files.length > 1 ? `${files.length} fichiers envoyés` : 'Fichier envoyé');
  };
  drop.onclick = () => input.click();
  input.onchange = () => { if (input.files.length) handle(input.files); input.value = ''; };
  drop.ondragover = e => { e.preventDefault(); drop.classList.add('over'); };
  drop.ondragleave = () => drop.classList.remove('over');
  drop.ondrop = e => { e.preventDefault(); drop.classList.remove('over'); if (e.dataTransfer.files.length) handle(e.dataTransfer.files); };
}

/* ---------- Modale email personnalisé ----------
   Démo : l'envoi est simulé. En production, le bouton "Envoyer" appellera
   un petit serveur qui envoie le message depuis le Gmail de l'assistante. */
function openMail(c) {
  const bg = document.createElement('div');
  bg.className = 'modal-bg';
  bg.innerHTML = `
    <form class="modal" id="mail-form">
      <h2>Envoyer un email</h2>
      <div class="stack" style="gap:12px">
        <label class="field">Destinataire<input name="to" type="email" required value="${esc(c.email)}"></label>
        <label class="field">Objet<input name="subject" required placeholder="Ex. : Information sur votre dossier"></label>
        <label class="field">Message<textarea name="body" required style="min-height:200px">Bonjour ${esc(c.prenom)},\n\n\n\nBien cordialement,\nLyndia</textarea></label>
      </div>
      <p class="muted small" style="margin:12px 0 0">Le message partira depuis votre adresse Gmail. <b>Démo :</b> aucun email n'est réellement envoyé.</p>
      <div class="modal-actions">
        <button type="button" class="btn" data-close>Annuler</button>
        <button type="submit" class="btn btn-primary">${icon('mail')}Envoyer</button>
      </div>
    </form>`;
  document.body.appendChild(bg);
  const close = () => { bg.remove(); document.removeEventListener('keydown', onKey); };
  const onKey = e => { if (e.key === 'Escape') close(); };
  document.addEventListener('keydown', onKey);
  bg.addEventListener('click', e => { if (e.target === bg || e.target.closest('[data-close]')) close(); });
  $('input[name=subject]', bg).focus();
  $('#mail-form', bg).onsubmit = e => {
    e.preventDefault();
    const to = new FormData(e.target).get('to');
    close();
    toast(`Email envoyé à ${to} (simulation)`);
  };
}

/* ---------- Modale nouveau client ---------- */
function openNewClient() {
  const bg = document.createElement('div');
  bg.className = 'modal-bg';
  bg.innerHTML = `
    <form class="modal" id="new-form">
      <h2>Nouveau client</h2>
      <div class="form-grid">
        <label class="field">Prénom *<input name="prenom" required></label>
        <label class="field">Nom *<input name="nom" required></label>
        <label class="field">Téléphone<input name="tel" type="tel" placeholder="06 00 00 00 00"></label>
        <label class="field">Email<input name="email" type="email" placeholder="nom@exemple.fr"></label>
        <label class="field full">Service
          <select name="service">${SERVICES.map(s => `<option value="${esc(s.name)}">${s.name} — ${euro(s.price)}</option>`).join('')}</select>
        </label>
      </div>
      <div class="modal-actions">
        <button type="button" class="btn" data-close>Annuler</button>
        <button type="submit" class="btn btn-primary">Créer le dossier</button>
      </div>
    </form>`;
  document.body.appendChild(bg);
  const close = () => bg.remove();
  bg.addEventListener('click', e => { if (e.target === bg || e.target.hasAttribute('data-close')) close(); });
  document.addEventListener('keydown', function esc(e) { if (e.key === 'Escape') { close(); document.removeEventListener('keydown', esc); } });
  $('input[name=prenom]', bg).focus();
  $('#new-form', bg).onsubmit = e => {
    e.preventDefault();
    const f = new FormData(e.target);
    const svc = SERVICES.find(s => s.name === f.get('service'));
    const c = {
      id: uid(), token: token(), nom: f.get('nom').trim(), prenom: f.get('prenom').trim(), naissance: '', adresse: '',
      tel: f.get('tel').trim(), email: f.get('email').trim(), service: svc.name, prix: svc.price, encaisse: 0,
      statut: 'Nouveau', piecesRecues: [], rdv: '', createdAt: localISO(new Date()), notes: '', documents: [],
    };
    clients.push(c);
    save();
    close();
    location.hash = `#/clients/${c.id}`;
    toast('Dossier créé');
  };
}

/* ---------- Copie du lien ---------- */
async function copyText(text) {
  try { await navigator.clipboard.writeText(text); return true; }
  catch {
    const ta = document.createElement('textarea');
    ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    const ok = document.execCommand('copy'); ta.remove(); return ok;
  }
}

/* ---------- Événements ---------- */
function bind(parts, params) {
  $('#reset')?.addEventListener('click', resetDemo);
  $$('[data-new]').forEach(b => b.addEventListener('click', openNewClient));

  // Liste clients
  if (parts[0] === 'clients' && !parts[1]) {
    let statut = params.get('statut') || '';
    const q = $('#q');
    const refresh = () => {
      $('#client-table').innerHTML = clientRows(statut, q.value);
      const p = new URLSearchParams();
      if (statut) p.set('statut', statut);
      if (q.value) p.set('q', q.value);
      history.replaceState(null, '', '#/clients' + (p.toString() ? '?' + p : ''));
    };
    q.addEventListener('input', refresh);
    $$('[data-statut]').forEach(b => b.addEventListener('click', () => {
      statut = b.dataset.statut;
      $$('[data-statut]').forEach(x => x.classList.toggle('active', x === b));
      refresh();
    }));
    refresh();
  }

  // Fiche client
  if (parts[0] === 'clients' && parts[1]) {
    const c = getClient(parts[1]);
    if (!c) return;
    const rerender = () => { const y = window.scrollY; render(); window.scrollTo(0, y); };

    $$('[data-field]').forEach(el => {
      const k = el.dataset.field;
      el.addEventListener('input', () => {
        c[k] = el.type === 'number' ? Number(el.value) : el.value;
        if (k === 'service') { const s = SERVICES.find(x => x.name === el.value); if (s) c.prix = s.price; }
        save();
      });
      if (['prix', 'encaisse', 'service', 'nom', 'prenom'].includes(k)) el.addEventListener('change', rerender);
    });
    $$('[data-set-statut]').forEach(b => b.addEventListener('click', () => { c.statut = b.dataset.setStatut; save(); rerender(); }));
    $$('[data-piece]').forEach(cb => cb.addEventListener('change', () => {
      const i = Number(cb.dataset.piece);
      c.piecesRecues = cb.checked ? [...new Set([...c.piecesRecues, i])] : c.piecesRecues.filter(x => x !== i);
      save(); rerender();
    }));
    $('#rdv').addEventListener('change', e => { c.rdv = e.target.value; save(); rerender(); });

    const fi = $('#file-input');
    $('#upload-btn').addEventListener('click', () => fi.click());
    fi.addEventListener('change', () => {
      const type = $('#doc-type').value;
      [...fi.files].forEach(f => c.documents.push({ id: uid(), name: f.name, type, size: f.size, date: localISO(new Date()), source: 'admin' }));
      save(); rerender(); toast('Document(s) ajouté(s)');
    });
    $$('[data-del-doc]').forEach(b => b.addEventListener('click', () => {
      c.documents = c.documents.filter(d => d.id !== b.dataset.delDoc);
      save(); rerender();
    }));
    $('#send-mail').addEventListener('click', () => openMail(c));
    $('#copy-link').addEventListener('click', async () => {
      const ok = await copyText(depotLink(c));
      toast(ok ? 'Lien de dépôt copié ✓' : depotLink(c));
    });
  }
}

/* Synchronise les onglets (ex. : un dépôt depuis la page publique met à jour la fiche) */
window.addEventListener('storage', e => { if (e.key === STORAGE_KEY) { clients = load(); if (!location.hash.startsWith('#/depot')) render(); } });
window.addEventListener('hashchange', render);
render();
