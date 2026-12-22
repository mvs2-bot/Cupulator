/* Cupulator – App-Logik. Alle Zahlen und Zutaten stehen in data.js. */
(function () {
  'use strict';

  // ===================================================================
  // Hilfen
  // ===================================================================
  const $ = (id) => document.getElementById(id);
  const ING = Object.fromEntries(INGREDIENTS.map((i) => [i.id, i]));

  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* bewusst still */ } }

  // Deutsche Zahlenausgabe: Komma, bis zu dec Nachkommastellen, keine überflüssigen Nullen
  function fmt(x, dec) {
    return x.toLocaleString('de-DE', { maximumFractionDigits: dec, minimumFractionDigits: 0 });
  }
  // Masse: ab 10 ganze Gramm, darunter eine Nachkommastelle
  function fmtMass(g) { return fmt(g, g >= 10 ? 0 : 1); }
  // Große Werte als kg bzw. l
  function bigValue(v, small, big) {
    return v >= 1000 ? fmt(v / 1000, 2) + ' ' + big : fmt(v + 1e-9, v >= 10 ? 0 : 1) + ' ' + small;
  }
  function density(ing) { return ing.gPerCup / CUPS.us.cup; } // g pro ml

  // Eingabe lesen: Komma und Punkt als Dezimalzeichen, „1.000“ und „1.000,5“ als Tausenderpunkt; null = ungültig, 0 = leer
  function parseNum(text, allowNeg) {
    let t = String(text).trim();
    if (/^-?[1-9]\d{0,2}(\.\d{3})+(,\d*)?$/.test(t)) t = t.replace(/\./g, '');
    t = t.replace(',', '.');
    if (t === '') return 0;
    const re = allowNeg ? /^-?\d*\.?\d*$/ : /^\d*\.?\d*$/;
    if (!re.test(t) || t === '.' || t === '-' || t === '-.') return null;
    const n = parseFloat(t);
    return isFinite(n) && Math.abs(n) <= MAX_VALUE ? n : null;
  }

  // ===================================================================
  // Suche (Zutaten-Sheet und Spickzettel)
  // Groß/klein egal, ä = ae = a, ß = ss, Akzente und Satzzeichen egal.
  // Findet Wortanfänge, Wortteile (z. B. „grieß“ in „Hartweizengrieß“), Synonyme (syn) und kleine Tippfehler.
  // ===================================================================
  function norm(s) {
    return String(s).toLowerCase().replace(/ß/g, 'ss').replace(/ae/g, 'a').replace(/oe/g, 'o').replace(/ue/g, 'u')
      .normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  }
  // Levenshtein-Abstand mit Abbruch, sobald er größer als max wird
  function dist(a, b, max) {
    if (Math.abs(a.length - b.length) > max) return max + 1;
    let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
    for (let i = 1; i <= a.length; i++) {
      const cur = [i];
      let rowMin = i;
      for (let j = 1; j <= b.length; j++) {
        cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        if (cur[j] < rowMin) rowMin = cur[j];
      }
      if (rowMin > max) return max + 1;
      prev = cur;
    }
    return prev[b.length];
  }
  // Punkte eines Suchworts in einem Text (Wörterliste): 0 = kein Treffer
  // Wortteil: Wortende immer (Zusammensetzungen wie „Pflanzenöl“), mitten im Wort erst ab 4 Zeichen.
  // Tippfehler nur, wenn ohne sie gar nichts gefunden wird (fuzzy).
  function tokenScore(t, words, fuzzy) {
    let best = 0;
    const tol = !fuzzy ? 0 : t.length >= 7 ? 2 : t.length >= 4 ? 1 : 0;
    for (const w of words) {
      let sc = 0;
      if (w === t) sc = 10;
      else if (w.startsWith(t)) sc = 8;
      else if (w.endsWith(t) || (t.length >= 4 && w.includes(t))) sc = 6;
      else if (tol && (dist(t, w.slice(0, t.length), tol) <= tol || dist(t, w, tol) <= tol)) sc = 2;
      if (sc > best) best = sc;
    }
    return best;
  }
  function fieldScore(tokens, f, fuzzy) {
    let sum = 0;
    for (const t of tokens) {
      const sc = tokenScore(t, f.words, fuzzy);
      if (!sc) return 0;
      sum += sc;
    }
    if (f.text === tokens.join(' ')) sum += 20;           // genau dieser Name
    else if (f.text.startsWith(tokens.join(' '))) sum += 6; // Name beginnt so
    return sum;
  }
  function field(text) { const n = norm(text); return { text: n, words: n.split(' ').filter(Boolean) }; }
  const SEARCH = INGREDIENTS.map((i) => {
    const syns = (i.syn || '').split(',').map((x) => x.trim()).filter(Boolean);
    const all = [i.name].concat(syns).join(' ');
    return { ing: i, name: field(i.name), syns: syns.map((x) => ({ label: x, f: field(x) })), all: field(all) };
  });
  const GROUP_POS = Object.fromEntries(GROUPS.map((g, k) => [g.id, k]));

  // Treffer sortiert: Name vor Synonym, genaue Wörter vor Wortanfang vor Wortteil vor Tippfehler.
  // hint = Synonym, über das die Zutat gefunden wurde (wenn der Name selbst nicht passt)
  function searchIngredients(query, fuzzy) {
    const tokens = norm(query).split(' ').filter(Boolean);
    if (!tokens.length) return null;
    const hits = [];
    for (const e of SEARCH) {
      let score = fieldScore(tokens, e.name, fuzzy) * 1.2;
      let hint = '', sure = score > 0;
      for (const s of e.syns) {
        const sc = fieldScore(tokens, s.f, fuzzy);
        if (sc > score) { score = sc; sure = true; hint = e.name.text.includes(s.f.text) ? '' : s.label; }
      }
      if (!score) score = fieldScore(tokens, e.all, fuzzy) * 0.5; // Wörter über Name und Synonyme verteilt
      if (score) hits.push({ ing: e.ing, score, hint, sure }); // sure = alle Wörter in Name oder einem Synonym
    }
    if (!hits.length && fuzzy === undefined) return searchIngredients(query, true);
    hits.sort((a, b) => b.score - a.score || a.ing.name.length - b.ing.name.length ||
      GROUP_POS[a.ing.group] - GROUP_POS[b.ing.group] || a.ing.name.localeCompare(b.ing.name, 'de'));
    return hits;
  }
  // Ohne Suche: gruppiert in Datenreihenfolge, mit Suche: eine Trefferliste nach Rang
  function ingredientSections(query) {
    const hits = searchIngredients(query);
    if (!hits) {
      return GROUPS.map((g) => ({ label: g.label, items: INGREDIENTS.filter((i) => i.group === g.id).map((i) => ({ ing: i, hint: '' })) }))
        .filter((sec) => sec.items.length);
    }
    return hits.length ? [{ label: hits.length === 1 ? '1 Treffer' : hits.length + ' Treffer', items: hits }] : [];
  }

  // ===================================================================
  // Theme (gemeinsamer Schlüssel overall-theme)
  // ===================================================================
  const root = document.documentElement;
  const metaTheme = document.querySelector('meta[name="theme-color"]');
  function applyTheme(theme, save) {
    root.setAttribute('data-theme', theme);
    if (save) lsSet('overall-theme', theme);
    const dark = theme === 'dark';
    $('iconSun').style.display = dark ? 'block' : 'none';
    $('iconMoon').style.display = dark ? 'none' : 'block';
    if (metaTheme) metaTheme.setAttribute('content', dark ? '#000000' : '#f5f5f7');
  }
  applyTheme(root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light', false);
  $('themeToggle').addEventListener('click', () => {
    applyTheme(root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark', true);
  });
  if (window.matchMedia) matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
    if (!lsGet('overall-theme')) applyTheme(e.matches ? 'dark' : 'light', false);
  });
  window.addEventListener('storage', (e) => {
    if (e.key === 'overall-theme' && (e.newValue === 'dark' || e.newValue === 'light')) applyTheme(e.newValue, false);
  });

  // ===================================================================
  // Zustand
  // ===================================================================
  const saved = lsGet('cupulator-cup');
  const state = {
    dir: DEFAULT_DIR,                                   // wird nicht gespeichert
    unit: { toCups: DIRS.toCups.start, fromCups: DIRS.fromCups.start },
    frac: 0,                                            // gewählter Bruch (Wert), nur Richtung Cups → g/ml
    ing: DEFAULT_ING,                                   // id oder null (nur Volumen)
    cup: CUPS[saved] ? saved : DEFAULT_CUP,
    recipe: [],                                         // nur im Speicher der Seite
    factor: 1                                           // Rezept-Liste: ½×, 1×, 2× …
  };

  // ===================================================================
  // Rechenlogik
  // ===================================================================
  // ml → Cups-Darstellung: ganze Cups + Bruch (eine Angabe), dazu ganze EL und halbe TL
  function breakdown(ml, std) {
    const cups = ml / std.cup;
    const n0 = Math.floor(cups);
    const fr = [{ label: '', v: 0 }].concat(FRACS);
    let best = null;
    for (let n = n0; n <= n0 + 1; n++) {
      for (const f of fr) {
        if (cups < MIN_CUP_FRAC && (n > 0 || f.v > 0)) continue;
        const rem = ml - (n + f.v) * std.cup;
        if (rem < -TSP_STEP * std.tsp - 1e-9) continue; // Bruch höchstens ½ TL über dem Wert
        // ab ¼ Cup höchstens 3 EL zusätzlich (4 EL wären ¼ Cup)
        const maxT = cups < MIN_CUP_FRAC ? Math.ceil(Math.max(rem, 0) / std.tbsp) + 1 : 3;
        for (let t = 0; t <= maxT; t++) {
          for (let s = 0; s <= 5; s++) {
            const err = Math.abs(rem - t * std.tbsp - s * TSP_STEP * std.tsp);
            const parts = (n > 0 || f.v > 0 ? 1 : 0) + (t > 0 ? 1 : 0) + (s > 0 ? 1 : 0);
            const better = !best || err < best.err - TIE_ML ||
              (Math.abs(err - best.err) <= TIE_ML && (parts < best.parts ||
                (parts === best.parts && n + f.v > best.n + best.f.v)));   // Gleichstand: größerer Cup-Anteil
            if (better) {
              best = { err, parts, n, f, t, s };
            }
          }
        }
      }
    }
    return best;
  }

  function halfText(s) { // s halbe TL → "½", "1", "1 ½" …
    const whole = Math.floor(s / 2);
    const half = s % 2 ? '½' : '';
    return [whole > 0 ? whole : '', half].filter(Boolean).join(' ');
  }

  function breakdownText(ml, std) {
    const b = breakdown(ml, std);
    if (!b || b.parts === 0) return 'weniger als ½ TL';
    const out = [];
    if (b.n > 0 || b.f.v > 0) {
      const plural = b.n > 1 || (b.n >= 1 && b.f.v > 0);
      out.push([b.n > 0 ? b.n : '', b.f.label].filter(Boolean).join(' ') + (plural ? ' Cups' : ' Cup'));
    }
    if (b.t > 0) out.push(b.t + ' EL');
    if (b.s > 0) out.push(halfText(b.s) + ' TL');
    return (b.err > APPROX_ML ? '≈ ' : '') + out.join(' + ');
  }

  // Richtung g/ml → Cups. Liefert { main, sub, add } oder { hint }
  function calcTo(v, unitId, ing, std) {
    const u = UNITS[unitId];
    let ml, g = null;
    if (u.kind === 'mass') {
      if (!ing) return { hint: 'Bitte eine Zutat wählen' };
      g = v * u.base;
      ml = g / density(ing);
    } else {
      ml = v * u.base;
      if (ing) g = ml * density(ing);
    }
    const cups = ml / std.cup;
    const main = breakdownText(ml, std);
    const sub = [fmt(cups, 2) + (Math.abs(cups - 1) < 0.005 ? ' Cup' : ' Cups')];
    if (g !== null) sub.push(fmtMass(g) + ' g');
    sub.push(fmt(ml, ml >= 10 ? 0 : 1) + ' ml');
    return { main, sub: sub.join(' · '), result: main };
  }

  // Richtung Cups → g/ml
  function calcFrom(qty, unitId, ing, std) {
    const ml = qty * std[UNITS[unitId].mult];
    const cupsEq = ml / std.cup;
    const sub = [];
    let main;
    if (ing) {
      const g = ml * density(ing);
      main = bigValue(g, 'g', 'kg');
      sub.push(fmt(ml, ml >= 10 ? 0 : 1) + ' ml');
    } else {
      main = bigValue(ml, 'ml', 'l');
    }
    if (unitId !== 'cup') sub.push(fmt(cupsEq, 2) + ' Cups');
    return { main, sub: sub.join(' · '), result: main };
  }

  function cupWord(q) { return q <= 1 ? 'Cup' : 'Cups'; }

  // ===================================================================
  // Rechner: Ein- und Ausgabe
  // ===================================================================
  const amount = $('amount');
  const unitSeg = $('unitSeg');
  const fracRow = $('fracRow');
  let current = null; // letztes gültiges Ergebnis für „Zum Rezept hinzufügen“

  function ingName() { return state.ing ? ING[state.ing].name : 'Flüssigkeit'; }

  function availableUnits() {
    return DIRS[state.dir].units.filter((id) => !UNITS[id].only || (state.ing && UNITS[id].only.includes(state.ing)));
  }

  function renderUnits() {
    const list = availableUnits();
    if (!list.includes(state.unit[state.dir])) state.unit[state.dir] = DIRS[state.dir].start;
    unitSeg.innerHTML = '';
    list.forEach((id) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'seg-btn';
      b.textContent = UNITS[id].label;
      b.setAttribute('aria-pressed', String(id === state.unit[state.dir]));
      b.addEventListener('click', () => { state.unit[state.dir] = id; renderUnits(); update(); });
      unitSeg.appendChild(b);
    });
  }

  function renderFracs() {
    fracRow.hidden = state.dir !== 'fromCups';
    fracRow.innerHTML = '';
    FRACS.forEach((f) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'frac-btn';
      b.textContent = f.label;
      b.setAttribute('aria-pressed', String(state.frac === f.v));
      b.addEventListener('click', () => { state.frac = state.frac === f.v ? 0 : f.v; renderFracs(); update(); });
      fracRow.appendChild(b);
    });
  }

  function renderDir() {
    document.querySelectorAll('#dirSeg .seg-btn').forEach((b) => {
      b.setAttribute('aria-pressed', String(b.dataset.dir === state.dir));
    });
    $('amountLabel').textContent = state.dir === 'toCups' ? 'Menge (Rezeptangabe)' : 'Menge in Cups, EL oder TL';
    renderUnits();
    renderFracs();
  }

  function renderIng() {
    $('ingName').textContent = state.ing ? ING[state.ing].name : 'Ohne Zutat (nur Volumen)';
    renderUnits();
  }

  function update() {
    const std = CUPS[state.cup];
    const unitId = state.unit[state.dir];
    const num = parseNum(amount.value, false);
    const main = $('resMain'), sub = $('resSub');
    current = null;
    amount.setAttribute('aria-invalid', String(num === null));
    let res = null;
    if (num !== null) {
      const qty = state.dir === 'fromCups' ? num + state.frac : num;
      if (qty > 0) {
        res = state.dir === 'toCups'
          ? calcTo(qty, unitId, state.ing ? ING[state.ing] : null, std)
          : calcFrom(qty, unitId, state.ing ? ING[state.ing] : null, std);
        if (!res.hint) current = { dir: state.dir, qty, unitId, ing: state.ing, name: ingName() };
      }
    }
    if (!res) { main.textContent = '–'; sub.textContent = num === null ? 'Bitte eine Zahl eingeben' : 'Menge eingeben, das Ergebnis erscheint sofort.'; }
    else if (res.hint) { main.textContent = '–'; sub.textContent = res.hint; }
    else { main.textContent = res.main; sub.textContent = res.sub; }
    $('addBtn').disabled = !current;
    $('cupLink').textContent = std.short + ' · ändern';
  }

  amount.addEventListener('input', update);
  amount.addEventListener('keydown', (e) => { if (e.key === 'Enter') amount.blur(); });

  document.querySelectorAll('#dirSeg .seg-btn').forEach((b) => {
    b.addEventListener('click', () => { state.dir = b.dataset.dir; renderDir(); update(); });
  });

  // ===================================================================
  // Zutaten-Sheet
  // ===================================================================
  const sheet = $('sheet');
  const search = $('ingSearch');
  const list = $('ingList');
  let lastFocus = null;


  function renderList() {
    const q = search.value.trim();
    list.innerHTML = '';
    const add = (id, text, selected, hint) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'opt';
      b.setAttribute('aria-pressed', String(selected));
      b.textContent = text;
      if (hint) {
        const h = document.createElement('span');
        h.className = 'opt-hint';
        h.textContent = hint;
        b.appendChild(h);
      }
      b.addEventListener('click', () => { pickIngredient(id); closeSheet(); });
      list.appendChild(b);
    };
    const nq = norm(q);
    if (!nq || norm('ohne zutat flüssigkeit volumen nur').split(' ').some((w) => nq.split(' ').every((t) => w.startsWith(t)))) {
      add(null, 'Ohne Zutat (nur Volumen)', state.ing === null, '');
    }
    ingredientSections(q).forEach((sec) => {
      const h = document.createElement('div');
      h.className = 'group-h';
      h.textContent = sec.label;
      list.appendChild(h);
      sec.items.forEach((it) => add(it.ing.id, it.ing.name, state.ing === it.ing.id, it.hint));
    });
    if (!list.children.length) {
      const p = document.createElement('p');
      p.className = 'empty';
      p.textContent = 'Keine Zutat gefunden.';
      list.appendChild(p);
    }
  }

  function openSheet() {
    lastFocus = document.activeElement;
    search.value = '';
    renderList();
    sheet.hidden = false;
    document.body.classList.add('sheet-open');
    setTimeout(() => search.focus(), 30);
  }
  function closeSheet() {
    sheet.hidden = true;
    document.body.classList.remove('sheet-open');
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  function pickIngredient(id) {
    state.ing = id;
    renderIng();
    update();
  }

  $('ingBtn').addEventListener('click', openSheet);
  search.addEventListener('input', renderList);
  sheet.querySelectorAll('[data-close]').forEach((el) => el.addEventListener('click', closeSheet));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !sheet.hidden) closeSheet(); });

  // ===================================================================
  // Rezept-Liste (nur im Speicher)
  // ===================================================================
  // Eintrag: { dir, qty, unitId, ing, name } (umgerechnet) oder { text, qty? } (nur mitgeführt, z. B. „3 Eier“)
  function qtyText(q) {
    const whole = Math.floor(q + 1e-9), f = FRACS.find((x) => Math.abs(q - whole - x.v) < 0.005);
    return f ? [whole || '', f.label].filter(Boolean).join(' ') : fmt(q, 2);
  }
  function rowText(r) {
    const q = r.qty ? r.qty * state.factor : 0;
    if (r.text !== undefined) return { name: (q ? qtyText(q) + ' ' : '') + r.text, val: '' };
    const ing = r.ing ? ING[r.ing] : null, std = CUPS[state.cup];
    const res = r.dir === 'toCups' ? calcTo(q, r.unitId, ing, std) : calcFrom(q, r.unitId, ing, std);
    const unit = r.unitId === 'cup' ? cupWord(q) : UNITS[r.unitId].label;
    return { name: r.name, val: (r.dir === 'toCups' ? fmt(q, 2) : qtyText(q)) + ' ' + unit + (res.result[0] === '≈' ? ' ' : ' = ') + res.result };
  }

  const panReady = () => /×/.test($('panMain').textContent);
  function renderRecipe() {
    const card = $('recipeCard');
    card.hidden = state.recipe.length === 0;
    if (card.hidden) state.factor = 1;
    const own = $('factorPan'), std = ['0.5', '1', '1.5', '2', '3'].includes(String(state.factor));
    if (!std) { own.dataset.f = state.factor; own.textContent = fmt(state.factor, 2) + '×'; } // Faktor aus „Backform umrechnen“
    own.hidden = !own.dataset.f || card.hidden;
    if (card.hidden) own.dataset.f = '';
    $('panApply').hidden = card.hidden || !panReady();
    document.querySelectorAll('#factorSeg .seg-btn').forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.f === state.factor)));
    const ul = $('recipeList');
    ul.innerHTML = '';
    state.recipe.forEach((r, idx) => {
      const li = document.createElement('li');
      li.className = 'r-row';
      const txt = document.createElement('div');
      txt.className = 'r-txt';
      const n = document.createElement('div');
      n.className = 'r-name';
      const t = rowText(r);
      n.textContent = t.name;
      const v = document.createElement('div');
      v.className = 'r-val';
      v.textContent = t.val;
      txt.append(n);
      if (t.val) txt.append(v);
      const del = document.createElement('button');
      del.type = 'button';
      del.className = 'icon-btn';
      del.setAttribute('aria-label', t.name + ' entfernen');
      del.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';
      del.addEventListener('click', () => { state.recipe.splice(idx, 1); renderRecipe(); });
      li.append(txt, del);
      ul.appendChild(li);
    });
  }

  $('addBtn').addEventListener('click', () => {
    if (!current) return;
    state.recipe.push(current);
    renderRecipe();
  });
  document.querySelectorAll('#factorSeg .seg-btn').forEach((b) => b.addEventListener('click', () => { state.factor = +b.dataset.f; renderRecipe(); }));
  $('clearBtn').addEventListener('click', () => { state.recipe = []; renderRecipe(); });
  $('copyBtn').addEventListener('click', () => {
    const text = state.recipe.map((r) => { const t = rowText(r); return t.val ? t.name + ': ' + t.val : t.name; }).join('\n');
    const done = () => {
      const b = $('copyBtn');
      b.textContent = 'Kopiert ✓';
      setTimeout(() => { b.textContent = 'Kopieren'; }, 1600);
    };
    const fallback = () => {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); done(); } catch (e) { /* nicht möglich */ }
      document.body.removeChild(ta);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, fallback);
    else fallback();
  });

  // ===================================================================
  // Ganzes Rezept einfügen: je Zeile Menge, Einheit und Zutat erkennen (Wörter: RECIPE_UNITS in data.js)
  // ===================================================================
  const FRAC_CHARS = { '¼': 1 / 4, '⅓': 1 / 3, '½': 1 / 2, '⅔': 2 / 3, '¾': 3 / 4, '⅛': 1 / 8, '⅜': 3 / 8, '⅝': 5 / 8, '⅞': 7 / 8 };
  // Zutat aus freiem Text: längste zusammenhängende Wortfolge, die sicher passt (ganze Wörter oder Wortanfang)
  function findIngredient(text) {
    const w = norm(text.replace(/\(.*?\)/g, ' ')).split(' ').filter((x) => x && !/^\d+$/.test(x));
    for (let len = Math.min(w.length, 5); len > 0; len--) {
      for (let a = 0; a + len <= w.length; a++) {
        const part = w.slice(a, a + len);
        if (len === 1 && part[0].length < 3 && part[0] !== 'ol') continue;
        const hit = (searchIngredients(part.join(' '), false) || [])[0];
        if (hit && hit.sure && hit.score / len >= (len === 1 && part[0].length < 5 ? 10 : 8)) return hit.ing.id;
      }
    }
    return null;
  }
  function parseLine(line) {
    const t = line.replace(/^[\s•·*\-–—▢☐□]+/, '').replace(/⁄/g, '/').replace(/\s+/g, ' ').trim();
    if (!t) return null;
    const m = t.match(/^(?:ca\.?\s*|etwa\s+)?(\d+)\s+(\d+)\/(\d+)|^(?:ca\.?\s*|etwa\s+)?(\d+)\/(\d+)|^(?:ca\.?\s*|etwa\s+)?(\d+(?:[.,]\d+)*)?\s*([¼⅓½⅔¾⅛⅜⅝⅞])?/);
    let qty = 0;
    if (m[1]) qty = +m[1] + m[2] / m[3];
    else if (m[4]) qty = m[4] / m[5];
    else if (m[6] || m[7]) qty = (m[6] ? parseNum(m[6], false) || 0 : 0) + (m[7] ? FRAC_CHARS[m[7]] : 0);
    if (!(qty > 0) || !isFinite(qty) || qty > MAX_VALUE) return { text: t };
    const rest = t.slice(m[0].length).trim();
    if (/^[-–]\s*[\d¼⅓½⅔¾]|^(bis|to)\s/.test(rest)) return { text: t }; // Spanne „2–3“: unverändert lassen
    const um = rest.match(/^([a-zäöüß]+)\b\.?\s*(.*)$/i), u = um && RECIPE_UNITS[um[1].toLowerCase()];
    if (!u) return { text: rest, qty };
    const name = um[2].replace(/^of\s+/i, '').trim(), ing = findIngredient(name), kind = UNITS[u.unit].kind;
    if (!name || (!ing && kind === 'mass')) return { text: (um[1] + ' ' + um[2]).trim(), qty };
    return { dir: kind === 'cup' ? 'fromCups' : 'toCups', qty: qty * (u.f || 1), unitId: u.unit, ing, name: ing ? ING[ing].name : name };
  }
  const paste = $('paste');
  function openPaste() { lastFocus = document.activeElement; paste.hidden = false; document.body.classList.add('sheet-open'); setTimeout(() => $('pasteText').focus(), 30); }
  function closePaste() { paste.hidden = true; document.body.classList.remove('sheet-open'); if (lastFocus && lastFocus.focus) lastFocus.focus(); }
  $('pasteBtn').addEventListener('click', openPaste);
  paste.querySelectorAll('[data-close]').forEach((el) => el.addEventListener('click', closePaste));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !paste.hidden) closePaste(); });
  $('pasteGo').addEventListener('click', () => {
    const rows = $('pasteText').value.split('\n').slice(0, 200).map((l) => parseLine(l.slice(0, 200))).filter(Boolean);
    if (!rows.length) { $('pasteText').focus(); return; }
    state.recipe = state.recipe.concat(rows);
    $('pasteText').value = '';
    closePaste();
    renderRecipe();
    $('recipeCard').scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  });

  // ===================================================================
  // Backofen °F ↔ °C
  // ===================================================================
  const gasText = (c) => { // nächste britische Gasstufe, nur im üblichen Bereich
    if (c < GAS[0][1] - 10 || c > GAS[GAS.length - 1][1] + 10) return '';
    return ' · Gas Mark ' + GAS.reduce((a, b) => (Math.abs(b[1] - c) < Math.abs(a[1] - c) ? b : a))[0];
  };
  const tempState = { dir: 'f2c' };
  function updateTemp() {
    const num = parseNum($('tempIn').value, true);
    const main = $('tempMain'), sub = $('tempSub');
    if (num === null || $('tempIn').value.trim() === '') { main.textContent = '–'; sub.textContent = ''; return; }
    const r = (x) => Math.round(x / TEMP.round) * TEMP.round;
    if (tempState.dir === 'f2c') {
      const c = (num - 32) * 5 / 9;
      main.textContent = '≈ ' + fmt(r(c), 0) + ' °C';
      sub.textContent = 'exakt ' + fmt(c, 1) + ' °C · Umluft ca. ' + fmt(r(c) - TEMP.fan, 0) + ' °C' + gasText(c);
    } else {
      const f = num * 9 / 5 + 32;
      main.textContent = '≈ ' + fmt(r(f), 0) + ' °F';
      sub.textContent = 'exakt ' + fmt(f, 1) + ' °F · Umluft ca. ' + fmt(num - TEMP.fan, 0) + ' °C' + gasText(num);
    }
  }
  $('tempIn').addEventListener('input', updateTemp);
  document.querySelectorAll('#tempSeg .seg-btn').forEach((b) => {
    b.addEventListener('click', () => {
      tempState.dir = b.dataset.t;
      document.querySelectorAll('#tempSeg .seg-btn').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      $('tempLabel').textContent = tempState.dir === 'f2c' ? 'Grad Fahrenheit' : 'Grad Celsius';
      updateTemp();
    });
  });

  // ===================================================================
  // Backform: Faktor = Fläche deiner Form / Fläche der Form im Rezept
  // ===================================================================
  const pan = {};
  function panArea(id) {
    const p = PANS.find((x) => x.id === $(id).value);
    if (p.d) return Math.PI * p.d * p.d / 4;
    if (p.a) return p.a * p.b;
    const [a, b] = [...document.querySelectorAll('[data-own="' + id + '"] input')].map((x) => parseNum(x.value));
    if (!a || a < 0 || b === null || b < 0) return null;
    return b ? a * b : Math.PI * a * a / 4; // nur ein Maß = rund
  }
  function updatePan() {
    ['panFrom', 'panTo'].forEach((id) => { document.querySelector('[data-own="' + id + '"]').hidden = $(id).value !== 'own'; });
    const a = panArea('panFrom'), b = panArea('panTo');
    pan.f = a && b ? Math.round(b / a * 100) / 100 : 0;
    $('panMain').textContent = pan.f ? fmt(pan.f, 2) + '× nehmen' : '–';
    $('panSub').textContent = !pan.f ? 'Durchmesser oder Länge und Breite eintragen.' : pan.f === 1 ? 'Beide Formen fassen gleich viel.'
      : 'Aus 100 g werden ' + fmt(pan.f * 100, 0) + ' g, aus 3 Eiern ' + fmt(pan.f * 3, 1) + '.';
    $('panApply').hidden = !pan.f || !state.recipe.length;
  }
  Object.entries({ panFrom: PAN_START.from, panTo: PAN_START.to }).forEach(([id, start]) => {
    PANS.forEach((p) => $(id).add(new Option(p.label, p.id)));
    $(id).value = start;
    const own = document.querySelector('[data-own="' + id + '"]');
    ['Länge oder Ø in cm', 'Breite in cm (rund: leer)'].forEach((label) => {
      const i = document.createElement('input');
      i.className = 'search'; i.type = 'text'; i.inputMode = 'decimal'; i.autocomplete = 'off'; i.placeholder = label.includes('Breite') ? 'Breite (rund: leer)' : 'Länge oder Ø';
      i.setAttribute('aria-label', label); i.addEventListener('input', updatePan); own.append(i);
    });
    $(id).addEventListener('change', updatePan);
  });
  $('panApply').addEventListener('click', () => {
    state.factor = pan.f; renderRecipe();
    $('recipeCard').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  });
  updatePan();

  // ===================================================================
  // Spickzettel
  // ===================================================================
  const tableSearch = $('tableSearch');
  function gramText(g) { return fmt(g, g >= 10 ? 0 : 1); }

  function renderTable() {
    const std = CUPS[state.cup];
    const box = $('tableList');
    box.innerHTML = '';
    ingredientSections(tableSearch.value.trim()).forEach((sec) => {
      const h = document.createElement('div');
      h.className = 'group-h';
      h.textContent = sec.label;
      box.appendChild(h);
      sec.items.map((it) => it.ing).forEach((i) => {
        const d = density(i);
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'trow';
        b.setAttribute('aria-label', i.name + ' im Rechner öffnen');
        const cells = [i.name, gramText(d * std.cup), gramText(d * std.cup / 2), gramText(d * std.cup / 4), gramText(d * std.tbsp)];
        cells.forEach((c, k) => {
          const s = document.createElement('span');
          s.className = k === 0 ? 'tn' : 'tv';
          s.textContent = c;
          b.appendChild(s);
        });
        b.addEventListener('click', () => { pickIngredient(i.id); setTab('view-calc'); });
        box.appendChild(b);
      });
    });
    if (!box.children.length) {
      const p = document.createElement('p');
      p.className = 'empty';
      p.textContent = 'Keine Zutat gefunden.';
      box.appendChild(p);
    }
    renderFacts();
  }
  tableSearch.addEventListener('input', renderTable);

  BAKING.forEach((t) => { const li = document.createElement('li'); li.textContent = t; $('baking').appendChild(li); });
  function renderFacts() {
    const std = CUPS[state.cup];
    const butter = ING.butter;
    const rows = [
      '1 Cup = ' + fmt(std.cup / std.tbsp, 1) + ' EL = ' + fmt(std.cup / std.tsp, 1) + ' TL = ' + fmt(std.cup, 1) + ' ml',
      '1 EL = ' + fmt(std.tbsp / std.tsp, 1) + ' TL = ' + fmt(std.tbsp, 1) + ' ml',
      '1 TL = ' + fmt(std.tsp, 1) + ' ml',
      '1 fl oz = ' + fmt(VOLUME.floz, 1) + ' ml',
      '1 Stick Butter = ½ Cup = ' + fmt(MASS.stick, 0) + ' g (' + fmt(butter.gPerCup / 2, 0) + ' g laut Tabelle)'
    ];
    const ul = $('facts');
    ul.innerHTML = '';
    rows.forEach((t) => { const li = document.createElement('li'); li.textContent = t; ul.appendChild(li); });
  }

  // ===================================================================
  // Infos: Cup-Standard
  // ===================================================================
  function renderCupSeg() {
    const seg = $('cupSeg');
    seg.innerHTML = '';
    Object.keys(CUPS).forEach((id) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'seg-btn';
      b.textContent = CUPS[id].label;
      b.setAttribute('aria-pressed', String(id === state.cup));
      b.addEventListener('click', () => {
        state.cup = id;
        lsSet('cupulator-cup', id);
        renderCupSeg();
        renderRecipe();
        update();
        renderTable();
      });
      seg.appendChild(b);
    });
  }

  // ===================================================================
  // Tabs
  // ===================================================================
  const tabs = document.querySelectorAll('.tabbar button');
  function setTab(id) {
    document.querySelectorAll('.view').forEach((v) => v.classList.toggle('active', v.id === id));
    tabs.forEach((t) => {
      if (t.dataset.target === id) t.setAttribute('aria-current', 'page');
      else t.removeAttribute('aria-current');
    });
    window.scrollTo(0, 0);
  }
  tabs.forEach((t) => t.addEventListener('click', () => setTab(t.dataset.target)));

  // Zurück-Knopf im Kopf: nur als installierte iOS-Web-App (dort fehlt die Zurück-Geste),
  // und nur, wenn es eine vorherige Seite gibt (z. B. aus dem Dashboard geöffnet)
  const backBtn = $('backBtn');
  if (backBtn && window.navigator.standalone === true && history.length > 1) {
    backBtn.hidden = false;
    backBtn.addEventListener('click', () => history.back());
  }
  $('cupLink').addEventListener('click', () => { setTab('view-info'); });

  // ===================================================================
  // Start
  // ===================================================================
  $('version').textContent = 'Version ' + APP_VERSION;
  renderDir();
  renderIng();
  renderCupSeg();
  renderTable();
  renderRecipe();
  update();

  // Service Worker (Offline)
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').then(() => {
        const badge = $('offlineBadge');
        if (badge) badge.hidden = false;
      }).catch(() => {});
    });
  }
})();
