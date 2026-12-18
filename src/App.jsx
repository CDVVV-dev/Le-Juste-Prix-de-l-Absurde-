import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Search, Plus, Users, Clock, CheckCircle2, Eye, EyeOff, Trophy,
  Copy, Check, Flag, ChevronLeft, ChevronRight, Maximize2, X,
  Database, Play, RotateCcw, Volume2, VolumeX, Sparkles, MapPin,
  FastForward, Lock, Layers, ShieldCheck, Heart, Share2, Lightbulb,
  CreditCard, Store, Shuffle, MessageCircle,
} from 'lucide-react';

const MATCH_ROUNDS = 35;
const ROUND_SECONDS = 300;
const FAST_SECONDS = 5;

const CATEGORIES = ['Tous', 'Auto / Moto', 'Tech', 'Immobilier', 'Mobilier', 'Mode', 'Insolite'];
const AVATARS = ['🐍', '🦊', '⚡', '🎯', '🛠️', '📦', '🔥', '👑'];

function hashString(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function makeListingPhoto(item, angleIdx = 0) {
  const seed = hashString(`${item.id}-${item.title}-${angleIdx}`);
  const palettes = [
    ['#1C1917', '#EC5A13', '#F59E0B', '#FED7AA'],
    ['#0F172A', '#0284C7', '#38BDF8', '#BAE6FD'],
    ['#18181B', '#7C3AED', '#FACC15', '#FEF08A'],
    ['#132A1E', '#16A34A', '#F59E0B', '#BBF7D0'],
    ['#2A141A', '#E11D48', '#FB923C', '#FECDD3'],
  ];
  const [bg, primary, secondary, soft] = palettes[seed % palettes.length];
  const angles = [
    { label: 'PHOTO 1/3 · VUE PRINCIPALE', dx: 640, dy: 140, r: 210, stripe: 0 },
    { label: 'PHOTO 2/3 · DÉTAIL & ÉTAT', dx: 210, dy: 190, r: 165, stripe: 120 },
    { label: 'PHOTO 3/3 · FICHE & CONTEXTE', dx: 710, dy: 430, r: 240, stripe: 240 },
  ];
  const ang = angles[angleIdx % angles.length];
  const esc = (s) => String(s || '').replace(/[<>&"]/g, '');
  const title = esc(item.title).slice(0, 56);
  const sub = esc((item.clues && item.clues[angleIdx]) || item.sellerNote).slice(0, 74);
  const specText = esc((item.specs || []).join(' · '));
  const platformLabel = item.platform === 'marketplace' ? 'FACEBOOK MARKETPLACE' : 'LEBONCOIN';

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="960" height="640" viewBox="0 0 960 640">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${bg}"/>
        <stop offset="100%" stop-color="#09090B"/>
      </linearGradient>
    </defs>
    <rect width="960" height="640" fill="url(#bg)"/>
    <g opacity="0.14">
      <line x1="${-200 + ang.stripe}" y1="0" x2="${320 + ang.stripe}" y2="640" stroke="${secondary}" stroke-width="46"/>
      <line x1="${120 + ang.stripe}" y1="0" x2="${640 + ang.stripe}" y2="640" stroke="${primary}" stroke-width="24"/>
    </g>
    <circle cx="${ang.dx}" cy="${ang.dy}" r="${ang.r}" fill="${primary}" opacity="0.22"/>
    <circle cx="${960 - ang.dx * 0.6}" cy="${640 - ang.dy * 0.5}" r="110" fill="${secondary}" opacity="0.14"/>
    <rect x="44" y="38" width="230" height="38" rx="8" fill="${item.platform === 'marketplace' ? '#1877F2' : '#EC5A13'}"/>
    <text x="159" y="63" text-anchor="middle" fill="#fff" font-family="Arial,sans-serif" font-size="14" font-weight="900">${platformLabel}</text>
    <rect x="288" y="38" width="265" height="38" rx="8" fill="#ffffff18" stroke="#ffffff36"/>
    <text x="420" y="63" text-anchor="middle" fill="${soft}" font-family="Arial,sans-serif" font-size="13" font-weight="800">${ang.label}</text>
    <rect x="44" y="138" width="872" height="260" rx="22" fill="#00000044" stroke="#ffffff20"/>
    <text x="80" y="205" fill="${secondary}" font-family="Arial,sans-serif" font-size="16" font-weight="800" letter-spacing="2">${esc(item.category).toUpperCase()} · ${esc(item.city).toUpperCase()}</text>
    <text x="80" y="268" fill="#ffffff" font-family="Arial,sans-serif" font-size="34" font-weight="900">${title}</text>
    <text x="80" y="330" fill="${soft}" font-family="Arial,sans-serif" font-size="22" font-weight="600">${sub}</text>
    <rect x="44" y="546" width="872" height="54" rx="12" fill="#ffffff12"/>
    <text x="68" y="580" fill="#ffffffd9" font-family="monospace" font-size="18" font-weight="700">${specText}</text>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

const RAW_ITEMS = [
  ['lbc-01', 'leboncoin', 'Renault Clio 3 1.5 dCi 85ch — CT ok du mois dernier, rayures portière', 'Auto / Moto', 'Arras (62000)', 4200, 'Distribution faite à 160 000 km. Roule tous les jours, clim à recharger.', ['Crit’Air 2, 5 portes', 'Pneus avant neufs de cet hiver', 'Petit poc aile arrière droite'], ['Diesel', '198 400 km', '5 portes']],
  ['lbc-02', 'marketplace', 'BMW Série 3 E46 320d reprog stage 1 — papiers en règle', 'Auto / Moto', 'Lille (59000)', 6800, 'Ligne inox, jantes 18 pouces. Temps de chauffe respecté, pas sérieux s’abstenir.', ['Cote E46 propre en hausse', 'Facture embrayage + volant moteur', 'Voyant airbag allumé (natte)'], ['Diesel', '246 000 km', 'Boîte 6']],
  ['lbc-03', 'leboncoin', 'Yamaha MT-07 2019 bridée A2 — ligne complète Akrapovič', 'Auto / Moto', 'Reims (51100)', 5950, 'Révision des 20 000 km chez concessionnaire. Dort au garage.', ['Ligne homologuée seule ≈ 900 €', 'Selle confort + leviers courts', '2 clés + carnet Yamaha'], ['A2', '21 300 km', 'ABS']],
  ['lbc-04', 'marketplace', 'Peugeot 206 RC 2.0 177ch — sortie circuit uniquement', 'Auto / Moto', 'Rouen (76000)', 9400, 'Vidange Motul 300V, baquets. Pas de CT valide car sans cata.', ['Série numérotée rare', 'Catalyseur d’origine fourni', 'Carrosserie saine sans rouille'], ['Essence', '162 000 km', 'Sport']],
  ['lbc-05', 'leboncoin', 'Scooter Honda Forza 125 — top case + tablier hiver', 'Auto / Moto', 'Nantes (44000)', 3350, 'Première main, carnet complet. Quelques frottements sur le garde-boue.', ['Modèle 2021', 'Bulle électrique ok', 'Révision faite il y a 1 200 km'], ['125 cm³', '19 800 km', 'Smart Key']],
  ['lbc-06', 'marketplace', 'Golf 4 TDI 130 Match II — increvable, joint de coffre neuf', 'Auto / Moto', 'Lens (62300)', 3900, 'Je connais la valeur de ces modèles. Turbo siffle un peu à froid.', ['Intérieur cuir chauffant', 'Attelage démontable', 'Léger point de rouille bas de caisse'], ['TDI 130', '289 000 km', 'Cuir']],
  ['lbc-07', 'leboncoin', 'PC Gamer Ryzen 7 5800X3D + RTX 3080 10Go + 32Go DDR4', 'Tech', 'Lyon (69003)', 1080, 'Pâte thermique changée, tourne nickel sur Warzone et Cyberpunk. Facture dispo.', ['Alim 850W Gold modulaire', 'Boîtier airflow + 6 ventilos', 'Vendu sans écran'], ['RTX 3080', '32 Go RAM', 'NVMe 1To']],
  ['lbc-08', 'marketplace', 'iPhone 15 Pro 256Go Titane Naturel — batterie 87%', 'Tech', 'Bordeaux (33000)', 760, 'Micro-rayure invisible sous verre trempé. Vendu avec câble USB-C.', ['Face ID et True Tone ok', 'Coque MagSafe offerte', 'Légère marque sur le coin bas'], ['256 Go', 'Débloqué', 'Sans boîte']],
  ['lbc-09', 'leboncoin', 'Setup simracing complet : base DD + volant GT + pédalier load cell', 'Tech', 'Strasbourg (67000)', 890, 'Remise en main propre uniquement vu le poids. Châssis alu inclus.', ['Couple 8 Nm', 'Compatible PC / PS5', 'Arrêt d’urgence fourni'], ['Direct Drive', 'PC / PS5', 'Complet']],
  ['lbc-10', 'marketplace', 'MacBook Pro M2 16 Go / 512 Go — très bon état', 'Tech', 'Toulouse (31000)', 1190, 'Cycles batterie : 112. Utilisé pour montage vidéo léger.', ['Clavier AZERTY rétroéclairé', 'Chargeur MagSafe 67W inclus', 'iCloud déconnecté'], ['Apple M2', '512 Go', '14 pouces']],
  ['lbc-11', 'leboncoin', 'Écran OLED 27" 240Hz QHD — 0 pixel mort', 'Tech', 'Nice (06000)', 540, 'Parfait pour FPS compétitifs. Pied d’origine jamais utilisé.', ['HDMI 2.1 + DisplayPort 1.4', 'Dalle mate anti-reflet', 'Bras articulé non inclus'], ['OLED', '240 Hz', '1440p']],
  ['lbc-12', 'marketplace', 'PS5 Slim Lecteur + 2 manettes DualSense + 4 jeux', 'Tech', 'Marseille (13008)', 430, 'Fonctionne parfaitement, ventilateur silencieux. Pas d’envoi.', ['Aucun drift sur les sticks', 'Câble HDMI 2.1 fourni', 'Socle vertical absent'], ['1 To', '2 pads', 'Occasion']],
  ['lbc-13', 'leboncoin', 'Chambre de bonne 8,5 m² rénovée — WC sur le palier', 'Immobilier', 'Paris 9e (75009)', 118000, 'Idéal pied-à-terre ou investisseur. Luminosité correcte l’après-midi.', ['≈ 13 800 € / m²', 'Point d’eau privatif', 'Faibles charges de copro'], ['8,5 m²', '6e étage', 'Sans asc.']],
  ['lbc-14', 'marketplace', 'Studio 21 m² meublé — vue directe périphérique', 'Immobilier', 'Montreuil (93100)', 149000, 'Proche métro ligne 9. Double vitrage posé en 2023.', ['Louable 680 € CC / mois', 'Cave incluse', 'DPE E'], ['21 m²', 'Balcon', 'Charges 95€']],
  ['lbc-15', 'leboncoin', 'Garage fermé 14 m² — électricité + prise renforcée', 'Immobilier', 'Lille (59800)', 34000, 'Porte basculante sécurisée. Copropriété calme.', ['Compteur divisionnaire', 'Accès badge 24/7', 'Très demandé dans le quartier'], ['14 m²', 'Box fermé', 'Résidentiel']],
  ['lbc-16', 'leboncoin', 'T2 38 m² rez-de-chaussée — humidité à traiter', 'Immobilier', 'Le Havre (76600)', 79000, 'Beau potentiel après travaux, cave saine.', ['VMC à remplacer', 'Cuisine équipée ancienne', 'Proche gare'], ['38 m²', 'RDC', 'Travaux']],
  ['lbc-17', 'marketplace', 'Terrain constructible 420 m² viabilisé en bordure', 'Immobilier', 'Arras (62000)', 68000, 'Bornage fait, libre constructeur.', ['Façade 16 m', 'Eau + élec en limite', 'Zone calme'], ['420 m²', 'Viabilisé', 'CU ok']],
  ['lbc-18', 'leboncoin', 'Canapé d’angle convertible tissu gris — 1 accroc coin droit', 'Mobilier', 'Béthune (62400)', 320, 'Déhoussable et lavé. Coffre de rangement dessous.', ['Couchage 140x200', 'Acheté 999 € neuf', '2 modules à porter'], ['4 places', 'Coffre', 'À démonter']],
  ['lbc-19', 'marketplace', 'Bureau gamer angle bois massif + caisson 3 tiroirs', 'Mobilier', 'Amiens (80000)', 190, 'Très stable, passe-câbles intégré. Prévoir camionnette.', ['Épaisseur plateau 3,8 cm', 'Aucune rayure majeure', 'Visserie complète'], ['160 cm', 'Bois', 'Occasion']],
  ['lbc-20', 'leboncoin', 'Table basse en racine de teck — pièce unique', 'Mobilier', 'Aix-en-Provence (13100)', 650, 'Plateau verre trempé épais. Très lourde (environ 75 kg).', ['Importation artisanale', 'Verre sans éclat', 'Idéal salon spacieux'], ['Teck', 'Lourd', 'Artisanal']],
  ['lbc-21', 'marketplace', 'Fauteuil de bureau ergonomique mesh — vérin un peu mou', 'Mobilier', 'Grenoble (38000)', 145, 'Accoudoirs 4D et appui-tête réglable.', ['Vérin de rechange ≈ 25 €', 'Tissu respirant propre', 'Roulettes silicone'], ['Mesh', 'Réglable', 'Occasion']],
  ['lbc-22', 'leboncoin', 'Bibliothèque modulaire blanche — manque 2 chevilles', 'Mobilier', 'Dijon (21000)', 65, 'À venir chercher montée au 2e étage.', ['Style scandinave', 'Petite marque intérieure', 'Planche du bas ok'], ['180 cm', 'Blanc', 'Bon état']],
  ['lbc-23', 'leboncoin', 'Veste Carhartt Detroit OG — patine naturelle, taille L', 'Mode', 'Paris 11e (75011)', 185, 'Col velours nickel, fermeture YKK fluide. Authentique.', ['Toile duck épaisse', 'Pas de trou aux poignets', 'Cote vintage recherchée'], ['Taille L', 'Canvas', 'Vintage']],
  ['lbc-24', 'marketplace', 'Jordan 4 Retro Military Black 43 — portées 3 fois', 'Mode', 'Lyon (69002)', 230, 'Boîte un peu abîmée dans le placard, semelles propres.', ['Facture boutique fournie', 'Lacets d’origine', 'Légers plis de marche'], ['43 EU', 'Avec boîte', 'TBE']],
  ['lbc-25', 'leboncoin', 'Blouson cuir véritable motard années 90 — doublure amovible', 'Mode', 'Brest (29200)', 130, 'Odeur de cave légère, à aérer. Zip principal ok.', ['Cuir épais souple', 'Coques absentes', 'Coupe courte'], ['Cuir', 'Taille M', 'Rétro']],
  ['lbc-26', 'marketplace', 'Lot 6 sweats zippés sans marque — idéal flocage', 'Mode', 'Tourcoing (59200)', 55, 'Tailles mélangées M et L. Jamais portés.', ['≈ 9 € pièce', 'Molleton 320 g/m²', 'Sous film'], ['Lot x6', 'Coton', 'Neuf']],
  ['lbc-27', 'leboncoin', 'Sacoche bandoulière cuir grainé — fermoir aimanté', 'Mode', 'Rennes (35000)', 48, 'Format tablette 11 pouces.', ['Sangle réglable', 'Coutures propres', 'Couture poche avant fine'], ['Cuir', 'Noir', 'Compact']],
  ['lbc-28', 'leboncoin', 'Lot 18 câbles HDMI, VGA, péritel + multiprise 1998', 'Insolite', 'Douai (59500)', 35, 'Je ne sais plus ce qui marche mais tout est dans le carton.', ['Vente en lot', 'Pour bricoleur / récup', 'Carton lourd 6 kg'], ['Lot', 'Rétro', 'En vrac']],
  ['lbc-29', 'marketplace', 'Distributeur automatique en fonte — pièce déco', 'Insolite', 'Metz (57000)', 290, 'Fonctionne avec pièces anciennes. Clé perdue.', ['Objet de vitrine', 'Patine d’origine', 'Pas d’envoi postal'], ['Fonte', 'Déco', 'Collector']],
  ['lbc-30', 'leboncoin', 'Caméra DV Sony 2004 + 6 cassettes vierges — effet VHS', 'Insolite', 'Montpellier (34000)', 160, 'Chargeur inclus, batterie tient 20 min.', ['Zoom optique ok', 'Câble FireWire non fourni', 'Tendance TikTok / clip'], ['MiniDV', 'Rétro', 'Clip']],
  ['lbc-31', 'marketplace', 'Enseigne lumineuse néon « BAR » — un coin fissuré', 'Insolite', 'Clermont-Ferrand (63000)', 115, 'S’allume bien, transfo fourni.', ['Fixation murale incluse', '12V silencieux', 'Idéal studio / garage'], ['LED/Néon', 'Murale', 'Ambiance']],
  ['lbc-32', 'leboncoin', 'Lot 40 figurines diverses + 2 manettes Dreamcast HS', 'Insolite', 'Nancy (54000)', 95, 'Vendu en l’état pour pièces ou custom.', ['Mélange PVC / résine', 'VMU absent', 'Débarras complet'], ['Lot', 'Pièces', 'Débarras']],
  ['lbc-33', 'marketplace', 'Machine à barbe à papa foraine — cuve inox', 'Insolite', 'Cambrai (59400)', 210, 'Testée sur sucre classique, chauffe vite.', ['Diamètre cuve 50 cm', 'Couvercle anti-projection', 'Anniversaire / asso'], ['230V', 'Événement', 'Occasion']],
  ['lbc-34', 'leboncoin', 'Rack serveur 12U vide + tiroir coulissant', 'Insolite', 'Valenciennes (59300)', 120, 'Quelques vis manquantes, structure saine.', ['Porte vitrée fumée', 'Roulettes bloquantes', 'Homelab / baie réseau'], ['12U', 'Métal', 'Réseau']],
  ['lbc-35', 'marketplace', 'Tapis roulant pliable — afficheur rétroéclairé HS', 'Insolite', 'Calais (62100)', 140, 'Le moteur tourne toujours, vitesse réglable au bouton.', ['Bande propre', 'Vérin hydraulique ok', 'À retirer au RDC'], ['Fitness', 'Pliable', 'À réviser']],
];

const SEED_LISTINGS = RAW_ITEMS.map(([id, platform, title, category, city, price, sellerNote, clues, specs]) => {
  const item = { id, platform, title, category, city, price, sellerNote, clues, specs };
  return {
    ...item,
    photos: [
      makeListingPhoto(item, 0),
      makeListingPhoto(item, 1),
      makeListingPhoto(item, 2),
    ],
  };
});

function playBeep(freq = 660, duration = 0.14, type = 'sine', volume = 0.08) {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(volume, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration);
    setTimeout(() => ctx.close(), 350);
  } catch {}
}

function playCardFlick() { playBeep(920 + Math.random() * 340, 0.035, 'triangle', 0.045); }
function playLockSound() { playBeep(440, 0.08, 'triangle', 0.1); setTimeout(() => playBeep(880, 0.16, 'sine', 0.11), 70); }
function playSwipeSound() { playBeep(260, 0.09, 'sawtooth', 0.045); setTimeout(() => playBeep(520, 0.12, 'triangle', 0.06), 60); }
function playRevealFanfare() {
  playBeep(523.25, 0.12, 'triangle', 0.09);
  setTimeout(() => playBeep(659.25, 0.12, 'triangle', 0.09), 90);
  setTimeout(() => playBeep(783.99, 0.18, 'triangle', 0.1), 180);
  setTimeout(() => playBeep(1046.5, 0.32, 'sine', 0.11), 280);
}

function formatEuro(val) {
  return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(Number(val) || 0);
}

function formatClock(sec) {
  const s = Math.max(0, sec);
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

function computeRoundScore(guess, realPrice) {
  if (!realPrice || realPrice <= 0) return 0;
  const diffRatio = Math.abs(guess - realPrice) / realPrice;
  if (diffRatio === 0) return 1250;
  return Math.round(Math.pow(Math.max(0, 1 - diffRatio), 1.35) * 1000);
}

function generateRoomCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = '';
  for (let i = 0; i < 5; i++) out += chars[Math.floor(Math.random() * chars.length)];
  return out;
}

function cryptoRand() {
  if (window.crypto?.getRandomValues) {
    const arr = new Uint32Array(1);
    window.crypto.getRandomValues(arr);
    return arr[0] / 4294967296;
  }
  return Math.random();
}

function pickRandomDeck(pool, count = MATCH_ROUNDS, excludeIds = new Set()) {
  if (!pool.length) return [];
  const fresh = pool.filter((x) => !excludeIds.has(x.id));
  const base = fresh.length >= Math.min(pool.length, 8) ? [...fresh] : [...pool];
  for (let i = base.length - 1; i > 0; i--) {
    const j = Math.floor(cryptoRand() * (i + 1));
    [base[i], base[j]] = [base[j], base[i]];
  }
  const extended = [...base];
  while (extended.length < count) {
    const src = pool[Math.floor(cryptoRand() * pool.length)];
    extended.push({ ...src, id: `${src.id}-run-${Date.now().toString(36)}-${extended.length}` });
  }
  return extended.slice(0, count);
}

export default function App() {
  const [profile, setProfile] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('cdv_profile') || 'null');
      if (saved?.name && saved?.code) return saved;
    } catch {}
    return { name: 'Cody', avatar: '🐍', code: String(Math.floor(1000 + Math.random() * 9000)) };
  });

  const [customListings, setCustomListings] = useState(() => {
    try { return JSON.parse(localStorage.getItem('cdv_custom_listings') || '[]'); } catch { return []; }
  });

  const [screen, setScreen] = useState('LOBBY');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [roomCode, setRoomCode] = useState('LIVE01');
  const [joinInput, setJoinInput] = useState('');
  const [lastDeckIds, setLastDeckIds] = useState(() => new Set());
  const [roomData, setRoomData] = useState(() => ({
    code: 'LIVE01',
    status: 'LOBBY',
    roundIndex: 0,
    roundStartedAt: Date.now(),
    deck: pickRandomDeck(SEED_LISTINGS, MATCH_ROUNDS),
    players: { 'Cody#1000': { name: 'Cody', avatar: '🐍', code: '1000', score: 0 } },
    guesses: {},
    revealed: {},
  }));

  const [statusMsg, setStatusMsg] = useState('');
  const [copiedCode, setCopiedCode] = useState(false);
  const [favoriteIds, setFavoriteIds] = useState({});
  const [guessInput, setGuessInput] = useState('');
  const [hideNote, setHideNote] = useState(false);
  const [showClues, setShowClues] = useState(true);
  const [blurTrapPhoto, setBlurTrapPhoto] = useState(false);
  const [photoIdx, setPhotoIdx] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(ROUND_SECONDS);
  const [localRevealed, setLocalRevealed] = useState(false);
  const fastTriggeredRef = useRef(false);
  const revealFnRef = useRef(null);

  const [shuffleOverlay, setShuffleOverlay] = useState(null);
  const shuffleTimersRef = useRef([]);
  const [lockBanner, setLockBanner] = useState(false);
  const [roundTransition, setRoundTransition] = useState(null);
  const prevRoundRef = useRef(null);

  const [revealStage, setRevealStage] = useState(0);
  const [rollingPrice, setRollingPrice] = useState(0);
  const [animatedPoints, setAnimatedPoints] = useState({});
  const revealTimersRef = useRef([]);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Tous');
  const [newListing, setNewListing] = useState({
    platform: 'leboncoin',
    title: '',
    category: 'Auto / Moto',
    city: 'Arras (62000)',
    price: '',
    sellerNote: '',
    cluesText: '',
  });

  const allListingsPool = useMemo(() => [...customListings, ...SEED_LISTINGS], [customListings]);
  const playerKey = `${profile.name.trim() || 'Joueur'}#${profile.code}`;

  useEffect(() => {
    setRoomData((prev) => {
      const players = { ...(prev?.players || {}) };
      if (!players[playerKey]) players[playerKey] = { name: profile.name, avatar: profile.avatar, code: profile.code, score: 0 };
      return { ...prev, players };
    });
  }, [playerKey, profile.name, profile.avatar, profile.code]);

  const saveProfile = (next) => {
    setProfile(next);
    try { localStorage.setItem('cdv_profile', JSON.stringify(next)); } catch {}
  };

  const currentRoundIdx = roomData?.roundIndex ?? 0;
  const deck = roomData?.deck?.length ? roomData.deck : SEED_LISTINGS;
  const currentListing = deck[currentRoundIdx] || allListingsPool[0];
  const players = roomData?.players || {};
  const playerEntries = Object.entries(players);
  const roundGuesses = roomData?.guesses?.[currentRoundIdx] || {};
  const isRevealed = Boolean(roomData?.revealed?.[currentRoundIdx]) || localRevealed;
  const myGuessState = roundGuesses[playerKey];
  const totalRounds = deck.length || MATCH_ROUNDS;
  const bothLocked = playerEntries.length >= 2 && playerEntries.every(([key]) => Boolean(roundGuesses[key]?.locked));

  const clearShuffleTimers = () => { shuffleTimersRef.current.forEach((id) => { clearInterval(id); clearTimeout(id); }); shuffleTimersRef.current = []; };
  const clearRevealTimers = () => { revealTimersRef.current.forEach((id) => { clearInterval(id); clearTimeout(id); }); revealTimersRef.current = []; };

  const triggerDeckShuffleIntro = (count = MATCH_ROUNDS) => {
    clearShuffleTimers();
    setShuffleOverlay({ drawn: 1, total: count, phase: 'shuffle', label: 'MÉLANGE' });
    const shuffleInterval = setInterval(() => {
      if (soundEnabled) playCardFlick();
      setShuffleOverlay((prev) => (!prev || prev.phase !== 'shuffle' ? prev : { ...prev, drawn: Math.min(count, prev.drawn + 3) }));
    }, 60);
    shuffleTimersRef.current.push(shuffleInterval);

    const tCountdown = setTimeout(() => {
      clearInterval(shuffleInterval);
      const steps = [
        { label: '3', freq: 520, delay: 0 },
        { label: '2', freq: 620, delay: 360 },
        { label: '1', freq: 740, delay: 720 },
        { label: 'LIVE', freq: 1040, delay: 1080 },
      ];
      steps.forEach((s) => {
        const id = setTimeout(() => {
          setShuffleOverlay({ drawn: count, total: count, phase: 'countdown', label: s.label });
          if (soundEnabled) playBeep(s.freq, 0.12, 'triangle', 0.1);
        }, s.delay);
        shuffleTimersRef.current.push(id);
      });
      shuffleTimersRef.current.push(setTimeout(() => setShuffleOverlay(null), 1520));
    }, 1200);
    shuffleTimersRef.current.push(tCountdown);
  };

  const startRevealSequence = (realPrice, guessesMap, entries) => {
    clearRevealTimers();
    setRevealStage(1);
    setRollingPrice(0);
    setAnimatedPoints({});
    const targetPoints = {};
    entries.forEach(([key]) => {
      const g = guessesMap[key]?.value;
      targetPoints[key] = typeof g === 'number' ? computeRoundScore(g, realPrice) : 0;
    });

    revealTimersRef.current.push(setTimeout(() => {
      setRevealStage(2);
      const rollInterval = setInterval(() => {
        setRollingPrice(Math.round(cryptoRand() * Math.max(250, realPrice * 1.9)));
        if (soundEnabled) playBeep(320 + Math.random() * 260, 0.04, 'square', 0.03);
      }, 50);
      revealTimersRef.current.push(rollInterval);

      revealTimersRef.current.push(setTimeout(() => {
        clearInterval(rollInterval);
        setRollingPrice(realPrice);
        setRevealStage(3);
        if (soundEnabled) playRevealFanfare();

        const startTime = performance.now();
        const animFrame = setInterval(() => {
          const progress = Math.min(1, (performance.now() - startTime) / 1100);
          const eased = 1 - Math.pow(1 - progress, 3);
          const nextPts = {};
          Object.entries(targetPoints).forEach(([k, target]) => { nextPts[k] = Math.round(target * eased); });
          setAnimatedPoints(nextPts);
          if (progress >= 1) { clearInterval(animFrame); setRevealStage(4); }
        }, 24);
        revealTimersRef.current.push(animFrame);
      }, 1050));
    }, 550));
  };

  const skipRevealAnimation = () => {
    clearRevealTimers();
    const realPrice = currentListing?.price || 0;
    setRollingPrice(realPrice);
    const finalPts = {};
    playerEntries.forEach(([key]) => {
      const g = roundGuesses[key]?.value;
      finalPts[key] = typeof g === 'number' ? computeRoundScore(g, realPrice) : 0;
    });
    setAnimatedPoints(finalPts);
    setRevealStage(4);
  };

  const revealCurrentRound = () => {
    setLocalRevealed(true);
    const realPrice = currentListing?.price || 1;
    const latestGuesses = roomData?.guesses?.[currentRoundIdx] || {};
    const entries = Object.entries(roomData?.players || {});
    startRevealSequence(realPrice, latestGuesses, entries);

    const nextPlayers = { ...(roomData?.players || {}) };
    Object.keys(nextPlayers).forEach((key) => {
      const g = latestGuesses[key]?.value;
      if (typeof g === 'number') nextPlayers[key] = { ...nextPlayers[key], score: (nextPlayers[key].score || 0) + computeRoundScore(g, realPrice) };
    });

    setRoomData((prev) => ({ ...(prev || {}), players: nextPlayers, revealed: { ...(prev?.revealed || {}), [currentRoundIdx]: true } }));
  };

  revealFnRef.current = revealCurrentRound;

  useEffect(() => {
    if (screen === 'GAME' && prevRoundRef.current !== null && prevRoundRef.current !== currentRoundIdx) {
      const nextItem = deck[currentRoundIdx] || allListingsPool[0];
      setRoundTransition({ round: currentRoundIdx + 1, category: nextItem?.category || 'Annonce', title: nextItem?.title || '' });
      if (soundEnabled) playSwipeSound();
      const t = setTimeout(() => setRoundTransition(null), 820);
      return () => clearTimeout(t);
    }
    prevRoundRef.current = currentRoundIdx;
  }, [currentRoundIdx, screen, deck, allListingsPool, soundEnabled]);

  useEffect(() => {
    clearRevealTimers();
    setPhotoIdx(0);
    setGuessInput('');
    setLocalRevealed(false);
    setRevealStage(0);
    setLockBanner(false);
    fastTriggeredRef.current = false;
    setSecondsLeft(ROUND_SECONDS);
  }, [currentRoundIdx, roomData?.roundStartedAt]);

  useEffect(() => () => { clearRevealTimers(); clearShuffleTimers(); }, []);

  useEffect(() => {
    if (screen !== 'GAME' || isRevealed || shuffleOverlay) return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) { clearInterval(timer); revealFnRef.current?.(); return 0; }
        if (prev <= 5 && soundEnabled) playBeep(560 + (6 - prev) * 90, 0.09, 'sine');
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [screen, isRevealed, Boolean(shuffleOverlay), soundEnabled]);

  useEffect(() => {
    if (screen !== 'GAME' || isRevealed || shuffleOverlay) return;
    if (bothLocked && !fastTriggeredRef.current && secondsLeft > FAST_SECONDS) {
      fastTriggeredRef.current = true;
      if (soundEnabled) playBeep(880, 0.18, 'triangle');
      setSecondsLeft(FAST_SECONDS);
    }
  }, [bothLocked, screen, isRevealed, Boolean(shuffleOverlay), secondsLeft, soundEnabled]);

  const shufflePoolNow = () => {
    const nextDeck = pickRandomDeck(allListingsPool, MATCH_ROUNDS, lastDeckIds);
    setLastDeckIds(new Set(nextDeck.slice(0, 18).map((x) => x.id)));
    setRoomData((prev) => ({ ...(prev || {}), deck: nextDeck, roundIndex: 0, guesses: {}, revealed: {} }));
    setStatusMsg('Nouveau tirage mélangé.');
    if (soundEnabled) playCardFlick();
  };

  const createRoom = () => {
    const code = generateRoomCode();
    setRoomCode(code);
    setRoomData({
      code, status: 'LOBBY', roundIndex: 0, roundStartedAt: Date.now(),
      deck: pickRandomDeck(allListingsPool, MATCH_ROUNDS, lastDeckIds),
      players: { [playerKey]: { name: profile.name, avatar: profile.avatar, code: profile.code, score: 0 } },
      guesses: {}, revealed: {},
    });
    setStatusMsg(`Salon ${code} prêt.`);
  };

  const joinRoom = () => {
    const code = (joinInput.trim() || generateRoomCode()).toUpperCase();
    setRoomCode(code);
    setStatusMsg(`Salon ${code} actif.`);
  };

  const startMatch = () => {
    const nextDeck = pickRandomDeck(allListingsPool, MATCH_ROUNDS, lastDeckIds);
    setLastDeckIds(new Set(nextDeck.slice(0, 18).map((x) => x.id)));
    prevRoundRef.current = 0;
    setRoomData((prev) => ({
      ...(prev || {}), status: 'PLAYING', roundIndex: 0, roundStartedAt: Date.now(),
      deck: nextDeck, guesses: {}, revealed: {},
    }));
    setScreen('GAME');
    triggerDeckShuffleIntro(nextDeck.length || MATCH_ROUNDS);
  };

  const handleLockPrice = (e) => {
    e.preventDefault();
    const numeric = Number(String(guessInput).replace(/\s/g, '').replace(',', '.'));
    if (!Number.isFinite(numeric) || numeric < 0) return;
    setLockBanner(true);
    if (soundEnabled) playLockSound();
    setTimeout(() => setLockBanner(false), 1100);
    setRoomData((prev) => ({
      ...(prev || {}),
      guesses: { ...(prev?.guesses || {}), [currentRoundIdx]: { ...roundGuesses, [playerKey]: { value: numeric, locked: true } } },
    }));
  };

  const handleNextRound = () => {
    clearRevealTimers();
    const nextIdx = currentRoundIdx + 1;
    if (nextIdx >= totalRounds) { setScreen('PODIUM'); return; }
    setRoomData((prev) => ({ ...(prev || {}), roundIndex: nextIdx, roundStartedAt: Date.now() }));
  };

  const copyCode = () => {
    navigator.clipboard?.writeText(roomCode).catch(() => {});
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 1500);
  };

  const addCustomListing = (e) => {
    e.preventDefault();
    const priceNum = Number(newListing.price);
    const clues = newListing.cluesText.split('\n').map((s) => s.trim()).filter(Boolean);
    if (!newListing.title.trim() || !Number.isFinite(priceNum) || priceNum <= 0) return;

    const base = {
      id: `custom-${Date.now()}`,
      platform: newListing.platform,
      title: newListing.title.trim(),
      category: newListing.category,
      city: newListing.city.trim() || 'France',
      price: priceNum,
      sellerNote: newListing.sellerNote.trim() || 'Annonce ajoutée manuellement.',
      clues: clues.length ? clues : ['Indice ajouté par l’équipe'],
      specs: ['Ajout manuel', 'Mode Absurde'],
    };
    const item = { ...base, photos: [makeListingPhoto(base, 0), makeListingPhoto(base, 1), makeListingPhoto(base, 2)] };

    const next = [item, ...customListings];
    setCustomListings(next);
    try { localStorage.setItem('cdv_custom_listings', JSON.stringify(next)); } catch {}
    setNewListing({ platform: 'leboncoin', title: '', category: 'Auto / Moto', city: 'Arras (62000)', price: '', sellerNote: '', cluesText: '' });
    setStatusMsg('Annonce ajoutée avec 3 visuels uniques.');
  };

  const filteredCatalog = useMemo(() => {
    return allListingsPool.filter((item) => {
      const matchCat = selectedCategory === 'Tous' || item.category === selectedCategory;
      const q = searchQuery.trim().toLowerCase();
      return matchCat && (!q || item.title.toLowerCase().includes(q) || item.city.toLowerCase().includes(q) || item.sellerNote.toLowerCase().includes(q));
    });
  }, [allListingsPool, selectedCategory, searchQuery]);

  const currentPhotos = currentListing?.photos || [];

  return (
    <div className="lbc-app">
      <style>{`
        .lbc-app { min-height: 100vh; background: #f4f5f7; color: #1a1918; font-family: Inter, system-ui, -apple-system, sans-serif; }
        .lbc-topbar { position: sticky; top: 0; z-index: 30; background: #ffffff; border-bottom: 1px solid #e6e7eb; box-shadow: 0 4px 20px rgba(0,0,0,0.04); }
        .lbc-topbar-inner { max-width: 1220px; margin: 0 auto; padding: 0 16px; height: 68px; display: flex; align-items: center; justify-content: space-between; gap: 12px; }
        .lbc-brand { display: flex; align-items: center; gap: 10px; background: none; border: none; cursor: pointer; padding: 0; }
        .lbc-logo { background: #ec5a13; color: #fff; font-weight: 900; font-size: 20px; letter-spacing: -0.03em; padding: 6px 12px; border-radius: 10px; }
        .lbc-studio-pill { background: #141418; color: #fbbf24; font-size: 11px; font-weight: 800; padding: 4px 9px; border-radius: 999px; letter-spacing: 0.06em; text-transform: uppercase; }
        .lbc-actions { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
        .lbc-btn-ghost { display: inline-flex; align-items: center; gap: 6px; padding: 8px 12px; border-radius: 10px; border: 1px solid #dcdde2; background: #fff; color: #1a1918; font-size: 13px; font-weight: 600; cursor: pointer; transition: all .15s ease; }
        .lbc-btn-ghost:hover { border-color: #ec5a13; color: #ec5a13; }
        .lbc-main { max-width: 1220px; margin: 0 auto; padding: 20px 16px 48px; }
        .lbc-grid-2 { display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); gap: 20px; }
        .lbc-col-7 { grid-column: span 7 / span 7; }
        .lbc-col-5 { grid-column: span 5 / span 5; }
        @media (max-width: 960px) { .lbc-col-7, .lbc-col-5 { grid-column: span 12 / span 12; } }
        .lbc-card { background: #fff; border: 1px solid #e6e7eb; border-radius: 16px; box-shadow: 0 10px 30px rgba(15, 23, 42, 0.05); overflow: hidden; }
        .lbc-card-pad { padding: 20px; }
        .lbc-gallery { position: relative; aspect-ratio: 16/10; background: #111; overflow: hidden; }
        .lbc-gallery img { width: 100%; height: 100%; object-fit: cover; transition: transform .35s ease, filter .25s ease; }
        .lbc-thumbs { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; padding: 10px 14px; background: #fafafa; border-top: 1px solid #ececef; }
        .lbc-thumb { border: 2px solid transparent; border-radius: 10px; overflow: hidden; padding: 0; background: #111; cursor: pointer; aspect-ratio: 16/9; }
        .lbc-thumb.active { border-color: #ec5a13; }
        .lbc-thumb img { width: 100%; height: 100%; object-fit: cover; display: block; }
        .lbc-blur { filter: blur(18px); transform: scale(1.08); }
        .lbc-price-box { background: linear-gradient(135deg, #121216 0%, #231b16 100%); color: #fff; border-radius: 16px; padding: 18px 20px; display: flex; align-items: center; justify-content: space-between; border: 1px solid rgba(236,90,19,.45); }
        .lbc-price-val { font-size: 34px; font-weight: 900; font-family: ui-monospace, SFMono-Regular, monospace; color: #fbbf24; }
        .lbc-cta { width: 100%; padding: 14px 18px; border-radius: 12px; border: none; background: #ec5a13; color: #fff; font-weight: 800; font-size: 15px; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 8px; transition: transform .15s ease, background .15s ease; }
        .lbc-cta:hover { background: #d44d0c; transform: translateY(-1px); }
        .lbc-cta-dark { background: #141418; color: #fbbf24; }
        .lbc-cta-dark:hover { background: #22222a; }
        .lbc-clue-box { background: #fff8f3; border: 1px solid #ffd5be; border-radius: 14px; padding: 14px 16px; }
        .lbc-chip { display: inline-flex; align-items: center; padding: 6px 10px; border-radius: 8px; background: #f4f5f7; color: #3f3f46; font-size: 12px; font-weight: 600; }
        .lbc-hud { background: #141418; color: #fff; border-radius: 16px; padding: 12px 16px; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 16px; }
        .lbc-overlay { position: fixed; inset: 0; z-index: 60; background: radial-gradient(circle at center, #221812 0%, #09090b 75%); color: #fff; display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 24px; }
        @keyframes deckSpinL { 0%,100% { transform: translateX(0) rotate(0deg); } 50% { transform: translateX(-78px) rotate(-14deg); } }
        @keyframes deckSpinR { 0%,100% { transform: translateX(0) rotate(0deg); } 50% { transform: translateX(78px) rotate(14deg); } }
        @keyframes slamIn { 0% { opacity: 0; transform: scale(1.25) rotate(-1deg); } 65% { opacity: 1; transform: scale(0.97) rotate(0deg); } 100% { opacity: 1; transform: scale(1); } }
        @keyframes cardSlide { 0% { opacity: 0; transform: translateY(18px) scale(.98); } 100% { opacity: 1; transform: translateY(0) scale(1); } }
        .anim-deck-l { animation: deckSpinL .32s ease-in-out infinite; }
        .anim-deck-r { animation: deckSpinR .32s ease-in-out infinite; }
        .anim-slam { animation: slamIn .42s cubic-bezier(.22,1,.36,1) both; }
        .anim-slide { animation: cardSlide .38s cubic-bezier(.22,1,.36,1) both; }
      `}</style>

      {shuffleOverlay && (
        <div className="lbc-overlay">
          <div style={{ fontSize: 12, fontWeight: 800, letterSpacing: '0.22em', color: '#fbbf24', marginBottom: 22, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Layers size={16} /> CDV CORP · TIRAGE DE {shuffleOverlay.total} ANNONCES
          </div>
          {shuffleOverlay.phase === 'shuffle' ? (
            <>
              <div style={{ position: 'relative', width: 190, height: 250, marginBottom: 24 }}>
                <div className="anim-deck-l" style={{ position: 'absolute', inset: 0, borderRadius: 18, background: '#ec5a13', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, fontSize: 22 }}>lbc</div>
                <div className="anim-deck-r" style={{ position: 'absolute', inset: 0, borderRadius: 18, background: '#1877f2', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, fontSize: 22 }}>FBM</div>
                <div style={{ position: 'absolute', inset: 0, borderRadius: 18, background: '#fff', color: '#141418', border: '3px solid #fbbf24', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'space-between', padding: 18 }}>
                  <span style={{ fontSize: 11, fontWeight: 800, color: '#ec5a13' }}>DECK OFFICIEL</span>
                  <span style={{ fontSize: 46, fontWeight: 900, fontFamily: 'monospace' }}>{String(shuffleOverlay.drawn).padStart(2, '0')}</span>
                  <span style={{ fontSize: 12, color: '#52525b', fontFamily: 'monospace' }}>/ {shuffleOverlay.total}</span>
                </div>
              </div>
              <div style={{ fontSize: 14, color: '#d4d4d8' }}>Mélange studio en cours...</div>
            </>
          ) : (
            <div className="anim-slam" style={{ fontSize: 96, fontWeight: 900, fontFamily: 'monospace', color: '#fbbf24' }}>{shuffleOverlay.label}</div>
          )}
        </div>
      )}

      {lockBanner && (
        <div className="anim-slam" style={{ position: 'fixed', top: 82, left: '50%', transform: 'translateX(-50%)', zIndex: 50, background: '#141418', color: '#fbbf24', border: '2px solid #ec5a13', borderRadius: 999, padding: '10px 20px', fontWeight: 800, fontSize: 13, display: 'flex', alignItems: 'center', gap: 8, boxShadow: '0 14px 35px rgba(0,0,0,.35)' }}>
          <Lock size={15} /> ESTIMATION VERROUILLÉE
        </div>
      )}

      {roundTransition && (
        <div className="lbc-overlay" style={{ background: 'rgba(15,15,18,.88)', backdropFilter: 'blur(8px)' }}>
          <div className="anim-slide" style={{ maxWidth: 540, width: '100%', background: '#fff', color: '#141418', borderRadius: 20, padding: 24, borderLeft: '6px solid #ec5a13' }}>
            <div style={{ fontSize: 12, fontWeight: 800, color: '#ec5a13', textTransform: 'uppercase', marginBottom: 6 }}>
              Manche {roundTransition.round} / {totalRounds} · {roundTransition.category}
            </div>
            <div style={{ fontSize: 22, fontWeight: 900 }}>{roundTransition.title}</div>
          </div>
        </div>
      )}

      <header className="lbc-topbar">
        <div className="lbc-topbar-inner">
          <button className="lbc-brand" onClick={() => setScreen('LOBBY')}>
            <span className="lbc-logo">leboncoin</span>
            <span className="lbc-studio-pill">Prix de l&apos;Absurde</span>
          </button>

          <div className="lbc-actions">
            <button className="lbc-btn-ghost" onClick={shufflePoolNow}>
              <Shuffle size={15} color="#ec5a13" />
              <span>Nouveau tirage</span>
            </button>
            <button className="lbc-btn-ghost" onClick={copyCode}>
              {copiedCode ? <Check size={15} color="#16a34a" /> : <Copy size={15} />}
              <span style={{ fontFamily: 'monospace' }}>Salon {roomCode}</span>
            </button>
            <button className="lbc-btn-ghost" onClick={() => setScreen('DB')}>
              <Database size={15} color="#ec5a13" />
              <span>Catalogue ({allListingsPool.length})</span>
            </button>
            <button className="lbc-btn-ghost" onClick={() => setSoundEnabled((s) => !s)} aria-label="Son">
              {soundEnabled ? <Volume2 size={15} /> : <VolumeX size={15} />}
            </button>
          </div>
        </div>
      </header>

      <main className="lbc-main">
        {statusMsg && (
          <div style={{ background: '#fff', border: '1px solid #ffd5be', borderRadius: 12, padding: '10px 14px', marginBottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 13 }}>
            <span>{statusMsg}</span>
            <button onClick={() => setStatusMsg('')} style={{ background: 'none', border: 'none', cursor: 'pointer' }}><X size={15} /></button>
          </div>
        )}

        {screen === 'LOBBY' && (
          <div className="lbc-grid-2">
            <section className="lbc-card lbc-col-5 lbc-card-pad" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h1 style={{ fontSize: 20, fontWeight: 900, margin: 0 }}>Profil Joueur</h1>
                <span className="lbc-chip" style={{ fontFamily: 'monospace' }}>#{profile.code}</span>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(8,1fr)', gap: 6 }}>
                {AVATARS.map((av) => (
                  <button key={av} onClick={() => saveProfile({ ...profile, avatar: av })} style={{ height: 38, borderRadius: 10, border: profile.avatar === av ? '2px solid #ec5a13' : '1px solid #e4e4e7', background: profile.avatar === av ? '#fff5ef' : '#fafafa', cursor: 'pointer', fontSize: 18 }}>
                    {av}
                  </button>
                ))}
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 10 }}>
                <input value={profile.name} onChange={(e) => saveProfile({ ...profile, name: e.target.value })} style={{ padding: '10px 12px', borderRadius: 10, border: '1px solid #d4d4d8', fontSize: 14 }} />
                <input maxLength={4} value={profile.code} onChange={(e) => saveProfile({ ...profile, code: e.target.value.replace(/\D/g, '').slice(0, 4) })} style={{ padding: '10px 12px', borderRadius: 10, border: '1px solid #d4d4d8', fontFamily: 'monospace', textAlign: 'center' }} />
              </div>
              <button className="lbc-cta" onClick={createRoom}><Users size={17} /> Nouveau code salon</button>
              <div style={{ display: 'flex', gap: 8 }}>
                <input value={joinInput} onChange={(e) => setJoinInput(e.target.value.toUpperCase())} placeholder="CODE SALON" style={{ flex: 1, padding: '10px 12px', borderRadius: 10, border: '1px solid #d4d4d8', fontFamily: 'monospace', textTransform: 'uppercase' }} />
                <button className="lbc-btn-ghost" onClick={joinRoom}>Appliquer</button>
              </div>
            </section>

            <section className="lbc-card lbc-col-7 lbc-card-pad" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 20 }}>
              <div>
                <div className="lbc-studio-pill" style={{ display: 'inline-block', marginBottom: 12 }}>Édition YouTube · 105 visuels uniques</div>
                <h2 style={{ fontSize: 30, fontWeight: 900, margin: '0 0 8px', letterSpacing: '-0.02em' }}>Prêt pour le tournage</h2>
                <p style={{ color: '#52525b', margin: 0, fontSize: 14 }}>3 photos dédiées par annonce, tirage anti-doublon à chaque partie, indices terrain et révélation slot-machine.</p>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 12, marginTop: 18 }}>
                  <div style={{ background: '#f4f5f7', borderRadius: 14, padding: 14 }}><div style={{ fontSize: 24, fontWeight: 900, fontFamily: 'monospace' }}>{allListingsPool.length}</div><div style={{ fontSize: 12, color: '#52525b' }}>Annonces</div></div>
                  <div style={{ background: '#f4f5f7', borderRadius: 14, padding: 14 }}><div style={{ fontSize: 24, fontWeight: 900, fontFamily: 'monospace', color: '#ec5a13' }}>{MATCH_ROUNDS}</div><div style={{ fontSize: 12, color: '#52525b' }}>Cartes / match</div></div>
                  <div style={{ background: '#f4f5f7', borderRadius: 14, padding: 14 }}><div style={{ fontSize: 24, fontWeight: 900, fontFamily: 'monospace' }}>05:00</div><div style={{ fontSize: 12, color: '#52525b' }}>Chrono / manche</div></div>
                </div>
              </div>
              <button className="lbc-cta lbc-cta-dark" onClick={startMatch}><Play size={18} /> Mélanger 35 cartes &amp; lancer</button>
            </section>
          </div>
        )}

        {screen === 'GAME' && currentListing && (
          <div key={currentRoundIdx} className="anim-slide">
            <div className="lbc-hud">
              <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10 }}>
                <span style={{ background: '#ec5a13', color: '#fff', padding: '5px 11px', borderRadius: 8, fontWeight: 900, fontSize: 12, fontFamily: 'monospace' }}>
                  MANCHE {currentRoundIdx + 1} / {totalRounds}
                </span>
                {playerEntries.map(([key, p]) => (
                  <span key={key} style={{ background: '#22222a', padding: '5px 11px', borderRadius: 8, fontSize: 12, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    {p.avatar} <b>{p.name}</b> <span style={{ color: '#fbbf24', fontFamily: 'monospace' }}>{p.score || 0} pts</span>
                    {roundGuesses[key]?.locked && <CheckCircle2 size={14} color="#4ade80" />}
                  </span>
                ))}
              </div>
              <div style={{ background: bothLocked ? '#dc2626' : '#22222a', color: '#fff', padding: '7px 14px', borderRadius: 10, fontFamily: 'monospace', fontWeight: 900, display: 'flex', alignItems: 'center', gap: 6 }}>
                <Clock size={15} /> {formatClock(secondsLeft)}
              </div>
            </div>

            <div className="lbc-grid-2">
              <section className="lbc-card lbc-col-7">
                <div className="lbc-gallery">
                  <img src={currentPhotos[photoIdx]} alt={currentListing.title} className={blurTrapPhoto ? 'lbc-blur' : ''} />
                  <div style={{ position: 'absolute', top: 14, right: 14, display: 'flex', gap: 8 }}>
                    <button onClick={() => setBlurTrapPhoto((b) => !b)} className="lbc-btn-ghost" style={{ background: 'rgba(20,20,24,.78)', color: '#fff', borderColor: 'rgba(255,255,255,.2)' }}>
                      {blurTrapPhoto ? <Eye size={15} /> : <EyeOff size={15} />}
                    </button>
                    <button onClick={() => setLightboxOpen(true)} className="lbc-btn-ghost" style={{ background: 'rgba(20,20,24,.78)', color: '#fff', borderColor: 'rgba(255,255,255,.2)' }}>
                      <Maximize2 size={15} />
                    </button>
                  </div>
                  {currentPhotos.length > 1 && (
                    <>
                      <button onClick={() => setPhotoIdx((i) => (i - 1 + currentPhotos.length) % currentPhotos.length)} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', width: 38, height: 38, borderRadius: 999, border: 'none', background: 'rgba(255,255,255,.92)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <ChevronLeft size={18} />
                      </button>
                      <button onClick={() => setPhotoIdx((i) => (i + 1) % currentPhotos.length)} style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', width: 38, height: 38, borderRadius: 999, border: 'none', background: 'rgba(255,255,255,.92)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <ChevronRight size={18} />
                      </button>
                    </>
                  )}
                </div>

                {currentPhotos.length > 1 && (
                  <div className="lbc-thumbs">
                    {currentPhotos.map((src, idx) => (
                      <button key={idx} className={`lbc-thumb ${photoIdx === idx ? 'active' : ''}`} onClick={() => setPhotoIdx(idx)}>
                        <img src={src} alt={`Aperçu ${idx + 1}`} />
                      </button>
                    ))}
                  </div>
                )}

                <div className="lbc-card-pad" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: '#52525b', fontSize: 13 }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><MapPin size={15} color="#ec5a13" /> {currentListing.city}</span>
                    <span className="lbc-chip">{currentListing.category}</span>
                  </div>
                  <h1 style={{ margin: 0, fontSize: 22, fontWeight: 900, lineHeight: 1.25 }}>{currentListing.title}</h1>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                    {(currentListing.specs || []).map((sp) => <span key={sp} className="lbc-chip">{sp}</span>)}
                  </div>
                  <div style={{ display: 'flex', gap: 10, paddingTop: 6, borderTop: '1px solid #f0f0f3', fontSize: 12, color: '#52525b' }}>
                    <button onClick={() => setFavoriteIds((f) => ({ ...f, [currentListing.id]: !f[currentListing.id] }))} className="lbc-btn-ghost">
                      <Heart size={14} color={favoriteIds[currentListing.id] ? '#ec5a13' : '#52525b'} /> Favori
                    </button>
                    <button onClick={() => setStatusMsg('Lien de l’annonce copié.')} className="lbc-btn-ghost"><Share2 size={14} /> Partager</button>
                    <button onClick={() => setStatusMsg('Annonce marquée pour montage.')} className="lbc-btn-ghost"><Flag size={14} /> Clip</button>
                  </div>
                </div>
              </section>

              <section className="lbc-card lbc-col-5 lbc-card-pad" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 16 }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  <div style={{ background: '#fafafa', border: '1px solid #ececef', borderRadius: 14, padding: 14 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                      <span style={{ fontSize: 11, fontWeight: 800, textTransform: 'uppercase', color: '#71717a' }}>Description vendeur</span>
                      <button onClick={() => setHideNote((h) => !h)} style={{ background: 'none', border: 'none', color: '#ec5a13', fontWeight: 700, fontSize: 12, cursor: 'pointer' }}>
                        {hideNote ? 'Dévoiler' : 'Masquer'}
                      </button>
                    </div>
                    <p className={hideNote ? 'lbc-blur' : ''} style={{ margin: 0, fontSize: 14, lineHeight: 1.55 }}>{currentListing.sellerNote}</p>
                  </div>

                  <div className="lbc-clue-box">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                      <span style={{ fontSize: 11, fontWeight: 900, textTransform: 'uppercase', color: '#c2410c', display: 'flex', alignItems: 'center', gap: 6 }}>
                        <Lightbulb size={14} /> Indices terrain
                      </span>
                      <button onClick={() => setShowClues((c) => !c)} style={{ background: 'none', border: 'none', color: '#141418', fontWeight: 700, fontSize: 12, cursor: 'pointer' }}>
                        {showClues ? 'Masquer' : 'Afficher'}
                      </button>
                    </div>
                    {showClues && (
                      <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13, color: '#27272a', display: 'flex', flexDirection: 'column', gap: 5 }}>
                        {(currentListing.clues || []).map((clue) => <li key={clue}>{clue}</li>)}
                      </ul>
                    )}
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 14px', borderRadius: 12, background: '#f4f5f7', fontSize: 12 }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 700 }}><Store size={15} color="#ec5a13" /> Vendeur vérifié</span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 4, color: '#16a34a', fontWeight: 700 }}><ShieldCheck size={15} /> <MessageCircle size={14} /> Réponse rapide</span>
                  </div>
                </div>

                {!isRevealed ? (
                  <form onSubmit={handleLockPrice} style={{ display: 'flex', flexDirection: 'column', gap: 10, paddingTop: 12, borderTop: '1px solid #ececef' }}>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <input
                        type="number"
                        min="0"
                        required
                        disabled={Boolean(myGuessState?.locked)}
                        value={guessInput}
                        onChange={(e) => setGuessInput(e.target.value)}
                        placeholder="Estimation en €"
                        style={{ flex: 1, padding: '12px 14px', borderRadius: 12, border: '1px solid #d4d4d8', fontFamily: 'monospace', fontSize: 16, fontWeight: 700 }}
                      />
                      <button type="submit" disabled={Boolean(myGuessState?.locked)} className="lbc-cta" style={{ width: 'auto', padding: '0 20px', background: myGuessState?.locked ? '#16a34a' : '#ec5a13' }}>
                        <Lock size={16} /> {myGuessState?.locked ? 'Verrouillé' : 'Valider'}
                      </button>
                    </div>
                    <button type="button" onClick={revealCurrentRound} style={{ background: 'none', border: 'none', color: '#ec5a13', fontWeight: 800, fontSize: 12, cursor: 'pointer', textAlign: 'left', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                      <CreditCard size={14} /> Révéler le prix maintenant
                    </button>
                  </form>
                ) : (
                  <div className="anim-slide" style={{ display: 'flex', flexDirection: 'column', gap: 10, paddingTop: 12, borderTop: '1px solid #ececef' }}>
                    <div className={`lbc-price-box ${revealStage >= 3 ? 'anim-slam' : ''}`}>
                      <span style={{ fontSize: 12, fontWeight: 900, textTransform: 'uppercase', letterSpacing: '.1em' }}>Prix réel</span>
                      <span className="lbc-price-val">{formatEuro(revealStage >= 3 ? currentListing.price : rollingPrice)}</span>
                    </div>
                    {playerEntries.map(([key, p]) => {
                      const g = roundGuesses[key]?.value;
                      const finalPts = typeof g === 'number' ? computeRoundScore(g, currentListing.price) : 0;
                      const shownPts = revealStage >= 4 ? finalPts : (animatedPoints[key] ?? 0);
                      return (
                        <div key={key} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 14px', borderRadius: 12, background: '#f4f5f7', fontSize: 13 }}>
                          <span>{p.avatar} <b>{p.name}</b> <span style={{ color: '#71717a', fontFamily: 'monospace' }}>({typeof g === 'number' ? formatEuro(g) : '—'})</span></span>
                          <span style={{ fontFamily: 'monospace', fontWeight: 900, color: '#ec5a13' }}>+{shownPts} pts</span>
                        </div>
                      );
                    })}
                    <div style={{ display: 'flex', gap: 8 }}>
                      {revealStage < 4 && (
                        <button className="lbc-btn-ghost" onClick={skipRevealAnimation}><FastForward size={15} /> Passer</button>
                      )}
                      <button className="lbc-cta" onClick={handleNextRound}>
                        {currentRoundIdx + 1 >= totalRounds ? 'Voir le podium' : 'Manche suivante'}
                      </button>
                    </div>
                  </div>
                )}
              </section>
            </div>
          </div>
        )}

        {screen === 'PODIUM' && (
          <section className="lbc-card lbc-card-pad" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h1 style={{ margin: 0, fontSize: 24, fontWeight: 900, display: 'flex', alignItems: 'center', gap: 10 }}><Trophy color="#ec5a13" /> Classement final</h1>
              <button className="lbc-cta lbc-cta-dark" style={{ width: 'auto', padding: '10px 18px' }} onClick={() => setScreen('LOBBY')}><RotateCcw size={16} /> Rejouer</button>
            </div>
            {[...playerEntries].sort((a, b) => (b[1].score || 0) - (a[1].score || 0)).map(([key, p], i) => (
              <div key={key} style={{ display: 'flex', justifyContent: 'space-between', padding: '14px 18px', borderRadius: 12, background: '#f4f5f7', fontWeight: 800 }}>
                <span>#{i + 1} {p.avatar} {p.name}</span>
                <span style={{ fontFamily: 'monospace', color: '#ec5a13' }}>{p.score || 0} pts</span>
              </div>
            ))}
          </section>
        )}

        {screen === 'DB' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <section className="lbc-card lbc-card-pad">
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 14 }}>
                <h1 style={{ margin: 0, fontSize: 18, fontWeight: 900, display: 'flex', alignItems: 'center', gap: 8 }}><Sparkles color="#ec5a13" /> Ajouter une annonce</h1>
                <button className="lbc-btn-ghost" onClick={() => setScreen('LOBBY')}>Retour</button>
              </div>
              <form onSubmit={addCustomListing} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 10 }}>
                <select value={newListing.platform} onChange={(e) => setNewListing({ ...newListing, platform: e.target.value })} style={{ padding: 10, borderRadius: 10, border: '1px solid #d4d4d8' }}>
                  <option value="leboncoin">leboncoin</option>
                  <option value="marketplace">Facebook Marketplace</option>
                </select>
                <select value={newListing.category} onChange={(e) => setNewListing({ ...newListing, category: e.target.value })} style={{ padding: 10, borderRadius: 10, border: '1px solid #d4d4d8' }}>
                  {CATEGORIES.filter((c) => c !== 'Tous').map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
                <input type="number" required placeholder="Prix réel (€)" value={newListing.price} onChange={(e) => setNewListing({ ...newListing, price: e.target.value })} style={{ padding: 10, borderRadius: 10, border: '1px solid #d4d4d8' }} />
                <input required placeholder="Titre" value={newListing.title} onChange={(e) => setNewListing({ ...newListing, title: e.target.value })} style={{ padding: 10, borderRadius: 10, border: '1px solid #d4d4d8' }} />
                <input placeholder="Ville" value={newListing.city} onChange={(e) => setNewListing({ ...newListing, city: e.target.value })} style={{ padding: 10, borderRadius: 10, border: '1px solid #d4d4d8' }} />
                <input placeholder="Note vendeur" value={newListing.sellerNote} onChange={(e) => setNewListing({ ...newListing, sellerNote: e.target.value })} style={{ padding: 10, borderRadius: 10, border: '1px solid #d4d4d8' }} />
                <input placeholder="Indices (1 par ligne)" value={newListing.cluesText} onChange={(e) => setNewListing({ ...newListing, cluesText: e.target.value })} style={{ padding: 10, borderRadius: 10, border: '1px solid #d4d4d8' }} />
                <button type="submit" className="lbc-cta"><Plus size={16} /> Enregistrer</button>
              </form>
            </section>

            <section className="lbc-card lbc-card-pad">
              <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 10, marginBottom: 14 }}>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {CATEGORIES.map((c) => (
                    <button key={c} onClick={() => setSelectedCategory(c)} className="lbc-btn-ghost" style={{ background: selectedCategory === c ? '#141418' : '#fff', color: selectedCategory === c ? '#fbbf24' : '#141418' }}>
                      {c}
                    </button>
                  ))}
                </div>
                <div style={{ position: 'relative', width: 240 }}>
                  <Search size={15} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: '#71717a' }} />
                  <input value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Rechercher..." style={{ width: '100%', padding: '8px 10px 8px 34px', borderRadius: 10, border: '1px solid #d4d4d8' }} />
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 14 }}>
                {filteredCatalog.map((item) => (
                  <article key={item.id} className="lbc-card">
                    <div className="lbc-gallery" style={{ aspectRatio: '16/10' }}>
                      <img src={item.photos?.[0]} alt={item.title} />
                    </div>
                    <div className="lbc-card-pad">
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: '#71717a' }}>
                        <span>{item.city}</span>
                        <b style={{ fontFamily: 'monospace', color: '#ec5a13' }}>{formatEuro(item.price)}</b>
                      </div>
                      <div style={{ fontWeight: 800, fontSize: 14, marginTop: 4 }}>{item.title}</div>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          </div>
        )}
      </main>

      {lightboxOpen && currentListing && (
        <div className="lbc-overlay" style={{ background: 'rgba(0,0,0,.92)' }}>
          <button onClick={() => setLightboxOpen(false)} className="lbc-btn-ghost" style={{ position: 'fixed', top: 18, right: 18, background: '#141418', color: '#fff' }}><X size={20} /></button>
          <img src={currentPhotos[photoIdx]} alt={currentListing.title} style={{ maxHeight: '85vh', maxWidth: '92vw', borderRadius: 14, objectFit: 'contain' }} />
        </div>
      )}
    </div>
  );
}
