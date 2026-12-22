/* Cupulator – Konstanten (alle Zahlen und Zutaten leben nur hier). Globale Werte, keine Module. */

const APP_VERSION = '1.3';

// Cup-Standard (Auswahl in localStorage 'cupulator-cup', Standard 'us')
const CUPS = {
  us:     { label: 'US-Cup (236,6 ml)', short: 'US-Cup',    cup: 236.588, tbsp: 14.787, tsp: 4.929 },
  metric: { label: 'Metrisch (250 ml)', short: 'Metr. Cup', cup: 250,     tbsp: 15,     tsp: 5 }
};
const DEFAULT_CUP = 'us';

const MASS   = { g: 1, oz: 28.3495, lb: 453.592, stick: 113.4 };  // stick = 1 Stick Butter
const VOLUME = { ml: 1, floz: 29.5735 };                          // fl oz immer US

// Einheiten der Eingabe. kind: mass (Gramm-Basis), vol (ml-Basis), cup (Vielfaches von cup/tbsp/tsp des Standards)
const UNITS = {
  g:     { label: 'g',     kind: 'mass', base: MASS.g },
  oz:    { label: 'oz',    kind: 'mass', base: MASS.oz },
  lb:    { label: 'lb',    kind: 'mass', base: MASS.lb },
  stick: { label: 'Stick', kind: 'mass', base: MASS.stick, only: ['butter', 'margarine'] },
  ml:    { label: 'ml',    kind: 'vol',  base: VOLUME.ml },
  cup:   { label: 'Cup',   kind: 'cup',  mult: 'cup' },
  tbsp:  { label: 'EL',    kind: 'cup',  mult: 'tbsp' },
  tsp:   { label: 'TL',    kind: 'cup',  mult: 'tsp' }
};
// Einheiten in eingefügten Rezepten (kleingeschrieben): unit = Schlüssel aus UNITS, f = Faktor dorthin
const RECIPE_UNITS = {
  g: { unit: 'g' }, gr: { unit: 'g' }, gramm: { unit: 'g' }, gram: { unit: 'g' }, grams: { unit: 'g' }, kg: { unit: 'g', f: 1000 }, dag: { unit: 'g', f: 10 }, dkg: { unit: 'g', f: 10 },
  ml: { unit: 'ml' }, cl: { unit: 'ml', f: 10 }, dl: { unit: 'ml', f: 100 }, l: { unit: 'ml', f: 1000 }, liter: { unit: 'ml', f: 1000 },
  oz: { unit: 'oz' }, ounce: { unit: 'oz' }, ounces: { unit: 'oz' }, lb: { unit: 'lb' }, lbs: { unit: 'lb' }, pound: { unit: 'lb' }, pounds: { unit: 'lb' },
  stick: { unit: 'stick' }, sticks: { unit: 'stick' },
  cup: { unit: 'cup' }, cups: { unit: 'cup' }, c: { unit: 'cup' },
  el: { unit: 'tbsp' }, essl: { unit: 'tbsp' }, esslöffel: { unit: 'tbsp' }, tbsp: { unit: 'tbsp' }, tbs: { unit: 'tbsp' }, tablespoon: { unit: 'tbsp' }, tablespoons: { unit: 'tbsp' },
  tl: { unit: 'tsp' }, teel: { unit: 'tsp' }, teelöffel: { unit: 'tsp' }, tsp: { unit: 'tsp' }, teaspoon: { unit: 'tsp' }, teaspoons: { unit: 'tsp' }
};
const DIRS = {
  toCups:   { label: 'g/ml → Cups', units: ['g', 'ml', 'oz', 'lb', 'stick'], start: 'g' },
  fromCups: { label: 'Cups → g/ml', units: ['cup', 'tbsp', 'tsp'],          start: 'cup' }
};
const DEFAULT_DIR = 'toCups';
const DEFAULT_ING = 'weizen';

// Brüche für Cups (Ausgabe und Bruchtasten)
const FRACS = [
  { label: '¼', v: 1 / 4 }, { label: '⅓', v: 1 / 3 }, { label: '½', v: 1 / 2 },
  { label: '⅔', v: 2 / 3 }, { label: '¾', v: 3 / 4 }
];
const MIN_CUP_FRAC = 0.25;   // unter ¼ Cup nur EL/TL zeigen
const TSP_STEP = 0.5;        // kleinster Schritt: ½ TL
const MAX_VALUE = 1000000;   // größte erlaubte Eingabe
const APPROX_ML = 0.1;       // ab so viel Restfehler (ml) steht „≈“
const TIE_ML = 0.01;         // Fehler-Gleichstand (ml)

// Backofen °F ↔ °C
const TEMP = { round: 5, fan: 20 };
// Gasherd in britischen Rezepten (Gas Mark): Stufe → °C
const GAS = [[1, 140], [2, 150], [3, 170], [4, 180], [5, 190], [6, 200], [7, 220], [8, 230], [9, 240]];

// Backformen: rund = Durchmesser, eckig = Länge × Breite, in cm (1 Zoll = 2,54 cm)
const INCH = 2.54;
const PANS = [
  { id: 'r18', label: 'Rund 18 cm', d: 18 }, { id: 'r20', label: 'Rund 20 cm', d: 20 }, { id: 'r24', label: 'Rund 24 cm', d: 24 },
  { id: 'r26', label: 'Rund 26 cm', d: 26 }, { id: 'r28', label: 'Rund 28 cm', d: 28 }, { id: 'r30', label: 'Rund 30 cm', d: 30 },
  { id: 'k25', label: 'Kastenform 25 × 11 cm', a: 25, b: 11 }, { id: 'k30', label: 'Kastenform 30 × 11 cm', a: 30, b: 11 },
  { id: 'q20', label: 'Eckig 20 × 20 cm', a: 20, b: 20 }, { id: 'q35', label: 'Eckig 35 × 24 cm', a: 35, b: 24 }, { id: 'blech', label: 'Backblech 40 × 30 cm', a: 40, b: 30 },
  { id: 'u8', label: 'US rund 8 Zoll', d: 8 * INCH }, { id: 'u9', label: 'US rund 9 Zoll', d: 9 * INCH },
  { id: 'u88', label: 'US eckig 8 × 8 Zoll', a: 8 * INCH, b: 8 * INCH }, { id: 'u913', label: 'US eckig 9 × 13 Zoll', a: 13 * INCH, b: 9 * INCH }, { id: 'u95', label: 'US Kasten 9 × 5 Zoll', a: 9 * INCH, b: 5 * INCH },
  { id: 'own', label: 'Eigene Maße' }
];
const PAN_START = { from: 'r26', to: 'r20' };

// Backhelfer für den Spickzettel (übliche Packungsgrößen in Deutschland)
const BAKING = [
  '1 Würfel frische Hefe = 42 g = 2 Päckchen Trockenhefe (je 7 g)',
  '1 TL Trockenhefe ≈ 3 g ≈ 9 g frische Hefe',
  '1 Päckchen Backpulver = 15 g bis 16 g ≈ 4 TL',
  '1 Päckchen Vanillezucker = 8 g ≈ 2 TL',
  '1 Ei (Größe M) ≈ 50 g ohne Schale: 30 g Eiweiß, 20 g Eigelb'
];

// Gruppen (Reihenfolge = Anzeige)
const GROUPS = [
  { id: 'mehl',     label: '🌾 Mehl, Grieß & Stärke' },
  { id: 'zucker',   label: '🍬 Zucker & Süßes' },
  { id: 'fett',     label: '🧈 Fette & Aufstriche' },
  { id: 'fluessig', label: '💧 Flüssigkeiten & Soßen' },
  { id: 'milch',    label: '🥛 Milchprodukte' },
  { id: 'getreide', label: '🍚 Getreide, Reis & Hülsenfrüchte' },
  { id: 'nuss',     label: '🥜 Nüsse, Samen & Trockenobst' },
  { id: 'obst',     label: '🍓 Obst & Gemüse' },
  { id: 'sonst',    label: '🧂 Backzutaten & Gewürze' }
];

// gPerCup bezogen auf US-Cup (236,588 ml): Dichte = gPerCup / CUPS.us.cup
// syn: Suchbegriffe (Synonyme, Marken-/Alltagsnamen, englische Namen aus US-Rezepten), kommagetrennt
const INGREDIENTS = [
  { id: 'weizen',     name: 'Weizenmehl (405/550)',      group: 'mehl', gPerCup: 125, syn: 'Mehl, Haushaltsmehl, Type 405, Type 550, all-purpose flour, AP flour, plain flour, cake flour' },
  { id: 'weizen1050', name: 'Weizenmehl (1050)',         group: 'mehl', gPerCup: 125, syn: 'Type 1050, dunkles Mehl' },
  { id: 'brotmehl',   name: 'Brotmehl / Manitoba',       group: 'mehl', gPerCup: 120, syn: 'Manitobamehl, Weizenmehl 812, bread flour, high gluten flour' },
  { id: 'pizzamehl',  name: 'Pizzamehl (Tipo 00)',       group: 'mehl', gPerCup: 116, syn: 'Tipo 00, Typ 00, Pastamehl, Italian flour, 00 flour' },
  { id: 'vollkorn',   name: 'Weizenvollkornmehl',        group: 'mehl', gPerCup: 120, syn: 'Vollkornmehl, whole wheat flour, wholemeal flour' },
  { id: 'dinkel',     name: 'Dinkelmehl (630)',          group: 'mehl', gPerCup: 120, syn: 'Type 630, Type 1050, spelt flour' },
  { id: 'dinkelvk',   name: 'Dinkelvollkornmehl',        group: 'mehl', gPerCup: 112, syn: 'whole spelt flour' },
  { id: 'roggen',     name: 'Roggenmehl',                group: 'mehl', gPerCup: 105, syn: 'Type 997, Type 1150, Roggenvollkornmehl, rye flour, pumpernickel flour' },
  { id: 'buchweizenm', name: 'Buchweizenmehl',           group: 'mehl', gPerCup: 120, syn: 'buckwheat flour' },
  { id: 'hafermehl',  name: 'Hafermehl',                 group: 'mehl', gPerCup: 92,  syn: 'oat flour' },
  { id: 'reismehl',   name: 'Reismehl',                  group: 'mehl', gPerCup: 142, syn: 'rice flour' },
  { id: 'kokosmehl',  name: 'Kokosmehl',                 group: 'mehl', gPerCup: 128, syn: 'coconut flour' },
  { id: 'kichermehl', name: 'Kichererbsenmehl',          group: 'mehl', gPerCup: 92,  syn: 'Besan, Gram, chickpea flour, garbanzo flour' },
  { id: 'glutenfrei', name: 'Glutenfreie Mehlmischung',  group: 'mehl', gPerCup: 156, syn: 'Mix B, Mix It, glutenfrei, gluten-free flour' },
  { id: 'gluten',     name: 'Weizengluten',              group: 'mehl', gPerCup: 120, syn: 'Seitan, Kleber, vital wheat gluten' },
  { id: 'hartgriess', name: 'Hartweizengrieß',           group: 'mehl', gPerCup: 163, syn: 'Grieß, Hartweizen, Semola, Semola rimacinata, Hartweizendunst, semolina, durum' },
  { id: 'weichgriess', name: 'Weichweizengrieß',         group: 'mehl', gPerCup: 167, syn: 'Grieß, Weizengrieß, Dinkelgrieß, Griesbrei, cream of wheat, farina' },
  { id: 'polenta',    name: 'Polenta / Maisgrieß',       group: 'mehl', gPerCup: 163, syn: 'Grieß, Maisgries, polenta, grits' },
  { id: 'maismehl',   name: 'Maismehl',                  group: 'mehl', gPerCup: 138, syn: 'cornmeal, Masa, Maisflour' },
  { id: 'staerke',    name: 'Speisestärke',              group: 'mehl', gPerCup: 112, syn: 'Maisstärke, Mondamin, Puddingpulver, cornstarch, corn flour, cornflour' },
  { id: 'kartstaerke', name: 'Kartoffelstärke',          group: 'mehl', gPerCup: 152, syn: 'Kartoffelmehl, potato starch' },
  { id: 'tapioka',    name: 'Tapiokastärke',             group: 'mehl', gPerCup: 113, syn: 'Tapiokamehl, Maniokstärke, tapioca starch' },
  { id: 'pfeilwurz',  name: 'Pfeilwurzelstärke',         group: 'mehl', gPerCup: 128, syn: 'Arrowroot' },
  { id: 'broesel',    name: 'Semmelbrösel',              group: 'mehl', gPerCup: 112, syn: 'Paniermehl, Brösel, Weckmehl, breadcrumbs, bread crumbs' },
  { id: 'panko',      name: 'Panko',                     group: 'mehl', gPerCup: 50,  syn: 'Paniermehl japanisch, panko breadcrumbs' },

  { id: 'zucker',     name: 'Zucker',                    group: 'zucker', gPerCup: 200, syn: 'Kristallzucker, Haushaltszucker, Weißer Zucker, Feinzucker, Gelierzucker, Vanillezucker, Birkenzucker, Xylit, sugar, granulated sugar, caster sugar, white sugar' },
  { id: 'braun',      name: 'Brauner Zucker (gedrückt)', group: 'zucker', gPerCup: 213, syn: 'Muscovado, Farinzucker, brown sugar, light brown sugar, dark brown sugar, packed' },
  { id: 'rohrzucker', name: 'Rohrzucker',                group: 'zucker', gPerCup: 220, syn: 'Demerara, Vollrohrzucker, Rohrohrzucker, turbinado, raw sugar, cane sugar' },
  { id: 'kokoszucker', name: 'Kokosblütenzucker',        group: 'zucker', gPerCup: 156, syn: 'Kokoszucker, coconut sugar' },
  { id: 'puder',      name: 'Puderzucker',               group: 'zucker', gPerCup: 115, syn: 'Staubzucker, powdered sugar, confectioners sugar, icing sugar' },
  { id: 'honig',      name: 'Honig',                     group: 'zucker', gPerCup: 340, syn: 'honey' },
  { id: 'ahorn',      name: 'Ahornsirup',                group: 'zucker', gPerCup: 312, syn: 'maple syrup' },
  { id: 'agave',      name: 'Agavendicksaft',            group: 'zucker', gPerCup: 336, syn: 'Agavensirup, agave syrup, agave nectar' },
  { id: 'sirup',      name: 'Zuckerrübensirup / Golden Syrup', group: 'zucker', gPerCup: 340, syn: 'Rübenkraut, Grafschafter, Goldsirup, golden syrup' },
  { id: 'glukose',    name: 'Glukosesirup',              group: 'zucker', gPerCup: 328, syn: 'Glucosesirup, Maissirup, Karo, corn syrup, light corn syrup' },
  { id: 'melasse',    name: 'Melasse',                   group: 'zucker', gPerCup: 337, syn: 'Zuckerrohrmelasse, molasses, treacle' },
  { id: 'marmelade',  name: 'Marmelade / Konfitüre',     group: 'zucker', gPerCup: 320, syn: 'Konfitüre, Gelee, Fruchtaufstrich, jam, jelly, preserves' },
  { id: 'kakao',      name: 'Kakaopulver',               group: 'zucker', gPerCup: 85,  syn: 'Backkakao, Kakao, cocoa, cocoa powder, Dutch process' },
  { id: 'schokohack', name: 'Schokolade gehackt',        group: 'zucker', gPerCup: 170, syn: 'Kuvertüre, Zartbitter, Blockschokolade, chopped chocolate' },
  { id: 'schoko',     name: 'Schokotropfen',             group: 'zucker', gPerCup: 170, syn: 'Schokodrops, Schokostückchen, Chocolate Chips, chocolate chips, chips' },
  { id: 'schokoweiss', name: 'Weiße Schokotropfen',      group: 'zucker', gPerCup: 170, syn: 'Weiße Schokolade, white chocolate chips' },
  { id: 'nougat',     name: 'Nuss-Nougat-Creme',         group: 'zucker', gPerCup: 285, syn: 'Nutella, Nusscreme, hazelnut spread' },
  { id: 'marshmallow', name: 'Mini-Marshmallows',        group: 'zucker', gPerCup: 50,  syn: 'Marshmallows, mini marshmallows' },

  { id: 'butter',     name: 'Butter',                    group: 'fett', gPerCup: 227, syn: 'Süßrahmbutter, Sauerrahmbutter, butter, stick' },
  { id: 'margarine',  name: 'Margarine',                 group: 'fett', gPerCup: 227, syn: 'Pflanzenmargarine, Rama, Alsan, margarine' },
  { id: 'butterschmalz', name: 'Butterschmalz / Ghee',   group: 'fett', gPerCup: 205, syn: 'Ghee, geklärte Butter, clarified butter' },
  { id: 'schmalz',    name: 'Schmalz',                   group: 'fett', gPerCup: 205, syn: 'Schweineschmalz, lard' },
  { id: 'pflanzenfett', name: 'Pflanzenfett (fest)',     group: 'fett', gPerCup: 190, syn: 'Palmin, Kokosfett fest, Backfett, shortening, Crisco' },
  { id: 'oel',        name: 'Pflanzenöl',                group: 'fett', gPerCup: 218, syn: 'Öl, Rapsöl, Sonnenblumenöl, Speiseöl, neutrales Öl, Erdnussöl, vegetable oil, canola oil, sunflower oil' },
  { id: 'olivenoel',  name: 'Olivenöl',                  group: 'fett', gPerCup: 216, syn: 'olive oil, extra virgin' },
  { id: 'kokosfett',  name: 'Kokosöl',                   group: 'fett', gPerCup: 218, syn: 'Kokosfett, coconut oil' },
  { id: 'erdnuss',    name: 'Erdnussbutter',             group: 'fett', gPerCup: 270, syn: 'Erdnussmus, Erdnusscreme, peanut butter' },
  { id: 'mandelmus',  name: 'Mandelmus / Nussmus',       group: 'fett', gPerCup: 256, syn: 'Cashewmus, Haselnussmus, almond butter, nut butter' },
  { id: 'tahini',     name: 'Tahini',                    group: 'fett', gPerCup: 240, syn: 'Tahin, Sesammus, Sesampaste, tahini' },
  { id: 'mayo',       name: 'Mayonnaise',                group: 'fett', gPerCup: 220, syn: 'Mayo, Salatcreme, mayonnaise' },

  { id: 'wasser',     name: 'Wasser',                    group: 'fluessig', gPerCup: 237, syn: 'Leitungswasser, Mineralwasser, water' },
  { id: 'saft',       name: 'Saft',                      group: 'fluessig', gPerCup: 245, syn: 'Orangensaft, Apfelsaft, Fruchtsaft, juice, orange juice' },
  { id: 'zitronensaft', name: 'Zitronensaft',            group: 'fluessig', gPerCup: 244, syn: 'Limettensaft, Zitrone, Limette, lemon juice, lime juice' },
  { id: 'bruehe',     name: 'Brühe',                     group: 'fluessig', gPerCup: 240, syn: 'Gemüsebrühe, Hühnerbrühe, Rinderbrühe, Fond, Bouillon, stock, broth' },
  { id: 'kaffee',     name: 'Kaffee / Espresso',         group: 'fluessig', gPerCup: 237, syn: 'Espresso, Tee, coffee' },
  { id: 'wein',       name: 'Wein',                      group: 'fluessig', gPerCup: 235, syn: 'Weißwein, Rotwein, Sekt, wine' },
  { id: 'bier',       name: 'Bier',                      group: 'fluessig', gPerCup: 237, syn: 'beer' },
  { id: 'spirituose', name: 'Rum / Spirituosen',         group: 'fluessig', gPerCup: 222, syn: 'Rum, Schnaps, Likör, Amaretto, Brandy, Weinbrand, Vodka, Whiskey, liquor' },
  { id: 'essig',      name: 'Essig',                     group: 'fluessig', gPerCup: 239, syn: 'Weißweinessig, Apfelessig, Balsamico, Branntweinessig, vinegar' },
  { id: 'sojasosse',  name: 'Sojasoße',                  group: 'fluessig', gPerCup: 255, syn: 'Sojasauce, Shoyu, Tamari, soy sauce' },
  { id: 'passata',    name: 'Passierte Tomaten',         group: 'fluessig', gPerCup: 250, syn: 'Passata, Tomatenpüree, Tomatensoße, tomato puree, tomato sauce' },
  { id: 'tomatenmark', name: 'Tomatenmark',              group: 'fluessig', gPerCup: 262, syn: 'tomato paste' },
  { id: 'ketchup',    name: 'Ketchup',                   group: 'fluessig', gPerCup: 272, syn: 'Tomatenketchup, BBQ-Soße, ketchup' },
  { id: 'senf',       name: 'Senf',                      group: 'fluessig', gPerCup: 240, syn: 'Dijonsenf, mustard' },
  { id: 'kokosmilch', name: 'Kokosmilch',                group: 'fluessig', gPerCup: 226, syn: 'Kokoscreme, coconut milk, coconut cream' },

  { id: 'milch',      name: 'Milch',                     group: 'milch', gPerCup: 245, syn: 'Vollmilch, fettarme Milch, Magermilch, milk, whole milk' },
  { id: 'pflanzdrink', name: 'Haferdrink / Sojadrink',   group: 'milch', gPerCup: 243, syn: 'Hafermilch, Sojamilch, Mandeldrink, Mandelmilch, Pflanzenmilch, oat milk, soy milk, almond milk' },
  { id: 'sahne',      name: 'Sahne',                     group: 'milch', gPerCup: 240, syn: 'Schlagsahne, Rahm, Schlagobers, Kochsahne, heavy cream, whipping cream, double cream' },
  { id: 'kaffeesahne', name: 'Kaffeesahne',              group: 'milch', gPerCup: 242, syn: 'Halbfettsahne, half and half, light cream' },
  { id: 'buttermilch', name: 'Buttermilch',              group: 'milch', gPerCup: 245, syn: 'Dickmilch, Kefir, buttermilk' },
  { id: 'kondensgez', name: 'Gezuckerte Kondensmilch',   group: 'milch', gPerCup: 306, syn: 'Milchmädchen, sweetened condensed milk' },
  { id: 'kondens',    name: 'Kondensmilch (ungezuckert)', group: 'milch', gPerCup: 252, syn: 'Kaffeemilch, Bärenmarke, evaporated milk' },
  { id: 'milchpulver', name: 'Milchpulver',              group: 'milch', gPerCup: 68,  syn: 'Magermilchpulver, Trockenmilch, dry milk, milk powder' },
  { id: 'joghurt',    name: 'Joghurt',                   group: 'milch', gPerCup: 245, syn: 'Naturjoghurt, yogurt, yoghurt' },
  { id: 'griechjog',  name: 'Griechischer Joghurt',      group: 'milch', gPerCup: 250, syn: 'Joghurt griechische Art, Skyr, Greek yogurt' },
  { id: 'quark',      name: 'Quark',                     group: 'milch', gPerCup: 250, syn: 'Magerquark, Speisequark, Topfen, quark' },
  { id: 'schmand',    name: 'Schmand / Saure Sahne',     group: 'milch', gPerCup: 230, syn: 'Sauerrahm, Saure Sahne, sour cream' },
  { id: 'cremefraiche', name: 'Crème fraîche',           group: 'milch', gPerCup: 232, syn: 'Creme fraiche, Crème double, creme fraiche' },
  { id: 'frischkaese', name: 'Frischkäse',               group: 'milch', gPerCup: 232, syn: 'Philadelphia, Doppelrahmfrischkäse, cream cheese' },
  { id: 'mascarpone', name: 'Mascarpone',                group: 'milch', gPerCup: 230, syn: 'mascarpone' },
  { id: 'ricotta',    name: 'Ricotta',                   group: 'milch', gPerCup: 246, syn: 'ricotta' },
  { id: 'huettenkaese', name: 'Hüttenkäse',              group: 'milch', gPerCup: 225, syn: 'körniger Frischkäse, cottage cheese' },
  { id: 'kaese',      name: 'Käse gerieben',             group: 'milch', gPerCup: 113, syn: 'Reibekäse, Gouda, Emmentaler, Cheddar, Mozzarella gerieben, shredded cheese, grated cheese' },
  { id: 'parmesan',   name: 'Parmesan gerieben',         group: 'milch', gPerCup: 100, syn: 'Grana Padano, Pecorino, Hartkäse, parmesan' },
  { id: 'feta',       name: 'Feta zerbröselt',           group: 'milch', gPerCup: 150, syn: 'Schafskäse, Hirtenkäse, feta, crumbled' },

  { id: 'hafer',      name: 'Haferflocken',              group: 'getreide', gPerCup: 90,  syn: 'Hafer, zarte Haferflocken, kernige Haferflocken, oats, rolled oats, oatmeal, quick oats' },
  { id: 'muesli',     name: 'Müsli / Granola',           group: 'getreide', gPerCup: 113, syn: 'Knuspermüsli, Crunchy, granola, muesli' },
  { id: 'cornflakes', name: 'Cornflakes',                group: 'getreide', gPerCup: 28,  syn: 'Frühstücksflocken, cereal, corn flakes' },
  { id: 'reis',       name: 'Reis (roh)',                group: 'getreide', gPerCup: 195, syn: 'Langkornreis, Basmati, Jasminreis, Parboiled, rice, white rice, uncooked rice' },
  { id: 'rundreis',   name: 'Milchreis / Risottoreis (roh)', group: 'getreide', gPerCup: 200, syn: 'Rundkornreis, Arborio, Carnaroli, Sushireis, short grain rice, risotto rice' },
  { id: 'reisgekocht', name: 'Reis gekocht',             group: 'getreide', gPerCup: 160, syn: 'cooked rice' },
  { id: 'quinoa',     name: 'Quinoa',                    group: 'getreide', gPerCup: 170, syn: 'quinoa' },
  { id: 'couscous',   name: 'Couscous',                  group: 'getreide', gPerCup: 173, syn: 'Kuskus, couscous' },
  { id: 'bulgur',     name: 'Bulgur',                    group: 'getreide', gPerCup: 140, syn: 'Weizengrütze, bulgur' },
  { id: 'hirse',      name: 'Hirse',                     group: 'getreide', gPerCup: 200, syn: 'Goldhirse, millet' },
  { id: 'buchweizen', name: 'Buchweizen',                group: 'getreide', gPerCup: 164, syn: 'buckwheat groats, kasha' },
  { id: 'amaranth',   name: 'Amaranth',                  group: 'getreide', gPerCup: 193, syn: 'amaranth' },
  { id: 'graupen',    name: 'Graupen',                   group: 'getreide', gPerCup: 200, syn: 'Perlgraupen, Gerste, pearl barley' },
  { id: 'nudeln',     name: 'Nudeln klein (roh)',        group: 'getreide', gPerCup: 105, syn: 'Pasta, Hörnchennudeln, Makkaroni, Penne, Fusilli, macaroni, elbow pasta' },
  { id: 'linsen',     name: 'Linsen (roh)',              group: 'getreide', gPerCup: 192, syn: 'Rote Linsen, Berglinsen, Tellerlinsen, lentils' },
  { id: 'kichererbsen', name: 'Kichererbsen (getrocknet)', group: 'getreide', gPerCup: 200, syn: 'chickpeas, garbanzo' },
  { id: 'bohnen',     name: 'Bohnen (getrocknet)',       group: 'getreide', gPerCup: 184, syn: 'Kidneybohnen, weiße Bohnen, schwarze Bohnen, dried beans' },
  { id: 'kleie',      name: 'Weizenkleie',               group: 'getreide', gPerCup: 58,  syn: 'Kleie, wheat bran' },
  { id: 'haferkleie', name: 'Haferkleie',                group: 'getreide', gPerCup: 94,  syn: 'Kleie, oat bran' },
  { id: 'weizenkeime', name: 'Weizenkeime',              group: 'getreide', gPerCup: 115, syn: 'wheat germ' },

  { id: 'mandel_gem', name: 'Mandeln gemahlen',          group: 'nuss', gPerCup: 96,  syn: 'Mandelmehl, gemahlene Mandeln, almond flour, almond meal, ground almonds' },
  { id: 'mandel',     name: 'Mandeln ganz',              group: 'nuss', gPerCup: 142, syn: 'whole almonds' },
  { id: 'mandelblatt', name: 'Mandelblättchen',          group: 'nuss', gPerCup: 92,  syn: 'Mandelplättchen, gehobelte Mandeln, sliced almonds, flaked almonds' },
  { id: 'mandelstift', name: 'Mandelstifte',             group: 'nuss', gPerCup: 108, syn: 'slivered almonds' },
  { id: 'hasel_gem',  name: 'Haselnüsse gemahlen',       group: 'nuss', gPerCup: 96,  syn: 'gemahlene Haselnüsse, Haselnussmehl, hazelnut meal, ground hazelnuts' },
  { id: 'hasel',      name: 'Haselnüsse ganz',           group: 'nuss', gPerCup: 135, syn: 'Haselnusskerne, hazelnuts, filberts' },
  { id: 'walnuss',    name: 'Walnüsse gehackt',          group: 'nuss', gPerCup: 115, syn: 'Walnusskerne, walnuts' },
  { id: 'pekan',      name: 'Pekannüsse gehackt',        group: 'nuss', gPerCup: 109, syn: 'Pekan, pecans' },
  { id: 'cashew',     name: 'Cashewkerne',               group: 'nuss', gPerCup: 137, syn: 'Cashews, cashews' },
  { id: 'erdnuesse',  name: 'Erdnüsse',                  group: 'nuss', gPerCup: 146, syn: 'Erdnusskerne, peanuts' },
  { id: 'pistazien',  name: 'Pistazien',                 group: 'nuss', gPerCup: 123, syn: 'pistachios' },
  { id: 'macadamia',  name: 'Macadamianüsse',            group: 'nuss', gPerCup: 134, syn: 'macadamia' },
  { id: 'pinien',     name: 'Pinienkerne',               group: 'nuss', gPerCup: 135, syn: 'pine nuts' },
  { id: 'sonnenbl',   name: 'Sonnenblumenkerne',         group: 'nuss', gPerCup: 140, syn: 'sunflower seeds' },
  { id: 'kuerbisk',   name: 'Kürbiskerne',               group: 'nuss', gPerCup: 129, syn: 'pumpkin seeds, pepitas' },
  { id: 'sesam',      name: 'Sesam',                     group: 'nuss', gPerCup: 142, syn: 'Sesamsaat, sesame seeds' },
  { id: 'mohn',       name: 'Mohn',                      group: 'nuss', gPerCup: 140, syn: 'Blaumohn, Mohnsamen, poppy seeds' },
  { id: 'leinsamen',  name: 'Leinsamen ganz',            group: 'nuss', gPerCup: 168, syn: 'Leinsaat, flaxseed, linseed' },
  { id: 'leinsamen_g', name: 'Leinsamen geschrotet',     group: 'nuss', gPerCup: 112, syn: 'Leinsamenschrot, ground flaxseed, flax meal' },
  { id: 'chia',       name: 'Chiasamen',                 group: 'nuss', gPerCup: 160, syn: 'Chia, chia seeds' },
  { id: 'kokos',      name: 'Kokosraspeln',              group: 'nuss', gPerCup: 85,  syn: 'Kokosflocken, Kokos, shredded coconut, desiccated coconut' },
  { id: 'rosinen',    name: 'Rosinen',                   group: 'nuss', gPerCup: 150, syn: 'Sultaninen, Korinthen, raisins' },
  { id: 'cranberry',  name: 'Cranberries getrocknet',    group: 'nuss', gPerCup: 120, syn: 'Moosbeeren, Craisins, dried cranberries' },
  { id: 'aprikose_tr', name: 'Aprikosen getrocknet',     group: 'nuss', gPerCup: 130, syn: 'Trockenaprikosen, Marillen, dried apricots' },
  { id: 'datteln',    name: 'Datteln gehackt',           group: 'nuss', gPerCup: 147, syn: 'Medjool-Datteln, dates' },
  { id: 'feigen_tr',  name: 'Feigen getrocknet',         group: 'nuss', gPerCup: 149, syn: 'Trockenfeigen, dried figs' },

  { id: 'heidelbeer', name: 'Heidelbeeren',              group: 'obst', gPerCup: 148, syn: 'Blaubeeren, blueberries' },
  { id: 'himbeer',    name: 'Himbeeren',                 group: 'obst', gPerCup: 123, syn: 'raspberries' },
  { id: 'erdbeer',    name: 'Erdbeeren geschnitten',     group: 'obst', gPerCup: 166, syn: 'strawberries' },
  { id: 'apfel',      name: 'Apfel gewürfelt',           group: 'obst', gPerCup: 125, syn: 'Äpfel, apple, chopped apple' },
  { id: 'banane',     name: 'Banane zerdrückt',          group: 'obst', gPerCup: 225, syn: 'Bananen, Bananenmus, mashed banana' },
  { id: 'apfelmus',   name: 'Apfelmus',                  group: 'obst', gPerCup: 245, syn: 'Apfelmark, applesauce' },
  { id: 'kuerbispuree', name: 'Kürbispüree',             group: 'obst', gPerCup: 245, syn: 'Kürbis, pumpkin puree, canned pumpkin' },
  { id: 'karotte',    name: 'Karotten geraspelt',        group: 'obst', gPerCup: 110, syn: 'Möhren, Mohrrüben, Rüebli, shredded carrots, grated carrots' },
  { id: 'zucchini',   name: 'Zucchini geraspelt',        group: 'obst', gPerCup: 124, syn: 'Zucchetti, shredded zucchini' },
  { id: 'zwiebel',    name: 'Zwiebeln gehackt',          group: 'obst', gPerCup: 160, syn: 'Zwiebel, Schalotten, chopped onion' },
  { id: 'tomate',     name: 'Tomaten gewürfelt',         group: 'obst', gPerCup: 180, syn: 'Tomate, Dosentomaten, diced tomatoes' },
  { id: 'kartoffel',  name: 'Kartoffeln gewürfelt',      group: 'obst', gPerCup: 150, syn: 'Kartoffel, Erdäpfel, diced potatoes' },
  { id: 'pilze',      name: 'Pilze geschnitten',         group: 'obst', gPerCup: 70,  syn: 'Champignons, mushrooms' },
  { id: 'mais',       name: 'Mais (abgetropft)',         group: 'obst', gPerCup: 165, syn: 'Zuckermais, Dosenmais, corn, sweet corn' },
  { id: 'erbsen',     name: 'Erbsen (TK)',               group: 'obst', gPerCup: 134, syn: 'Tiefkühlerbsen, peas, frozen peas' },
  { id: 'spinat',     name: 'Spinat frisch',             group: 'obst', gPerCup: 30,  syn: 'Babyspinat, Blattspinat, spinach' },
  { id: 'kraeuter',   name: 'Kräuter frisch gehackt',    group: 'obst', gPerCup: 60,  syn: 'Petersilie, Koriander, Schnittlauch, Dill, fresh herbs, parsley, cilantro' },
  { id: 'basilikum',  name: 'Basilikum (Blätter)',       group: 'obst', gPerCup: 24,  syn: 'basil' },

  { id: 'salz',       name: 'Salz',                      group: 'sonst', gPerCup: 288, syn: 'Speisesalz, Tafelsalz, Meersalz fein, salt, table salt' },
  { id: 'backpulver', name: 'Backpulver',                group: 'sonst', gPerCup: 192, syn: 'baking powder' },
  { id: 'natron',     name: 'Natron',                    group: 'sonst', gPerCup: 288, syn: 'Kaiser-Natron, Speisesoda, Backsoda, baking soda, bicarbonate' },
  { id: 'hefe',       name: 'Trockenhefe',               group: 'sonst', gPerCup: 142, syn: 'Hefe, Instanthefe, yeast, dry yeast, instant yeast, active dry yeast' },
  { id: 'gelatine',   name: 'Gelatinepulver',            group: 'sonst', gPerCup: 150, syn: 'Gelatine gemahlen, gelatin, gelatine' },
  { id: 'vanille',    name: 'Vanilleextrakt',            group: 'sonst', gPerCup: 208, syn: 'Vanille, Vanillearoma, vanilla extract' },
  { id: 'zimt',       name: 'Zimt',                      group: 'sonst', gPerCup: 125, syn: 'Zimtpulver, cinnamon' },
  { id: 'ingwer',     name: 'Ingwer gemahlen',           group: 'sonst', gPerCup: 86,  syn: 'Ingwerpulver, ground ginger' },
  { id: 'muskat',     name: 'Muskatnuss gemahlen',       group: 'sonst', gPerCup: 106, syn: 'Muskat, nutmeg' },
  { id: 'paprika',    name: 'Paprikapulver',             group: 'sonst', gPerCup: 110, syn: 'Paprika edelsüß, Paprika rosenscharf, paprika' },
  { id: 'pfeffer',    name: 'Pfeffer gemahlen',          group: 'sonst', gPerCup: 110, syn: 'Pfeffer, black pepper' },
  { id: 'kurkuma',    name: 'Kurkuma',                   group: 'sonst', gPerCup: 144, syn: 'Gelbwurz, turmeric' },
  { id: 'kreuzkuemmel', name: 'Kreuzkümmel gemahlen',    group: 'sonst', gPerCup: 101, syn: 'Cumin, Kumin, cumin' },
  { id: 'oregano',    name: 'Kräuter getrocknet',        group: 'sonst', gPerCup: 48,  syn: 'Oregano, Thymian, Basilikum getrocknet, Majoran, dried herbs' }
];
