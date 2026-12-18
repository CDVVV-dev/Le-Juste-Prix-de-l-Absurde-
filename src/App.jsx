import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import {
  Search, Plus, Users, Clock, CheckCircle2, Eye, EyeOff, Trophy,
  Copy, Check, Flag, ChevronLeft, ChevronRight, Maximize2, X,
  Database, Play, RotateCcw, Volume2, VolumeX, Sparkles, MapPin,
  FastForward, Lock, Layers, ShieldCheck, Heart, Share2,
  CreditCard, Store, Shuffle, MessageCircle, Crown, Radio, LogOut,
} from 'lucide-react';

const MATCH_ROUNDS = 35;
const ROUND_SECONDS = 300;
const FAST_SECONDS = 5;

const CATEGORIES = ['Tous', 'Auto / Moto', 'Tech', 'Immobilier', 'Mobilier', 'Mode', 'Insolite'];
const AVATARS = ['🐍', '🦊', '⚡', '🎯', '🛠️', '📦', '🔥', '👑'];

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
    sellerNote: 'Bonjour, je vends ma Clio 3 diesel 5 portes (Crit’Air 2) qui me sert tous les jours pour mes trajets domicile-travail. La distribution et la pompe à eau ont été faites à 160 000 km avec facture à l’appui, vidange et filtres faits récemment, et les deux pneus avant sont neufs de cet hiver. Le contrôle technique est valide depuis le mois dernier. Côté défauts, il y a un frottement sur la portière arrière droite, un petit poc sur l’aile et la climatisation sera à recharger avant l’été. Double des clés fourni, prix légèrement discutable devant le véhicule.',
    specs: ['Diesel', '198 400 km', '5 portes', 'Manuelle', 'Crit’Air 2'],
    photos: [
      'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=1200&q=85',
      'https://images.unsplash.com/photo-1502877338535-766e1452684a?auto=format&fit=crop&w=1200&q=85',
    ],
  },
  {
    id: 'lbc-02', platform: 'marketplace', category: 'Auto / Moto', city: 'Lille (59000)', price: 6800,
    title: 'BMW Série 3 E46 320d reprog stage 1 — papiers en règle',
    sellerNote: 'Vends BMW 320d E46 phase 2 suivie par passionné. Reprogrammation stage 1 sur banc, ligne inox complète et jantes 18 pouces en très bon état. L’embrayage et le volant moteur bimasse ont été remplacés avec factures disponibles, temps de chauffe et d’arrêt toujours respectés. La cote des E46 propres monte régulièrement mais je tiens compte du voyant airbag allumé (capteur de présence siège passager) et de la reprog non mentionnée sur la carte grise. Pas sérieux s’abstenir.',
    specs: ['Diesel', '246 000 km', 'Boîte 6', 'Propulsion'],
    photos: [
      'https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&w=1200&q=85',
      'https://images.unsplash.com/photo-1580273916550-e323be2ae537?auto=format&fit=crop&w=1200&q=85',
    ],
  },
  {
    id: 'lbc-03', platform: 'leboncoin', category: 'Auto / Moto', city: 'Reims (51100)', price: 5950,
    title: 'Yamaha MT-07 2019 bridée A2 — ligne complète Akrapovič',
    sellerNote: 'À vendre Yamaha MT-07 millésime 2019 bridée 35 kW pour permis A2, dort exclusivement en garage fermé. La grosse révision des 20 000 km vient d’être effectuée en concession Yamaha avec tampon sur le carnet d’entretien. Équipée d’une ligne complète Akrapovič homologuée (valeur neuve autour de 900 €), selle confort et leviers courts. Pneu arrière à 40 % d’usure, aucun frais immédiat à prévoir, deux clés noires plus la clé rouge.',
    specs: ['A2 (35 kW)', '21 300 km', 'ABS', '2019'],
    photos: [
      'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=1200&q=85',
      'https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=1200&q=85',
    ],
  },
  {
    id: 'lbc-04', platform: 'marketplace', category: 'Auto / Moto', city: 'Rouen (76000)', price: 9400,
    title: 'Peugeot 206 RC 2.0 177ch — sortie circuit uniquement',
    sellerNote: 'Véritable 206 RC série numérotée utilisée uniquement en sortie loisir sur circuit, caisse très saine sans aucune rouille perforante. Vidange à la Motul 300V tous les 5 000 km, sièges baquets d’origine en bel état et trains roulants révisés. Le catalyseur d’origine est fourni dans le coffre mais la voiture est vendue sans contrôle technique valide en raison de la ligne décatalysée.',
    specs: ['Essence', '162 000 km', '177 ch', 'Manuelle'],
    photos: [
      'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=85',
      'https://images.unsplash.com/photo-1494976388531-d1058494cdd8?auto=format&fit=crop&w=1200&q=85',
    ],
  },
  {
    id: 'lbc-05', platform: 'leboncoin', category: 'Auto / Moto', city: 'Nantes (44000)', price: 3350,
    title: 'Scooter Honda Forza 125 — top case + tablier hiver',
    sellerNote: 'Vends Honda Forza 125 première main de 2021 avec carnet complet suivi en concession. La bulle électrique fonctionne parfaitement, vendu avec le top case d’origine Honda et le tablier hiver Tucano. Dernière révision effectuée il y a 1 200 km. Quelques frottements superficiels sur le garde-boue avant suite à un accrochage à l’arrêt dans le parking.',
    specs: ['125 cm³', '19 800 km', 'Smart Key', '2021'],
    photos: [
      'https://images.unsplash.com/photo-1568772585407-9361bd9bf3a8?auto=format&fit=crop&w=1200&q=85',
      'https://images.unsplash.com/photo-1609630875171-b1321377ee65?auto=format&fit=crop&w=1200&q=85',
    ],
  },
  {
    id: 'lbc-06', platform: 'marketplace', category: 'Auto / Moto', city: 'Lens (62300)', price: 3900,
    title: 'Golf 4 TDI 130 Match II — increvable, joint de coffre neuf',
    sellerNote: 'Golf 4 finition Match II avec intérieur cuir chauffant, régulateur de vitesse et attelage démontable. Les connaisseurs savent ce que vaut le bloc TDI 130 en boîte 6. Le joint de coffre vient d’être changé, démarrage au quart de tour, mais le turbo siffle un peu à froid pendant deux minutes et un petit point de rouille débute sur le bas de caisse droit.',
    specs: ['TDI 130', '289 000 km', 'Cuir', 'Boîte 6'],
    photos: [
      'https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?auto=format&fit=crop&w=1200&q=85',
      'https://images.unsplash.com/photo-1542362567-b07e54358753?auto=format&fit=crop&w=1200&q=85',
    ],
  },
  {
    id: 'lbc-07', platform: 'leboncoin', category: 'Tech', city: 'Lyon (69003)', price: 1080,
    title: 'PC Gamer Ryzen 7 5800X3D + RTX 3080 10Go + 32Go DDR4',
    sellerNote: 'Tour gaming montée proprement, pâte thermique changée il y a un mois, tourne sans broncher sur Warzone et Cyberpunk en 1440p. Équipée d’un Ryzen 7 5800X3D, une RTX 3080 10 Go, 32 Go de RAM DDR4, un SSD NVMe 1 To et une alimentation 850W Gold modulaire dans un boîtier airflow avec 6 ventilateurs. Factures d’achat disponibles, vendu sans écran ni clavier.',
    specs: ['RTX 3080 10Go', '32 Go RAM', 'NVMe 1 To', '850W Gold'],
    photos: [
      'https://images.unsplash.com/photo-1587202372775-e229f172b9d7?auto=format&fit=crop&w=1200&q=85',
      'https://images.unsplash.com/photo-1593640408182-31c70c8268f5?auto=format&fit=crop&w=1200&q=85',
    ],
  },
  {
    id: 'lbc-08', platform: 'marketplace', category: 'Tech', city: 'Bordeaux (33000)', price: 760,
    title: 'iPhone 15 Pro 256Go Titane Naturel — batterie 87%',
    sellerNote: 'Vends iPhone 15 Pro 256 Go coloris Titane Naturel débloqué tout opérateur, jamais ouvert ni réparé. Face ID, True Tone et capteurs photo impeccables. Capacité batterie à 87 %, micro-rayure invisible sous verre trempé et légère trace d’impact sur le coin inférieur gauche. Vendu avec câble USB-C tressé et coque MagSafe mais sans la boîte d’origine.',
    specs: ['256 Go', 'Batterie 87%', 'Débloqué', 'Sans boîte'],
    photos: [
      'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=1200&q=85',
      'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?auto=format&fit=crop&w=1200&q=85',
    ],
  },
  {
    id: 'lbc-09', platform: 'leboncoin', category: 'Tech', city: 'Strasbourg (67000)', price: 890,
    title: 'Setup simracing complet : base DD + volant GT + pédalier load cell',
    sellerNote: 'Ensemble complet prêt à rouler comprenant un châssis profilé aluminium rigide, une base Direct Drive 8 Nm, une roue GT avec palettes magnétiques, le bouton d’arrêt d’urgence et un pédalier load cell 3 pédales. Très bon ressenti sur Assetto Corsa et iRacing. Vu le poids et l’encombrement, remise en main propre uniquement à Strasbourg.',
    specs: ['Direct Drive 8Nm', 'Load Cell', 'Châssis alu'],
    photos: [
      'https://images.unsplash.com/photo-1547394765-185e1e68f34e?auto=format&fit=crop&w=1200&q=85',
      'https://images.unsplash.com/photo-1593305841991-05c297ba4575?auto=format&fit=crop&w=1200&q=85',
    ],
  },
  {
    id: 'lbc-10', platform: 'marketplace', category: 'Tech', city: 'Toulouse (31000)', price: 1190,
    title: 'MacBook Pro M2 16 Go / 512 Go — très bon état',
    sellerNote: 'MacBook Pro 14 pouces puce Apple M2 avec 16 Go de mémoire unifiée et 512 Go de SSD. Utilisé uniquement à la maison pour du montage vidéo léger, clavier AZERTY rétroéclairé sans touches brillantes et seulement 112 cycles de batterie. Livré avec son chargeur MagSafe 67W d’origine, compte iCloud déconnecté devant vous.',
    specs: ['Apple M2', '16 Go / 512 Go', '112 cycles'],
    photos: [
      'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=1200&q=85',
      'https://images.unsplash.com/photo-1611186871348-b1ce696e52c9?auto=format&fit=crop&w=1200&q=85',
    ],
  },
  {
    id: 'lbc-11', platform: 'leboncoin', category: 'Tech', city: 'Nice (06000)', price: 540,
    title: 'Écran OLED 27" 240Hz QHD — 0 pixel mort',
    sellerNote: 'Moniteur gaming OLED 27 pouces en définition 2560x1440 et 240 Hz, temps de réponse quasi instantané idéal pour les FPS compétitifs. Dalle mate anti-reflet sans aucun marquage ni pixel mort, connectique HDMI 2.1 et DisplayPort 1.4. Le pied d’origine n’a jamais servi car il était sur un bras articulé (non fourni).',
    specs: ['OLED 27"', '240 Hz', '1440p QHD'],
    photos: [
      'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=1200&q=85',
      'https://images.unsplash.com/photo-1586210579191-33b45e38fa2c?auto=format&fit=crop&w=1200&q=85',
    ],
  },
  {
    id: 'lbc-12', platform: 'marketplace', category: 'Tech', city: 'Marseille (13008)', price: 430,
    title: 'PS5 Slim Lecteur + 2 manettes DualSense + 4 jeux',
    sellerNote: 'Vends PlayStation 5 Slim édition standard avec lecteur disque 1 To, très silencieuse et propre. Fournie avec deux manettes DualSense officielles sans aucun drift sur les joysticks, le câble HDMI 2.1, le câble secteur et quatre jeux physiques récents. Il manque juste le petit socle vertical en plastique. Pas d’envoi.',
    specs: ['1 To Lecteur', '2 manettes', '4 jeux'],
    photos: [
      'https://images.unsplash.com/photo-1606813907291-d86efa9b94db?auto=format&fit=crop&w=1200&q=85',
      'https://images.unsplash.com/photo-1622297845775-5ff3fef71d13?auto=format&fit=crop&w=1200&q=85',
    ],
  },
  {
    id: 'lbc-13', platform: 'leboncoin', category: 'Immobilier', city: 'Paris 9e (75009)', price: 118000,
    title: 'Chambre de bonne 8,5 m² rénovée — WC sur le palier',
    sellerNote: 'Dans le 9e arrondissement, chambre de service rénovée de 8,5 m² loi Carrez située au 6e et dernier étage sans ascenseur d’un immeuble haussmannien bien tenu. Coin kitchenette équipé avec point d’eau privatif et douche, toilettes propres sur le palier partagées avec deux lots. Exposition ouest lumineuse l’après-midi, faibles charges de copropriété (environ 35 €/mois), idéal investisseur ou pied-à-terre.',
    specs: ['8,5 m² Carrez', '6e sans asc.', 'Charges 35€/m'],
    photos: [
      'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1200&q=85',
      'https://images.unsplash.com/photo-1536376072261-38c75010e6c9?auto=format&fit=crop&w=1200&q=85',
    ],
  },
  {
    id: 'lbc-14', platform: 'marketplace', category: 'Immobilier', city: 'Montreuil (93100)', price: 149000,
    title: 'Studio 21 m² meublé — vue directe périphérique',
    sellerNote: 'Studio vendu meublé à 6 minutes à pied du métro ligne 9, au 4e étage avec petit balcon et cave saine en sous-sol. Double vitrage phonique posé en 2023 limitant le bruit malgré la vue directe sur le boulevard périphérique. Rentabilité locative autour de 680 € charges comprises par mois, DPE classé E, charges mensuelles 95 €.',
    specs: ['21 m²', 'Balcon + Cave', 'DPE E'],
    photos: [
      'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1200&q=85',
      'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1200&q=85',
    ],
  },
  {
    id: 'lbc-15', platform: 'leboncoin', category: 'Immobilier', city: 'Lille (59800)', price: 34000,
    title: 'Garage fermé 14 m² — électricité + prise renforcée',
    sellerNote: 'Box fermé en sous-sol sécurisé d’une résidence récente avec accès par bip et badge 24h/24. Surface de 14 m² permettant de garer une berline et une moto, équipé d’un compteur divisionnaire et d’une prise électrique renforcée. Secteur très tendu pour le stationnement, forte demande locative.',
    specs: ['14 m²', 'Prise renforcée', 'Accès 24/7'],
    photos: [
      'https://images.unsplash.com/photo-1590674899484-d5640e854abe?auto=format&fit=crop&w=1200&q=85',
      'https://images.unsplash.com/photo-1573348722427-f1d6819fdf98?auto=format&fit=crop&w=1200&q=85',
    ],
  },
  {
    id: 'lbc-16', platform: 'leboncoin', category: 'Immobilier', city: 'Le Havre (76600)', price: 79000,
    title: 'T2 38 m² rez-de-chaussée — humidité à traiter',
    sellerNote: 'Appartement deux pièces de 38 m² en rez-de-chaussée à proximité immédiate de la gare, vendu avec une cave saine. Beau potentiel après rafraîchissement mais il faut prévoir le remplacement de la VMC, le traitement de remontées d’humidité sur le mur du séjour et la remise au goût du jour de la cuisine.',
    specs: ['38 m²', 'RDC', 'À rénover'],
    photos: [
      'https://images.unsplash.com/photo-1493809842364-78817add7ffb?auto=format&fit=crop&w=1200&q=85',
      'https://images.unsplash.com/photo-1484154218962-a197022b5858?auto=format&fit=crop&w=1200&q=85',
    ],
  },
  {
    id: 'lbc-17', platform: 'marketplace', category: 'Immobilier', city: 'Arras (62000)', price: 68000,
    title: 'Terrain constructible 420 m² viabilisé en bordure',
    sellerNote: 'Terrain plat et borné de 420 m² libre de tout constructeur dans un quartier résidentiel calme en périphérie d’Arras. Façade de 16 mètres, certificat d’urbanisme opérationnel validé et réseaux eau/électricité/télécom arrivant directement en bordure de parcelle.',
    specs: ['420 m²', 'Viabilisé', 'Façade 16 m'],
    photos: [
      'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1200&q=85',
      'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1200&q=85',
    ],
  },
  {
    id: 'lbc-18', platform: 'leboncoin', category: 'Mobilier', city: 'Béthune (62400)', price: 320,
    title: 'Canapé d’angle convertible tissu gris — 1 accroc coin droit',
    sellerNote: 'Grand canapé d’angle 4 places en tissu gris chiné acheté près de 1 000 € il y a trois ans. Fonction convertible avec couchage 140x200 et grand coffre de rangement sous la méridienne. Housses entièrement lavées mais il y a un accroc visible sur l’accoudoir droit. Se sépare en deux modules pour le transport.',
    specs: ['4 places', 'Convertible', 'Coffre'],
    photos: [
      'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=1200&q=85',
      'https://images.unsplash.com/photo-1540574163026-643ea20ade25?auto=format&fit=crop&w=1200&q=85',
    ],
  },
  {
    id: 'lbc-19', platform: 'marketplace', category: 'Mobilier', city: 'Amiens (80000)', price: 190,
    title: 'Bureau gamer angle bois massif + caisson 3 tiroirs',
    sellerNote: 'Bureau d’angle de 160 cm avec plateau en bois massif épais de 3,8 cm ultra rigide pouvant supporter trois écrans sur bras sans fléchir. Goulotte passe-câbles métallique intégrée dessous et caisson roulant 3 tiroirs assorti. Aucune rayure profonde, prévoir une camionnette ou le démonter sur place.',
    specs: ['160 cm', 'Bois massif', 'Caisson inclus'],
    photos: [
      'https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?auto=format&fit=crop&w=1200&q=85',
      'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?auto=format&fit=crop&w=1200&q=85',
    ],
  },
  {
    id: 'lbc-20', platform: 'leboncoin', category: 'Mobilier', city: 'Aix-en-Provence (13100)', price: 650,
    title: 'Table basse en racine de teck — pièce unique',
    sellerNote: 'Table basse artisanale sculptée dans une véritable racine de teck massif importée, surmontée d’un plateau en verre trempé épais sans aucun éclat. Pièce très massive pesant environ 75 kg, idéale pour un grand salon. Venir à deux personnes minimum pour le chargement.',
    specs: ['Racine de teck', 'Verre trempé', '~75 kg'],
    photos: [
      'https://images.unsplash.com/photo-1533090481720-856c6e3c1fdc?auto=format&fit=crop&w=1200&q=85',
      'https://images.unsplash.com/photo-1532372320572-cda25653a26d?auto=format&fit=crop&w=1200&q=85',
    ],
  },
  {
    id: 'lbc-21', platform: 'marketplace', category: 'Mobilier', city: 'Grenoble (38000)', price: 145,
    title: 'Fauteuil de bureau ergonomique mesh — vérin un peu mou',
    sellerNote: 'Siège ergonomique avec dossier en maille mesh respirante propre, soutien lombaire, accoudoirs réglables 4D, appui-tête et roulettes silencieuses en silicone. Tout fonctionne sauf le vérin pneumatique qui redescend doucement au bout d’une heure (pièce standard à une vingtaine d’euros).',
    specs: ['Mesh', 'Accoudoirs 4D', 'Vérin à revoir'],
    photos: [
      'https://images.unsplash.com/photo-1580480055273-228ff5388ef8?auto=format&fit=crop&w=1200&q=85',
      'https://images.unsplash.com/photo-1505843490538-5133c6c7d0e1?auto=format&fit=crop&w=1200&q=85',
    ],
  },
  {
    id: 'lbc-22', platform: 'leboncoin', category: 'Mobilier', city: 'Dijon (21000)', price: 65,
    title: 'Bibliothèque modulaire blanche — manque 2 chevilles',
    sellerNote: 'Étagère bibliothèque blanche style scandinave de 180 cm de hauteur, structure stable et planches propres à part une petite marque intérieure. Il manque seulement deux chevilles de support pour la dernière tablette du haut. À récupérer montée au 2e étage.',
    specs: ['180 cm', 'Blanc', '2e étage'],
    photos: [
      'https://images.unsplash.com/photo-1594620302200-9a762244a156?auto=format&fit=crop&w=1200&q=85',
      'https://images.unsplash.com/photo-1507089947368-19c1da9775ae?auto=format&fit=crop&w=1200&q=85',
    ],
  },
  {
    id: 'lbc-23', platform: 'leboncoin', category: 'Mode', city: 'Paris 11e (75011)', price: 185,
    title: 'Veste Carhartt Detroit OG — patine naturelle, taille L',
    sellerNote: 'Véritable veste Carhartt Detroit OG en toile duck épaisse avec col velours côtelé propre et fermeture éclair YKK fluide. Belle patine homogène sans aucune déchirure ni trou aux poignets, modèle vintage très recherché en taille L.',
    specs: ['Taille L', 'Toile Duck', 'Vintage'],
    photos: [
      'https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=1200&q=85',
      'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=1200&q=85',
    ],
  },
  {
    id: 'lbc-24', platform: 'marketplace', category: 'Mode', city: 'Lyon (69002)', price: 230,
    title: 'Jordan 4 Retro Military Black 43 — portées 3 fois',
    sellerNote: 'Paire authentique en taille 43 EU portée seulement trois fois par temps sec, semelles extérieures quasi neuves, lacets d’origine et facture boutique fournie. Légers plis naturels à l’avant et boîte un peu abîmée au fond du placard.',
    specs: ['43 EU', 'Avec facture', 'TBE'],
    photos: [
      'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=1200&q=85',
      'https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=1200&q=85',
    ],
  },
  {
    id: 'lbc-25', platform: 'leboncoin', category: 'Mode', city: 'Brest (29200)', price: 130,
    title: 'Blouson cuir véritable motard années 90 — doublure amovible',
    sellerNote: 'Blouson en cuir de vachette épais et souple des années 90, coupe courte taille M avec doublure thermique zippée amovible et fermetures fonctionnelles. Vendu sans coques de protection et avec une légère odeur de stockage en cave à aérer.',
    specs: ['Cuir épais', 'Taille M', 'Années 90'],
    photos: [
      'https://images.unsplash.com/photo-1520975916090-3105956dac38?auto=format&fit=crop&w=1200&q=85',
      'https://images.unsplash.com/photo-1551488831-00ddcb6c6bd3?auto=format&fit=crop&w=1200&q=85',
    ],
  },
  {
    id: 'lbc-26', platform: 'marketplace', category: 'Mode', city: 'Tourcoing (59200)', price: 55,
    title: 'Lot 6 sweats zippés sans marque — idéal flocage',
    sellerNote: 'Lot indivisible de 6 sweats à capuche zippés neufs encore sous film plastique, molleton épais 320 g/m² sans étiquette de marque au col. Tailles mélangées M et L, idéal pour atelier de flocage, broderie ou lancement de marque.',
    specs: ['Lot x6', '320 g/m²', 'Neuf sous film'],
    photos: [
      'https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=1200&q=85',
      'https://images.unsplash.com/photo-1578768079052-aa76e52ff62e?auto=format&fit=crop&w=1200&q=85',
    ],
  },
  {
    id: 'lbc-27', platform: 'leboncoin', category: 'Mode', city: 'Rennes (35000)', price: 48,
    title: 'Sacoche bandoulière cuir grainé — fermoir aimanté',
    sellerNote: 'Sacoche homme noire en cuir grainé souple pouvant accueillir une tablette jusqu’à 11 pouces, bandoulière réglable et fermoir aimanté pratique. Très bon état général avec juste une petite couture fine légèrement décousue sur le coin de la poche avant.',
    specs: ['Cuir grainé', 'Format 11"', 'Noir'],
    photos: [
      'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=1200&q=85',
      'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=1200&q=85',
    ],
  },
  {
    id: 'lbc-28', platform: 'leboncoin', category: 'Insolite', city: 'Douai (59500)', price: 35,
    title: 'Lot 18 câbles HDMI, VGA, péritel + multiprise 1998',
    sellerNote: 'Gros carton de débarras pesant environ 6 kg rempli de 18 câbles audio/vidéo (HDMI, VGA, péritel, RCA) accompagnés d’une multiprise vintage de 1998. Je n’ai pas le temps de tout tester un par un donc vendu en lot pour bricoleur ou récupération.',
    specs: ['Lot 18 câbles', '~6 kg', 'Non testé'],
    photos: [
      'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=85',
      'https://images.unsplash.com/photo-1555664424-778a1e5e1b48?auto=format&fit=crop&w=1200&q=85',
    ],
  },
  {
    id: 'lbc-29', platform: 'marketplace', category: 'Insolite', city: 'Metz (57000)', price: 290,
    title: 'Distributeur automatique en fonte — pièce déco',
    sellerNote: 'Ancien distributeur mécanique en fonte lourde avec belle patine d’époque, idéal en décoration de salon ou vitrine de boutique. Le monnayeur réagit avec d’anciennes pièces mais la clé de la serrure supérieure a été perdue. Aucun envoi postal vu le poids.',
    specs: ['Fonte massive', 'Sans clé', 'Main propre'],
    photos: [
      'https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?auto=format&fit=crop&w=1200&q=85',
      'https://images.unsplash.com/photo-1509281373149-e957c6296406?auto=format&fit=crop&w=1200&q=85',
    ],
  },
  {
    id: 'lbc-30', platform: 'leboncoin', category: 'Insolite', city: 'Montpellier (34000)', price: 160,
    title: 'Caméra DV Sony 2004 + 6 cassettes vierges — effet VHS',
    sellerNote: 'Caméscope Sony Handycam MiniDV de 2004 très prisé pour le rendu rétro clip et TikTok. Zoom optique fluide, chargeur secteur inclus et 6 cassettes MiniDV neuves sous blister. La batterie d’origine tient environ 20 minutes, câble FireWire non fourni.',
    specs: ['MiniDV 2004', '6 cassettes', 'Chargeur ok'],
    photos: [
      'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=1200&q=85',
      'https://images.unsplash.com/photo-1502920917128-1aa500764cbd?auto=format&fit=crop&w=1200&q=85',
    ],
  },
  {
    id: 'lbc-31', platform: 'marketplace', category: 'Insolite', city: 'Clermont-Ferrand (63000)', price: 115,
    title: 'Enseigne lumineuse néon « BAR » — un coin fissuré',
    sellerNote: 'Enseigne lumineuse murale inscription « BAR » alimentée en 12V avec son transformateur silencieux et chaînette de suspension. Éclaire très bien dans un studio, un garage ou un coin salon malgré une fissure sur l’angle supérieur droit du support acrylique.',
    specs: ['12V + transfo', 'Murale', 'Angle fissuré'],
    photos: [
      'https://images.unsplash.com/photo-1563089145-599997674d42?auto=format&fit=crop&w=1200&q=85',
      'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1200&q=85',
    ],
  },
  {
    id: 'lbc-32', platform: 'leboncoin', category: 'Insolite', city: 'Nancy (54000)', price: 95,
    title: 'Lot 40 figurines diverses + 2 manettes Dreamcast HS',
    sellerNote: 'Débarras complet d’étagère comprenant 40 figurines diverses (manga, jeux vidéo, résine et PVC) ainsi que deux manettes Sega Dreamcast officielles non fonctionnelles sans carte mémoire VMU. Vendu en l’état pour customisation, peinture ou pièces.',
    specs: ['40 figurines', '2 pads HS', 'Débarras'],
    photos: [
      'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=1200&q=85',
      'https://images.unsplash.com/photo-1608889175123-8ee362201f81?auto=format&fit=crop&w=1200&q=85',
    ],
  },
  {
    id: 'lbc-33', platform: 'marketplace', category: 'Insolite', city: 'Cambrai (59400)', price: 210,
    title: 'Machine à barbe à papa foraine — cuve inox',
    sellerNote: 'Machine à barbe à papa semi-pro 230V avec grande cuve inox de 50 cm et bulle transparente anti-projection. Chauffe rapidement et fonctionne avec du sucre cristal classique, testée avant mise en vente. Parfaite pour anniversaires, kermesses ou associations.',
    specs: ['Cuve inox 50cm', '230V', 'Bulle incluse'],
    photos: [
      'https://images.unsplash.com/photo-1527529482837-4698179dc6ce?auto=format&fit=crop&w=1200&q=85',
      'https://images.unsplash.com/photo-1514517521153-1be72277b32f?auto=format&fit=crop&w=1200&q=85',
    ],
  },
  {
    id: 'lbc-34', platform: 'leboncoin', category: 'Insolite', city: 'Valenciennes (59300)', price: 120,
    title: 'Rack serveur 12U vide + tiroir coulissant',
    sellerNote: 'Baie informatique murale ou sur roulettes format 19 pouces 12U avec porte avant vitrée fumée et tiroir métallique coulissant intégré. Structure très saine idéale pour homelab ou réseau domestique, il manque juste quelques vis cage.',
    specs: ['12U 19 pouces', 'Porte vitrée', 'Tiroir inclus'],
    photos: [
      'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=1200&q=85',
      'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?auto=format&fit=crop&w=1200&q=85',
    ],
  },
  {
    id: 'lbc-35', platform: 'marketplace', category: 'Insolite', city: 'Calais (62100)', price: 140,
    title: 'Tapis roulant pliable — afficheur rétroéclairé HS',
    sellerNote: 'Tapis de course pliable sur roulettes avec bande de roulement propre et vérin hydraulique fonctionnel. Le moteur tourne sans à-coup et la vitesse se règle toujours au bouton, mais l’écran rétroéclairé n’affiche plus les chiffres. À retirer au rez-de-chaussée.',
    specs: ['Pliable', 'Moteur ok', 'Écran HS'],
    photos: [
      'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?auto=format&fit=crop&w=1200&q=85',
      'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=1200&q=85',
    ],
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

function readRoomFromUrl() {
  try {
    const params = new URLSearchParams(window.location.search);
    const r = (params.get('room') || '').trim().toUpperCase();
    return /^[A-Z0-9]{3,10}$/.test(r) ? r : 'LIVE01';
  } catch {
    return 'LIVE01';
  }
}

function loadSavedRoom(code) {
  try {
    const raw = localStorage.getItem(`cdv_room_${code}`);
    if (raw) return JSON.parse(raw);
  } catch {}
  return null;
}

function saveRoomState(code, state) {
  try {
    localStorage.setItem(`cdv_room_${code}`, JSON.stringify(state));
  } catch {}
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

  const [roomCode, setRoomCode] = useState(() => readRoomFromUrl());
  const [joinInput, setJoinInput] = useState('');
  const [screen, setScreen] = useState('LOBBY');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [lastDeckIds, setLastDeckIds] = useState(() => new Set());
  const [clientId] = useState(() => {
    try {
      let id = sessionStorage.getItem('cdv_client_id');
      if (!id) {
        id = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
        sessionStorage.setItem('cdv_client_id', id);
      }
      return id;
    } catch {
      return String(Math.random());
    }
  });

  const playerKey = `${profile.name.trim() || 'Joueur'}#${profile.code}`;

  const [roomData, setRoomData] = useState(() => {
    const initialCode = readRoomFromUrl();
    const saved = loadSavedRoom(initialCode);
    if (saved && saved.code === initialCode) return saved;
    return {
      code: initialCode,
      hostKey: playerKey,
      status: 'LOBBY',
      matchId: 0,
      roundIndex: 0,
      roundStartedAt: Date.now(),
      deck: pickRandomDeck(SEED_LISTINGS, MATCH_ROUNDS),
      players: {
        [playerKey]: {
          name: profile.name,
          avatar: profile.avatar,
          code: profile.code,
          score: 0,
          ready: true,
          lastSeen: Date.now(),
        },
      },
      guesses: {},
      revealed: {},
    };
  });

  const broadcastRef = useRef(null);
  const lastMatchIdSeenRef = useRef(roomData?.matchId || 0);

  const publishRoom = useCallback((nextState) => {
    setRoomData(nextState);
    saveRoomState(nextState.code, nextState);
    try {
      broadcastRef.current?.postMessage({ type: 'ROOM_SYNC', sender: clientId, room: nextState });
    } catch {}
  }, [clientId]);

  // Canal multi-onglets + storage event pour synchroniser groupe / hôte / lancement en temps réel
  useEffect(() => {
    const channelName = `cdv_lbc_room_${roomCode}`;
    let bc = null;
    try {
      bc = new BroadcastChannel(channelName);
      broadcastRef.current = bc;
      bc.onmessage = (event) => {
        const msg = event.data;
        if (!msg || msg.sender === clientId || msg.type !== 'ROOM_SYNC') return;
        const incoming = msg.room;
        if (!incoming || incoming.code !== roomCode) return;
        saveRoomState(roomCode, incoming);
        setRoomData(incoming);
      };
    } catch {}

    const onStorage = (e) => {
      if (e.key !== `cdv_room_${roomCode}` || !e.newValue) return;
      try {
        const parsed = JSON.parse(e.newValue);
        if (parsed?.code === roomCode) setRoomData(parsed);
      } catch {}
    };
    window.addEventListener('storage', onStorage);

    return () => {
      window.removeEventListener('storage', onStorage);
      try { bc?.close(); } catch {}
    };
  }, [roomCode, clientId]);

  // Enregistre le joueur dans le groupe + heartbeat présence
  useEffect(() => {
    const syncPresence = () => {
      setRoomData((prev) => {
        const base = prev && prev.code === roomCode ? prev : {
          code: roomCode,
          hostKey: playerKey,
          status: 'LOBBY',
          matchId: 0,
          roundIndex: 0,
          roundStartedAt: Date.now(),
          deck: pickRandomDeck(SEED_LISTINGS, MATCH_ROUNDS),
          players: {},
          guesses: {},
          revealed: {},
        };
        const currentPlayers = { ...(base.players || {}) };
        const existing = currentPlayers[playerKey] || { score: 0, ready: false };
        currentPlayers[playerKey] = {
          ...existing,
          name: profile.name.trim() || 'Joueur',
          avatar: profile.avatar,
          code: profile.code,
          lastSeen: Date.now(),
        };
        const nextHostKey = currentPlayers[base.hostKey] ? base.hostKey : playerKey;
        const next = { ...base, hostKey: nextHostKey, players: currentPlayers };
        saveRoomState(roomCode, next);
        try { broadcastRef.current?.postMessage({ type: 'ROOM_SYNC', sender: clientId, room: next }); } catch {}
        return next;
      });
    };

    syncPresence();
    const hb = setInterval(syncPresence, 4000);
    return () => clearInterval(hb);
  }, [roomCode, playerKey, profile.name, profile.avatar, profile.code, clientId]);

  const [statusMsg, setStatusMsg] = useState('');
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedInvite, setCopiedInvite] = useState(false);
  const [favoriteIds, setFavoriteIds] = useState({});
  const [guessInput, setGuessInput] = useState('');
  const [hideNote, setHideNote] = useState(false);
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
    price: '', sellerNote: '', photoUrl: '',
  });

  const allListingsPool = useMemo(() => [...customListings, ...SEED_LISTINGS], [customListings]);

  const saveProfile = (next) => {
    setProfile(next);
    try { localStorage.setItem('cdv_profile', JSON.stringify(next)); } catch {}
  };

  const hostKey = roomData?.hostKey || playerKey;
  const isHost = hostKey === playerKey;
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

  const triggerDeckShuffleIntro = useCallback((count = MATCH_ROUNDS) => {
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
  }, [soundEnabled]);

  // Quand l'hôte lance la partie, tous les membres du groupe basculent automatiquement sur GAME
  useEffect(() => {
    const matchId = roomData?.matchId || 0;
    if (roomData?.status === 'PLAYING' && matchId > lastMatchIdSeenRef.current) {
      lastMatchIdSeenRef.current = matchId;
      prevRoundRef.current = 0;
      setScreen('GAME');
      triggerDeckShuffleIntro(roomData?.deck?.length || MATCH_ROUNDS);
    } else if (roomData?.status === 'FINISHED' && screen === 'GAME') {
      setScreen('PODIUM');
    }
  }, [roomData?.status, roomData?.matchId, roomData?.deck?.length, screen, triggerDeckShuffleIntro]);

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

    publishRoom({
      ...roomData,
      players: nextPlayers,
      revealed: { ...(roomData?.revealed || {}), [currentRoundIdx]: true },
    });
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

  const switchRoomCode = (nextCodeRaw, createAsHost = false) => {
    const code = (nextCodeRaw || generateRoomCode()).toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10) || 'LIVE01';
    try {
      const url = new URL(window.location.href);
      url.searchParams.set('room', code);
      window.history.replaceState({}, '', url.toString());
    } catch {}

    setRoomCode(code);
    const saved = loadSavedRoom(code);
    const basePlayers = {
      ...(saved?.players || {}),
      [playerKey]: {
        name: profile.name.trim() || 'Joueur',
        avatar: profile.avatar,
        code: profile.code,
        score: 0,
        ready: createAsHost ? true : false,
        lastSeen: Date.now(),
      },
    };
    const nextRoom = createAsHost || !saved ? {
      code,
      hostKey: playerKey,
      status: 'LOBBY',
      matchId: (saved?.matchId || 0),
      roundIndex: 0,
      roundStartedAt: Date.now(),
      deck: pickRandomDeck(allListingsPool, MATCH_ROUNDS, lastDeckIds),
      players: basePlayers,
      guesses: {},
      revealed: {},
    } : {
      ...saved,
      players: basePlayers,
    };

    lastMatchIdSeenRef.current = nextRoom.matchId || 0;
    publishRoom(nextRoom);
    setScreen('LOBBY');
    setStatusMsg(createAsHost ? `Groupe ${code} créé — tu es l'hôte.` : `Connecté au groupe ${code}.`);
  };

  const toggleReady = () => {
    const currentP = players[playerKey] || { name: profile.name, avatar: profile.avatar, code: profile.code, score: 0, ready: false };
    const nextPlayers = {
      ...players,
      [playerKey]: { ...currentP, ready: !currentP.ready, lastSeen: Date.now() },
    };
    publishRoom({ ...roomData, players: nextPlayers });
  };

  const claimHost = (targetKey) => {
    if (!isHost && targetKey !== playerKey) return;
    publishRoom({ ...roomData, hostKey: targetKey });
    setStatusMsg(`Hôte transféré à ${players[targetKey]?.name || targetKey}.`);
  };

  const kickFromGroup = (targetKey) => {
    if (!isHost || targetKey === playerKey) return;
    const nextPlayers = { ...players };
    delete nextPlayers[targetKey];
    publishRoom({ ...roomData, players: nextPlayers });
  };

  const startMatchAsHost = () => {
    if (!isHost) {
      setStatusMsg("Seul l'hôte du groupe peut lancer la partie.");
      return;
    }
    const nextDeck = pickRandomDeck(allListingsPool, MATCH_ROUNDS, lastDeckIds);
    setLastDeckIds(new Set(nextDeck.slice(0, 18).map((x) => x.id)));
    const resetPlayers = {};
    Object.entries(players).forEach(([k, p]) => {
      resetPlayers[k] = { ...p, score: 0, lastSeen: Date.now() };
    });
    const nextMatchId = (roomData?.matchId || 0) + 1;
    lastMatchIdSeenRef.current = nextMatchId;
    prevRoundRef.current = 0;

    publishRoom({
      ...roomData,
      hostKey: playerKey,
      status: 'PLAYING',
      matchId: nextMatchId,
      roundIndex: 0,
      roundStartedAt: Date.now(),
      deck: nextDeck,
      players: resetPlayers,
      guesses: {},
      revealed: {},
    });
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
    publishRoom({
      ...roomData,
      guesses: {
        ...(roomData?.guesses || {}),
        [currentRoundIdx]: { ...roundGuesses, [playerKey]: { value: numeric, locked: true } },
      },
    });
  };

  const handleNextRound = () => {
    clearRevealTimers();
    const nextIdx = currentRoundIdx + 1;
    if (nextIdx >= totalRounds) {
      publishRoom({ ...roomData, status: 'FINISHED' });
      setScreen('PODIUM');
      return;
    }
    publishRoom({ ...roomData, roundIndex: nextIdx, roundStartedAt: Date.now() });
  };

  const backToLobbyAsHost = () => {
    publishRoom({ ...roomData, status: 'LOBBY', roundIndex: 0 });
    setScreen('LOBBY');
  };

  const copyCode = () => {
    navigator.clipboard?.writeText(roomCode).catch(() => {});
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 1500);
  };

  const copyInviteLink = () => {
    const url = new URL(window.location.href);
    url.searchParams.set('room', roomCode);
    navigator.clipboard?.writeText(url.toString()).catch(() => {});
    setCopiedInvite(true);
    setStatusMsg('Lien d’invitation du groupe copié.');
    setTimeout(() => setCopiedInvite(false), 1500);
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
      specs: ['Ajout manuel', 'Occasion'],
      photos: newListing.photoUrl.trim() ? [newListing.photoUrl.trim()] : [SEED_LISTINGS[0].photos[0]],
    };

    const next = [item, ...customListings];
    setCustomListings(next);
    try { localStorage.setItem('cdv_custom_listings', JSON.stringify(next)); } catch {}
    setNewListing({ platform: 'leboncoin', title: '', category: 'Auto / Moto', city: 'Arras (62000)', price: '', sellerNote: '', photoUrl: '' });
    setStatusMsg('Annonce ajoutée au catalogue.');
  };

  const filteredCatalog = useMemo(() => {
    return allListingsPool.filter((item) => {
      const matchCat = selectedCategory === 'Tous' || item.category === selectedCategory;
      const q = searchQuery.trim().toLowerCase();
      return matchCat && (!q || item.title.toLowerCase().includes(q) || item.city.toLowerCase().includes(q) || item.sellerNote.toLowerCase().includes(q));
    });
  }, [allListingsPool, selectedCategory, searchQuery]);

  const currentPhotos = currentListing?.photos || [];
  const allGuestsReady = playerEntries.length <= 1 || playerEntries.every(([k, p]) => k === hostKey || Boolean(p.ready));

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
        .lbc-badge { position: absolute; top: 14px; left: 14px; padding: 6px 12px; border-radius: 8px; color: #fff; font-size: 12px; font-weight: 800; text-transform: uppercase; letter-spacing: .04em; }
        .lbc-badge-lbc { background: #ec5a13; }
        .lbc-badge-fb { background: #1877f2; }
        .lbc-price-box { background: linear-gradient(135deg, #121216 0%, #231b16 100%); color: #fff; border-radius: 16px; padding: 18px 20px; display: flex; align-items: center; justify-content: space-between; border: 1px solid rgba(236,90,19,.45); }
        .lbc-price-val { font-size: 34px; font-weight: 900; font-family: ui-monospace, SFMono-Regular, monospace; color: #fbbf24; }
        .lbc-cta { width: 100%; padding: 14px 18px; border-radius: 12px; border: none; background: #ec5a13; color: #fff; font-weight: 800; font-size: 15px; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 8px; transition: transform .15s ease, background .15s ease; }
        .lbc-cta:hover { background: #d44d0c; transform: translateY(-1px); }
        .lbc-cta-dark { background: #141418; color: #fbbf24; }
        .lbc-cta-dark:hover { background: #22222a; }
        .lbc-chip { display: inline-flex; align-items: center; padding: 6px 10px; border-radius: 8px; background: #f4f5f7; color: #3f3f46; font-size: 12px; font-weight: 600; }
        .lbc-hud { background: #141418; color: #fff; border-radius: 16px; padding: 12px 16px; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 16px; }
        .lbc-overlay { position: fixed; inset: 0; z-index: 60; background: radial-gradient(circle at center, #221812 0%, #09090b 75%); color: #fff; display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 24px; }
        .member-row { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 10px 12px; border-radius: 12px; background: #f8f9fa; border: 1px solid #e6e7eb; }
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
            <button className="lbc-btn-ghost" onClick={copyInviteLink}>
              {copiedInvite ? <Check size={15} color="#16a34a" /> : <Radio size={15} color="#ec5a13" />}
              <span>Lien groupe</span>
            </button>
            <button className="lbc-btn-ghost" onClick={copyCode}>
              {copiedCode ? <Check size={15} color="#16a34a" /> : <Copy size={15} />}
              <span style={{ fontFamily: 'monospace' }}>Groupe {roomCode}</span>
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
            <section className="lbc-card lbc-col-5 lbc-card-pad" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h1 style={{ fontSize: 20, fontWeight: 900, margin: 0 }}>Profil &amp; Groupe</h1>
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

              <button className="lbc-cta" onClick={() => switchRoomCode(generateRoomCode(), true)}>
                <Users size={17} /> Créer un groupe (devenir hôte)
              </button>

              <div style={{ display: 'flex', gap: 8 }}>
                <input value={joinInput} onChange={(e) => setJoinInput(e.target.value.toUpperCase())} placeholder="CODE GROUPE (ex: LIVE01)" style={{ flex: 1, padding: '10px 12px', borderRadius: 10, border: '1px solid #d4d4d8', fontFamily: 'monospace', textTransform: 'uppercase' }} />
                <button className="lbc-btn-ghost" onClick={() => switchRoomCode(joinInput, false)}>Rejoindre</button>
              </div>
            </section>

            <section className="lbc-card lbc-col-7 lbc-card-pad" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 18 }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  <div className="lbc-studio-pill">Groupe {roomCode} · {playerEntries.length} joueur(s)</div>
                  <span style={{ fontSize: 12, fontWeight: 800, color: isHost ? '#ec5a13' : '#52525b' }}>
                    {isHost ? '👑 Tu es l’hôte du groupe' : `En attente de l’hôte (${players[hostKey]?.name || 'Hôte'})`}
                  </span>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {playerEntries.map(([key, p]) => {
                    const isMemberHost = key === hostKey;
                    const isOnline = Date.now() - (p.lastSeen || 0) < 12000;
                    return (
                      <div key={key} className="member-row">
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <span style={{ fontSize: 20 }}>{p.avatar}</span>
                          <div>
                            <div style={{ fontWeight: 800, fontSize: 14, display: 'flex', alignItems: 'center', gap: 6 }}>
                              {p.name}
                              {isMemberHost && <span style={{ background: '#141418', color: '#fbbf24', fontSize: 10, padding: '2px 7px', borderRadius: 999, display: 'inline-flex', alignItems: 'center', gap: 3 }}><Crown size={11} /> HÔTE</span>}
                            </div>
                            <div style={{ fontSize: 11, color: isOnline ? '#16a34a' : '#71717a' }}>
                              {isOnline ? 'En ligne' : 'Inactif'} · #{p.code}
                            </div>
                          </div>
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <span style={{ padding: '4px 9px', borderRadius: 999, fontSize: 11, fontWeight: 800, background: p.ready || isMemberHost ? '#dcfce7' : '#fef3c7', color: p.ready || isMemberHost ? '#166534' : '#92400e' }}>
                            {isMemberHost ? 'Hôte prêt' : p.ready ? 'Prêt' : 'Pas prêt'}
                          </span>
                          {isHost && !isMemberHost && (
                            <>
                              <button className="lbc-btn-ghost" style={{ padding: '5px 8px', fontSize: 11 }} onClick={() => claimHost(key)}>Nommer hôte</button>
                              <button className="lbc-btn-ghost" style={{ padding: '5px 8px', fontSize: 11 }} onClick={() => kickFromGroup(key)} aria-label="Retirer"><LogOut size={12} /></button>
                            </>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                {!isHost && (
                  <button className="lbc-btn-ghost" style={{ flex: '1 1 180px', justifyContent: 'center', padding: 14 }} onClick={toggleReady}>
                    <CheckCircle2 size={17} color={players[playerKey]?.ready ? '#16a34a' : '#71717a'} />
                    {players[playerKey]?.ready ? 'Je suis prêt (annuler)' : 'Marquer Prêt'}
                  </button>
                )}
                <button
                  className="lbc-cta lbc-cta-dark"
                  style={{ flex: '2 1 240px', opacity: isHost ? 1 : 0.6 }}
                  onClick={startMatchAsHost}
                >
                  <Play size={18} />
                  {isHost
                    ? allGuestsReady
                      ? `Lancer la partie (${MATCH_ROUNDS} manches)`
                      : 'Forcer le lancement (invités pas tous prêts)'
                    : 'En attente du lancement par l’hôte...'}
                </button>
              </div>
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
                    {key === hostKey && <Crown size={12} color="#fbbf24" />}
                    {p.avatar} <b>{p.name}</b> <span style={{ color: '#fbbf24', fontFamily: 'monospace' }}>{p.score || 0} pts</span>
                    {roundGuesses[key]?.locked && <CheckCircle2 size={14} color="#4ade80" />}
                  </span>
                ))}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                {isHost && (
                  <button className="lbc-btn-ghost" style={{ background: '#22222a', color: '#fff', borderColor: '#3f3f46' }} onClick={backToLobbyAsHost}>
                    Retour groupe
                  </button>
                )}
                <div style={{ background: bothLocked ? '#dc2626' : '#22222a', color: '#fff', padding: '7px 14px', borderRadius: 10, fontFamily: 'monospace', fontWeight: 900, display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Clock size={15} /> {formatClock(secondsLeft)}
                </div>
              </div>
            </div>

            <div className="lbc-grid-2">
              <section className="lbc-card lbc-col-7">
                <div className="lbc-gallery">
                  <SafeListingImage photos={currentPhotos.slice(photoIdx)} alt={currentListing.title} className={blurTrapPhoto ? 'lbc-blur' : ''} seed={currentRoundIdx + 1} />
                  <span className={`lbc-badge ${currentListing.platform === 'marketplace' ? 'lbc-badge-fb' : 'lbc-badge-lbc'}`}>
                    {currentListing.platform === 'marketplace' ? 'Facebook Marketplace' : 'leboncoin'}
                  </span>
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
                    <button onClick={copyInviteLink} className="lbc-btn-ghost"><Share2 size={14} /> Partager</button>
                    <button onClick={() => setStatusMsg('Annonce marquée pour montage.')} className="lbc-btn-ghost"><Flag size={14} /> Clip</button>
                  </div>
                </div>
              </section>

              <section className="lbc-card lbc-col-5 lbc-card-pad" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 16 }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  <div style={{ background: '#fafafa', border: '1px solid #ececef', borderRadius: 14, padding: 16 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                      <span style={{ fontSize: 11, fontWeight: 800, textTransform: 'uppercase', color: '#71717a' }}>Description</span>
                      <button onClick={() => setHideNote((h) => !h)} style={{ background: 'none', border: 'none', color: '#ec5a13', fontWeight: 700, fontSize: 12, cursor: 'pointer' }}>
                        {hideNote ? 'Dévoiler' : 'Masquer'}
                      </button>
                    </div>
                    <p className={hideNote ? 'lbc-blur' : ''} style={{ margin: 0, fontSize: 14, lineHeight: 1.65, color: '#27272a' }}>{currentListing.sellerNote}</p>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 14px', borderRadius: 12, background: '#f4f5f7', fontSize: 12 }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 700 }}><Store size={15} color="#ec5a13" /> Particulier · Identité vérifiée</span>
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
                    {isHost && (
                      <button type="button" onClick={revealCurrentRound} style={{ background: 'none', border: 'none', color: '#ec5a13', fontWeight: 800, fontSize: 12, cursor: 'pointer', textAlign: 'left', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                        <CreditCard size={14} /> Révéler le prix maintenant (hôte)
                      </button>
                    )}
                  </form>
                ) : (
                  <div className="anim-slide" style={{ display: 'flex', flexDirection: 'column', gap: 10, paddingTop: 12, borderTop: '1px solid #ececef' }}>
                    <div className={`lbc-price-box ${revealStage >= 3 ? 'anim-slam' : ''}`}>
                      <span style={{ fontSize: 12, fontWeight: 900, textTransform: 'uppercase', letterSpacing: '.1em' }}>Prix affiché</span>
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
                      {isHost ? (
                        <button className="lbc-cta" onClick={handleNextRound}>
                          {currentRoundIdx + 1 >= totalRounds ? 'Voir le podium' : 'Manche suivante'}
                        </button>
                      ) : (
                        <div style={{ flex: 1, textAlign: 'center', padding: 12, fontSize: 12, color: '#52525b', fontWeight: 700 }}>
                          En attente de l’hôte pour la manche suivante...
                        </div>
                      )}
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
              <button className="lbc-cta lbc-cta-dark" style={{ width: 'auto', padding: '10px 18px' }} onClick={backToLobbyAsHost}><RotateCcw size={16} /> Retour groupe</button>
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
                <input required placeholder="Titre de l'annonce" value={newListing.title} onChange={(e) => setNewListing({ ...newListing, title: e.target.value })} style={{ padding: 10, borderRadius: 10, border: '1px solid #d4d4d8' }} />
                <input placeholder="Ville" value={newListing.city} onChange={(e) => setNewListing({ ...newListing, city: e.target.value })} style={{ padding: 10, borderRadius: 10, border: '1px solid #d4d4d8' }} />
                <input placeholder="URL photo (optionnel)" value={newListing.photoUrl} onChange={(e) => setNewListing({ ...newListing, photoUrl: e.target.value })} style={{ padding: 10, borderRadius: 10, border: '1px solid #d4d4d8' }} />
                <textarea rows={3} placeholder="Description complète (avec tous les détails et défauts)" value={newListing.sellerNote} onChange={(e) => setNewListing({ ...newListing, sellerNote: e.target.value })} style={{ gridColumn: '1 / -1', padding: 10, borderRadius: 10, border: '1px solid #d4d4d8', fontFamily: 'inherit' }} />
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
