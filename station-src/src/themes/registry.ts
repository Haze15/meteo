/* Registre des 36 thèmes. Chaque thème a :
   - ses métadonnées (nom, catégorie, description, aperçu) ;
   - sa police (Google Fonts, chargée seulement quand on en a besoin) ;
   - son composant signature pour la température (signatures.tsx) ;
   - son ambiance animée (fx.tsx) ;
   - sa feuille de style : css/<id>.css (variables + identité visuelle).
   Ajouter un thème = une ligne ici + un fichier CSS. */

export type Signature = 'big' | 'flap' | 'seg' | 'term' | 'dial' | 'headline' | 'window' | 'bubble' | 'ring' | 'port' | 'chars' | 'metar' | 'glitch' | 'wanted';
export type Fx = 'none' | 'clouds' | 'rain-neon' | 'embers' | 'scan' | 'grid' | 'gears' | 'stars' | 'snow' | 'code' | 'bubbles' | 'sakura' | 'sparkles' | 'bats' | 'dust' | 'noise' | 'shapes' | 'speed' | 'chalkdust' | 'pulsar';
export type Category = 'Moderne' | 'Rétro & jeux' | 'Papier & art' | 'Néon & futur' | 'Ambiances';

export interface Theme {
  id: string;
  name: string;
  cat: Category;
  desc: string;
  font: string;          // famille CSS des titres
  gfont?: string;        // paramètre family= de Google Fonts
  signature: Signature;
  fx: Fx;
  dark: boolean;
  preview: {bg: string; fg: string; accent: string};
  tag: string;           // petit texte de l'aperçu
}

const T = (id: string, name: string, cat: Category, desc: string, font: string, gfont: string | undefined, signature: Signature, fx: Fx, dark: boolean, bg: string, fg: string, accent: string, tag: string): Theme =>
  ({id, name, cat, desc, font, gfont, signature, fx, dark, preview: {bg, fg, accent}, tag});

export const THEMES: Theme[] = [
  T('ios', 'iOS Liquid Glass', 'Moderne', 'Verre dépoli, ciel qui suit la météo, reflets lumineux.', '-apple-system,"SF Pro Display","Inter",system-ui,sans-serif', 'Inter:wght@200;400;600', 'big', 'clouds', true, 'linear-gradient(170deg,#1c6be6,#56b0ff 60%,#bfe6ff)', '#fff', '#ffffff', 'Ciel dégagé'),
  T('cyber', 'Cyberpunk', 'Néon & futur', 'Néon jaune et magenta, coins coupés, glitch.', 'Rajdhani,sans-serif', 'Rajdhani:wght@500;700', 'glitch', 'rain-neon', true, 'linear-gradient(135deg,#0b0820,#2a0838)', '#fcee0a', '#00f0ff', 'UPLINK OK'),
  T('medieval', 'Grimoire médiéval', 'Papier & art', 'Parchemin, lettrines dorées, sceau de cire.', 'Cinzel,serif', 'Cinzel:wght@400;700&family=EB+Garamond:wght@400;600', 'big', 'embers', true, 'radial-gradient(circle at 30% 30%,#5a3a1a,#1e1206)', '#f3d27a', '#b3261e', 'Messire !'),
  T('retro', 'Terminal rétro', 'Rétro & jeux', 'Écran CRT vert phosphore, balayage, curseur clignotant.', 'VT323,monospace', 'VT323', 'term', 'scan', true, '#021a09', '#4dff7a', '#4dff7a', '$ meteo_'),
  T('synth', 'Synthwave 84', 'Néon & futur', 'Soleil rayé, grille néon qui défile, chrome.', 'Monoton,sans-serif', 'Monoton&family=Rajdhani:wght@500;700', 'chars', 'grid', true, 'linear-gradient(#12002a,#5a1080 60%,#ff2bd6)', '#ffe259', '#ff2bd6', 'RADICAL'),
  T('steam', 'Steampunk', 'Papier & art', 'Laiton, rivets, cadrans à aiguille, engrenages.', '"Special Elite",serif', 'Special+Elite', 'dial', 'gears', true, 'radial-gradient(circle,#5a3a1a,#2a1707)', '#f0cf80', '#c8893a', 'Modèle 1887'),
  T('pixel', 'Pixel RPG', 'Rétro & jeux', 'Fenêtres de jeu de rôle, barres de PV, pixels nets.', '"Press Start 2P",monospace', 'Press+Start+2P', 'window', 'stars', true, 'linear-gradient(#3b4cc0,#18206b)', '#ffcd75', '#ffcd75', '+100 XP'),
  T('scifi', 'Hologramme sci-fi', 'Néon & futur', 'Anneau holographique, faisceau de balayage.', 'Orbitron,sans-serif', 'Orbitron:wght@400;600', 'ring', 'scan', true, 'radial-gradient(circle,#0a3a68,#03101f)', '#7fe0ff', '#7fe0ff', 'T0'),
  T('minimal', 'Suisse (minimal)', 'Moderne', 'Grille suisse, noir sur papier, carré rouge.', '"Inter",Helvetica,Arial,sans-serif', 'Inter:wght@400;700;900', 'big', 'none', false, '#f1efe9', '#111', '#e30613', 'Clair.'),
  T('gazette', 'La Gazette', 'Papier & art', 'Une de journal, colonnes, gros titres.', '"Playfair Display",serif', 'Playfair+Display:wght@700;900&family=UnifrakturMaguntia', 'headline', 'none', false, '#ece3cf', '#161412', '#161412', 'EXTRA !'),
  T('bd', 'Bande dessinée', 'Papier & art', 'Trames, contours épais, bulles et onomatopées.', 'Bangers,Impact,sans-serif', 'Bangers&family=Comic+Neue:wght@700', 'bubble', 'none', false, '#ffd60a', '#111', '#e63946', 'PLIC !'),
  T('gameboy', 'Game Boy', 'Rétro & jeux', 'Quatre tons de vert, pixels, cadre de console.', 'Silkscreen,monospace', 'Silkscreen', 'big', 'none', false, '#9bbc0f', '#0f380f', '#306230', '▶ START'),
  T('win95', 'Windows 95', 'Rétro & jeux', 'Fenêtres grises en relief, barre bleue, Démarrer.', 'Tahoma,Verdana,"Segoe UI",sans-serif', undefined, 'window', 'none', false, '#008080', '#fff', '#000080', 'meteo.exe'),
  T('chalk', 'Tableau noir', 'Papier & art', 'Craies de couleur, cadre en bois, poussière.', '"Gochi Hand",cursive', 'Gochi+Hand', 'big', 'chalkdust', true, '#23412f', '#f3f3ea', '#ffd166', 'E = mc²'),
  T('cahier', 'Cahier Seyès', 'Papier & art', 'Lignes de cahier, marge rouge, post-it.', 'Caveat,cursive', 'Caveat:wght@500;700', 'big', 'none', false, 'repeating-linear-gradient(0deg,#fdfcf5 0 7px,#b9d3ee 7px 8px)', '#1a3a8a', '#d32f2f', 'Exercice 1'),
  T('flap', 'Aéroport (split-flap)', 'Rétro & jeux', 'Panneau des départs à palettes qui tournent.', 'Oswald,sans-serif', 'Oswald:wght@400;600', 'flap', 'none', true, '#141414', '#ffd400', '#ffd400', "À L'HEURE"),
  T('cockpit', 'Cockpit (METAR)', 'Néon & futur', 'Instruments de vol, horizon, message METAR.', '"Share Tech Mono",monospace', 'Share+Tech+Mono', 'metar', 'none', true, '#050607', '#39ff7a', '#ffb000', 'CAVOK'),
  T('lcd', 'Station LCD', 'Rétro & jeux', 'Afficheur 7 segments, rétroéclairage vert.', '"Share Tech Mono",monospace', 'Share+Tech+Mono', 'seg', 'none', false, 'linear-gradient(160deg,#c3cfae,#9fae88)', '#1d2617', '#1d2617', 'TEMP OUT'),
  T('neon', 'Enseigne néon', 'Néon & futur', 'Tubes néon qui grésillent sur un mur de briques.', '"Tilt Neon",sans-serif', 'Tilt+Neon', 'chars', 'none', true, 'linear-gradient(#3a1a14,#1a0a08)', '#ff4fd8', '#3df2ff', 'OUVERT'),
  T('deco', 'Art déco', 'Papier & art', 'Noir et or, éventails, symétrie des années 20.', '"Poiret One",serif', 'Poiret+One&family=Josefin+Sans:wght@400;600', 'big', 'none', true, 'repeating-conic-gradient(from -90deg at 50% 118%,rgba(212,175,55,.25) 0 3deg,#0b0b0d 3deg 8deg)', '#d4af37', '#d4af37', '✦ 1925 ✦'),
  T('kawaii', 'Kawaii', 'Ambiances', 'Pastels, formes rondes, petits visages, cœurs.', 'Fredoka,sans-serif', 'Fredoka:wght@500;600', 'bubble', 'sparkles', false, 'linear-gradient(#ffd6ec,#d6e2ff)', '#ff7ab8', '#8fb4ff', '(^o^)'),
  T('matrix', 'Matrix', 'Néon & futur', 'Pluie de code verte, texte qui se décode.', '"Share Tech Mono",monospace', 'Share+Tech+Mono', 'term', 'code', true, '#000a02', '#39ff6a', '#39ff6a', 'Neo…'),
  T('blueprint', "Plan d'architecte", 'Papier & art', 'Quadrillage bleu, cotes, cartouche technique.', '"Architects Daughter",cursive', 'Architects+Daughter', 'big', 'none', true, '#123f8c', '#fff', '#ffe066', 'FIG. 1'),
  T('western', 'Far West', 'Ambiances', 'Affiche WANTED, planches de bois, poussière.', 'Rye,serif', 'Rye&family=Special+Elite', 'wanted', 'dust', true, 'linear-gradient(#7a5230,#5a3a1c)', '#ffe2a8', '#e0a040', 'WANTED'),
  T('spooky', 'Manoir hanté', 'Ambiances', 'Halloween : bave verte, toiles, chauves-souris.', 'Creepster,cursive', 'Creepster&family=Nunito:wght@600', 'chars', 'bats', true, 'linear-gradient(#1a0420,#3a1240)', '#ff7518', '#8bff5a', 'Bouh !'),
  T('xmas', 'Noël', 'Ambiances', "Sucre d'orge, neige sur les cadres, guirlande.", '"Mountains of Christmas",serif', 'Mountains+of+Christmas:wght@700&family=Nunito:wght@600', 'big', 'snow', true, 'linear-gradient(#7a0d18,#0f5a34)', '#fff', '#ffd166', 'Ho ho ho'),
  T('manga', 'Manga dramatique', 'Papier & art', 'Lignes de vitesse, cases, onomatopées.', '"Dela Gothic One",Impact,sans-serif', 'Dela+Gothic+One', 'bubble', 'speed', false, 'repeating-conic-gradient(from 0deg at 30% 50%,#2b0a3d 0 2deg,#8a2be2 2deg 6deg)', '#111', '#fff36b', 'ドン！'),
  T('mecha', 'Centre de commandement', 'Néon & futur', 'QG de mechas : alvéoles orange, alertes rouges.', '"Noto Serif JP",Georgia,serif', 'Noto+Serif+JP:wght@900&family=Share+Tech+Mono', 'seg', 'scan', true, '#050506', '#ff8c00', '#ff2a2a', '警告'),
  T('vapor', 'Vaporwave', 'Néon & futur', 'Rose et cyan pastel, marbre, damier, ｅｓｔｈéｔｉｑｕｅ.', '"Bodoni Moda",serif', 'Bodoni+Moda:wght@700&family=VT323', 'chars', 'shapes', false, 'linear-gradient(#ff9ee6,#c58bff 50%,#7fd8ff)', '#fff', '#00e5ff', 'ＡＥＳＴＨＥＴＩＣ'),
  T('hacker', 'Terminal hacker', 'Rétro & jeux', 'Fenêtres de terminal, journaux qui défilent.', '"JetBrains Mono",monospace', 'JetBrains+Mono:wght@400;700', 'term', 'none', true, '#0d1117', '#3fb950', '#58a6ff', '$ ./meteo'),
  T('ukiyo', 'Estampe japonaise', 'Papier & art', 'Papier washi, bleu de Prusse, soleil rouge, vagues.', '"Shippori Mincho B1",serif', 'Shippori+Mincho+B1:wght@800', 'chars', 'sakura', false, 'linear-gradient(#1c3a63,#efe3c8 45%)', '#1c3a63', '#c8402a', '天気'),
  T('chan', 'Menu des chaînes', 'Moderne', 'Tuiles blanches arrondies, barre grise ondulée.', 'Nunito,sans-serif', 'Nunito:wght@600;800', 'big', 'none', false, 'linear-gradient(#f2f3f4,#dfe2e5)', '#35b6e8', '#35b6e8', 'Chaîne météo'),
  T('hbc', 'Chaîne homebrew', 'Moderne', 'Fond sombre, grosses bulles bleues qui montent.', 'Nunito,sans-serif', 'Nunito:wght@600;800', 'big', 'bubbles', true, 'radial-gradient(circle at 30% 30%,#14306a,#02050f)', '#9fd0ff', '#4aa3ff', 'meteo.dol'),
  T('pres', 'Caméra de nuit', 'Ambiances', 'Vision nocturne de caméra : grain, REC, horodatage.', '"Share Tech Mono",monospace', 'Share+Tech+Mono', 'seg', 'noise', true, 'linear-gradient(180deg,#1a1f1a,#050605)', '#d8e6d0', '#ff3b30', '● REC'),
  T('nova', 'Supernova', 'Néon & futur', 'Nébuleuse colorée, pulsar qui tourne, éruptions.', 'Orbitron,sans-serif', 'Orbitron:wght@400;600', 'ring', 'pulsar', true, 'radial-gradient(circle at 50% 50%,#fff 0 3%,#ff8a3c 8%,#c8287a 22%,#2a1460 45%,#05030c 70%)', '#fff', '#ff8a3c', '✷'),
  T('marin', 'Marin (hublot)', 'Ambiances', 'Hublot en laiton, bulles, vent en nœuds.', 'Oswald,sans-serif', 'Oswald:wght@400;600', 'port', 'bubbles', true, 'linear-gradient(#1b4555,#0f2c38)', '#e7c37a', '#e7c37a', 'Cap au nord'),
];

export const CATEGORIES: Category[] = ['Moderne', 'Néon & futur', 'Rétro & jeux', 'Papier & art', 'Ambiances'];
const BY = new Map(THEMES.map(t => [t.id, t]));
export const themeById = (id: string) => BY.get(id) || THEMES[0];

/* Polices : un <link> par thème, ajouté la première fois qu'on en a besoin. */
const loaded = new Set<string>();
export function loadFont(t: Theme) {
  if (!t.gfont || loaded.has(t.id)) return;
  loaded.add(t.id);
  const l = document.createElement('link');
  l.rel = 'stylesheet';
  l.href = `https://fonts.googleapis.com/css2?family=${t.gfont}&display=swap`;
  document.head.appendChild(l);
}
