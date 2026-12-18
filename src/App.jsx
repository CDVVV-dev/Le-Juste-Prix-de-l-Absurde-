import React, { useState, useEffect, useMemo, useRef } from 'react';
import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getAuth,
  signInAnonymously,
  onAuthStateChanged,
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  setDoc,
  onSnapshot,
  collection,
  addDoc,
  serverTimestamp,
} from 'firebase/firestore';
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
import realListingsJson from './data/realListings.json';

// ============================================================================
// 1. CONFIGURATION FIREBASE (Plan Spark gratuit via variables VITE_FIREBASE_*)
// ============================================================================
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || '',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || '',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || '',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || '',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '',
};

const HAS_FIREBASE_CONFIG = Boolean(firebaseConfig.apiKey && firebaseConfig.projectId);
const APP_ID = 'cdv-prix-absurde-v1';

let appInstance = null;
let authInstance = null;
let dbInstance = null;

if (HAS_FIREBASE_CONFIG) {
  appInstance = getApps().length ? getApp() : initializeApp(firebaseConfig);
  authInstance = getAuth(appInstance);
  dbInstance = getFirestore(appInstance);
}

// ============================================================================
// 2. AUDIO SYNTHÉTISÉ (Mélange cartes, Intro, Lock, Swipe, Fanfare)
// ============================================================================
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

// ============================================================================
// 3. CONSTANTES DE JEU (35 annonces tirées par session)
// ============================================================================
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

const ALL_SEED_LISTINGS = Array.isArray(realListingsJson) ? realListingsJson : [];

// ============================================================================
// 4. UTILITAIRES JEU
// ============================================================================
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
  for (let i = 0; i < 5; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

function pickRandomDeck(pool, count = MATCH_ROUNDS) {
  if (!pool.length) return [];
  const copy = [...pool];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  if (copy.length >= count) return copy.slice(0, count);

  const extended = [...copy];
  while (extended.length < count) {
    const src = copy[extended.length % copy.length];
    extended.push({ ...src, id: `${src.id}-dup-${extended.length}` });
  }
  return extended.slice(0, count);
}

// ============================================================================
// 5. COMPOSANT PRINCIPAL
// ============================================================================
export default function App() {
  const [profile, setProfile] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('cdv_profile') || 'null');
      if (saved?.name && saved?.code) return saved;
    } catch {}
    return {
      name: 'Cody',
      avatar: '🐍',
      code: String(Math.floor(1000 + Math.random() * 9000)),
    };
  });

  const [authUser, setAuthUser] = useState(null);
  const [screen, setScreen] = useState('LOBBY');
  const [soundEnabled, setSoundEnabled] = useState(true);

  const [roomCode, setRoomCode] = useState('');
  const [joinInput, setJoinInput] = useState('');
  const [roomData, setRoomData] = useState(null);
  const [customListings, setCustomListings] = useState([]);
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

  // Animation mélange de 35 cartes + décompte intro
  const [shuffleOverlay, setShuffleOverlay] = useState(null); // null | { drawn, total, phase: 'shuffle' | 'countdown', label }
  const shuffleTimersRef = useRef([]);

  const [lockBanner, setLockBanner] = useState(false);
  const [roundTransition, setRoundTransition] = useState(null);
  const prevRoundRef = useRef(null);

  // Révélation animée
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

  useEffect(() => {
    if (!HAS_FIREBASE_CONFIG || !authInstance) return;
    signInAnonymously(authInstance).catch(() => {});
    const unsub = onAuthStateChanged(authInstance, (u) => {
      setAuthUser(u || null);
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    if (!HAS_FIREBASE_CONFIG || !dbInstance || !authUser) return;
    const colRef = collection(dbInstance, 'artifacts', APP_ID, 'public', 'data', 'custom_listings');
    const unsub = onSnapshot(colRef, (snap) => {
      const rows = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      setCustomListings(rows);
    });
    return () => unsub();
  }, [authUser]);

  useEffect(() => {
    if (!HAS_FIREBASE_CONFIG || !dbInstance || !authUser || !roomCode) return;
    const roomRef = doc(dbInstance, 'artifacts', APP_ID, 'public', 'data', 'rooms', roomCode);
    const unsub = onSnapshot(roomRef, (snap) => {
      if (!snap.exists()) return;
      const data = snap.data();
      setRoomData(data);
      if (data.status === 'PLAYING') setScreen('GAME');
      if (data.status === 'FINISHED') setScreen('PODIUM');
    });
    return () => unsub();
  }, [authUser, roomCode]);

  const allListingsPool = useMemo(
    () => [...customListings, ...ALL_SEED_LISTINGS],
    [customListings]
  );

  const playerKey = `${profile.name.trim() || 'Joueur'}#${profile.code}`;

  const saveProfile = (next) => {
    setProfile(next);
    try {
      localStorage.setItem('cdv_profile', JSON.stringify(next));
    } catch {}
  };

  const currentRoundIdx = roomData?.roundIndex ?? 0;
  const deck = roomData?.deck?.length ? roomData.deck : [];
  const currentListing = deck[currentRoundIdx] || allListingsPool[0];
  const players = roomData?.players || {};
  const playerEntries = Object.entries(players);
  const roundGuesses = roomData?.guesses?.[currentRoundIdx] || {};
  const isRevealed = Boolean(roomData?.revealed?.[currentRoundIdx]) || localRevealed;
  const myGuessState = roundGuesses[playerKey];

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

  // Animation mélange de 35 cartes -> 3, 2, 1, GO
  const triggerDeckShuffleIntro = (count = MATCH_ROUNDS) => {
    clearShuffleTimers();
    setShuffleOverlay({ drawn: 1, total: count, phase: 'shuffle', label: 'MÉLANGE' });

    const shuffleInterval = setInterval(() => {
      if (soundEnabled) playCardFlick();
      setShuffleOverlay((prev) => {
        if (!prev || prev.phase !== 'shuffle') return prev;
        const nextDrawn = Math.min(count, prev.drawn + 2);
        return { ...prev, drawn: nextDrawn };
      });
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
    const startedAt = roomData?.roundStartedAt || Date.now();
    const elapsed = Math.floor((Date.now() - startedAt) / 1000);
    setSecondsLeft(Math.max(0, ROUND_SECONDS - elapsed));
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
        if (prev <= 5 && soundEnabled) {
          playBeep(560 + (6 - prev) * 90, 0.09, 'sine');
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [screen, isRevealed, bothLocked, soundEnabled, shuffleOverlay]);

  const syncRoomPatch = async (patch) => {
    if (!HAS_FIREBASE_CONFIG || !dbInstance || !roomCode) return;
    const roomRef = doc(dbInstance, 'artifacts', APP_ID, 'public', 'data', 'rooms', roomCode);
    await setDoc(roomRef, patch, { merge: true });
  };

  const createRoom = async () => {
    const code = generateRoomCode();
    const initialDeck = pickRandomDeck(allListingsPool, MATCH_ROUNDS);
    const initialState = {
      code,
      status: 'LOBBY',
      roundIndex: 0,
      roundStartedAt: Date.now(),
      deck: initialDeck,
      players: {
        [playerKey]: {
          name: profile.name,
          avatar: profile.avatar,
          code: profile.code,
          score: 0,
        },
      },
      guesses: {},
      revealed: {},
      updatedAt: serverTimestamp(),
    };
    setRoomCode(code);
    setRoomData(initialState);
    if (HAS_FIREBASE_CONFIG && dbInstance) {
      await setDoc(doc(dbInstance, 'artifacts', APP_ID, 'public', 'data', 'rooms', code), initialState);
    }
    setStatusMsg(`Salon ${code} créé.`);
  };

  const joinRoom = async () => {
    const code = joinInput.trim().toUpperCase();
    if (!code) return;
    setRoomCode(code);
    const nextPlayers = {
      ...(roomData?.players || {}),
      [playerKey]: {
        name: profile.name,
        avatar: profile.avatar,
        code: profile.code,
        score: roomData?.players?.[playerKey]?.score || 0,
      },
    };
    setRoomData((prev) => ({
      ...(prev || { code, deck: pickRandomDeck(allListingsPool, MATCH_ROUNDS) }),
      players: nextPlayers,
    }));
    if (HAS_FIREBASE_CONFIG && dbInstance) {
      await syncRoomPatch({ players: nextPlayers });
    }
    setStatusMsg(`Connecté au salon ${code}.`);
  };

  const startMatch = async () => {
    const nextDeck = pickRandomDeck(allListingsPool, MATCH_ROUNDS);
    prevRoundRef.current = 0;
    const patch = {
      status: 'PLAYING',
      roundIndex: 0,
      roundStartedAt: Date.now(),
      deck: nextDeck,
      guesses: {},
      revealed: {},
    };
    setRoomData((prev) => ({ ...(prev || {}), ...patch }));
    setScreen('GAME');
    triggerDeckShuffleIntro(nextDeck.length || MATCH_ROUNDS);
    if (HAS_FIREBASE_CONFIG && dbInstance && roomCode) {
      await syncRoomPatch(patch);
    }
  };

  const handleLockPrice = async (e) => {
    e.preventDefault();
    const numeric = Number(String(guessInput).replace(/\s/g, '').replace(',', '.'));
    if (!Number.isFinite(numeric) || numeric < 0) return;

    setLockBanner(true);
    if (soundEnabled) playLockSound();
    setTimeout(() => setLockBanner(false), 1100);

    const updatedGuesses = {
      ...(roomData?.guesses || {}),
      [currentRoundIdx]: {
        ...roundGuesses,
        [playerKey]: { value: numeric, locked: true },
      },
    };

    setRoomData((prev) => ({ ...(prev || {}), guesses: updatedGuesses }));
    if (HAS_FIREBASE_CONFIG && dbInstance && roomCode) {
      await syncRoomPatch({ guesses: updatedGuesses });
    }
  };

  const revealCurrentRound = async () => {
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
        nextPlayers[key] = {
          ...nextPlayers[key],
          score: (nextPlayers[key].score || 0) + pts,
          lastPoints: pts,
          lastGuess: g,
        };
      }
    });

    const nextRevealed = {
      ...(roomData?.revealed || {}),
      [currentRoundIdx]: true,
    };

    setRoomData((prev) => ({
      ...(prev || {}),
      players: nextPlayers,
      revealed: nextRevealed,
    }));

    if (HAS_FIREBASE_CONFIG && dbInstance && roomCode) {
      await syncRoomPatch({ players: nextPlayers, revealed: nextRevealed });
    }
  };

  const handleNextRound = async () => {
    clearRevealTimers();
    const nextIdx = currentRoundIdx + 1;
    if (nextIdx >= totalRounds) {
      setScreen('PODIUM');
      if (HAS_FIREBASE_CONFIG && dbInstance && roomCode) {
        await syncRoomPatch({ status: 'FINISHED' });
      }
      return;
    }

    const patch = {
      roundIndex: nextIdx,
      roundStartedAt: Date.now(),
    };
    setRoomData((prev) => ({ ...(prev || {}), ...patch }));
    if (HAS_FIREBASE_CONFIG && dbInstance && roomCode) {
      await syncRoomPatch(patch);
    }
  };

  const copyCode = () => {
    if (!roomCode) return;
    navigator.clipboard?.writeText(roomCode).catch(() => {});
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 1500);
  };

  const addCustomListing = async (e) => {
    e.preventDefault();
    const priceNum = Number(newListing.price);
    const photos = newListing.photosText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

    if (!newListing.title.trim() || !Number.isFinite(priceNum) || priceNum <= 0) return;

    const item = {
      id: `custom-${Date.now()}`,
      platform: newListing.platform,
      title: newListing.title.trim(),
      category: newListing.category,
      city: newListing.city.trim() || 'France',
      price: priceNum,
      sellerNote: newListing.sellerNote.trim() || 'Annonce importée en direct.',
      specs: ['Source : Import manuel', 'État : Vérifié', 'Mode : Absurde'],
      photos: photos.length ? photos : [FALLBACK_PHOTO],
    };

    setCustomListings((prev) => [item, ...prev]);
    if (HAS_FIREBASE_CONFIG && dbInstance && authUser) {
      await addDoc(
        collection(dbInstance, 'artifacts', APP_ID, 'public', 'data', 'custom_listings'),
        item
      );
    }
    setNewListing({
      platform: 'leboncoin',
      title: '',
      category: 'Tech',
      city: 'Paris (75000)',
      price: '',
      sellerNote: '',
      photosText: '',
    });
    setStatusMsg('Annonce ajoutée à la base.');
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

  const totalRounds = deck.length || MATCH_ROUNDS;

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
        @keyframes cardPop {
          0% { opacity: 0; transform: translateY(16px) scale(0.96); }
          100% { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes priceSlam {
          0% { transform: scale(1.22); }
          60% { transform: scale(0.96); }
          100% { transform: scale(1); }
        }
        @keyframes swipeIn {
          0% { opacity: 0; transform: translateX(60px) scale(0.98); }
          100% { opacity: 1; transform: translateX(0) scale(1); }
        }
        @keyframes lockPulse {
          0% { transform: scale(0.85); opacity: 0; }
          30% { transform: scale(1.06); opacity: 1; }
          100% { transform: scale(1); opacity: 0; }
        }
        @keyframes countdownPop {
          0% { transform: scale(0.5); opacity: 0; }
          45% { transform: scale(1.18); opacity: 1; }
          100% { transform: scale(0.95); opacity: 0.9; }
        }
        @keyframes deckLeft {
          0%, 100% { transform: translateX(0) rotate(0deg); }
          50% { transform: translateX(-64px) rotate(-11deg); }
        }
        @keyframes deckRight {
          0%, 100% { transform: translateX(0) rotate(0deg); }
          50% { transform: translateX(64px) rotate(11deg); }
        }
        .animate-card-pop { animation: cardPop 0.42s cubic-bezier(0.22, 1, 0.36, 1) both; }
        .animate-price-slam { animation: priceSlam 0.38s cubic-bezier(0.22, 1, 0.36, 1) both; }
        .animate-swipe-in { animation: swipeIn 0.45s cubic-bezier(0.22, 1, 0.36, 1) both; }
        .animate-lock-pulse { animation: lockPulse 1.1s ease-out forwards; }
        .animate-countdown-pop { animation: countdownPop 0.44s ease-out both; }
        .animate-deck-left { animation: deckLeft 0.36s ease-in-out infinite; }
        .animate-deck-right { animation: deckRight 0.36s ease-in-out infinite; }
      `}</style>

      {/* ANIMATION 1 : Mélange de 35 cartes + 3, 2, 1, GO */}
      {shuffleOverlay && (
        <div className="fixed inset-0 z-50 bg-[#1A1918]/95 text-white flex flex-col items-center justify-center p-6 select-none">
          <div className="text-xs uppercase tracking-[0.26em] text-[#EC5A13] font-bold mb-6 flex items-center gap-2">
            <Layers className="w-4 h-4" />
            CDV CORP · TIRAGE DE {shuffleOverlay.total} ANNONCES
          </div>

          {shuffleOverlay.phase === 'shuffle' ? (
            <>
              <div className="relative w-44 h-60 mb-7">
                <div className="absolute inset-0 rounded-2xl bg-[#2A2825] border-2 border-white/25 shadow-2xl animate-deck-left flex items-center justify-center text-xs font-mono text-white/60">
                  LBC
                </div>
                <div className="absolute inset-0 rounded-2xl bg-[#34312D] border-2 border-[#EC5A13]/70 shadow-2xl animate-deck-right flex items-center justify-center text-xs font-mono text-[#EC5A13]">
                  FBM
                </div>
                <div className="absolute inset-0 rounded-2xl bg-white text-[#1A1918] border-2 border-[#EC5A13] shadow-2xl flex flex-col items-center justify-between p-4">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-[#EC5A13]">
                    PAQUET
                  </span>
                  <span className="text-4xl font-black font-mono tabular-nums">
                    {String(shuffleOverlay.drawn).padStart(2, '0')}
                  </span>
                  <span className="text-[11px] font-mono text-[#5C5852]">
                    / {shuffleOverlay.total}
                  </span>
                </div>
              </div>
              <div className="text-sm font-semibold tracking-wide text-white/85">
                Mélange des cartes en cours...
              </div>
            </>
          ) : (
            <div
              key={shuffleOverlay.label}
              className="text-8xl sm:text-9xl font-black font-mono tracking-tight animate-countdown-pop"
            >
              {shuffleOverlay.label}
            </div>
          )}
        </div>
      )}

      {/* ANIMATION 2 : Flash de validation */}
      {lockBanner && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-40 pointer-events-none animate-lock-pulse">
          <div className="px-5 py-2.5 rounded-full bg-[#1A1918] text-white border-2 border-[#EC5A13] shadow-xl flex items-center gap-2 text-sm font-bold">
            <Lock className="w-4 h-4 text-[#EC5A13]" />
            MISE VERROUILLÉE
          </div>
        </div>
      )}

      {/* ANIMATION 3 : Transition changement d'annonce */}
      {roundTransition && (
        <div className="fixed inset-0 z-40 bg-[#F4F2EE]/95 backdrop-blur flex items-center justify-center p-6 pointer-events-none">
          <div className="max-w-lg w-full bg-white border-2 border-[#1A1918] rounded-2xl p-6 shadow-2xl animate-swipe-in">
            <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-[#EC5A13] mb-2">
              <span>Manche {roundTransition.round} / {totalRounds}</span>
              <span>{roundTransition.category}</span>
            </div>
            <div className="text-xl font-black text-[#1A1918] line-clamp-2">
              {roundTransition.title}
            </div>
          </div>
        </div>
      )}

      <header className="sticky top-0 z-30 bg-[#F4F2EE]/95 backdrop-blur border-b border-[#DCD8D0]">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-3">
          <button onClick={() => setScreen('LOBBY')} className="flex items-center gap-2.5 text-left">
            <span className="px-2.5 py-1 rounded bg-[#EC5A13] text-white font-bold text-sm tracking-tight">
              leboncoin
            </span>
            <span className="font-bold text-[#1A1918] tracking-tight">
              Prix de l&apos;Absurde
            </span>
            <span className="hidden sm:inline-block text-[11px] px-2 py-0.5 rounded bg-[#E6E2DA] text-[#5C5852] font-medium">
              CDV CORP
            </span>
          </button>

          <div className="flex items-center gap-2">
            {roomCode && (
              <button
                onClick={copyCode}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#DCD8D0] bg-white text-xs font-semibold text-[#1A1918] hover:border-[#1A1918]"
              >
                {copiedCode ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                Salon {roomCode}
              </button>
            )}
            <button
              onClick={() => setScreen('DB')}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#DCD8D0] bg-white text-xs font-semibold text-[#1A1918] hover:bg-[#ECE8E0]"
            >
              <Database className="w-3.5 h-3.5" />
              Base ({allListingsPool.length})
            </button>
            <button
              onClick={() => setSoundEnabled((s) => !s)}
              className="p-2 rounded-lg border border-[#DCD8D0] bg-white text-[#1A1918]"
              title="Son"
            >
              {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </header>

      {!HAS_FIREBASE_CONFIG && (
        <div className="bg-amber-50 border-b border-amber-200 px-4 py-2 text-center text-xs text-amber-900">
          Mode local actif : ajoute tes clés <strong>VITE_FIREBASE_*</strong> dans GitHub Secrets pour synchroniser à distance.
        </div>
      )}

      {statusMsg && (
        <div className="max-w-6xl mx-auto px-4 pt-3">
          <div className="bg-white border border-[#DCD8D0] rounded-lg px-3.5 py-2 text-xs flex items-center justify-between">
            <span>{statusMsg}</span>
            <button onClick={() => setStatusMsg('')} className="text-[#5C5852]">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      <main className="max-w-6xl mx-auto px-4 py-6">
        {screen === 'LOBBY' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <section className="lg:col-span-5 bg-white border border-[#DCD8D0] rounded-xl p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h1 className="text-lg font-bold">Profil &amp; Numéro Joueur</h1>
                <span className="text-xs font-mono px-2 py-0.5 rounded bg-[#F4F2EE] border border-[#DCD8D0]">
                  #{profile.code}
                </span>
              </div>

              <div className="flex flex-wrap gap-2">
                {AVATARS.map((av) => (
                  <button
                    key={av}
                    onClick={() => saveProfile({ ...profile, avatar: av })}
                    className={`w-10 h-10 rounded-lg border text-lg flex items-center justify-center ${
                      profile.avatar === av
                        ? 'border-[#EC5A13] bg-[#FFF4EE]'
                        : 'border-[#DCD8D0] bg-[#FAF9F7]'
                    }`}
                  >
                    {av}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-2">
                  <label className="block text-xs text-[#5C5852] mb-1">Pseudo</label>
                  <input
                    value={profile.name}
                    onChange={(e) => saveProfile({ ...profile, name: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-[#DCD8D0] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#5C5852] mb-1">Numéro</label>
                  <input
                    maxLength={4}
                    value={profile.code}
                    onChange={(e) =>
                      saveProfile({ ...profile, code: e.target.value.replace(/\D/g, '').slice(0, 4) })
                    }
                    className="w-full px-3 py-2 rounded-lg border border-[#DCD8D0] text-sm font-mono"
                  />
                </div>
              </div>

              <div className="pt-2 border-t border-[#ECE8E0] space-y-3">
                <button
                  onClick={createRoom}
                  className="w-full py-2.5 rounded-lg bg-[#EC5A13] text-white font-semibold text-sm hover:bg-[#d64f0c] flex items-center justify-center gap-2"
                >
                  <Users className="w-4 h-4" />
                  Créer un salon multijoueur
                </button>

                <div className="flex gap-2">
                  <input
                    value={joinInput}
                    onChange={(e) => setJoinInput(e.target.value.toUpperCase())}
                    placeholder="CODE SALON"
                    className="flex-1 px-3 py-2 rounded-lg border border-[#DCD8D0] text-sm font-mono uppercase"
                  />
                  <button
                    onClick={joinRoom}
                    className="px-4 py-2 rounded-lg border border-[#1A1918] text-sm font-semibold hover:bg-[#1A1918] hover:text-white"
                  >
                    Rejoindre
                  </button>
                </div>
              </div>
            </section>

            <section className="lg:col-span-7 bg-white border border-[#DCD8D0] rounded-xl p-5 flex flex-col justify-between space-y-5">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-bold">Salon actif</h2>
                  <span className="text-xs text-[#5C5852]">
                    Chrono 5:00 → 5s si 2 validations
                  </span>
                </div>

                {playerEntries.length === 0 ? (
                  <div className="border border-dashed border-[#DCD8D0] rounded-lg p-8 text-center text-sm text-[#5C5852]">
                    Crée un salon ou lance une partie directement avec le bouton ci-dessous.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {playerEntries.map(([key, p]) => (
                      <div
                        key={key}
                        className="flex items-center justify-between p-3 rounded-lg border border-[#DCD8D0] bg-[#FAF9F7]"
                      >
                        <div className="flex items-center gap-2.5">
                          <span className="text-2xl">{p.avatar}</span>
                          <div>
                            <div className="font-semibold text-sm">{p.name}</div>
                            <div className="text-xs font-mono text-[#5C5852]">#{p.code}</div>
                          </div>
                        </div>
                        <span className="text-xs font-semibold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                          Prêt
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                <div className="grid grid-cols-3 gap-3 text-center pt-2">
                  <div className="p-3 rounded-lg bg-[#F4F2EE]">
                    <div className="text-lg font-bold tabular-nums">{allListingsPool.length}</div>
                    <div className="text-xs text-[#5C5852]">Annonces</div>
                  </div>
                  <div className="p-3 rounded-lg bg-[#F4F2EE]">
                    <div className="text-lg font-bold tabular-nums">{MATCH_ROUNDS}</div>
                    <div className="text-xs text-[#5C5852]">Cartes tirées</div>
                  </div>
                  <div className="p-3 rounded-lg bg-[#F4F2EE]">
                    <div className="text-lg font-bold tabular-nums">~1 h+</div>
                    <div className="text-xs text-[#5C5852]">Session longue</div>
                  </div>
                </div>
              </div>

              <button
                onClick={startMatch}
                className="w-full py-3 rounded-lg bg-[#1A1918] text-white font-semibold text-sm hover:bg-[#32302d] flex items-center justify-center gap-2"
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
                <div className="flex items-center gap-2">
                  {playerEntries.map(([key, p]) => {
                    const locked = Boolean(roundGuesses[key]?.locked);
                    return (
                      <div
                        key={key}
                        className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-[#DCD8D0] text-xs bg-[#FAF9F7]"
                      >
                        <span>{p.avatar}</span>
                        <span className="font-semibold">{p.name}</span>
                        <span className="font-mono font-bold tabular-nums text-[#EC5A13]">
                          {p.score || 0} pts
                        </span>
                        {locked && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div
                className={`flex items-center gap-1.5 px-3 py-1 rounded-lg font-mono font-bold text-sm tabular-nums ${
                  bothLocked
                    ? 'bg-red-600 text-white animate-pulse'
                    : secondsLeft <= 30
                    ? 'bg-amber-100 text-amber-900'
                    : 'bg-[#F4F2EE] text-[#1A1918]'
                }`}
              >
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
                    className={`w-full h-full object-cover transition ${
                      blurTrapPhoto ? 'blur-xl scale-105' : ''
                    }`}
                  />

                  <div className="absolute top-3 left-3 flex items-center gap-2">
                    <span
                      className={`px-2.5 py-1 rounded text-xs font-bold text-white ${
                        currentListing.platform === 'marketplace' ? 'bg-[#1877F2]' : 'bg-[#EC5A13]'
                      }`}
                    >
                      {currentListing.platform === 'marketplace' ? 'Marketplace' : 'leboncoin'}
                    </span>
                    <span className="px-2 py-1 rounded text-xs font-medium bg-black/65 text-white tabular-nums">
                      {photoIdx + 1} / {currentListing.photos?.length || 1}
                    </span>
                  </div>

                  <div className="absolute top-3 right-3 flex items-center gap-1.5">
                    <button
                      onClick={() => setBlurTrapPhoto((b) => !b)}
                      className="p-2 rounded-lg bg-black/65 text-white hover:bg-black/80"
                      title="Flouter photo piège"
                    >
                      {blurTrapPhoto ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                    </button>
                    <button
                      onClick={() => setLightboxOpen(true)}
                      className="p-2 rounded-lg bg-black/65 text-white hover:bg-black/80"
                      title="Plein écran"
                    >
                      <Maximize2 className="w-4 h-4" />
                    </button>
                  </div>

                  {(currentListing.photos?.length || 0) > 1 && (
                    <>
                      <button
                        onClick={() =>
                          setPhotoIdx(
                            (i) => (i - 1 + currentListing.photos.length) % currentListing.photos.length
                          )
                        }
                        className="absolute left-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/90 border border-[#DCD8D0]"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() =>
                          setPhotoIdx((i) => (i + 1) % currentListing.photos.length)
                        }
                        className="absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/90 border border-[#DCD8D0]"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </>
                  )}
                </div>

                <div className="p-3 flex gap-2 overflow-x-auto border-t border-[#ECE8E0]">
                  {(currentListing.photos || []).map((url, i) => (
                    <button
                      key={url + i}
                      onClick={() => setPhotoIdx(i)}
                      className={`w-20 h-14 rounded-lg overflow-hidden border shrink-0 ${
                        i === photoIdx ? 'border-[#EC5A13] ring-1 ring-[#EC5A13]' : 'border-[#DCD8D0]'
                      }`}
                    >
                      <img src={url} alt="" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              </section>

              <section className="lg:col-span-5 bg-white border border-[#DCD8D0] rounded-xl p-5 flex flex-col justify-between space-y-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs text-[#5C5852]">
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5" />
                      {currentListing.city}
                    </span>
                    <span>{currentListing.category}</span>
                  </div>

                  <h1 className="text-xl font-bold leading-snug">{currentListing.title}</h1>

                  <div className="flex flex-wrap gap-1.5">
                    {(currentListing.specs || []).map((sp) => (
                      <span
                        key={sp}
                        className="text-xs px-2.5 py-1 rounded bg-[#F4F2EE] text-[#45423D]"
                      >
                        {sp}
                      </span>
                    ))}
                  </div>

                  <div className="p-3.5 rounded-lg bg-[#FAF9F7] border border-[#ECE8E0]">
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-xs font-semibold text-[#5C5852]">
                        Description du vendeur
                      </span>
                      <button
                        onClick={() => setHideNote((h) => !h)}
                        className="text-xs underline text-[#5C5852]"
                      >
                        {hideNote ? 'Dévoiler' : 'Masquer'}
                      </button>
                    </div>
                    <p className={`text-sm leading-relaxed ${hideNote ? 'blur-sm select-none' : ''}`}>
                      {currentListing.sellerNote}
                    </p>
                  </div>
                </div>

                {!isRevealed ? (
                  <form onSubmit={handleLockPrice} className="space-y-3 pt-2 border-t border-[#ECE8E0]">
                    <label className="block text-xs font-semibold text-[#5C5852]">
                      Ton estimation (€)
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="number"
                        min="0"
                        step="1"
                        required
                        disabled={Boolean(myGuessState?.locked)}
                        value={guessInput}
                        onChange={(e) => setGuessInput(e.target.value)}
                        placeholder="Ex: 450"
                        className="flex-1 px-3.5 py-2.5 rounded-lg border border-[#DCD8D0] text-base font-mono tabular-nums disabled:bg-[#F4F2EE]"
                      />
                      <button
                        type="submit"
                        disabled={Boolean(myGuessState?.locked)}
                        className={`px-5 py-2.5 rounded-lg font-semibold text-sm flex items-center gap-1.5 transition ${
                          myGuessState?.locked
                            ? 'bg-emerald-600 text-white'
                            : 'bg-[#EC5A13] text-white hover:bg-[#d64f0c]'
                        }`}
                      >
                        <Lock className="w-4 h-4" />
                        {myGuessState?.locked ? 'Verrouillé' : 'Valider'}
                      </button>
                    </div>
                    <div className="flex items-center justify-between text-xs text-[#5C5852]">
                      <button
                        type="button"
                        onClick={revealCurrentRound}
                        className="underline hover:text-[#1A1918]"
                      >
                        Révéler maintenant
                      </button>
                      <button
                        type="button"
                        onClick={() => setStatusMsg('Annonce signalée pour révision.')}
                        className="flex items-center gap-1 hover:text-[#1A1918]"
                      >
                        <Flag className="w-3.5 h-3.5" />
                        Signaler
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className="space-y-3 pt-2 border-t border-[#ECE8E0] animate-card-pop">
                    <div
                      className={`p-4 rounded-xl bg-[#1A1918] text-white flex items-center justify-between ${
                        revealStage >= 3 ? 'animate-price-slam ring-2 ring-[#EC5A13]' : ''
                      }`}
                    >
                      <div>
                        <div className="text-[11px] uppercase tracking-wider text-white/65">
                          {revealStage === 2 ? 'Calcul du prix réel...' : 'Prix réel de l’annonce'}
                        </div>
                        <div className="text-xs text-[#EC5A13] font-semibold mt-0.5">
                          {revealStage >= 3 ? 'VERROUILLÉ' : 'SUSPENSE'}
                        </div>
                      </div>
                      <span className="text-3xl font-extrabold font-mono tabular-nums">
                        {formatEuro(revealStage >= 3 ? currentListing.price : rollingPrice)}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {playerEntries.map(([key, p]) => {
                        const g = roundGuesses[key]?.value;
                        const finalPts = typeof g === 'number' ? computeRoundScore(g, currentListing.price) : 0;
                        const shownPts = revealStage >= 4 ? finalPts : (animatedPoints[key] ?? 0);
                        const diffPct =
                          typeof g === 'number' && currentListing.price > 0
                            ? Math.round(((g - currentListing.price) / currentListing.price) * 100)
                            : null;
                        const isClosest = key === closestPlayerKey && typeof g === 'number';

                        return (
                          <div
                            key={key}
                            className={`p-3 rounded-xl border transition ${
                              isClosest && revealStage >= 3
                                ? 'border-[#EC5A13] bg-[#FFF8F4]'
                                : 'border-[#DCD8D0] bg-[#FAF9F7]'
                            }`}
                          >
                            <div className="flex items-center justify-between text-xs mb-1">
                              <span className="font-semibold">
                                {p.avatar} {p.name}
                              </span>
                              {isClosest && revealStage >= 3 && (
                                <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-[#EC5A13] text-white font-bold text-[10px]">
                                  <Zap className="w-2.5 h-2.5" /> +PROCHE
                                </span>
                              )}
                            </div>
                            <div className="text-lg font-bold font-mono tabular-nums">
                              {typeof g === 'number' ? formatEuro(g) : '—'}
                            </div>
                            <div className="flex items-center justify-between text-xs mt-1">
                              <span className="text-[#5C5852] font-mono">
                                {diffPct === null ? '' : diffPct > 0 ? `+${diffPct}%` : `${diffPct}%`}
                              </span>
                              <span className="font-mono font-extrabold text-[#EC5A13] tabular-nums">
                                +{shownPts} pts
                              </span>
                            </div>
                            <div className="mt-2 h-1.5 rounded-full bg-[#E6E2DA] overflow-hidden">
                              <div
                                className="h-full bg-[#EC5A13] transition-all duration-150"
                                style={{ width: `${Math.min(100, (shownPts / 1000) * 100)}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    <div className="flex gap-2">
                      {revealStage < 4 && (
                        <button
                          onClick={skipRevealAnimation}
                          className="px-3.5 py-2.5 rounded-lg border border-[#1A1918] text-xs font-semibold flex items-center gap-1.5 hover:bg-[#1A1918] hover:text-white"
                        >
                          <FastForward className="w-3.5 h-3.5" />
                          Passer
                        </button>
                      )}
                      <button
                        onClick={handleNextRound}
                        className="flex-1 py-2.5 rounded-lg bg-[#EC5A13] text-white font-semibold text-sm hover:bg-[#d64f0c]"
                      >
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
              <div className="flex items-center gap-2.5">
                <Trophy className="w-6 h-6 text-[#EC5A13]" />
                <h1 className="text-xl font-bold">Classement final — CDV CORP</h1>
              </div>
              <button
                onClick={() => setScreen('LOBBY')}
                className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#1A1918] text-white text-sm font-semibold"
              >
                <RotateCcw className="w-4 h-4" />
                Rejouer
              </button>
            </div>

            <div className="space-y-2.5">
              {[...playerEntries]
                .sort((a, b) => (b[1].score || 0) - (a[1].score || 0))
                .map(([key, p], idx) => (
                  <div
                    key={key}
                    className="flex items-center justify-between p-4 rounded-lg border border-[#DCD8D0] bg-[#FAF9F7]"
                  >
                    <div className="flex items-center gap-3">
                      <span className="font-mono font-bold text-lg w-6">#{idx + 1}</span>
                      <span className="text-2xl">{p.avatar}</span>
                      <div>
                        <div className="font-bold">{p.name}</div>
                        <div className="text-xs font-mono text-[#5C5852]">#{p.code}</div>
                      </div>
                    </div>
                    <div className="text-xl font-bold font-mono tabular-nums text-[#EC5A13]">
                      {p.score || 0} pts
                    </div>
                  </div>
                ))}
            </div>
          </section>
        )}

        {screen === 'DB' && (
          <div className="space-y-5">
            <section className="bg-white border border-[#DCD8D0] rounded-xl p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h1 className="text-lg font-bold flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-[#EC5A13]" />
                  Ajouter une vraie annonce (multi-photos)
                </h1>
                <button
                  onClick={() => setScreen('LOBBY')}
                  className="text-xs underline text-[#5C5852]"
                >
                  Retour salon
                </button>
              </div>

              <form onSubmit={addCustomListing} className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <select
                  value={newListing.platform}
                  onChange={(e) => setNewListing({ ...newListing, platform: e.target.value })}
                  className="px-3 py-2 rounded-lg border border-[#DCD8D0] text-sm bg-white"
                >
                  <option value="leboncoin">leboncoin</option>
                  <option value="marketplace">Facebook Marketplace</option>
                </select>
                <select
                  value={newListing.category}
                  onChange={(e) => setNewListing({ ...newListing, category: e.target.value })}
                  className="px-3 py-2 rounded-lg border border-[#DCD8D0] text-sm bg-white"
                >
                  {CATEGORIES.filter((c) => c !== 'Tous').map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
                <input
                  type="number"
                  required
                  placeholder="Prix réel (€)"
                  value={newListing.price}
                  onChange={(e) => setNewListing({ ...newListing, price: e.target.value })}
                  className="px-3 py-2 rounded-lg border border-[#DCD8D0] text-sm"
                />
                <input
                  required
                  placeholder="Titre de l'annonce"
                  value={newListing.title}
                  onChange={(e) => setNewListing({ ...newListing, title: e.target.value })}
                  className="md:col-span-2 px-3 py-2 rounded-lg border border-[#DCD8D0] text-sm"
                />
                <input
                  placeholder="Ville (ex: Lens 62300)"
                  value={newListing.city}
                  onChange={(e) => setNewListing({ ...newListing, city: e.target.value })}
                  className="px-3 py-2 rounded-lg border border-[#DCD8D0] text-sm"
                />
                <textarea
                  rows={2}
                  placeholder="Description exacte du vendeur..."
                  value={newListing.sellerNote}
                  onChange={(e) => setNewListing({ ...newListing, sellerNote: e.target.value })}
                  className="md:col-span-3 px-3 py-2 rounded-lg border border-[#DCD8D0] text-sm"
                />
                <textarea
                  rows={2}
                  placeholder="1 URL photo par ligne (3 à 5 photos conseillées)"
                  value={newListing.photosText}
                  onChange={(e) => setNewListing({ ...newListing, photosText: e.target.value })}
                  className="md:col-span-2 px-3 py-2 rounded-lg border border-[#DCD8D0] text-sm font-mono"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-[#EC5A13] text-white font-semibold text-sm flex items-center justify-center gap-1.5"
                >
                  <Plus className="w-4 h-4" />
                  Enregistrer
                </button>
              </form>
            </section>

            <section className="bg-white border border-[#DCD8D0] rounded-xl p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap gap-1.5">
                  {CATEGORIES.map((c) => (
                    <button
                      key={c}
                      onClick={() => setSelectedCategory(c)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                        selectedCategory === c
                          ? 'bg-[#1A1918] text-white'
                          : 'bg-[#F4F2EE] text-[#45423D]'
                      }`}
                    >
                      {c}
                    </button>
                  ))}
                </div>
                <div className="relative w-full sm:w-64">
                  <Search className="w-4 h-4 text-[#5C5852] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Rechercher..."
                    className="w-full pl-9 pr-3 py-1.5 rounded-lg border border-[#DCD8D0] text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredCatalog.map((item) => (
                  <article
                    key={item.id}
                    className="border border-[#DCD8D0] rounded-lg overflow-hidden bg-[#FAF9F7]"
                  >
                    <img
                      src={item.photos?.[0] || FALLBACK_PHOTO}
                      alt={item.title}
                      className="w-full h-36 object-cover"
                    />
                    <div className="p-3 space-y-1">
                      <div className="flex items-center justify-between text-[11px] text-[#5C5852]">
                        <span>{item.category}</span>
                        <span className="font-mono font-bold text-[#1A1918]">
                          {formatEuro(item.price)}
                        </span>
                      </div>
                      <h3 className="font-semibold text-sm line-clamp-1">{item.title}</h3>
                      <p className="text-xs text-[#5C5852] line-clamp-2">{item.sellerNote}</p>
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
          <button
            onClick={() => setLightboxOpen(false)}
            className="absolute top-4 right-4 p-2 rounded-lg bg-white/10 text-white"
          >
            <X className="w-6 h-6" />
          </button>
          <img
            src={currentListing.photos?.[photoIdx] || FALLBACK_PHOTO}
            alt={currentListing.title}
            className="max-h-[85vh] max-w-full rounded-lg object-contain"
          />
        </div>
      )}
    </div>
  );
}