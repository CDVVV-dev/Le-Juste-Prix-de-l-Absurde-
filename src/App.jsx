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

// Photos réelles ciblées par univers (avec secours local si un CDN bloque sur un réseau)
const REAL_PHOTOS = {
  clio: [
    'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=1200&q=85',
    'https://images.unsplash.com/photo-1494976388531-d1058494cdd8?auto=format&fit=crop&w=1200&q=85',
  ],
  bmw: [
    'https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&w=1200&q=85',
    'https://images.unsplash.com/photo-1580273916550-e323be2ae537?auto=format&fit=crop&w=1200&q=85',
  ],
  moto: [
    'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=1200&q=85',
    'https://images.unsplash.com/photo-1568772585407-9361bd9bf3a8?auto=format&fit=crop&w=1200&q=85',
  ],
  sportAuto: [
    'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=85',
    'https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?auto=format&fit=crop&w=1200&q=85',
  ],
  pc: [
    'https://images.unsplash.com/photo-1587202372775-e229f172b9d7?auto=format&fit=crop&w=1200&q=85',
    'https://images.unsplash.com/photo-1593640408182-31c70c8268f5?auto=format&fit=crop&w=1200&q=85',
  ],
  phone: [
    'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=1200&q=85',
    'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?auto=format&fit=crop&w=1200&q=85',
  ],
  laptop: [
    'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=1200&q=85',
    'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=1200&q=85',
  ],
  console: [
    'https://images.unsplash.com/photo-1606813907291-d86efa9b94db?auto=format&fit=crop&w=1200&q=85',
    'https://images.unsplash.com/photo-1547394765-185e1e68f34e?auto=format&fit=crop&w=1200&q=85',
  ],
  immo: [
    'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1200&q=85',
    'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1200&q=85',
  ],
  garage: [
    'https://images.unsplash.com/photo-1590674899484-d5640e854abe?auto=format&fit=crop&w=1200&q=85',
    'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1200&q=85',
  ],
  meuble: [
    'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=1200&q=85',
    'https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?auto=format&fit=crop&w=1200&q=85',
    'https://images.unsplash.com/photo-1533090481720-856c6e3c1fdc?auto=format&fit=crop&w=1200&q=85',
  ],
  chaise: [
    'https://images.unsplash.com/photo-1580480055273-228ff5388ef8?auto=format&fit=crop&w=1200&q=85',
    'https://images.unsplash.com/photo-1594620302200-9a762244a156?auto=format&fit=crop&w=1200&q=85',
  ],
  mode: [
    'https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=1200&q=85',
    'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=1200&q=85',
    'https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=1200&q=85',
  ],
  insolite: [
    'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=85',
    'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=1200&q=85',
    'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=1200&q=85',
  ],
};

// Secours visuel discret (sans gros texte) si un CDN bloque l'image
function makeSoftFallback(seed = 1) {
  const palettes = [
    ['#27272A', '#EC5A13'],
    ['#1E293B', '#0284C7'],
    ['#292524', '#D97706'],
    ['#1C1917', '#65A30D'],
  ];
  const [a, b] = palettes[seed % palettes.length];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="960" height="600" viewBox="0 0 960 600">
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${a}"/><stop offset="100%" stop-color="${b}"/></linearGradient></defs>
    <rect width="960" height="600" fill="url(#g)"/>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

const SEED_LISTINGS = [
  {
    id: 'lbc-01', platform: 'leboncoin', category: 'Auto / Moto', city: 'Arras (62000)', price: 4200,
    title: 'Renault Clio 3 1.5 dCi 85ch — CT ok du mois dernier, quelques rayures',
    sellerNote: 'Véhicule utilisé tous les jours pour trajets domicile-travail. Distribution faite à 160 000 km avec facture, vidange récente. Carrosserie propre dans l’ensemble malgré un frottement sur la portière arrière droite et une clim à recharger avant l’été.',
    clues: { easy: 'Entre 3 500 € et 5 000 €', medium: 'CT valide + 5 portes Crit’Air 2, mais clim à revoir', hard: 'Pneus avant neufs + petit poc aile arrière droite' },
    specs: ['Diesel', '198 400 km', '5 portes'], photos: REAL_PHOTOS.clio,
  },
  {
    id: 'lbc-02', platform: 'marketplace', category: 'Auto / Moto', city: 'Lille (59000)', price: 6800,
    title: 'BMW Série 3 E46 320d reprog stage 1 — papiers en règle',
    sellerNote: 'Berline entretenue par passionné, reprog stage 1 sur banc, échappement inox et jantes 18 pouces. Embrayage et volant moteur récents. Temps de chauffe toujours respecté, seul bémol : voyant airbag allumé (natte passager).',
    clues: { easy: 'Plutôt entre 5 500 € et 8 000 €', medium: 'Cote E46 en hausse + jantes 18 + embrayage neuf', hard: 'Reprog non déclarée sur carte grise, négociation possible' },
    specs: ['Diesel', '246 000 km', 'Boîte 6'], photos: REAL_PHOTOS.bmw,
  },
  {
    id: 'lbc-03', platform: 'leboncoin', category: 'Auto / Moto', city: 'Reims (51100)', price: 5950,
    title: 'Yamaha MT-07 2019 bridée A2 — ligne complète Akrapovič',
    sellerNote: 'Roadster très propre, toujours dormi au garage. Révision des 20 000 km effectuée en concession, selle confort, leviers courts et ligne complète Akrapovič homologuée. Deux clés et carnet d’entretien fournis.',
    clues: { easy: 'Sous les 7 000 €', medium: 'Modèle A2 très recherché + ligne complète ≈ 900 €', hard: 'Pneu arrière à 40 %, aucun frais immédiat' },
    specs: ['A2', '21 300 km', 'ABS'], photos: REAL_PHOTOS.moto,
  },
  {
    id: 'lbc-04', platform: 'marketplace', category: 'Auto / Moto', city: 'Rouen (76000)', price: 9400,
    title: 'Peugeot 206 RC 2.0 177ch — sortie circuit uniquement',
    sellerNote: 'Youngtimer sportif réservé aux trackdays, vidange Motul 300V tous les 5 000 km, baquets et trains roulants sains. Catalyseur d’origine fourni mais pas de contrôle technique valide en l’état.',
    clues: { easy: 'Au-dessus de 7 500 €', medium: 'Série numérotée rare, caisse saine sans corrosion', hard: 'Sans CT valide, mais pièce d’origine fournie' },
    specs: ['Essence', '162 000 km', 'Sport'], photos: REAL_PHOTOS.sportAuto,
  },
  {
    id: 'lbc-05', platform: 'leboncoin', category: 'Auto / Moto', city: 'Nantes (44000)', price: 3350,
    title: 'Scooter Honda Forza 125 — top case + tablier hiver',
    sellerNote: 'Première main suivi en concession, bulle électrique fonctionnelle, livré avec top case Honda et tablier hiver. Quelques marques superficielles sur le garde-boue avant sans gravité.',
    clues: { easy: 'Entre 2 800 € et 4 200 €', medium: 'Millésime 2021 + accessoires hiver complets', hard: 'Révision faite il y a 1 200 km' },
    specs: ['125 cm³', '19 800 km', 'Smart Key'], photos: REAL_PHOTOS.moto,
  },
  {
    id: 'lbc-06', platform: 'marketplace', category: 'Auto / Moto', city: 'Lens (62300)', price: 3900,
    title: 'Golf 4 TDI 130 Match II — increvable, joint de coffre neuf',
    sellerNote: 'Finition Match II avec intérieur cuir chauffant et attelage démontable. Le moteur tourne rond mais le turbo siffle légèrement à froid et un petit point de rouille apparaît sur le bas de caisse.',
    clues: { easy: 'Autour de 3 500 € - 4 500 €', medium: 'Finition cuir + historique connu des amateurs', hard: 'Turbo à surveiller à froid' },
    specs: ['TDI 130', '289 000 km', 'Cuir'], photos: REAL_PHOTOS.sportAuto,
  },
  {
    id: 'lbc-07', platform: 'leboncoin', category: 'Tech', city: 'Lyon (69003)', price: 1080,
    title: 'PC Gamer Ryzen 7 5800X3D + RTX 3080 10Go + 32Go DDR4',
    sellerNote: 'Tour montée avec soin, pâte thermique changée, alimentation 850W Gold modulaire et boîtier airflow bien ventilé. Factures disponibles, vendu sans écran ni périphériques.',
    clues: { easy: 'Entre 900 € et 1 350 €', medium: 'CPU gaming + 32 Go RAM + GPU 10 Go', hard: 'Vendu sans écran, remise en main propre préférée' },
    specs: ['RTX 3080', '32 Go RAM', 'NVMe 1To'], photos: REAL_PHOTOS.pc,
  },
  {
    id: 'lbc-08', platform: 'marketplace', category: 'Tech', city: 'Bordeaux (33000)', price: 760,
    title: 'iPhone 15 Pro 256Go Titane Naturel — batterie 87%',
    sellerNote: 'Smartphone débloqué tout opérateur, Face ID et True Tone parfaits, vendu avec câble USB-C et coque MagSafe. Légère marque sur le coin inférieur, boîte d’origine perdue.',
    clues: { easy: 'Entre 650 € et 900 €', medium: '256 Go + sans boîte d’origine', hard: 'Santé batterie à 87 %' },
    specs: ['256 Go', 'Débloqué', 'Sans boîte'], photos: REAL_PHOTOS.phone,
  },
  {
    id: 'lbc-09', platform: 'leboncoin', category: 'Tech', city: 'Strasbourg (67000)', price: 890,
    title: 'Setup simracing complet : base DD + volant GT + pédalier load cell',
    sellerNote: 'Ensemble prêt à rouler sur châssis aluminium rigide, base Direct Drive 8 Nm, roue GT et pédalier load cell avec arrêt d’urgence. Très lourd, retrait sur place uniquement.',
    clues: { easy: 'Entre 750 € et 1 100 €', medium: 'Châssis alu + base DD inclus', hard: 'Poids élevé, pas d’envoi postal' },
    specs: ['Direct Drive', 'PC / PS5', 'Complet'], photos: REAL_PHOTOS.console,
  },
  {
    id: 'lbc-10', platform: 'marketplace', category: 'Tech', city: 'Toulouse (31000)', price: 1190,
    title: 'MacBook Pro M2 16 Go / 512 Go — très bon état',
    sellerNote: 'Ordinateur portable utilisé pour du montage léger, clavier AZERTY propre, chargeur MagSafe fourni et compte iCloud déconnecté. Seulement 112 cycles de batterie.',
    clues: { easy: 'Au-dessus de 1 000 €', medium: '16 Go RAM + 512 Go SSD', hard: '112 cycles seulement' },
    specs: ['Apple M2', '512 Go', '14 pouces'], photos: REAL_PHOTOS.laptop,
  },
  {
    id: 'lbc-11', platform: 'leboncoin', category: 'Tech', city: 'Nice (06000)', price: 540,
    title: 'Écran OLED 27" 240Hz QHD — 0 pixel mort',
    sellerNote: 'Moniteur gaming ultra réactif avec ports HDMI 2.1 et DisplayPort 1.4, aucun marquage ni pixel mort. Pied d’origine jamais monté, bras articulé non fourni.',
    clues: { easy: 'Entre 450 € et 700 €', medium: 'Dalle OLED 240 Hz en 1440p', hard: 'Sans bras articulé' },
    specs: ['OLED', '240 Hz', '1440p'], photos: REAL_PHOTOS.laptop,
  },
  {
    id: 'lbc-12', platform: 'marketplace', category: 'Tech', city: 'Marseille (13008)', price: 430,
    title: 'PS5 Slim Lecteur + 2 manettes DualSense + 4 jeux',
    sellerNote: 'Console silencieuse avec lecteur disque, livrée avec deux manettes sans drift, câble HDMI 2.1 et quatre jeux physiques. Socle vertical non inclus.',
    clues: { easy: 'Entre 350 € et 520 €', medium: 'Lecteur disque + 2 manettes + 4 jeux', hard: 'Pas d’envoi, remise locale' },
    specs: ['1 To', '2 pads', 'Occasion'], photos: REAL_PHOTOS.console,
  },
  {
    id: 'lbc-13', platform: 'leboncoin', category: 'Immobilier', city: 'Paris 9e (75009)', price: 118000,
    title: 'Chambre de bonne 8,5 m² rénovée — WC sur le palier',
    sellerNote: 'Petite surface refaite au 6e étage sans ascenseur avec point d’eau privatif et charges maîtrisées. Exposition agréable l’après-midi, idéale pour investisseur ou pied-à-terre.',
    clues: { easy: 'Entre 95 000 € et 145 000 €', medium: '≈ 13 800 € / m² dans le 9e', hard: 'Sans ascenseur + WC palier' },
    specs: ['8,5 m²', '6e étage', 'Sans asc.'], photos: REAL_PHOTOS.immo,
  },
  {
    id: 'lbc-14', platform: 'marketplace', category: 'Immobilier', city: 'Montreuil (93100)', price: 149000,
    title: 'Studio 21 m² meublé — vue directe périphérique',
    sellerNote: 'Appartement proche du métro ligne 9 avec double vitrage récent et cave. Location estimée autour de 680 € charges comprises, DPE classé E.',
    clues: { easy: 'Entre 125 000 € et 175 000 €', medium: 'Proche métro + cave incluse', hard: 'DPE E + vue périphérique' },
    specs: ['21 m²', 'Balcon', 'Charges 95€'], photos: REAL_PHOTOS.immo,
  },
  {
    id: 'lbc-15', platform: 'leboncoin', category: 'Immobilier', city: 'Lille (59800)', price: 34000,
    title: 'Garage fermé 14 m² — électricité + prise renforcée',
    sellerNote: 'Box sécurisé en copropriété avec compteur divisionnaire, prise renforcée et accès 24/7. Forte demande locative dans le secteur.',
    clues: { easy: 'Entre 25 000 € et 45 000 €', medium: 'Électricité + prise renforcée', hard: 'Secteur très tendu en stationnement' },
    specs: ['14 m²', 'Box fermé', 'Résidentiel'], photos: REAL_PHOTOS.garage,
  },
  {
    id: 'lbc-16', platform: 'leboncoin', category: 'Immobilier', city: 'Le Havre (76600)', price: 79000,
    title: 'T2 38 m² rez-de-chaussée — humidité à traiter',
    sellerNote: 'Logement bien situé près de la gare avec cave saine, mais VMC à remplacer et remontées d’humidité à traiter. Bon potentiel après rénovation.',
    clues: { easy: 'Sous 100 000 €', medium: '38 m² proche gare avec travaux', hard: 'Humidité + VMC à reprendre' },
    specs: ['38 m²', 'RDC', 'Travaux'], photos: REAL_PHOTOS.immo,
  },
  {
    id: 'lbc-17', platform: 'marketplace', category: 'Immobilier', city: 'Arras (62000)', price: 68000,
    title: 'Terrain constructible 420 m² viabilisé en bordure',
    sellerNote: 'Parcelle bornée libre de constructeur avec 16 m de façade et réseaux en bordure. Quartier calme à proximité des axes.',
    clues: { easy: 'Entre 55 000 € et 85 000 €', medium: 'Viabilisé + libre constructeur', hard: 'Façade 16 m, CU validé' },
    specs: ['420 m²', 'Viabilisé', 'CU ok'], photos: REAL_PHOTOS.garage,
  },
  {
    id: 'lbc-18', platform: 'leboncoin', category: 'Mobilier', city: 'Béthune (62400)', price: 320,
    title: 'Canapé d’angle convertible tissu gris — 1 accroc coin droit',
    sellerNote: 'Grand canapé avec coffre de rangement et couchage 140x200, housses lavées. Un petit accroc sur l’accoudoir droit, deux modules à prévoir au transport.',
    clues: { easy: 'Entre 220 € et 450 €', medium: 'Convertible + coffre, acheté ~1 000 € neuf', hard: '1 accroc visible sur coin droit' },
    specs: ['4 places', 'Coffre', 'À démonter'], photos: REAL_PHOTOS.meuble,
  },
  {
    id: 'lbc-19', platform: 'marketplace', category: 'Mobilier', city: 'Amiens (80000)', price: 190,
    title: 'Bureau gamer angle bois massif + caisson 3 tiroirs',
    sellerNote: 'Plateau épais de 3,8 cm très stable avec passe-câbles intégré et caisson roulant. Aucune rayure profonde, camionnette recommandée.',
    clues: { easy: 'Entre 130 € et 260 €', medium: 'Bois massif + caisson inclus', hard: 'Lourd, à démonter sur place' },
    specs: ['160 cm', 'Bois', 'Occasion'], photos: REAL_PHOTOS.meuble,
  },
  {
    id: 'lbc-20', platform: 'leboncoin', category: 'Mobilier', city: 'Aix-en-Provence (13100)', price: 650,
    title: 'Table basse en racine de teck — pièce unique',
    sellerNote: 'Pièce artisanale massive (~75 kg) surmontée d’un verre trempé sans éclat. Idéale pour grand salon, prévoir deux personnes pour le chargement.',
    clues: { easy: 'Entre 450 € et 850 €', medium: 'Racine de teck + verre épais', hard: 'Environ 75 kg, retrait local' },
    specs: ['Teck', 'Lourd', 'Artisanal'], photos: REAL_PHOTOS.meuble,
  },
  {
    id: 'lbc-21', platform: 'marketplace', category: 'Mobilier', city: 'Grenoble (38000)', price: 145,
    title: 'Fauteuil de bureau ergonomique mesh — vérin un peu mou',
    sellerNote: 'Assise respirante propre, accoudoirs 4D et appui-tête réglable, roulettes silicone. Le vérin descend doucement sous charge lourde.',
    clues: { easy: 'Entre 90 € et 210 €', medium: 'Accoudoirs 4D + mesh propre', hard: 'Vérin de rechange ≈ 25 €' },
    specs: ['Mesh', 'Réglable', 'Occasion'], photos: REAL_PHOTOS.chaise,
  },
  {
    id: 'lbc-22', platform: 'leboncoin', category: 'Mobilier', city: 'Dijon (21000)', price: 65,
    title: 'Bibliothèque modulaire blanche — manque 2 chevilles',
    sellerNote: 'Meuble de rangement sobre en bon état général avec petite trace intérieure. Il manque deux chevilles pour la dernière étagère.',
    clues: { easy: 'Sous 100 €', medium: '180 cm de haut, 2e étage', hard: '2 chevilles à remplacer' },
    specs: ['180 cm', 'Blanc', 'Bon état'], photos: REAL_PHOTOS.chaise,
  },
  {
    id: 'lbc-23', platform: 'leboncoin', category: 'Mode', city: 'Paris 11e (75011)', price: 185,
    title: 'Veste Carhartt Detroit OG — patine naturelle, taille L',
    sellerNote: 'Toile épaisse authentique avec col velours propre et fermeture éclair fluide. Légère patine homogène sans déchirure aux poignets.',
    clues: { easy: 'Entre 140 € et 240 €', medium: 'Modèle Detroit OG très coté', hard: 'Taille L, patine naturelle' },
    specs: ['Taille L', 'Canvas', 'Vintage'], photos: REAL_PHOTOS.mode,
  },
  {
    id: 'lbc-24', platform: 'marketplace', category: 'Mode', city: 'Lyon (69002)', price: 230,
    title: 'Jordan 4 Retro Military Black 43 — portées 3 fois',
    sellerNote: 'Paire quasi neuve avec facture boutique, semelles propres et lacets d’origine. Boîte légèrement marquée dans le placard.',
    clues: { easy: 'Entre 180 € et 300 €', medium: 'Facture fournie + TBE', hard: 'Légers plis de marche' },
    specs: ['43 EU', 'Avec boîte', 'TBE'], photos: REAL_PHOTOS.mode,
  },
  {
    id: 'lbc-25', platform: 'leboncoin', category: 'Mode', city: 'Brest (29200)', price: 130,
    title: 'Blouson cuir véritable motard années 90 — doublure amovible',
    sellerNote: 'Cuir souple et épais avec doublure hiver amovible et zips fonctionnels. Petite odeur de stockage à aérer, coques absentes.',
    clues: { easy: 'Entre 90 € et 180 €', medium: 'Cuir années 90, taille M', hard: 'À aérer, sans coques' },
    specs: ['Cuir', 'Taille M', 'Rétro'], photos: REAL_PHOTOS.mode,
  },
  {
    id: 'lbc-26', platform: 'marketplace', category: 'Mode', city: 'Tourcoing (59200)', price: 55,
    title: 'Lot 6 sweats zippés sans marque — idéal flocage',
    sellerNote: 'Six sweats neufs sous film en molleton 320 g/m², tailles M et L mélangées. Parfait pour atelier textile ou merch.',
    clues: { easy: 'Sous 80 €', medium: 'Environ 9 € l’unité', hard: 'Tailles mélangées M/L' },
    specs: ['Lot x6', 'Coton', 'Neuf'], photos: REAL_PHOTOS.mode,
  },
  {
    id: 'lbc-27', platform: 'leboncoin', category: 'Mode', city: 'Rennes (35000)', price: 48,
    title: 'Sacoche bandoulière cuir grainé — fermoir aimanté',
    sellerNote: 'Format compact adapté à une tablette 11 pouces, coutures solides et sangle réglable. Petite couture fine sur la poche avant.',
    clues: { easy: 'Entre 30 € et 75 €', medium: 'Cuir grainé format 11"', hard: 'Couture avant discrète' },
    specs: ['Cuir', 'Noir', 'Compact'], photos: REAL_PHOTOS.mode,
  },
  {
    id: 'lbc-28', platform: 'leboncoin', category: 'Insolite', city: 'Douai (59500)', price: 35,
    title: 'Lot 18 câbles HDMI, VGA, péritel + multiprise 1998',
    sellerNote: 'Carton de débarras d’environ 6 kg contenant vieux câbles vidéo et multiprise d’époque. Vendu sans test complet pour bricoleurs.',
    clues: { easy: 'Sous 50 €', medium: 'Vrac rétro non testé', hard: 'Carton 6 kg à emporter' },
    specs: ['Lot', 'Rétro', 'En vrac'], photos: REAL_PHOTOS.insolite,
  },
  {
    id: 'lbc-29', platform: 'marketplace', category: 'Insolite', city: 'Metz (57000)', price: 290,
    title: 'Distributeur automatique en fonte — pièce déco',
    sellerNote: 'Objet ancien en fonte avec patine d’origine, mécanisme à pièces d’époque mais serrure sans clé. Pièce de vitrine lourde.',
    clues: { easy: 'Entre 200 € et 400 €', medium: 'Fonte collector, sans clé', hard: 'Pas d’envoi postal' },
    specs: ['Fonte', 'Déco', 'Collector'], photos: REAL_PHOTOS.insolite,
  },
  {
    id: 'lbc-30', platform: 'leboncoin', category: 'Insolite', city: 'Montpellier (34000)', price: 160,
    title: 'Caméra DV Sony 2004 + 6 cassettes vierges — effet VHS',
    sellerNote: 'Caméscope MiniDV avec zoom optique ok, chargeur et 6 cassettes vierges. Batterie limitée à ~20 min, câble FireWire non fourni.',
    clues: { easy: 'Entre 110 € et 220 €', medium: 'Tendance clip / TikTok + 6 cassettes', hard: 'Batterie courte (20 min)' },
    specs: ['MiniDV', 'Rétro', 'Clip'], photos: REAL_PHOTOS.insolite,
  },
  {
    id: 'lbc-31', platform: 'marketplace', category: 'Insolite', city: 'Clermont-Ferrand (63000)', price: 115,
    title: 'Enseigne lumineuse néon « BAR » — un coin fissuré',
    sellerNote: 'Enseigne murale 12V fournie avec transformateur, éclairage homogène malgré une fissure sur un angle. Idéal studio ou garage.',
    clues: { easy: 'Entre 80 € et 160 €', medium: 'Transfo fourni, éclairage ok', hard: 'Un coin fissuré' },
    specs: ['LED/Néon', 'Murale', 'Ambiance'], photos: REAL_PHOTOS.insolite,
  },
  {
    id: 'lbc-32', platform: 'leboncoin', category: 'Insolite', city: 'Nancy (54000)', price: 95,
    title: 'Lot 40 figurines diverses + 2 manettes Dreamcast HS',
    sellerNote: 'Débarras complet mêlant figurines PVC/résine et deux manettes Dreamcast non fonctionnelles sans VMU. Idéal custom ou pièces.',
    clues: { easy: 'Sous 130 €', medium: '40 figurines + 2 pads HS', hard: 'Sans VMU, en l’état' },
    specs: ['Lot', 'Pièces', 'Débarras'], photos: REAL_PHOTOS.insolite,
  },
  {
    id: 'lbc-33', platform: 'marketplace', category: 'Insolite', city: 'Cambrai (59400)', price: 210,
    title: 'Machine à barbe à papa foraine — cuve inox',
    sellerNote: 'Appareil 230V testé avec sucre classique, chauffe rapide, cuve inox 50 cm et couvercle anti-projection. Prêt pour événements.',
    clues: { easy: 'Entre 160 € et 280 €', medium: 'Cuve inox 50 cm testée', hard: 'Usage asso / anniversaire' },
    specs: ['230V', 'Événement', 'Occasion'], photos: REAL_PHOTOS.insolite,
  },
  {
    id: 'lbc-34', platform: 'leboncoin', category: 'Insolite', city: 'Valenciennes (59300)', price: 120,
    title: 'Rack serveur 12U vide + tiroir coulissant',
    sellerNote: 'Baie 12U saine avec porte vitrée fumée, roulettes bloquantes et tiroir. Quelques vis de montage manquantes.',
    clues: { easy: 'Entre 85 € et 170 €', medium: 'Porte vitrée + roulettes', hard: 'Quelques vis manquantes' },
    specs: ['12U', 'Métal', 'Réseau'], photos: REAL_PHOTOS.insolite,
  },
  {
    id: 'lbc-35', platform: 'marketplace', category: 'Insolite', city: 'Calais (62100)', price: 140,
    title: 'Tapis roulant pliable — afficheur rétroéclairé HS',
    sellerNote: 'Moteur toujours opérationnel avec réglage manuel de vitesse, bande propre et vérin hydraulique ok. Écran rétroéclairé hors service.',
    clues: { easy: 'Entre 90 € et 200 €', medium: 'Moteur ok, au RDC', hard: 'Afficheur HS' },
    specs: ['Fitness', 'Pliable', 'À réviser'], photos: REAL_PHOTOS.insolite,
  },
];

function SafeListingImage({ photos = [], alt, className = '', style = {}, seed = 1 }) {
  const [idx, setIdx] = useState(0);
  const fallback = useMemo(() => makeSoftFallback(seed), [seed]);
  useEffect(() => setIdx(0), [photos]);
  const src = idx < photos.length ? photos[idx] : fallback;
  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      className={className}
      style={style}
      onError={() => {
        if (idx < photos.length) setIdx((n) => n + 1);
      }}
    />
  );
}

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
    code: 'LIVE01', status: 'LOBBY', roundIndex: 0, roundStartedAt: Date.now(),
    deck: pickRandomDeck(SEED_LISTINGS, MATCH_ROUNDS),
    players: { 'Cody#1000': { name: 'Cody', avatar: '🐍', code: '1000', score: 0 } },
    guesses: {}, revealed: {},
  }));

  const [statusMsg, setStatusMsg] = useState('');
  const [copiedCode, setCopiedCode] = useState(false);
  const [favoriteIds, setFavoriteIds] = useState({});
  const [guessInput, setGuessInput] = useState('');
  const [hideNote, setHideNote] = useState(false);
  const [clueLevel, setClueLevel] = useState(1); // 0 = caché, 1 = facile, 2 = moyen, 3 = difficile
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
    platform: 'leboncoin', title: '', category: 'Auto / Moto', city: 'Arras (62000)',
    price: '', sellerNote: '', easyClue: '', mediumClue: '', hardClue: '', photoUrl: '',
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
    setClueLevel(1);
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
    if (!newListing.title.trim() || !Number.isFinite(priceNum) || priceNum <= 0) return;

    const item = {
      id: `custom-${Date.now()}`,
      platform: newListing.platform,
      title: newListing.title.trim(),
      category: newListing.category,
      city: newListing.city.trim() || 'France',
      price: priceNum,
      sellerNote: newListing.sellerNote.trim() || 'Annonce ajoutée manuellement.',
      clues: {
        easy: newListing.easyClue.trim() || 'Fourchette large à débattre',
        medium: newListing.mediumClue.trim() || 'État et options à vérifier',
        hard: newListing.hardClue.trim() || 'Détail clé sur la fiche',
      },
      specs: ['Ajout manuel', 'Mode Absurde'],
      photos: newListing.photoUrl.trim() ? [newListing.photoUrl.trim()] : REAL_PHOTOS.insolite,
    };

    const next = [item, ...customListings];
    setCustomListings(next);
    try { localStorage.setItem('cdv_custom_listings', JSON.stringify(next)); } catch {}
    setNewListing({ platform: 'leboncoin', title: '', category: 'Auto / Moto', city: 'Arras (62000)', price: '', sellerNote: '', easyClue: '', mediumClue: '', hardClue: '', photoUrl: '' });
    setStatusMsg('Annonce ajoutée au catalogue.');
  };

  const filteredCatalog = useMemo(() => {
    return allListingsPool.filter((item) => {
      const matchCat = selectedCategory === 'Tous' || item.category === selectedCategory;
      const q = searchQuery.trim().toLowerCase();
      return matchCat && (!q || item.title.toLowerCase().includes(q) || item.city.toLowerCase().includes(q) || item.sellerNote.toLowerCase().includes(q));
    });
  }, [allListingsPool, selectedCategory, searchQuery]);

  const currentPhotos = currentListing?.photos || REAL_PHOTOS.insolite;
  const cluesObj = currentListing?.clues || {};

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
        .lbc-thumbs { display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px; padding: 10px 14px; background: #fafafa; border-top: 1px solid #ececef; }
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
                <div className="lbc-studio-pill" style={{ display: 'inline-block', marginBottom: 12 }}>Édition YouTube · Indices Facile / Moyen / Difficile</div>
                <h2 style={{ fontSize: 30, fontWeight: 900, margin: '0 0 8px', letterSpacing: '-0.02em' }}>Prêt pour le tournage</h2>
                <p style={{ color: '#52525b', margin: 0, fontSize: 14 }}>35 annonces détaillées, photos réelles multi-angles, 3 niveaux d’indices progressifs et révélation slot-machine.</p>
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
                  <SafeListingImage photos={currentPhotos.slice(photoIdx)} alt={currentListing.title} className={blurTrapPhoto ? 'lbc-blur' : ''} seed={currentRoundIdx + 1} />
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
                      <button key={src} className={`lbc-thumb ${photoIdx === idx ? 'active' : ''}`} onClick={() => setPhotoIdx(idx)}>
                        <SafeListingImage photos={[src]} alt={`Aperçu ${idx + 1}`} seed={currentRoundIdx + idx + 10} />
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
                    <p className={hideNote ? 'lbc-blur' : ''} style={{ margin: 0, fontSize: 14, lineHeight: 1.6 }}>{currentListing.sellerNote}</p>
                  </div>

                  <div className="lbc-clue-box">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8, gap: 6, flexWrap: 'wrap' }}>
                      <span style={{ fontSize: 11, fontWeight: 900, textTransform: 'uppercase', color: '#c2410c', display: 'flex', alignItems: 'center', gap: 6 }}>
                        <Lightbulb size={14} /> Indices progressifs
                      </span>
                      <div style={{ display: 'flex', gap: 4 }}>
                        {[
                          { lvl: 0, label: 'Off' },
                          { lvl: 1, label: 'Facile' },
                          { lvl: 2, label: 'Moyen' },
                          { lvl: 3, label: 'Difficile' },
                        ].map((b) => (
                          <button
                            key={b.lvl}
                            onClick={() => setClueLevel(b.lvl)}
                            style={{
                              padding: '3px 8px', borderRadius: 999, border: '1px solid #fdba74',
                              background: clueLevel >= b.lvl && b.lvl > 0 ? '#ec5a13' : clueLevel === 0 && b.lvl === 0 ? '#141418' : '#fff',
                              color: (clueLevel >= b.lvl && b.lvl > 0) || (clueLevel === 0 && b.lvl === 0) ? '#fff' : '#9a3412',
                              fontSize: 11, fontWeight: 800, cursor: 'pointer',
                            }}
                          >
                            {b.label}
                          </button>
                        ))}
                      </div>
                    </div>
                    {clueLevel === 0 ? (
                      <div style={{ fontSize: 12, color: '#71717a' }}>Indices masqués — clique sur Facile, Moyen ou Difficile.</div>
                    ) : (
                      <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13, color: '#27272a', display: 'flex', flexDirection: 'column', gap: 5 }}>
                        {clueLevel >= 1 && cluesObj.easy && <li><b>Facile :</b> {cluesObj.easy}</li>}
                        {clueLevel >= 2 && cluesObj.medium && <li><b>Moyen :</b> {cluesObj.medium}</li>}
                        {clueLevel >= 3 && cluesObj.hard && <li><b>Difficile :</b> {cluesObj.hard}</li>}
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
                        type="number" min="0" required disabled={Boolean(myGuessState?.locked)}
                        value={guessInput} onChange={(e) => setGuessInput(e.target.value)}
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
                <input placeholder="Note vendeur détaillée" value={newListing.sellerNote} onChange={(e) => setNewListing({ ...newListing, sellerNote: e.target.value })} style={{ padding: 10, borderRadius: 10, border: '1px solid #d4d4d8' }} />
                <input placeholder="Indice facile" value={newListing.easyClue} onChange={(e) => setNewListing({ ...newListing, easyClue: e.target.value })} style={{ padding: 10, borderRadius: 10, border: '1px solid #d4d4d8' }} />
                <input placeholder="Indice moyen" value={newListing.mediumClue} onChange={(e) => setNewListing({ ...newListing, mediumClue: e.target.value })} style={{ padding: 10, borderRadius: 10, border: '1px solid #d4d4d8' }} />
                <input placeholder="Indice difficile" value={newListing.hardClue} onChange={(e) => setNewListing({ ...newListing, hardClue: e.target.value })} style={{ padding: 10, borderRadius: 10, border: '1px solid #d4d4d8' }} />
                <input placeholder="URL photo (optionnel)" value={newListing.photoUrl} onChange={(e) => setNewListing({ ...newListing, photoUrl: e.target.value })} style={{ padding: 10, borderRadius: 10, border: '1px solid #d4d4d8' }} />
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
                {filteredCatalog.map((item, i) => (
                  <article key={item.id} className="lbc-card">
                    <div className="lbc-gallery" style={{ aspectRatio: '16/10' }}>
                      <SafeListingImage photos={item.photos} alt={item.title} seed={i + 1} />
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
          <SafeListingImage photos={currentPhotos.slice(photoIdx)} alt={currentListing.title} style={{ maxHeight: '85vh', maxWidth: '92vw', borderRadius: 14, objectFit: 'contain' }} seed={currentRoundIdx + 1} />
        </div>
      )}
    </div>
  );
}
