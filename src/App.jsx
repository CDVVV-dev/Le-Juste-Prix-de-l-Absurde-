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
  Zap,
  FastForward,
  Lock,
  Layers,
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

const FALLBACK_PHOTO =
  'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=1000&q=80';

const SEED_LISTINGS = [
  {
    id: 'seed-1',
    platform: 'leboncoin',
    title: 'Twingo 1 collector "jamais brusquée" — contrôle technique à prévoir',
    category: 'Auto / Moto',
    city: 'Arras (62000)',
    price: 4900,
    sellerNote: 'Prix ferme, je sais ce que je vends. Clim à recharger, vitre passager qui descend toute seule.',
    specs: ['Essence', '214 000 km', 'Collector'],
    photos: [
      'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1000&q=80',
    ],
  },
  {
    id: 'seed-2',
    platform: 'marketplace',
    title: 'PC Gamer RGB "ultra fluide" sans carte graphique',
    category: 'Tech',
    city: 'Lille (59000)',
    price: 1150,
    sellerNote: 'Tour très propre avec 9 ventilateurs arc-en-ciel. Parfait pour lancer Discord et le fond d’écran.',
    specs: ['DDR4', 'RGB', 'Sans GPU'],
    photos: [
      'https://images.unsplash.com/photo-1587202372775-e229f172b9d7?auto=format&fit=crop&w=1000&q=80',
    ],
  },
  {
    id: 'seed-3',
    platform: 'leboncoin',
    title: 'Studio 9 m² vue sur mur porteur — charme authentique',
    category: 'Immobilier',
    city: 'Paris (75018)',
    price: 189000,
    sellerNote: 'Douche sur le palier partagée avec 4 voisins sympathiques. Fort potentiel.',
    specs: ['9 m²', 'DPE G', 'Coup de cœur'],
    photos: [
      'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1000&q=80',
    ],
  },
  {
    id: 'seed-4',
    platform: 'marketplace',
    title: 'Canapé d’angle "esprit nuage" — une tache de sauce samouraï',
    category: 'Mobilier',
    city: 'Lens (62300)',
    price: 680,
    sellerNote: 'À venir chercher au 4e sans ascenseur. Coussin central un peu affaissé.',
    specs: ['Tissu', '3 places', 'À nettoyer'],
    photos: [
      'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=1000&q=80',
    ],
  },
  {
    id: 'seed-5',
    platform: 'leboncoin',
    title: 'Hoodie oversize édition limitée "prototype studio"',
    category: 'Mode',
    city: 'Lyon (69001)',
    price: 240,
    sellerNote: 'Jamais porté dehors, juste essayé 3 minutes devant le miroir. Étiquette coupée.',
    specs: ['Coton lourd', 'Taille L', 'Unisexe'],
    photos: [
      'https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=1000&q=80',
    ],
  },
  {
    id: 'seed-6',
    platform: 'marketplace',
    title: 'Lot de 14 câbles HDMI mystères + télécommande sans TV',
    category: 'Insolite',
    city: 'Béthune (62400)',
    price: 75,
    sellerNote: 'Je ne sais plus lequel marche mais au moins il y en a beaucoup.',
    specs: ['Lot', 'Occasion', 'Surprise'],
    photos: [
      'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1000&q=80',
    ],
  },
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

function playCardFlick() {
  playBeep(920 + Math.random() * 340, 0.035, 'triangle', 0.045);
}

function playLockSound() {
  playBeep(440, 0.08, 'triangle', 0.1);
  setTimeout(() => playBeep(880, 0.16, 'sine', 0.11), 70);
}

function playSwipeSound() {
  playBeep(260, 0.09, 'sawtooth', 0.045);
  setTimeout(() => playBeep(520, 0.12, 'triangle', 0.06), 60);
}

function playRevealFanfare() {
  playBeep(523.25, 0.12, 'triangle', 0.09);
  setTimeout(() => playBeep(659.25, 0.12, 'triangle', 0.09), 90);
  setTimeout(() => playBeep(783.99, 0.18, 'triangle', 0.1), 180);
  setTimeout(() => playBeep(1046.5, 0.32, 'sine', 0.11), 280);
}

function formatEuro(val) {
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'EUR',
    maximumFractionDigits: 0,
  }).format(Number(val) || 0);
}

function formatClock(sec) {
  const s = Math.max(0, sec);
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
}

function computeRoundScore(guess, realPrice) {
  if (!realPrice || realPrice <= 0) return 0;
  const diffRatio = Math.abs(guess - realPrice) / realPrice;
  if (diffRatio === 0) return 1250;
  const accuracy = Math.max(0, 1 - diffRatio);
  return Math.round(Math.pow(accuracy, 1.35) * 1000);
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

export default function App() {
  const [profile, setProfile] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('cdv_profile') || 'null');
      if (saved?.name && saved?.code) return saved;
    } catch {}
    return { name: 'Cody', avatar: '🐍', code: String(Math.floor(1000 + Math.random() * 9000)) };
  });

  const [customListings, setCustomListings] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('cdv_custom_listings') || '[]');
    } catch {
      return [];
    }
  });

  const [screen, setScreen] = useState('LOBBY');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [roomCode, setRoomCode] = useState('LOCAL');
  const [joinInput, setJoinInput] = useState('');
  const [roomData, setRoomData] = useState(() => ({
    code: 'LOCAL',
    status: 'LOBBY',
    roundIndex: 0,
    roundStartedAt: Date.now(),
    deck: pickRandomDeck(SEED_LISTINGS, MATCH_ROUNDS),
    players: {
      'Cody#1000': { name: 'Cody', avatar: '🐍', code: '1000', score: 0 },
    },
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
    category: 'Tech',
    city: 'Paris (75000)',
    price: '',
    sellerNote: '',
    photosText: '',
  });

  const allListingsPool = useMemo(() => [...customListings, ...SEED_LISTINGS], [customListings]);
  const playerKey = `${profile.name.trim() || 'Joueur'}#${profile.code}`;

  useEffect(() => {
    setRoomData((prev) => {
      const players = { ...(prev?.players || {}) };
      if (!players[playerKey]) {
        players[playerKey] = { name: profile.name, avatar: profile.avatar, code: profile.code, score: 0 };
      }
      return { ...prev, players };
    });
  }, [playerKey, profile.name, profile.avatar, profile.code]);

  const saveProfile = (next) => {
    setProfile(next);
    try {
      localStorage.setItem('cdv_profile', JSON.stringify(next));
    } catch {}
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

  const bothLocked =
    playerEntries.length >= 2 &&
    playerEntries.every(([key]) => Boolean(roundGuesses[key]?.locked));

  const clearShuffleTimers = () => {
    shuffleTimersRef.current.forEach((id) => clearInterval(id));
    shuffleTimersRef.current.forEach((id) => clearTimeout(id));
    shuffleTimersRef.current = [];
  };

  const clearRevealTimers = () => {
    revealTimersRef.current.forEach((id) => clearInterval(id));
    revealTimersRef.current.forEach((id) => clearTimeout(id));
    revealTimersRef.current = [];
  };

  const triggerDeckShuffleIntro = (count = MATCH_ROUNDS) => {
    clearShuffleTimers();
    setShuffleOverlay({ drawn: 1, total: count, phase: 'shuffle', label: 'MÉLANGE' });

    const shuffleInterval = setInterval(() => {
      if (soundEnabled) playCardFlick();
      setShuffleOverlay((prev) =>
        !prev || prev.phase !== 'shuffle'
          ? prev
          : { ...prev, drawn: Math.min(count, prev.drawn + 2) }
      );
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
      const tDone = setTimeout(() => setShuffleOverlay(null), 1750);
      shuffleTimersRef.current.push(tDone);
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

    const tRollStart = setTimeout(() => {
      setRevealStage(2);
      const rollInterval = setInterval(() => {
        const spread = Math.max(250, realPrice * 1.9);
        setRollingPrice(Math.round(Math.random() * spread));
        if (soundEnabled) playBeep(320 + Math.random() * 240, 0.04, 'square', 0.03);
      }, 55);
      revealTimersRef.current.push(rollInterval);

      const tLockPrice = setTimeout(() => {
        clearInterval(rollInterval);
        setRollingPrice(realPrice);
        setRevealStage(3);
        if (soundEnabled) playRevealFanfare();

        const duration = 1200;
        const startTime = performance.now();
        const animFrame = setInterval(() => {
          const progress = Math.min(1, (performance.now() - startTime) / duration);
          const eased = 1 - Math.pow(1 - progress, 3);
          const nextPts = {};
          Object.entries(targetPoints).forEach(([k, target]) => {
            nextPts[k] = Math.round(target * eased);
          });
          setAnimatedPoints(nextPts);
          if (progress >= 1) {
            clearInterval(animFrame);
            setRevealStage(4);
          }
        }, 24);
        revealTimersRef.current.push(animFrame);
      }, 1150);
      revealTimersRef.current.push(tLockPrice);
    }, 650);
    revealTimersRef.current.push(tRollStart);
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
      setRoundTransition({
        round: currentRoundIdx + 1,
        category: nextItem?.category || 'Annonce',
        title: nextItem?.title || '',
      });
      if (soundEnabled) playSwipeSound();
      const t = setTimeout(() => setRoundTransition(null), 950);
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

  useEffect(() => {
    return () => {
      clearRevealTimers();
      clearShuffleTimers();
    };
  }, []);

  useEffect(() => {
    if (screen !== 'GAME' || isRevealed || shuffleOverlay) return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (bothLocked && !fastTriggeredRef.current && prev > FAST_SECONDS) {
          fastTriggeredRef.current = true;
          if (soundEnabled) playBeep(880, 0.18, 'triangle');
          return FAST_SECONDS;
        }
        if (prev <= 1) {
          clearInterval(timer);
          revealCurrentRound();
          return 0;
        }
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
      guesses: {
        ...(prev?.guesses || {}),
        [currentRoundIdx]: {
          ...roundGuesses,
          [playerKey]: { value: numeric, locked: true },
        },
      },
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
      if (typeof g === 'number') {
        const pts = computeRoundScore(g, realPrice);
        nextPlayers[key] = { ...nextPlayers[key], score: (nextPlayers[key].score || 0) + pts };
      }
    });

    setRoomData((prev) => ({
      ...(prev || {}),
      players: nextPlayers,
      revealed: { ...(prev?.revealed || {}), [currentRoundIdx]: true },
    }));
  };

  const handleNextRound = () => {
    clearRevealTimers();
    const nextIdx = currentRoundIdx + 1;
    if (nextIdx >= totalRounds) {
      setScreen('PODIUM');
      return;
    }
    setRoomData((prev) => ({ ...(prev || {}), roundIndex: nextIdx, roundStartedAt: Date.now() }));
  };

  const copyCode = () => {
    if (!roomCode) return;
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
      sellerNote: newListing.sellerNote.trim() || 'Annonce ajoutée.',
      specs: ['Ajout manuel', 'Mode Absurde'],
      photos: photos.length ? photos : [FALLBACK_PHOTO],
    };

    const next = [item, ...customListings];
    setCustomListings(next);
    try {
      localStorage.setItem('cdv_custom_listings', JSON.stringify(next));
    } catch {}
    setNewListing({
      platform: 'leboncoin',
      title: '',
      category: 'Tech',
      city: 'Paris (75000)',
      price: '',
      sellerNote: '',
      photosText: '',
    });
    setStatusMsg('Annonce ajoutée.');
  };

  const filteredCatalog = useMemo(() => {
    return allListingsPool.filter((item) => {
      const matchCat = selectedCategory === 'Tous' || item.category === selectedCategory;
      const q = searchQuery.trim().toLowerCase();
      const matchQ =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.city.toLowerCase().includes(q) ||
        item.sellerNote.toLowerCase().includes(q);
      return matchCat && matchQ;
    });
  }, [allListingsPool, selectedCategory, searchQuery]);

  const closestPlayerKey = useMemo(() => {
    if (!currentListing) return null;
    let bestKey = null;
    let bestDiff = Infinity;
    playerEntries.forEach(([key]) => {
      const g = roundGuesses[key]?.value;
      if (typeof g === 'number') {
        const diff = Math.abs(g - currentListing.price);
        if (diff < bestDiff) {
          bestDiff = diff;
          bestKey = key;
        }
      }
    });
    return bestKey;
  }, [playerEntries, roundGuesses, currentListing]);

  return (
    <div className="min-h-screen bg-[#F4F2EE] text-[#1A1918]">
      <style>{`
        @keyframes cardPop { 0% { opacity: 0; transform: translateY(16px) scale(0.96); } 100% { opacity: 1; transform: translateY(0) scale(1); } }
        @keyframes priceSlam { 0% { transform: scale(1.22); } 60% { transform: scale(0.96); } 100% { transform: scale(1); } }
        @keyframes swipeIn { 0% { opacity: 0; transform: translateX(60px) scale(0.98); } 100% { opacity: 1; transform: translateX(0) scale(1); } }
        @keyframes lockPulse { 0% { transform: scale(0.85); opacity: 0; } 30% { transform: scale(1.06); opacity: 1; } 100% { transform: scale(1); opacity: 0; } }
        @keyframes countdownPop { 0% { transform: scale(0.5); opacity: 0; } 45% { transform: scale(1.18); opacity: 1; } 100% { transform: scale(0.95); opacity: 0.9; } }
        @keyframes deckLeft { 0%, 100% { transform: translateX(0) rotate(0deg); } 50% { transform: translateX(-64px) rotate(-11deg); } }
        @keyframes deckRight { 0%, 100% { transform: translateX(0) rotate(0deg); } 50% { transform: translateX(64px) rotate(11deg); } }
        .animate-card-pop { animation: cardPop 0.42s cubic-bezier(0.22, 1, 0.36, 1) both; }
        .animate-price-slam { animation: priceSlam 0.38s cubic-bezier(0.22, 1, 0.36, 1) both; }
        .animate-swipe-in { animation: swipeIn 0.45s cubic-bezier(0.22, 1, 0.36, 1) both; }
        .animate-lock-pulse { animation: lockPulse 1.1s ease-out forwards; }
        .animate-countdown-pop { animation: countdownPop 0.44s ease-out both; }
        .animate-deck-left { animation: deckLeft 0.36s ease-in-out infinite; }
        .animate-deck-right { animation: deckRight 0.36s ease-in-out infinite; }
      `}</style>

      {shuffleOverlay && (
        <div className="fixed inset-0 z-50 bg-[#1A1918]/95 text-white flex flex-col items-center justify-center p-6 select-none">
          <div className="text-xs uppercase tracking-[0.26em] text-[#EC5A13] font-bold mb-6 flex items-center gap-2">
            <Layers className="w-4 h-4" />
            CDV CORP · TIRAGE DE {shuffleOverlay.total} ANNONCES
          </div>
          {shuffleOverlay.phase === 'shuffle' ? (
            <>
              <div className="relative w-44 h-60 mb-7">
                <div className="absolute inset-0 rounded-2xl bg-[#2A2825] border-2 border-white/25 shadow-2xl animate-deck-left flex items-center justify-center text-xs font-mono text-white/60">LBC</div>
                <div className="absolute inset-0 rounded-2xl bg-[#34312D] border-2 border-[#EC5A13]/70 shadow-2xl animate-deck-right flex items-center justify-center text-xs font-mono text-[#EC5A13]">FBM</div>
                <div className="absolute inset-0 rounded-2xl bg-white text-[#1A1918] border-2 border-[#EC5A13] shadow-2xl flex flex-col items-center justify-between p-4">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-[#EC5A13]">PAQUET</span>
                  <span className="text-4xl font-black font-mono tabular-nums">{String(shuffleOverlay.drawn).padStart(2, '0')}</span>
                  <span className="text-[11px] font-mono text-[#5C5852]">/ {shuffleOverlay.total}</span>
                </div>
              </div>
              <div className="text-sm font-semibold text-white/85">Mélange des cartes en cours...</div>
            </>
          ) : (
            <div key={shuffleOverlay.label} className="text-8xl sm:text-9xl font-black font-mono animate-countdown-pop">
              {shuffleOverlay.label}
            </div>
          )}
        </div>
      )}

      {lockBanner && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-40 pointer-events-none animate-lock-pulse">
          <div className="px-5 py-2.5 rounded-full bg-[#1A1918] text-white border-2 border-[#EC5A13] shadow-xl flex items-center gap-2 text-sm font-bold">
            <Lock className="w-4 h-4 text-[#EC5A13]" />
            MISE VERROUILLÉE
          </div>
        </div>
      )}

      {roundTransition && (
        <div className="fixed inset-0 z-40 bg-[#F4F2EE]/95 backdrop-blur flex items-center justify-center p-6 pointer-events-none">
          <div className="max-w-lg w-full bg-white border-2 border-[#1A1918] rounded-2xl p-6 shadow-2xl animate-swipe-in">
            <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-[#EC5A13] mb-2">
              <span>Manche {roundTransition.round} / {totalRounds}</span>
              <span>{roundTransition.category}</span>
            </div>
            <div className="text-xl font-black text-[#1A1918] line-clamp-2">{roundTransition.title}</div>
          </div>
        </div>
      )}

      <header className="sticky top-0 z-30 bg-[#F4F2EE]/95 backdrop-blur border-b border-[#DCD8D0]">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-3">
          <button onClick={() => setScreen('LOBBY')} className="flex items-center gap-2.5 text-left">
            <span className="px-2.5 py-1 rounded bg-[#EC5A13] text-white font-bold text-sm">leboncoin</span>
            <span className="font-bold text-[#1A1918]">Prix de l&apos;Absurde</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={copyCode}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#DCD8D0] bg-white text-xs font-semibold"
            >
              {copiedCode ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              Salon {roomCode}
            </button>
            <button
              onClick={() => setScreen('DB')}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#DCD8D0] bg-white text-xs font-semibold"
            >
              <Database className="w-3.5 h-3.5" />
              Base ({allListingsPool.length})
            </button>
            <button
              onClick={() => setSoundEnabled((s) => !s)}
              className="p-2 rounded-lg border border-[#DCD8D0] bg-white"
            >
              {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </header>

      {statusMsg && (
        <div className="max-w-6xl mx-auto px-4 pt-3">
          <div className="bg-white border border-[#DCD8D0] rounded-lg px-3.5 py-2 text-xs flex items-center justify-between">
            <span>{statusMsg}</span>
            <button onClick={() => setStatusMsg('')}><X className="w-3.5 h-3.5" /></button>
          </div>
        </div>
      )}

      <main className="max-w-6xl mx-auto px-4 py-6">
        {screen === 'LOBBY' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <section className="lg:col-span-5 bg-white border border-[#DCD8D0] rounded-xl p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h1 className="text-lg font-bold">Profil Joueur</h1>
                <span className="text-xs font-mono px-2 py-0.5 rounded bg-[#F4F2EE] border border-[#DCD8D0]">#{profile.code}</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {AVATARS.map((av) => (
                  <button
                    key={av}
                    onClick={() => saveProfile({ ...profile, avatar: av })}
                    className={`w-10 h-10 rounded-lg border text-lg ${
                      profile.avatar === av ? 'border-[#EC5A13] bg-[#FFF4EE]' : 'border-[#DCD8D0] bg-[#FAF9F7]'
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
                  className="col-span-2 px-3 py-2 rounded-lg border border-[#DCD8D0] text-sm"
                />
                <input
                  maxLength={4}
                  value={profile.code}
                  onChange={(e) => saveProfile({ ...profile, code: e.target.value.replace(/\D/g, '').slice(0, 4) })}
                  className="px-3 py-2 rounded-lg border border-[#DCD8D0] text-sm font-mono"
                />
              </div>
              <div className="pt-2 border-t border-[#ECE8E0] space-y-2.5">
                <button
                  onClick={createRoom}
                  className="w-full py-2.5 rounded-lg bg-[#EC5A13] text-white font-semibold text-sm flex items-center justify-center gap-2"
                >
                  <Users className="w-4 h-4" />
                  Nouveau code salon
                </button>
                <div className="flex gap-2">
                  <input
                    value={joinInput}
                    onChange={(e) => setJoinInput(e.target.value.toUpperCase())}
                    placeholder="CODE SALON"
                    className="flex-1 px-3 py-2 rounded-lg border border-[#DCD8D0] text-sm font-mono uppercase"
                  />
                  <button onClick={joinRoom} className="px-4 py-2 rounded-lg border border-[#1A1918] text-sm font-semibold">
                    Appliquer
                  </button>
                </div>
              </div>
            </section>

            <section className="lg:col-span-7 bg-white border border-[#DCD8D0] rounded-xl p-5 flex flex-col justify-between space-y-5">
              <div className="space-y-4">
                <h2 className="text-lg font-bold">Prêt pour le tournage</h2>
                <div className="grid grid-cols-3 gap-3 text-center">
                  <div className="p-3 rounded-lg bg-[#F4F2EE]">
                    <div className="text-lg font-bold tabular-nums">{allListingsPool.length}</div>
                    <div className="text-xs text-[#5C5852]">Annonces</div>
                  </div>
                  <div className="p-3 rounded-lg bg-[#F4F2EE]">
                    <div className="text-lg font-bold tabular-nums">{MATCH_ROUNDS}</div>
                    <div className="text-xs text-[#5C5852]">Cartes tirées</div>
                  </div>
                  <div className="p-3 rounded-lg bg-[#F4F2EE]">
                    <div className="text-lg font-bold tabular-nums">5:00</div>
                    <div className="text-xs text-[#5C5852]">Chrono / manche</div>
                  </div>
                </div>
              </div>
              <button
                onClick={startMatch}
                className="w-full py-3 rounded-lg bg-[#1A1918] text-white font-semibold text-sm flex items-center justify-center gap-2"
              >
                <Play className="w-4 h-4" />
                Mélanger 35 cartes &amp; lancer
              </button>
            </section>
          </div>
        )}

        {screen === 'GAME' && currentListing && (
          <div key={currentRoundIdx} className="space-y-4 animate-swipe-in">
            <div className="bg-white border border-[#DCD8D0] rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="text-xs font-semibold px-2.5 py-1 rounded bg-[#F4F2EE]">
                  Manche {currentRoundIdx + 1} / {totalRounds}
                </span>
                {playerEntries.map(([key, p]) => (
                  <div key={key} className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-[#DCD8D0] text-xs bg-[#FAF9F7]">
                    <span>{p.avatar}</span>
                    <span className="font-semibold">{p.name}</span>
                    <span className="font-mono font-bold text-[#EC5A13]">{p.score || 0} pts</span>
                    {roundGuesses[key]?.locked && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />}
                  </div>
                ))}
              </div>
              <div className={`flex items-center gap-1.5 px-3 py-1 rounded-lg font-mono font-bold text-sm ${bothLocked ? 'bg-red-600 text-white' : 'bg-[#F4F2EE]'}`}>
                <Clock className="w-4 h-4" />
                {formatClock(secondsLeft)}
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              <section className="lg:col-span-7 bg-white border border-[#DCD8D0] rounded-xl overflow-hidden">
                <div className="relative aspect-[4/3] bg-[#EAE6DF]">
                  <img
                    src={currentListing.photos?.[photoIdx] || FALLBACK_PHOTO}
                    alt={currentListing.title}
                    className={`w-full h-full object-cover ${blurTrapPhoto ? 'blur-xl scale-105' : ''}`}
                  />
                  <div className="absolute top-3 left-3 flex gap-2">
                    <span className={`px-2.5 py-1 rounded text-xs font-bold text-white ${currentListing.platform === 'marketplace' ? 'bg-[#1877F2]' : 'bg-[#EC5A13]'}`}>
                      {currentListing.platform === 'marketplace' ? 'Marketplace' : 'leboncoin'}
                    </span>
                  </div>
                  <div className="absolute top-3 right-3 flex gap-1.5">
                    <button onClick={() => setBlurTrapPhoto((b) => !b)} className="p-2 rounded-lg bg-black/65 text-white">
                      {blurTrapPhoto ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                    </button>
                    <button onClick={() => setLightboxOpen(true)} className="p-2 rounded-lg bg-black/65 text-white">
                      <Maximize2 className="w-4 h-4" />
                    </button>
                  </div>
                  {(currentListing.photos?.length || 0) > 1 && (
                    <>
                      <button
                        onClick={() => setPhotoIdx((i) => (i - 1 + currentListing.photos.length) % currentListing.photos.length)}
                        className="absolute left-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/90"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => setPhotoIdx((i) => (i + 1) % currentListing.photos.length)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/90"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </>
                  )}
                </div>
              </section>

              <section className="lg:col-span-5 bg-white border border-[#DCD8D0] rounded-xl p-5 flex flex-col justify-between space-y-4">
                <div className="space-y-3">
                  <div className="flex justify-between text-xs text-[#5C5852]">
                    <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" />{currentListing.city}</span>
                    <span>{currentListing.category}</span>
                  </div>
                  <h1 className="text-xl font-bold">{currentListing.title}</h1>
                  <div className="p-3.5 rounded-lg bg-[#FAF9F7] border border-[#ECE8E0]">
                    <div className="flex justify-between mb-1">
                      <span className="text-xs font-semibold text-[#5C5852]">Description vendeur</span>
                      <button onClick={() => setHideNote((h) => !h)} className="text-xs underline">{hideNote ? 'Dévoiler' : 'Masquer'}</button>
                    </div>
                    <p className={`text-sm ${hideNote ? 'blur-sm select-none' : ''}`}>{currentListing.sellerNote}</p>
                  </div>
                </div>

                {!isRevealed ? (
                  <form onSubmit={handleLockPrice} className="space-y-3 pt-2 border-t border-[#ECE8E0]">
                    <div className="flex gap-2">
                      <input
                        type="number"
                        min="0"
                        required
                        disabled={Boolean(myGuessState?.locked)}
                        value={guessInput}
                        onChange={(e) => setGuessInput(e.target.value)}
                        placeholder="Ex: 450"
                        className="flex-1 px-3.5 py-2.5 rounded-lg border border-[#DCD8D0] font-mono"
                      />
                      <button
                        type="submit"
                        disabled={Boolean(myGuessState?.locked)}
                        className={`px-5 py-2.5 rounded-lg font-semibold text-sm flex items-center gap-1.5 ${myGuessState?.locked ? 'bg-emerald-600 text-white' : 'bg-[#EC5A13] text-white'}`}
                      >
                        <Lock className="w-4 h-4" />
                        {myGuessState?.locked ? 'Verrouillé' : 'Valider'}
                      </button>
                    </div>
                    <div className="flex justify-between text-xs text-[#5C5852]">
                      <button type="button" onClick={revealCurrentRound} className="underline">Révéler maintenant</button>
                      <button type="button" onClick={() => setStatusMsg('Annonce signalée.')} className="flex items-center gap-1"><Flag className="w-3.5 h-3.5" />Signaler</button>
                    </div>
                  </form>
                ) : (
                  <div className="space-y-3 pt-2 border-t border-[#ECE8E0] animate-card-pop">
                    <div className={`p-4 rounded-xl bg-[#1A1918] text-white flex items-center justify-between ${revealStage >= 3 ? 'animate-price-slam ring-2 ring-[#EC5A13]' : ''}`}>
                      <span className="text-xs uppercase text-[#EC5A13] font-bold">Prix réel</span>
                      <span className="text-3xl font-extrabold font-mono">{formatEuro(revealStage >= 3 ? currentListing.price : rollingPrice)}</span>
                    </div>
                    {playerEntries.map(([key, p]) => {
                      const g = roundGuesses[key]?.value;
                      const finalPts = typeof g === 'number' ? computeRoundScore(g, currentListing.price) : 0;
                      const shownPts = revealStage >= 4 ? finalPts : (animatedPoints[key] ?? 0);
                      return (
                        <div key={key} className="p-3 rounded-xl border border-[#DCD8D0] bg-[#FAF9F7] flex items-center justify-between">
                          <span className="text-sm font-semibold">{p.avatar} {p.name} ({typeof g === 'number' ? formatEuro(g) : '—'})</span>
                          <span className="font-mono font-extrabold text-[#EC5A13]">+{shownPts} pts</span>
                        </div>
                      );
                    })}
                    <div className="flex gap-2">
                      {revealStage < 4 && (
                        <button onClick={skipRevealAnimation} className="px-3.5 py-2.5 rounded-lg border border-[#1A1918] text-xs font-semibold flex items-center gap-1">
                          <FastForward className="w-3.5 h-3.5" />Passer
                        </button>
                      )}
                      <button onClick={handleNextRound} className="flex-1 py-2.5 rounded-lg bg-[#EC5A13] text-white font-semibold text-sm">
                        {currentRoundIdx + 1 >= totalRounds ? 'Voir le podium' : 'Annonce suivante'}
                      </button>
                    </div>
                  </div>
                )}
              </section>
            </div>
          </div>
        )}

        {screen === 'PODIUM' && (
          <section className="bg-white border border-[#DCD8D0] rounded-xl p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h1 className="text-xl font-bold flex items-center gap-2"><Trophy className="w-6 h-6 text-[#EC5A13]" />Classement final</h1>
              <button onClick={() => setScreen('LOBBY')} className="px-4 py-2 rounded-lg bg-[#1A1918] text-white text-sm font-semibold flex items-center gap-1.5">
                <RotateCcw className="w-4 h-4" />Rejouer
              </button>
            </div>
            {[...playerEntries]
              .sort((a, b) => (b[1].score || 0) - (a[1].score || 0))
              .map(([key, p], i) => (
                <div key={key} className="flex items-center justify-between p-4 rounded-lg border border-[#DCD8D0] bg-[#FAF9F7]">
                  <span className="font-bold">#{i + 1} {p.avatar} {p.name}</span>
                  <span className="font-mono font-bold text-[#EC5A13]">{p.score || 0} pts</span>
                </div>
              ))}
          </section>
        )}

        {screen === 'DB' && (
          <div className="space-y-5">
            <section className="bg-white border border-[#DCD8D0] rounded-xl p-5 space-y-4">
              <div className="flex justify-between items-center">
                <h1 className="text-lg font-bold flex items-center gap-2"><Sparkles className="w-5 h-5 text-[#EC5A13]" />Ajouter une annonce</h1>
                <button onClick={() => setScreen('LOBBY')} className="text-xs underline">Retour</button>
              </div>
              <form onSubmit={addCustomListing} className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <select value={newListing.platform} onChange={(e) => setNewListing({ ...newListing, platform: e.target.value })} className="px-3 py-2 rounded-lg border border-[#DCD8D0] text-sm bg-white">
                  <option value="leboncoin">leboncoin</option>
                  <option value="marketplace">Facebook Marketplace</option>
                </select>
                <select value={newListing.category} onChange={(e) => setNewListing({ ...newListing, category: e.target.value })} className="px-3 py-2 rounded-lg border border-[#DCD8D0] text-sm bg-white">
                  {CATEGORIES.filter((c) => c !== 'Tous').map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
                <input type="number" required placeholder="Prix (€)" value={newListing.price} onChange={(e) => setNewListing({ ...newListing, price: e.target.value })} className="px-3 py-2 rounded-lg border border-[#DCD8D0] text-sm" />
                <input required placeholder="Titre" value={newListing.title} onChange={(e) => setNewListing({ ...newListing, title: e.target.value })} className="md:col-span-2 px-3 py-2 rounded-lg border border-[#DCD8D0] text-sm" />
                <input placeholder="Ville" value={newListing.city} onChange={(e) => setNewListing({ ...newListing, city: e.target.value })} className="px-3 py-2 rounded-lg border border-[#DCD8D0] text-sm" />
                <textarea rows={2} placeholder="Description" value={newListing.sellerNote} onChange={(e) => setNewListing({ ...newListing, sellerNote: e.target.value })} className="md:col-span-3 px-3 py-2 rounded-lg border border-[#DCD8D0] text-sm" />
                <textarea rows={2} placeholder="URL photo" value={newListing.photosText} onChange={(e) => setNewListing({ ...newListing, photosText: e.target.value })} className="md:col-span-2 px-3 py-2 rounded-lg border border-[#DCD8D0] text-sm font-mono" />
                <button type="submit" className="px-4 py-2 rounded-lg bg-[#EC5A13] text-white font-semibold text-sm flex items-center justify-center gap-1.5">
                  <Plus className="w-4 h-4" />Enregistrer
                </button>
              </form>
            </section>

            <section className="bg-white border border-[#DCD8D0] rounded-xl p-5 space-y-4">
              <div className="flex flex-wrap gap-2 justify-between">
                <div className="flex flex-wrap gap-1.5">
                  {CATEGORIES.map((c) => (
                    <button key={c} onClick={() => setSelectedCategory(c)} className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${selectedCategory === c ? 'bg-[#1A1918] text-white' : 'bg-[#F4F2EE]'}`}>
                      {c}
                    </button>
                  ))}
                </div>
                <div className="relative w-60">
                  <Search className="w-4 h-4 text-[#5C5852] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Rechercher..." className="w-full pl-9 pr-3 py-1.5 rounded-lg border border-[#DCD8D0] text-sm" />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredCatalog.map((item) => (
                  <article key={item.id} className="border border-[#DCD8D0] rounded-lg overflow-hidden bg-[#FAF9F7]">
                    <img src={item.photos?.[0] || FALLBACK_PHOTO} alt={item.title} className="w-full h-36 object-cover" />
                    <div className="p-3">
                      <div className="flex justify-between text-xs text-[#5C5852]">
                        <span>{item.category}</span>
                        <span className="font-mono font-bold text-[#1A1918]">{formatEuro(item.price)}</span>
                      </div>
                      <h3 className="font-semibold text-sm line-clamp-1 mt-1">{item.title}</h3>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          </div>
        )}
      </main>

      {lightboxOpen && currentListing && (
        <div className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4">
          <button onClick={() => setLightboxOpen(false)} className="absolute top-4 right-4 p-2 rounded-lg bg-white/10 text-white">
            <X className="w-6 h-6" />
          </button>
          <img src={currentListing.photos?.[photoIdx] || FALLBACK_PHOTO} alt={currentListing.title} className="max-h-[85vh] max-w-full rounded-lg object-contain" />
        </div>
      )}
    </div>
  );
}
