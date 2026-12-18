import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Search,
  Plus,
  Users,
  Clock,
  CheckCircle2,
  Eye,
  EyeOff,
  Trophy,
  Copy,
  Check,
  Flag,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  X,
  Database,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
  Sparkles,
  MapPin,
  FastForward,
  Lock,
  Layers,
  Tv,
} from 'lucide-react';

const MATCH_ROUNDS = 35;
const ROUND_SECONDS = 300;
const FAST_SECONDS = 5;

const CATEGORIES = [
  'Tous',
  'Auto / Moto',
  'Tech',
  'Immobilier',
  'Mobilier',
  'Mode',
  'Insolite',
];

const AVATARS = ['🐍', '🦊', '⚡', '🎯', '🛠️', '📦', '🔥', '👑'];

const PHOTO_POOL = {
  auto: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1000&q=80',
  moto: 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=1000&q=80',
  tech: 'https://images.unsplash.com/photo-1587202372775-e229f172b9d7?auto=format&fit=crop&w=1000&q=80',
  immo: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1000&q=80',
  meuble: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=1000&q=80',
  mode: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=1000&q=80',
  insolite: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1000&q=80',
};

const SEED_LISTINGS = [
  { id: 'lbc-01', platform: 'leboncoin', title: 'Renault Clio 3 1.5 dCi 85ch — CT ok du mois dernier, quelques rayures', category: 'Auto / Moto', city: 'Arras (62000)', price: 4200, sellerNote: 'Distribution faite à 160 000 km. Roule tous les jours, clim à recharger.', specs: ['Diesel', '198 400 km', '5 portes'], photos: [PHOTO_POOL.auto] },
  { id: 'lbc-02', platform: 'marketplace', title: 'BMW Série 3 E46 320d reprog stage 1 — papiers en règle', category: 'Auto / Moto', city: 'Lille (59000)', price: 6800, sellerNote: 'Ligne inox, jantes 18 pouces. Temps de chauffe respecté, pas sérieux s’abstenir.', specs: ['Diesel', '246 000 km', 'Boîte 6'], photos: [PHOTO_POOL.auto] },
  { id: 'lbc-03', platform: 'leboncoin', title: 'Yamaha MT-07 2019 bridée A2 — ligne complète Akrapovič', category: 'Auto / Moto', city: 'Reims (51100)', price: 5950, sellerNote: 'Révision des 20 000 km chez concessionnaire. Dort au garage.', specs: ['A2', '21 300 km', 'ABS'], photos: [PHOTO_POOL.moto] },
  { id: 'lbc-04', platform: 'marketplace', title: 'Peugeot 206 RC 2.0 177ch — sortie circuit uniquement', category: 'Auto / Moto', city: 'Rouen (76000)', price: 9400, sellerNote: 'Vidange Motul 300V, baquets. Pas de CT valide car sans cata.', specs: ['Essence', '162 000 km', 'Sport'], photos: [PHOTO_POOL.auto] },
  { id: 'lbc-05', platform: 'leboncoin', title: 'Scooter Honda Forza 125 — top case + tablier hiver', category: 'Auto / Moto', city: 'Nantes (44000)', price: 3350, sellerNote: 'Première main, carnet complet. Quelques frottements sur le garde-boue.', specs: ['125 cm³', '19 800 km', 'Smart Key'], photos: [PHOTO_POOL.moto] },
  { id: 'lbc-06', platform: 'marketplace', title: 'Golf 4 TDI 130 Match II — increvable, joint de coffre neuf', category: 'Auto / Moto', city: 'Lens (62300)', price: 3900, sellerNote: 'Je connais la valeur de ces modèles. Turbo siffle un peu à froid.', specs: ['TDI 130', '289 000 km', 'Cuir'], photos: [PHOTO_POOL.auto] },
  { id: 'lbc-07', platform: 'leboncoin', title: 'PC Gamer Ryzen 7 5800X3D + RTX 3080 10Go + 32Go DDR4', category: 'Tech', city: 'Lyon (69003)', price: 1080, sellerNote: 'Pâte thermique changée, tourne nickel sur Warzone et Cyberpunk. Facture dispo.', specs: ['RTX 3080', '32 Go RAM', 'NVMe 1To'], photos: [PHOTO_POOL.tech] },
  { id: 'lbc-08', platform: 'marketplace', title: 'iPhone 15 Pro 256Go Titane Naturel — batterie 87%', category: 'Tech', city: 'Bordeaux (33000)', price: 760, sellerNote: 'Micro-rayure invisible sous verre trempé. Vendu avec câble USB-C.', specs: ['256 Go', 'Débloqué', 'Sans boîte'], photos: [PHOTO_POOL.tech] },
  { id: 'lbc-09', platform: 'leboncoin', title: 'Setup simracing complet : base DD + volant GT + pédalier load cell', category: 'Tech', city: 'Strasbourg (67000)', price: 890, sellerNote: 'Remise en main propre uniquement vu le poids. Châssis alu inclus.', specs: ['Direct Drive', 'PC / PS5', 'Complet'], photos: [PHOTO_POOL.tech] },
  { id: 'lbc-10', platform: 'marketplace', title: 'MacBook Pro M2 16 Go / 512 Go — très bon état', category: 'Tech', city: 'Toulouse (31000)', price: 1190, sellerNote: 'Cycles batterie : 112. Utilisé pour montage vidéo léger.', specs: ['Apple M2', '512 Go', '14 pouces'], photos: [PHOTO_POOL.tech] },
  { id: 'lbc-11', platform: 'leboncoin', title: 'Écran OLED 27" 240Hz QHD — 0 pixel mort', category: 'Tech', city: 'Nice (06000)', price: 540, sellerNote: 'Parfait pour FPS compétitifs. Pied d’origine jamais utilisé.', specs: ['OLED', '240 Hz', '1440p'], photos: [PHOTO_POOL.tech] },
  { id: 'lbc-12', platform: 'marketplace', title: 'PS5 Slim Lecteur + 2 manettes DualSense + 4 jeux', category: 'Tech', city: 'Marseille (13008)', price: 430, sellerNote: 'Fonctionne parfaitement, ventilateur silencieux. Pas d’envoi.', specs: ['1 To', '2 pads', 'Occasion'], photos: [PHOTO_POOL.tech] },
  { id: 'lbc-13', platform: 'leboncoin', title: 'Chambre de bonne 8,5 m² rénovée — WC sur le palier', category: 'Immobilier', city: 'Paris 9e (75009)', price: 118000, sellerNote: 'Idéal pied-à-terre ou investisseur. Luminosité correcte l’après-midi.', specs: ['8,5 m²', '6e étage', 'Sans asc.'], photos: [PHOTO_POOL.immo] },
  { id: 'lbc-14', platform: 'marketplace', title: 'Studio 21 m² meublé — vue directe périphérique', category: 'Immobilier', city: 'Montreuil (93100)', price: 149000, sellerNote: 'Proche métro ligne 9. Double vitrage posé en 2023.', specs: ['21 m²', 'Balcon', 'Charges 95€'], photos: [PHOTO_POOL.immo] },
  { id: 'lbc-15', platform: 'leboncoin', title: 'Garage fermé 14 m² — électricité + prise renforcée', category: 'Immobilier', city: 'Lille (59800)', price: 34000, sellerNote: 'Porte basculante sécurisée. Copropriété calme.', specs: ['14 m²', 'Box fermé', 'Résidentiel'], photos: [PHOTO_POOL.immo] },
  { id: 'lbc-16', platform: 'leboncoin', title: 'T2 38 m² rez-de-chaussée — humidité à traiter', category: 'Immobilier', city: 'Le Havre (76600)', price: 79000, sellerNote: 'Beau potentiel après travaux, cave saine.', specs: ['38 m²', 'RDC', 'Travaux'], photos: [PHOTO_POOL.immo] },
  { id: 'lbc-17', platform: 'marketplace', title: 'Terrain constructible 420 m² viabilisé en bordure', category: 'Immobilier', city: 'Arras (62000)', price: 68000, sellerNote: 'Bornage fait, libre constructeur.', specs: ['420 m²', 'Viabilisé', 'CU ok'], photos: [PHOTO_POOL.immo] },
  { id: 'lbc-18', platform: 'leboncoin', title: 'Canapé d’angle convertible tissu gris — 1 accroc coin droit', category: 'Mobilier', city: 'Béthune (62400)', price: 320, sellerNote: 'Déhoussable et lavé. Coffre de rangement dessous.', specs: ['4 places', 'Coffre', 'À démonter'], photos: [PHOTO_POOL.meuble] },
  { id: 'lbc-19', platform: 'marketplace', title: 'Bureau gamer angle bois massif + caisson 3 tiroirs', category: 'Mobilier', city: 'Amiens (80000)', price: 190, sellerNote: 'Très stable, passe-câbles intégré. Prévoir camionnette.', specs: ['160 cm', 'Bois', 'Occasion'], photos: [PHOTO_POOL.meuble] },
  { id: 'lbc-20', platform: 'leboncoin', title: 'Table basse en racine de teck — pièce unique', category: 'Mobilier', city: 'Aix-en-Provence (13100)', price: 650, sellerNote: 'Plateau verre trempé épais. Très lourde (environ 75 kg).', specs: ['Teck', 'Lourd', 'Artisanal'], photos: [PHOTO_POOL.meuble] },
  { id: 'lbc-21', platform: 'marketplace', title: 'Fauteuil de bureau ergonomique mesh — vérin un peu mou', category: 'Mobilier', city: 'Grenoble (38000)', price: 145, sellerNote: 'Accoudoirs 4D et appui-tête réglable.', specs: ['Mesh', 'Réglable', 'Occasion'], photos: [PHOTO_POOL.meuble] },
  { id: 'lbc-22', platform: 'leboncoin', title: 'Bibliothèque modulaire blanche — manque 2 chevilles', category: 'Mobilier', city: 'Dijon (21000)', price: 65, sellerNote: 'À venir chercher montée au 2e étage.', specs: ['180 cm', 'Blanc', 'Bon état'], photos: [PHOTO_POOL.meuble] },
  { id: 'lbc-23', platform: 'leboncoin', title: 'Veste Carhartt Detroit OG — patine naturelle, taille L', category: 'Mode', city: 'Paris 11e (75011)', price: 185, sellerNote: 'Col velours nickel, fermeture YKK fluide. Authentique.', specs: ['Taille L', 'Canvas', 'Vintage'], photos: [PHOTO_POOL.mode] },
  { id: 'lbc-24', platform: 'marketplace', title: 'Jordan 4 Retro Military Black 43 — portées 3 fois', category: 'Mode', city: 'Lyon (69002)', price: 230, sellerNote: 'Boîte un peu abîmée dans le placard, semelles propres.', specs: ['43 EU', 'Avec boîte', 'TBE'], photos: [PHOTO_POOL.mode] },
  { id: 'lbc-25', platform: 'leboncoin', title: 'Blouson cuir véritable motard années 90 — doublure amovible', category: 'Mode', city: 'Brest (29200)', price: 130, sellerNote: 'Odeur de cave légère, à aérer. Zip principal ok.', specs: ['Cuir', 'Taille M', 'Rétro'], photos: [PHOTO_POOL.mode] },
  { id: 'lbc-26', platform: 'marketplace', title: 'Lot 6 sweats zippés sans marque — idéal flocage', category: 'Mode', city: 'Tourcoing (59200)', price: 55, sellerNote: 'Tailles mélangées M et L. Jamais portés.', specs: ['Lot x6', 'Coton', 'Neuf'], photos: [PHOTO_POOL.mode] },
  { id: 'lbc-27', platform: 'leboncoin', title: 'Sacoche bandoulière cuir grainé — fermoir aimanté', category: 'Mode', city: 'Rennes (35000)', price: 48, sellerNote: 'Format tablette 11 pouces.', specs: ['Cuir', 'Noir', 'Compact'], photos: [PHOTO_POOL.mode] },
  { id: 'lbc-28', platform: 'leboncoin', title: 'Lot 18 câbles HDMI, VGA, péritel + multiprise 1998', category: 'Insolite', city: 'Douai (59500)', price: 35, sellerNote: 'Je ne sais plus ce qui marche mais tout est dans le carton.', specs: ['Lot', 'Rétro', 'En vrac'], photos: [PHOTO_POOL.insolite] },
  { id: 'lbc-29', platform: 'marketplace', title: 'Distributeur automatique de bonbons vintage en fonte', category: 'Insolite', city: 'Metz (57000)', price: 290, sellerNote: 'Fonctionne avec pièces de 1 franc. Clé perdue.', specs: ['Fonte', 'Déco', 'Collector'], photos: [PHOTO_POOL.insolite] },
  { id: 'lbc-30', platform: 'leboncoin', title: 'Caméra DV Sony 2004 + 6 cassettes vierges — effet VHS', category: 'Insolite', city: 'Montpellier (34000)', price: 160, sellerNote: 'Chargeur inclus, batterie tient 20 min.', specs: ['MiniDV', 'Rétro', 'Clip'], photos: [PHOTO_POOL.insolite] },
  { id: 'lbc-31', platform: 'marketplace', title: 'Enseigne lumineuse néon « BAR » — un coin fissuré', category: 'Insolite', city: 'Clermont-Ferrand (63000)', price: 115, sellerNote: 'S’allume bien, transfo fourni.', specs: ['LED/Néon', 'Murale', 'Ambiance'], photos: [PHOTO_POOL.insolite] },
  { id: 'lbc-32', platform: 'leboncoin', title: 'Lot 40 figurines diverses + 2 manettes Dreamcast HS', category: 'Insolite', city: 'Nancy (54000)', price: 95, sellerNote: 'Vendu en l’état pour pièces ou custom.', specs: ['Lot', 'Pièces', 'Débarras'], photos: [PHOTO_POOL.insolite] },
  { id: 'lbc-33', platform: 'marketplace', title: 'Machine à barbe à papa foraine — cuve inox', category: 'Insolite', city: 'Cambrai (59400)', price: 210, sellerNote: 'Testée sur sucre classique, chauffe vite.', specs: ['230V', 'Événement', 'Occasion'], photos: [PHOTO_POOL.insolite] },
  { id: 'lbc-34', platform: 'leboncoin', title: 'Rack serveur 12U vide + tiroir coulissant', category: 'Insolite', city: 'Valenciennes (59300)', price: 120, sellerNote: 'Quelques vis manquantes, structure saine.', specs: ['12U', 'Métal', 'Réseau'], photos: [PHOTO_POOL.insolite] },
  { id: 'lbc-35', platform: 'marketplace', title: 'Tapis roulant pliable — afficheur rétroéclairé HS', category: 'Insolite', city: 'Calais (62100)', price: 140, sellerNote: 'Le moteur tourne toujours, vitesse réglable au bouton.', specs: ['Fitness', 'Pliable', 'À réviser'], photos: [PHOTO_POOL.insolite] },
];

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

function pickRandomDeck(pool, count = MATCH_ROUNDS) {
  if (!pool.length) return [];
  const copy = [...pool];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  const extended = [...copy];
  while (extended.length < count) {
    const src = copy[extended.length % copy.length];
    extended.push({ ...src, id: `${src.id}-dup-${extended.length}` });
  }
  return extended.slice(0, count);
}

function SafePhoto({ src, alt, className = '' }) {
  const [imgSrc, setImgSrc] = useState(src || PHOTO_POOL.insolite);
  useEffect(() => setImgSrc(src || PHOTO_POOL.insolite), [src]);
  return (
    <img
      src={imgSrc}
      alt={alt}
      loading="lazy"
      onError={() => setImgSrc(PHOTO_POOL.insolite)}
      className={className}
    />
  );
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
  const [guessInput, setGuessInput] = useState('');
  const [hideNote, setHideNote] = useState(false);
  const [blurTrapPhoto, setBlurTrapPhoto] = useState(false);
  const [photoIdx, setPhotoIdx] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(ROUND_SECONDS);
  const [localRevealed, setLocalRevealed] = useState(false);
  const fastTriggeredRef = useRef(false);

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
    photosText: '',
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
      setShuffleOverlay((prev) => (!prev || prev.phase !== 'shuffle' ? prev : { ...prev, drawn: Math.min(count, prev.drawn + 2) }));
    }, 65);
    shuffleTimersRef.current.push(shuffleInterval);

    const tCountdown = setTimeout(() => {
      clearInterval(shuffleInterval);
      const steps = [
        { label: '3', freq: 520, delay: 0 },
        { label: '2', freq: 620, delay: 420 },
        { label: '1', freq: 740, delay: 840 },
        { label: 'GO', freq: 1040, delay: 1260 },
      ];
      steps.forEach((s) => {
        const id = setTimeout(() => {
          setShuffleOverlay({ drawn: count, total: count, phase: 'countdown', label: s.label });
          if (soundEnabled) playBeep(s.freq, 0.13, 'triangle', 0.1);
        }, s.delay);
        shuffleTimersRef.current.push(id);
      });
      shuffleTimersRef.current.push(setTimeout(() => setShuffleOverlay(null), 1750));
    }, 1350);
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
        setRollingPrice(Math.round(Math.random() * Math.max(250, realPrice * 1.9)));
        if (soundEnabled) playBeep(320 + Math.random() * 240, 0.04, 'square', 0.03);
      }, 55);
      revealTimersRef.current.push(rollInterval);

      revealTimersRef.current.push(setTimeout(() => {
        clearInterval(rollInterval);
        setRollingPrice(realPrice);
        setRevealStage(3);
        if (soundEnabled) playRevealFanfare();

        const startTime = performance.now();
        const animFrame = setInterval(() => {
          const progress = Math.min(1, (performance.now() - startTime) / 1200);
          const eased = 1 - Math.pow(1 - progress, 3);
          const nextPts = {};
          Object.entries(targetPoints).forEach(([k, target]) => { nextPts[k] = Math.round(target * eased); });
          setAnimatedPoints(nextPts);
          if (progress >= 1) { clearInterval(animFrame); setRevealStage(4); }
        }, 24);
        revealTimersRef.current.push(animFrame);
      }, 1150));
    }, 650));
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

  useEffect(() => {
    if (screen === 'GAME' && prevRoundRef.current !== null && prevRoundRef.current !== currentRoundIdx) {
      const nextItem = deck[currentRoundIdx] || allListingsPool[0];
      setRoundTransition({ round: currentRoundIdx + 1, category: nextItem?.category || 'Annonce', title: nextItem?.title || '' });
      if (soundEnabled) playSwipeSound();
      const t = setTimeout(() => setRoundTransition(null), 900);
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
        if (bothLocked && !fastTriggeredRef.current && prev > FAST_SECONDS) {
          fastTriggeredRef.current = true;
          if (soundEnabled) playBeep(880, 0.18, 'triangle');
          return FAST_SECONDS;
        }
        if (prev <= 1) { clearInterval(timer); revealCurrentRound(); return 0; }
        if (prev <= 5 && soundEnabled) playBeep(560 + (6 - prev) * 90, 0.09, 'sine');
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [screen, isRevealed, bothLocked, soundEnabled, shuffleOverlay]);

  const createRoom = () => {
    const code = generateRoomCode();
    setRoomCode(code);
    setRoomData({
      code,
      status: 'LOBBY',
      roundIndex: 0,
      roundStartedAt: Date.now(),
      deck: pickRandomDeck(allListingsPool, MATCH_ROUNDS),
      players: { [playerKey]: { name: profile.name, avatar: profile.avatar, code: profile.code, score: 0 } },
      guesses: {},
      revealed: {},
    });
    setStatusMsg(`Salon ${code} prêt.`);
  };

  const joinRoom = () => {
    const code = (joinInput.trim() || generateRoomCode()).toUpperCase();
    setRoomCode(code);
    setStatusMsg(`Salon ${code} actif.`);
  };

  const startMatch = () => {
    const nextDeck = pickRandomDeck(allListingsPool, MATCH_ROUNDS);
    prevRoundRef.current = 0;
    setRoomData((prev) => ({
      ...(prev || {}),
      status: 'PLAYING',
      roundIndex: 0,
      roundStartedAt: Date.now(),
      deck: nextDeck,
      guesses: {},
      revealed: {},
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
    const photos = newListing.photosText.split('\n').map((s) => s.trim()).filter(Boolean);
    if (!newListing.title.trim() || !Number.isFinite(priceNum) || priceNum <= 0) return;

    const item = {
      id: `custom-${Date.now()}`,
      platform: newListing.platform,
      title: newListing.title.trim(),
      category: newListing.category,
      city: newListing.city.trim() || 'France',
      price: priceNum,
      sellerNote: newListing.sellerNote.trim() || 'Annonce ajoutée manuellement.',
      specs: ['Ajout manuel', 'Mode Absurde'],
      photos: photos.length ? photos : [PHOTO_POOL.insolite],
    };

    const next = [item, ...customListings];
    setCustomListings(next);
    try { localStorage.setItem('cdv_custom_listings', JSON.stringify(next)); } catch {}
    setNewListing({ platform: 'leboncoin', title: '', category: 'Auto / Moto', city: 'Arras (62000)', price: '', sellerNote: '', photosText: '' });
    setStatusMsg('Annonce ajoutée au catalogue.');
  };

  const filteredCatalog = useMemo(() => {
    return allListingsPool.filter((item) => {
      const matchCat = selectedCategory === 'Tous' || item.category === selectedCategory;
      const q = searchQuery.trim().toLowerCase();
      return matchCat && (!q || item.title.toLowerCase().includes(q) || item.city.toLowerCase().includes(q) || item.sellerNote.toLowerCase().includes(q));
    });
  }, [allListingsPool, selectedCategory, searchQuery]);

  return (
    <div className="min-h-screen bg-[#0F0F12] text-[#F5F5F7]">
      <style>{`
        @keyframes cardPop { 0% { opacity: 0; transform: translateY(14px) scale(0.97); } 100% { opacity: 1; transform: translateY(0) scale(1); } }
        @keyframes priceSlam { 0% { transform: scale(1.18); } 60% { transform: scale(0.97); } 100% { transform: scale(1); } }
        @keyframes swipeIn { 0% { opacity: 0; transform: translateX(36px); } 100% { opacity: 1; transform: translateX(0); } }
        @keyframes lockPulse { 0% { transform: translate(-50%, -8px); opacity: 0; } 25% { transform: translate(-50%, 0); opacity: 1; } 100% { transform: translate(-50%, -12px); opacity: 0; } }
        @keyframes deckLeft { 0%, 100% { transform: translateX(0) rotate(0deg); } 50% { transform: translateX(-56px) rotate(-10deg); } }
        @keyframes deckRight { 0%, 100% { transform: translateX(0) rotate(0deg); } 50% { transform: translateX(56px) rotate(10deg); } }
        .animate-card-pop { animation: cardPop 0.35s ease-out both; }
        .animate-price-slam { animation: priceSlam 0.35s ease-out both; }
        .animate-swipe-in { animation: swipeIn 0.35s ease-out both; }
        .animate-lock-pulse { animation: lockPulse 1.1s ease-out forwards; }
        .animate-deck-left { animation: deckLeft 0.35s ease-in-out infinite; }
        .animate-deck-right { animation: deckRight 0.35s ease-in-out infinite; }
      `}</style>

      {shuffleOverlay && (
        <div className="fixed inset-0 z-50 bg-[#09090B]/95 flex flex-col items-center justify-center p-6 select-none">
          <div className="text-xs uppercase tracking-[0.25em] text-amber-400 font-bold mb-6 flex items-center gap-2">
            <Layers className="w-4 h-4" />
            CDV CORP · TIRAGE DE {shuffleOverlay.total} ANNONCES
          </div>
          {shuffleOverlay.phase === 'shuffle' ? (
            <>
              <div className="relative w-44 h-60 mb-6">
                <div className="absolute inset-0 rounded-2xl bg-[#1C1C22] border border-white/15 animate-deck-left flex items-center justify-center font-mono text-xs text-white/50">LBC</div>
                <div className="absolute inset-0 rounded-2xl bg-[#251E1B] border border-[#EC5A13]/60 animate-deck-right flex items-center justify-center font-mono text-xs text-[#EC5A13]">FBM</div>
                <div className="absolute inset-0 rounded-2xl bg-[#16161B] border-2 border-amber-400 flex flex-col items-center justify-between p-4">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-amber-400">DECK</span>
                  <span className="text-4xl font-black font-mono tabular-nums">{String(shuffleOverlay.drawn).padStart(2, '0')}</span>
                  <span className="text-xs font-mono text-zinc-400">/ {shuffleOverlay.total}</span>
                </div>
              </div>
              <p className="text-sm text-zinc-300 font-medium">Mélange des cartes en cours...</p>
            </>
          ) : (
            <div className="text-8xl font-black font-mono text-amber-400">{shuffleOverlay.label}</div>
          )}
        </div>
      )}

      {lockBanner && (
        <div className="fixed top-20 left-1/2 z-40 pointer-events-none animate-lock-pulse">
          <div className="px-5 py-2.5 rounded-full bg-[#18181F] border border-amber-400/70 text-amber-300 shadow-2xl flex items-center gap-2 text-sm font-bold">
            <Lock className="w-4 h-4" />
            MISE VERROUILLÉE
          </div>
        </div>
      )}

      {roundTransition && (
        <div className="fixed inset-0 z-40 bg-[#09090B]/90 backdrop-blur flex items-center justify-center p-6 pointer-events-none">
          <div className="max-w-lg w-full bg-[#16161B] border border-white/15 rounded-2xl p-6 shadow-2xl animate-swipe-in">
            <div className="flex justify-between text-xs font-bold uppercase tracking-wider text-amber-400 mb-2">
              <span>Manche {roundTransition.round} / {totalRounds}</span>
              <span>{roundTransition.category}</span>
            </div>
            <div className="text-xl font-extrabold line-clamp-2">{roundTransition.title}</div>
          </div>
        </div>
      )}

      {/* Topbar broadcast */}
      <header className="sticky top-0 z-30 bg-[#121217]/95 backdrop-blur border-b border-white/10">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-3">
          <button onClick={() => setScreen('LOBBY')} className="flex items-center gap-3 text-left shrink-0">
            <span className="px-2.5 py-1 rounded-md bg-[#EC5A13] text-white font-extrabold text-xs tracking-wide uppercase">
              CDV CORP
            </span>
            <span className="font-bold text-sm sm:text-base tracking-tight text-white">
              Le Juste Prix de l&apos;Absurde
            </span>
          </button>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={copyCode}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1C1C24] hover:bg-[#24242F] border border-white/10 text-xs font-semibold"
            >
              {copiedCode ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-zinc-400" />}
              <span className="font-mono">{roomCode}</span>
            </button>
            <button
              onClick={() => setScreen('DB')}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1C1C24] hover:bg-[#24242F] border border-white/10 text-xs font-semibold"
            >
              <Database className="w-3.5 h-3.5 text-amber-400" />
              <span>Catalogue ({allListingsPool.length})</span>
            </button>
            <button
              onClick={() => setSoundEnabled((s) => !s)}
              aria-label="Audio"
              className="p-2 rounded-lg bg-[#1C1C24] hover:bg-[#24242F] border border-white/10 text-zinc-200"
            >
              {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4 text-zinc-500" />}
            </button>
          </div>
        </div>
      </header>

      {statusMsg && (
        <div className="max-w-6xl mx-auto px-4 pt-3">
          <div className="bg-[#181820] border border-amber-400/30 rounded-xl px-4 py-2.5 text-xs text-amber-200 flex items-center justify-between">
            <span>{statusMsg}</span>
            <button onClick={() => setStatusMsg('')}><X className="w-4 h-4" /></button>
          </div>
        </div>
      )}

      <main className="max-w-6xl mx-auto px-4 py-6">
        {screen === 'LOBBY' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <section className="lg:col-span-5 bg-[#16161C] border border-white/10 rounded-2xl p-6 space-y-5">
              <div className="flex items-center justify-between">
                <h1 className="text-lg font-extrabold tracking-tight">Profil Joueur</h1>
                <span className="text-xs font-mono px-2.5 py-1 rounded-md bg-white/5 border border-white/10 text-amber-400">
                  #{profile.code}
                </span>
              </div>

              <div className="grid grid-cols-8 gap-1.5">
                {AVATARS.map((av) => (
                  <button
                    key={av}
                    onClick={() => saveProfile({ ...profile, avatar: av })}
                    className={`h-10 rounded-lg border text-lg flex items-center justify-center transition ${
                      profile.avatar === av
                        ? 'border-amber-400 bg-amber-400/15'
                        : 'border-white/10 bg-[#1E1E26] hover:border-white/25'
                    }`}
                  >
                    {av}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-3 gap-3">
                <input
                  value={profile.name}
                  onChange={(e) => saveProfile({ ...profile, name: e.target.value })}
                  placeholder="Pseudo"
                  className="col-span-2 px-3.5 py-2.5 rounded-xl bg-[#0F0F13] border border-white/10 text-sm font-medium focus:outline-none focus:border-amber-400"
                />
                <input
                  maxLength={4}
                  value={profile.code}
                  onChange={(e) => saveProfile({ ...profile, code: e.target.value.replace(/\D/g, '').slice(0, 4) })}
                  className="px-3 py-2.5 rounded-xl bg-[#0F0F13] border border-white/10 text-sm font-mono text-center focus:outline-none focus:border-amber-400"
                />
              </div>

              <div className="pt-4 border-t border-white/10 space-y-3">
                <button
                  onClick={createRoom}
                  className="w-full py-3 rounded-xl bg-[#EC5A13] hover:bg-[#d84f0d] text-white font-bold text-sm flex items-center justify-center gap-2 transition"
                >
                  <Users className="w-4 h-4" />
                  Générer un code salon
                </button>
                <div className="flex gap-2">
                  <input
                    value={joinInput}
                    onChange={(e) => setJoinInput(e.target.value.toUpperCase())}
                    placeholder="CODE SALON"
                    className="flex-1 px-3.5 py-2.5 rounded-xl bg-[#0F0F13] border border-white/10 text-sm font-mono uppercase focus:outline-none focus:border-amber-400"
                  />
                  <button
                    onClick={joinRoom}
                    className="px-4 py-2.5 rounded-xl bg-[#22222C] hover:bg-[#2B2B38] border border-white/10 text-sm font-semibold"
                  >
                    Appliquer
                  </button>
                </div>
              </div>
            </section>

            <section className="lg:col-span-7 bg-[#16161C] border border-white/10 rounded-2xl p-6 flex flex-col justify-between gap-6">
              <div className="space-y-5">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-400/10 border border-amber-400/30 text-amber-300 text-xs font-bold uppercase tracking-wider">
                  <Tv className="w-3.5 h-3.5" />
                  Plateau YouTube · 35 manches
                </div>
                <div>
                  <h2 className="text-2xl sm:text-3xl font-black tracking-tight">Prêt pour le tournage</h2>
                  <p className="text-sm text-zinc-400 mt-1">
                    Annonces Leboncoin &amp; Marketplace réalistes, révélation slot-machine, chrono verrouillable et sauvegarde locale.
                  </p>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div className="p-4 rounded-xl bg-[#0F0F13] border border-white/10">
                    <div className="text-2xl font-black font-mono text-white tabular-nums">{allListingsPool.length}</div>
                    <div className="text-xs text-zinc-400 mt-0.5">Annonces en base</div>
                  </div>
                  <div className="p-4 rounded-xl bg-[#0F0F13] border border-white/10">
                    <div className="text-2xl font-black font-mono text-amber-400 tabular-nums">{MATCH_ROUNDS}</div>
                    <div className="text-xs text-zinc-400 mt-0.5">Cartes / match</div>
                  </div>
                  <div className="p-4 rounded-xl bg-[#0F0F13] border border-white/10">
                    <div className="text-2xl font-black font-mono text-white tabular-nums">05:00</div>
                    <div className="text-xs text-zinc-400 mt-0.5">Chrono / manche</div>
                  </div>
                </div>
              </div>

              <button
                onClick={startMatch}
                className="w-full py-4 rounded-xl bg-amber-400 hover:bg-amber-300 text-[#0F0F12] font-black text-base flex items-center justify-center gap-2.5 shadow-lg transition"
              >
                <Play className="w-5 h-5 fill-current" />
                Mélanger 35 cartes &amp; lancer la partie
              </button>
            </section>
          </div>
        )}

        {screen === 'GAME' && currentListing && (
          <div key={currentRoundIdx} className="space-y-4 animate-swipe-in">
            <div className="bg-[#16161C] border border-white/10 rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-mono font-bold px-3 py-1 rounded-lg bg-amber-400/15 text-amber-300 border border-amber-400/30">
                  MANCHE {currentRoundIdx + 1} / {totalRounds}
                </span>
                {playerEntries.map(([key, p]) => (
                  <div key={key} className="flex items-center gap-2 px-3 py-1 rounded-lg bg-[#0F0F13] border border-white/10 text-xs">
                    <span>{p.avatar}</span>
                    <span className="font-semibold">{p.name}</span>
                    <span className="font-mono font-bold text-amber-400">{p.score || 0} pts</span>
                    {roundGuesses[key]?.locked && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
                  </div>
                ))}
              </div>
              <div className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl font-mono font-extrabold text-sm ${bothLocked ? 'bg-red-600 text-white' : 'bg-[#0F0F13] border border-white/10 text-white'}`}>
                <Clock className="w-4 h-4" />
                {formatClock(secondsLeft)}
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              <section className="lg:col-span-7 bg-[#16161C] border border-white/10 rounded-2xl overflow-hidden">
                <div className="relative aspect-[4/3] bg-[#0B0B0E]">
                  <SafePhoto
                    src={currentListing.photos?.[photoIdx]}
                    alt={currentListing.title}
                    className={`w-full h-full object-cover ${blurTrapPhoto ? 'blur-xl scale-105' : ''}`}
                  />
                  <div className="absolute top-3 left-3 flex gap-2">
                    <span className={`px-3 py-1 rounded-md text-xs font-extrabold uppercase text-white ${currentListing.platform === 'marketplace' ? 'bg-[#1877F2]' : 'bg-[#EC5A13]'}`}>
                      {currentListing.platform === 'marketplace' ? 'Marketplace' : 'leboncoin'}
                    </span>
                  </div>
                  <div className="absolute top-3 right-3 flex gap-1.5">
                    <button onClick={() => setBlurTrapPhoto((b) => !b)} className="p-2 rounded-lg bg-black/70 hover:bg-black text-white border border-white/15">
                      {blurTrapPhoto ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                    </button>
                    <button onClick={() => setLightboxOpen(true)} className="p-2 rounded-lg bg-black/70 hover:bg-black text-white border border-white/15">
                      <Maximize2 className="w-4 h-4" />
                    </button>
                  </div>
                  {(currentListing.photos?.length || 0) > 1 && (
                    <>
                      <button onClick={() => setPhotoIdx((i) => (i - 1 + currentListing.photos.length) % currentListing.photos.length)} className="absolute left-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/70 text-white">
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <button onClick={() => setPhotoIdx((i) => (i + 1) % currentListing.photos.length)} className="absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/70 text-white">
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </>
                  )}
                </div>
                <div className="p-4 flex flex-wrap gap-2 border-t border-white/10">
                  {(currentListing.specs || []).map((sp) => (
                    <span key={sp} className="px-2.5 py-1 rounded-md bg-white/5 border border-white/10 text-xs text-zinc-300 font-medium">
                      {sp}
                    </span>
                  ))}
                </div>
              </section>

              <section className="lg:col-span-5 bg-[#16161C] border border-white/10 rounded-2xl p-5 flex flex-col justify-between gap-5">
                <div className="space-y-4">
                  <div className="flex items-center justify-between text-xs text-zinc-400">
                    <span className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5 text-[#EC5A13]" />{currentListing.city}</span>
                    <span className="px-2.5 py-0.5 rounded bg-white/5 text-zinc-200 font-semibold">{currentListing.category}</span>
                  </div>
                  <h1 className="text-xl font-extrabold leading-snug text-white">{currentListing.title}</h1>
                  <div className="p-4 rounded-xl bg-[#0F0F13] border border-white/10">
                    <div className="flex justify-between items-center mb-1.5">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">Note vendeur</span>
                      <button onClick={() => setHideNote((h) => !h)} className="text-xs text-amber-400 hover:underline">
                        {hideNote ? 'Dévoiler' : 'Masquer'}
                      </button>
                    </div>
                    <p className={`text-sm text-zinc-200 leading-relaxed ${hideNote ? 'blur-sm select-none' : ''}`}>
                      {currentListing.sellerNote}
                    </p>
                  </div>
                </div>

                {!isRevealed ? (
                  <form onSubmit={handleLockPrice} className="space-y-3 pt-3 border-t border-white/10">
                    <div className="flex gap-2">
                      <input
                        type="number"
                        min="0"
                        required
                        disabled={Boolean(myGuessState?.locked)}
                        value={guessInput}
                        onChange={(e) => setGuessInput(e.target.value)}
                        placeholder="Estimation en €"
                        className="flex-1 px-4 py-3 rounded-xl bg-[#0F0F13] border border-white/15 font-mono text-base focus:outline-none focus:border-amber-400"
                      />
                      <button
                        type="submit"
                        disabled={Boolean(myGuessState?.locked)}
                        className={`px-5 py-3 rounded-xl font-bold text-sm flex items-center gap-2 ${
                          myGuessState?.locked ? 'bg-emerald-600 text-white' : 'bg-[#EC5A13] hover:bg-[#d84f0d] text-white'
                        }`}
                      >
                        <Lock className="w-4 h-4" />
                        {myGuessState?.locked ? 'Verrouillé' : 'Valider'}
                      </button>
                    </div>
                    <div className="flex justify-between text-xs text-zinc-400">
                      <button type="button" onClick={revealCurrentRound} className="text-amber-400 hover:underline font-semibold">
                        Révéler le prix maintenant
                      </button>
                      <button type="button" onClick={() => setStatusMsg('Annonce marquée pour montage.')} className="flex items-center gap-1 hover:text-white">
                        <Flag className="w-3.5 h-3.5" />Clip
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className="space-y-3 pt-3 border-t border-white/10 animate-card-pop">
                    <div className={`p-4 rounded-xl bg-[#0B0B0F] border border-amber-400/50 flex items-center justify-between ${revealStage >= 3 ? 'animate-price-slam' : ''}`}>
                      <span className="text-xs uppercase tracking-wider text-amber-400 font-extrabold">Prix réel</span>
                      <span className="text-3xl font-black font-mono text-white">
                        {formatEuro(revealStage >= 3 ? currentListing.price : rollingPrice)}
                      </span>
                    </div>
                    {playerEntries.map(([key, p]) => {
                      const g = roundGuesses[key]?.value;
                      const finalPts = typeof g === 'number' ? computeRoundScore(g, currentListing.price) : 0;
                      const shownPts = revealStage >= 4 ? finalPts : (animatedPoints[key] ?? 0);
                      return (
                        <div key={key} className="p-3 rounded-xl bg-[#0F0F13] border border-white/10 flex items-center justify-between">
                          <span className="text-sm font-semibold">{p.avatar} {p.name} <span className="text-zinc-400 font-mono text-xs">({typeof g === 'number' ? formatEuro(g) : '—'})</span></span>
                          <span className="font-mono font-extrabold text-amber-400">+{shownPts} pts</span>
                        </div>
                      );
                    })}
                    <div className="flex gap-2">
                      {revealStage < 4 && (
                        <button onClick={skipRevealAnimation} className="px-4 py-3 rounded-xl bg-[#22222C] border border-white/10 text-xs font-bold flex items-center gap-1.5">
                          <FastForward className="w-4 h-4" />Passer
                        </button>
                      )}
                      <button onClick={handleNextRound} className="flex-1 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-[#0F0F12] font-black text-sm">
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
          <section className="bg-[#16161C] border border-white/10 rounded-2xl p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h1 className="text-2xl font-black flex items-center gap-2.5"><Trophy className="w-6 h-6 text-amber-400" />Classement final</h1>
              <button onClick={() => setScreen('LOBBY')} className="px-4 py-2.5 rounded-xl bg-amber-400 text-[#0F0F12] text-sm font-black flex items-center gap-2">
                <RotateCcw className="w-4 h-4" />Rejouer
              </button>
            </div>
            {[...playerEntries]
              .sort((a, b) => (b[1].score || 0) - (a[1].score || 0))
              .map(([key, p], i) => (
                <div key={key} className="flex items-center justify-between p-4 rounded-xl bg-[#0F0F13] border border-white/10">
                  <span className="font-bold text-base">#{i + 1} {p.avatar} {p.name}</span>
                  <span className="font-mono font-black text-amber-400 text-lg">{p.score || 0} pts</span>
                </div>
              ))}
          </section>
        )}

        {screen === 'DB' && (
          <div className="space-y-5">
            <section className="bg-[#16161C] border border-white/10 rounded-2xl p-6 space-y-4">
              <div className="flex justify-between items-center">
                <h1 className="text-lg font-extrabold flex items-center gap-2"><Sparkles className="w-5 h-5 text-amber-400" />Ajouter une annonce</h1>
                <button onClick={() => setScreen('LOBBY')} className="text-xs text-amber-400 hover:underline">Retour</button>
              </div>
              <form onSubmit={addCustomListing} className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <select value={newListing.platform} onChange={(e) => setNewListing({ ...newListing, platform: e.target.value })} className="px-3.5 py-2.5 rounded-xl bg-[#0F0F13] border border-white/10 text-sm">
                  <option value="leboncoin">leboncoin</option>
                  <option value="marketplace">Facebook Marketplace</option>
                </select>
                <select value={newListing.category} onChange={(e) => setNewListing({ ...newListing, category: e.target.value })} className="px-3.5 py-2.5 rounded-xl bg-[#0F0F13] border border-white/10 text-sm">
                  {CATEGORIES.filter((c) => c !== 'Tous').map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
                <input type="number" required placeholder="Prix réel (€)" value={newListing.price} onChange={(e) => setNewListing({ ...newListing, price: e.target.value })} className="px-3.5 py-2.5 rounded-xl bg-[#0F0F13] border border-white/10 text-sm font-mono" />
                <input required placeholder="Titre de l'annonce" value={newListing.title} onChange={(e) => setNewListing({ ...newListing, title: e.target.value })} className="md:col-span-2 px-3.5 py-2.5 rounded-xl bg-[#0F0F13] border border-white/10 text-sm" />
                <input placeholder="Ville (ex: Lens 62300)" value={newListing.city} onChange={(e) => setNewListing({ ...newListing, city: e.target.value })} className="px-3.5 py-2.5 rounded-xl bg-[#0F0F13] border border-white/10 text-sm" />
                <textarea rows={2} placeholder="Description vendeur" value={newListing.sellerNote} onChange={(e) => setNewListing({ ...newListing, sellerNote: e.target.value })} className="md:col-span-3 px-3.5 py-2.5 rounded-xl bg-[#0F0F13] border border-white/10 text-sm" />
                <textarea rows={2} placeholder="URL photo (1 par ligne, optionnel)" value={newListing.photosText} onChange={(e) => setNewListing({ ...newListing, photosText: e.target.value })} className="md:col-span-2 px-3.5 py-2.5 rounded-xl bg-[#0F0F13] border border-white/10 text-sm font-mono" />
                <button type="submit" className="px-4 py-2.5 rounded-xl bg-[#EC5A13] hover:bg-[#d84f0d] text-white font-bold text-sm flex items-center justify-center gap-2">
                  <Plus className="w-4 h-4" />Enregistrer
                </button>
              </form>
            </section>

            <section className="bg-[#16161C] border border-white/10 rounded-2xl p-6 space-y-4">
              <div className="flex flex-wrap gap-3 justify-between">
                <div className="flex flex-wrap gap-1.5">
                  {CATEGORIES.map((c) => (
                    <button key={c} onClick={() => setSelectedCategory(c)} className={`px-3 py-1.5 rounded-lg text-xs font-bold ${selectedCategory === c ? 'bg-amber-400 text-[#0F0F12]' : 'bg-[#0F0F13] text-zinc-300 border border-white/10'}`}>
                      {c}
                    </button>
                  ))}
                </div>
                <div className="relative w-64">
                  <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Rechercher..." className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#0F0F13] border border-white/10 text-sm" />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredCatalog.map((item) => (
                  <article key={item.id} className="border border-white/10 rounded-xl overflow-hidden bg-[#0F0F13]">
                    <SafePhoto src={item.photos?.[0]} alt={item.title} className="w-full h-36 object-cover" />
                    <div className="p-3.5">
                      <div className="flex justify-between text-xs text-zinc-400">
                        <span>{item.city}</span>
                        <span className="font-mono font-bold text-amber-400">{formatEuro(item.price)}</span>
                      </div>
                      <h3 className="font-bold text-sm line-clamp-1 mt-1 text-white">{item.title}</h3>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          </div>
        )}
      </main>

      {lightboxOpen && currentListing && (
        <div className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-4">
          <button onClick={() => setLightboxOpen(false)} className="absolute top-4 right-4 p-2.5 rounded-xl bg-white/10 text-white">
            <X className="w-6 h-6" />
          </button>
          <SafePhoto src={currentListing.photos?.[photoIdx]} alt={currentListing.title} className="max-h-[85vh] max-w-full rounded-xl object-contain" />
        </div>
      )}
    </div>
  );
}
