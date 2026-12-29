(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia("(prefers-reduced-motion: reduce)");

  const TOKEN = "0x62c99FAc20B33b5423fdf9226179e973A8353e36";
  const PAIR = "0xbe5f0cdf57fc2f9186a3187e59dedb1b7a02476b";

  /* ---------- Phone menu ---------- */
  const menuBtn = $(".menu-btn"), nav = $("#nav"), bar = $(".top");
  const paintBar = () => bar.classList.toggle("solid", scrollY > 8 || nav.classList.contains("open"));
  addEventListener("scroll", paintBar, { passive: true });
  paintBar();
  const setMenu = open => {
    nav.classList.toggle("open", open);
    menuBtn.setAttribute("aria-expanded", open);
    menuBtn.textContent = open ? "Close" : "Menu";
    paintBar();
  };
  menuBtn.addEventListener("click", () => setMenu(!nav.classList.contains("open")));
  nav.addEventListener("click", e => { if (e.target.closest("a")) setMenu(false); });
  document.addEventListener("click", e => { if (nav.classList.contains("open") && !bar.contains(e.target)) setMenu(false); });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && nav.classList.contains("open")) { setMenu(false); menuBtn.focus(); } });

  /* ---------- Squeeze Bert ----------
     Every Bert on the page has his own spring. Squeezing the big one at
     the top also squashes the lettering and makes his scream bigger. */
  let audio;
  /* The squeak is synthesised, so there is no sound file to host. */
  const squeak = hold => {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    audio = audio || new AC();
    audio.resume();
    const t = audio.currentTime + 0.01, d = 0.42 + Math.min(hold, 1.2) * 0.75, p = 0.92 + Math.random() * 0.16;
    const osc = audio.createOscillator(), rasp = audio.createOscillator(), raspAmt = audio.createGain(), out = audio.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(420 * p, t);
    osc.frequency.exponentialRampToValueAtTime(980 * p, t + 0.08);
    osc.frequency.linearRampToValueAtTime(860 * p, t + d * 0.65);
    osc.frequency.exponentialRampToValueAtTime(300 * p, t + d);
    rasp.frequency.value = 31;
    raspAmt.gain.value = 55;
    rasp.connect(raspAmt).connect(osc.frequency);
    out.gain.setValueAtTime(0.0001, t);
    out.gain.exponentialRampToValueAtTime(0.32, t + 0.03);
    out.gain.setValueAtTime(0.32, t + d * 0.6);
    out.gain.exponentialRampToValueAtTime(0.0001, t + d);
    for (const [f, q, g] of [[1050, 4, 1], [2350, 7, 0.7], [3500, 9, 0.3]]) {
      const band = audio.createBiquadFilter(), amt = audio.createGain();
      band.type = "bandpass"; band.frequency.value = f; band.Q.value = q; amt.gain.value = g;
      osc.connect(band).connect(amt).connect(out);
    }
    out.connect(audio.destination);
    osc.start(t); rasp.start(t); osc.stop(t + d + 0.05); rasp.stop(t + d + 0.05);
  };
  /* ---------- How many squeezes ----------
     The running total is kept by Abacus, a free public counter. If it can't be reached,
     the page counts this visitor's own squeezes instead. It never shows a made-up number. */
  const COUNTER = "https://abacus.jasoncameron.dev", KEY = "bertonink.com/squeezes";
  const tally = $(".tally"), tallyLine = $(".tally-line"), nice = n => n.toLocaleString("en-US"), times = n => n === 1 ? "once" : nice(n) + " times";
  let everyone = null, mine = 0;
  const showCount = () => {
    tally.textContent = everyone !== null ? (everyone ? `${nice(everyone)} ${everyone === 1 ? "squeeze" : "squeezes"} so far` : "Nobody has yet") : mine ? `You've squeezed him ${times(mine)}` : "";
    tallyLine.textContent = everyone ? `Bert has been squeezed ${times(everyone)}.` : mine ? `You've squeezed Bert ${times(mine)}.` : "";
    tallyLine.hidden = !tallyLine.textContent;
  };
  fetch(`${COUNTER}/get/${KEY}`).then(async r => { if (r.ok) everyone = (await r.json()).value; else if (r.status === 404) everyone = 0; showCount(); }).catch(() => {});
  const countSqueeze = () => {
    mine++;
    if (everyone !== null) everyone++;
    showCount();
    tally.classList.remove("bump"); void tally.offsetWidth; tally.classList.add("bump");
    fetch(`${COUNTER}/hit/${KEY}`).then(async r => { if (r.ok) { everyone = Math.max(everyone ?? 0, (await r.json()).value); showCount(); } }).catch(() => {});
  };

  const squeezable = (btn, paint, after) => {
    let x = 0, v = 0, held = false, raf = 0, last = 0, pressedAt = 0;
    const tick = now => {
      let dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      for (; dt > 0; dt -= 0.004) {
        const h = Math.min(dt, 0.004);
        v += (-(held ? 420 : 300) * (x - (held ? 1 : 0)) - (held ? 34 : 7.5) * v) * h;
        x += v * h;
      }
      if (!held && Math.abs(x) < 0.002 && Math.abs(v) < 0.02) { x = v = 0; raf = 0; paint(0); return; }
      paint(x);
      raf = requestAnimationFrame(tick);
    };
    const wake = () => { if (!raf && !calm.matches) { last = performance.now(); raf = requestAnimationFrame(tick); } };
    const press = () => { if (held) return; held = true; pressedAt = performance.now(); wake(); };
    const release = quiet => {
      if (!held) return;
      held = false;
      btn.classList.add("squeezed");
      if (!quiet) { squeak((performance.now() - pressedAt) / 1000); countSqueeze(); after?.(); }
      wake();
    };
    btn.addEventListener("pointerdown", e => { if (e.button === 0) press(); });
    addEventListener("pointerup", () => release(false));
    addEventListener("pointercancel", () => release(true));
    btn.addEventListener("contextmenu", e => { if (held) e.preventDefault(); });
    btn.addEventListener("keydown", e => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); press(); } });
    btn.addEventListener("keyup", e => { if (e.key === " " || e.key === "Enter") release(false); });
    btn.addEventListener("blur", () => release(true));
    btn.addEventListener("click", e => { if (e.detail === 0 && !held) { press(); setTimeout(release, 160); } }); // screen readers
  };
  const squash = (img, x) => { img.style.transform = `scale(${1 + x * 0.15}, ${1 - x * 0.2})`; };
  const letters = $$(".hero .ltr"), heroImg = $(".hero .bert img"), rays = $(".scream i");
  squeezable($(".hero .bert"), x => {
    squash(heroImg, x);
    /* the letters are made of the same rubber, so they give a little too */
    for (const l of letters) l.style.transform = `scale(${1 + x * 0.06}, ${1 - x * 0.17})`;
    rays.style.transform = `translateY(${(x * 0.16 * heroImg.offsetHeight).toFixed(1)}px) scale(${1 + Math.abs(x) * 0.14})`;       // the scream follows his mouth down and gets bigger
  });
  const bather = $(".bather"), bathImg = $("img", bather), rafter = $(".rafter"), raftImg = $("img", rafter);
  /* The one in the pool also gets pushed under, and splashes when you let go */
  squeezable(bather, x => { bathImg.style.transform = `translateY(${(x * 7).toFixed(2)}%) scale(${1 + x * 0.15}, ${1 - x * 0.2})`; }, () => splash());
  squeezable(rafter, x => squash(raftImg, x));

  /* ---------- Copy contract address ---------- */
  $$("[data-copy]").forEach(b => {
    const label = b.textContent;
    let timer;
    b.addEventListener("click", async () => {
      let ok = true;
      try { await navigator.clipboard.writeText(TOKEN); }
      catch {
        const r = document.createRange(), s = getSelection();
        r.selectNodeContents($(".ca code")); s.removeAllRanges(); s.addRange(r);
        ok = document.execCommand("copy");
      }
      b.textContent = ok ? "Copied" : "Press Ctrl+C";
      clearTimeout(timer);
      timer = setTimeout(() => { b.textContent = label; }, 1800);
    });
  });

  /* ---------- Live numbers ---------- */
  const usd = n => n >= 1
    ? "$" + Math.round(n).toLocaleString("en-US")
    : "$" + n.toFixed(Math.min(12, 3 - Math.floor(Math.log10(n)))).replace(/0+$/, "");
  const stats = $(".stats");
  let loaded = false;
  const show = (key, text) => { $(`[data-stat="${key}"]`).textContent = text; };
  const loadStats = async () => {
    try {
      const r = await fetch(`https://api.dexscreener.com/latest/dex/pairs/ink/${PAIR}`);
      const p = (await r.json()).pairs[0], day = p.priceChange?.h24;
      show("price", usd(+p.priceUsd));
      show("cap", usd(p.marketCap ?? p.fdv));
      show("volume", usd(p.volume.h24));
      show("liquidity", usd(p.liquidity.usd));
      show("change", day == null ? "0%" : (day > 0 ? "+" : day < 0 ? "\u2212" : "") + Math.abs(day) + "%");
      stats.hidden = false; loaded = true;
    } catch { if (!loaded) stats.hidden = true; /* no numbers, no soap */ }
  };
  loadStats();
  setInterval(() => { if (!document.hidden) loadStats(); }, 60000);

  /* ---------- Top score from the game ----------
     Only the distance: players type their own names, so those stay in the game. */
  const best = $(".best");
  fetch("https://play.bertonink.com/api/leaderboard").then(r => r.json()).then(d => {
    const m = Math.max(...d.top.map(t => +t.metres));
    if (m > 0) { $("b", best).textContent = m.toLocaleString("en-US", { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + " m"; best.hidden = false; }
  }).catch(() => {});

  /* ---------- Practice roll: same rarity rules as the Inkscriptions app ---------- */
  const tierOf = h => {
    const [a, b, c] = h.slice(-3);
    if (a === b && b === c) return ["Mythical", 3];
    if (b === c) return ["Legendary", 2];
    if ("0f".includes(c)) return ["Epic", 1];
    if ("be7".includes(c)) return ["Rare", 1];
    if ("2468".includes(c)) return ["Uncommon", 1];
    return ["Common", 1];
  };
  const card = $("#card"), lore = $("#lore"), rollBtn = $("#roll");
  rollBtn.addEventListener("click", () => {
    const hash = "0x" + [...crypto.getRandomValues(new Uint8Array(32))].map(n => n.toString(16).padStart(2, "0")).join("");
    const [tier, n] = tierOf(hash), cls = "t-" + tier.toLowerCase();
    const el = document.createElement("div");
    el.className = "practice " + cls;
    el.innerHTML = "<b>Practice roll</b><span class='tier'></span><pre></pre><small>Hash ends in <span></span><mark></mark></small>";
    $(".tier", el).textContent = tier;
    $("pre", el).textContent = lore.value.trim() || "LONG LIVE BERT";
    $("small span", el).textContent = "\u2026" + hash.slice(-8, -n);
    $("mark", el).textContent = hash.slice(-n);
    card.replaceChildren(el);
    $$(".tiers tbody tr").forEach(r => r.classList.toggle("hit", r.classList.contains(cls)));
    $("#roll-said").textContent = `You rolled ${tier}.`;
    rollBtn.textContent = "Roll again";
  });
  lore.addEventListener("input", () => { const p = $(".practice pre"); if (p) p.textContent = lore.value.trim() || "LONG LIVE BERT"; });

  /* The odds start folded away on phones and stay open on bigger screens. */
  const fold = $(".fold"), roomy = matchMedia("(min-width: 701px)");
  const setFold = () => { fold.open = roomy.matches; };
  roomy.addEventListener("change", setFold);
  setFold();

  /* ---------- Music video ----------
     One big button on the picture; the browser's own controls take over once it plays. */
  const film = $(".film video"), play = $(".play"), screenBox = $(".film");
  const curtain = up => {
    play.hidden = !up;
    film.controls = !up;
    screenBox.classList.toggle("waiting", up);
  };
  const start = () => { curtain(false); film.play().catch(() => {}); film.focus({ preventScroll: true }); };
  play.addEventListener("click", start);
  film.addEventListener("click", () => { if (!play.hidden) start(); });
  film.addEventListener("ended", () => { film.load(); curtain(true); });
  curtain(true);

  /* ---------- Meme viewer ---------- */
  const box = $(".box"), boxImg = $("img", box), save = $("[data-save]"), tiles = $$(".wall button");
  /* Twelve memes to start with; the button brings out the rest. */
  const wall = $(".wall"), more = $(".more");
  wall.classList.add("short");
  more.hidden = false;
  $("button", more).addEventListener("click", () => {
    wall.classList.remove("short");
    more.hidden = true;
    tiles[12].focus({ preventScroll: true });
  });
  let at = 0;
  const open = i => {
    at = (i + tiles.length) % tiles.length;
    const t = tiles[at];
    boxImg.src = t.dataset.full;
    boxImg.alt = $("img", t).alt;
    boxImg.style.background = getComputedStyle(t).backgroundColor;
    save.href = t.dataset.full;
    if (!box.open) box.showModal();
  };
  tiles.forEach((t, i) => t.addEventListener("click", () => open(i)));
  $("[data-prev]").addEventListener("click", () => open(at - 1));
  $("[data-next]").addEventListener("click", () => open(at + 1));
  $("[data-close]").addEventListener("click", () => box.close());
  box.addEventListener("click", e => { if (e.target === box) box.close(); });
  box.addEventListener("keydown", e => { if (e.key === "ArrowLeft") open(at - 1); if (e.key === "ArrowRight") open(at + 1); });
  box.addEventListener("close", () => { boxImg.removeAttribute("src"); (tiles[at].offsetParent ? tiles[at] : $("button", more)).focus(); });

  /* ---------- The ink ----------
     Drawn from where the sections really are, so it fits any screen and any amount of text.
     Bert knocks the bottle over when it comes into view. The ink then runs down one side of
     each section, crosses to the other side between them, and ends in the pool, always
     a little ahead of where you are reading.

     The ink is cut into pieces at each bend. Finished pieces never change; only the
     piece that is still running is redrawn, so it stays quick on a phone. */
  const page = $(".page"), svg = $("svg.ink"), back = $(".sea.back"), front = $(".sea.front"), spout = $(".spout"), bends = $$(".bend"), pool = $(".pool"), shore = $(".shore");
  const INK = "#8020fe", LINE = "#0a0710", SHINE = "#c9a2ff", RIM = "#ffffff";
  const bottleArt = $("template#bottle").content.firstElementChild.innerHTML, heroBert = $(".hero .bert"), hero = $(".hero");
  let pts = [], dist = [], total = 0, stops = [], hw = 0, drops = [];
  let cuts = [], lead = [], glints = [], piece = null, reached = 0, tipped = false, tilt = 0, cork = 0, startAt = 0, stand = null, spoutOn = false;

  const topOf = el => el.getBoundingClientRect().top - page.getBoundingClientRect().top;
  const spot = d => {
    let lo = 0, hi = dist.length - 1;
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (dist[m] < d) lo = m; else hi = m; }
    const a = pts[lo], b = pts[hi], t = Math.min(1, Math.max(0, (d - dist[lo]) / (dist[hi] - dist[lo] || 1)));
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, Math.atan2(b[1] - a[1], b[0] - a[0])];
  };
  const flow = () => {
    dipped(); marquee();
    const was = total ? reached / total : 0;
    const W = page.clientWidth, H = page.offsetHeight, css = getComputedStyle(page), px = n => { const p = document.createElement("i"); p.style.cssText = `position:absolute;width:var(${n})`; page.append(p); const w = p.getBoundingClientRect().width; p.remove(); return w; };
    hw = px("--hw");
    const k = hw / 92, out = px("--out"), left = out + hw, right = W - out - hw, R = Math.min(250 * k * (W < 700 ? 1.5 : 1), (right - left) / 2.4);
    const cross = [...bends.map(topOf), topOf(shore)], poolTop = topOf(pool);
    /* the middle of the ink */
    const seg = [];
    const line = (x1, y1, x2, y2) => { const n = Math.max(2, Math.round(Math.hypot(x2 - x1, y2 - y1) / 7)); for (let i = 0; i < n; i++) seg.push([x1 + (x2 - x1) * i / n, y1 + (y2 - y1) * i / n]); };
    const arc = (cx, cy, a, b, r = R) => { for (let i = 0; i < 40; i++) { const t = a + (b - a) * i / 40; seg.push([cx + r * Math.cos(t), cy + r * Math.sin(t)]); } };
    /* Bert and the bottle stand side by side on the floor. On a phone the floor comes up to meet
       them, and the address and links lie on it (--lift is how far up it comes). */
    const hb = heroBert.getBoundingClientRect(), from = page.getBoundingClientRect(), small = W <= 700, bertX = hb.left - from.left, feet = hb.bottom - from.top;
    const kb = small ? hb.width / 300 : Math.min(k, hb.width / 258), floor = small ? feet - 2 : cross[0] + 50 * k, slide = small ? 106 * kb : 0;      // there is less room on a phone, so the bottle slides back as it falls
    page.style.setProperty("--lift", (small ? cross[0] - feet + hb.height * 0.088 : 0) + "px");
    hero.style.setProperty("--mx", bertX + hb.width * 0.27 + "px"); hero.style.setProperty("--my", hb.top - from.top + hb.height * 0.17 + "px");      // where he is screaming from
    const bx = bertX + hb.width * 0.218 - 122 * kb;      // right by his foot
    const mouth = bx - 322 * kb + slide, lip = floor - 114 * kb;
    let turn = R;
    if (small) {      // out of the neck and straight down the side
      cross[0] = lip; turn = Math.max(8, mouth - left);
    } else {          // out of the neck, down on to the floor, then away
      const bendIn = Math.max(1, Math.min(420 * k, (mouth - left - R) * 0.96));
      for (let i = 0, n = 40; i < n; i++) { const t = i / n; seg.push([mouth - bendIn * t, lip + (cross[0] - lip) * t * t * (3 - 2 * t)]); }
      line(mouth - bendIn, cross[0], left + R, cross[0]);
    }
    arc(left + turn, cross[0] + turn, -Math.PI / 2, -Math.PI, turn);
    let x = left;
    const marks = [seg.length];                    // where each crossing starts and ends, for the floating Bert
    for (let i = 1; i < cross.length; i++) {
      const y = cross[i], to = x === left ? right : left;
      line(x, cross[i - 1] + (i > 1 ? R : turn), x, y - R);
      marks.push(seg.length);
      if (x === left) { arc(x + R, y - R, Math.PI, Math.PI / 2); line(x + R, y, to - R, y); arc(to - R, y + R, -Math.PI / 2, 0); }
      else { arc(x - R, y - R, 0, Math.PI / 2); line(x - R, y, to + R, y); arc(to + R, y + R, -Math.PI / 2, -Math.PI); }
      marks.push(seg.length);
      x = to;
    }
    line(x, cross.at(-1) + R, x, poolTop + hw);
    seg.push([x, poolTop + hw]);
    pts = seg; dist = [0];
    for (let i = 1; i < pts.length; i++) dist.push(dist[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    total = dist.at(-1);

    /* it leaves the neck thin and spreads out; its two banks swell and narrow a little, so it reads as liquid */
    const thin = Math.min(0.95, 35 * kb / hw), girth = d => { const t = Math.min(1, d / (430 * k)); return thin + (1 - thin) * t * t * (3 - 2 * t); };
    const wob = (d, s) => 1 + 0.055 * Math.sin(d / (97 * k) + s) + 0.04 * Math.sin(d / (41 * k) + s * 2.3);
    const off = (d, o, s) => { const [px, py, a] = spot(d), g = girth(d) * (s ? wob(d, s) : 1); return `${(px - Math.sin(a) * o * g).toFixed(1)} ${(py + Math.cos(a) * o * g).toFixed(1)}`; };
    const step = 12 * Math.max(k, 0.45);
    const run = (a, b, o, s = 0) => { const r = []; for (let d = a; d < b; d += step) r.push(off(d, o, s)); r.push(off(b, o, s)); return r; };
    /* one piece of ink from a to b, with a rounded nose if it is still running */
    piece = (a, b, nose) => {
      const tip = [];
      if (nose) {
        const [px, py, t] = spot(b), g = girth(b), reach = hw * g * 1.2 * Math.min(1, (b - a + 40 * k) / (150 * k));
        for (let j = 1; j < 12; j++) {
          const q = -Math.PI / 2 + Math.PI * j / 12, side = Math.sin(q) * hw * g * wob(b, q < 0 ? 1 : 2), fwd = Math.cos(q) * reach;
          tip.push(`${(px - Math.sin(t) * side + Math.cos(t) * fwd).toFixed(1)} ${(py + Math.cos(t) * side + Math.sin(t) * fwd).toFixed(1)}`);
        }
      }
      return `M${run(a, b, -hw, 1).concat(tip, run(a, b, hw, 2).reverse()).join("L")}z`;
    };
    cuts = [0, ...marks.map(m => dist[Math.min(m, dist.length - 1)]), total];
    let seed = 5; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    const drips = []; const falls = [], span = right - left - 2 * R, room = parseFloat(getComputedStyle(bends[1]).paddingTop) - hw;
    cross.forEach((y, i) => {
      const from = i ? left + R + 20 * k : left + R, wide = i ? span - 40 * k : 0, n = i ? (W < 700 ? 3 : 4 + (i % 2)) : 0;
      let far = [0, 0], own = "";
      for (let j = 0; j < n; j++) {
        const w = (17 + rnd() * 10) * k, dx = from + wide * (j + 0.2 + rnd() * 0.6) / n, l = Math.min((22 + rnd() * 66) * k, room - 62 * k), dy = y + hw - 10 * k;
        own += `<path style="animation-delay:${(j * 0.09).toFixed(2)}s" d="M${dx - w * 1.9} ${dy - 8 * k}C${dx - w} ${dy + 6 * k} ${dx - w} ${dy + 20 * k} ${dx - w} ${dy + l}a${w} ${w} 0 0 0 ${2 * w} 0C${dx + w} ${dy + 20 * k} ${dx + w} ${dy + 6 * k} ${dx + w * 1.9} ${dy - 8 * k}z"/>`;
        if (l > far[1]) far = [dx, l, dy + l];
      }
      if (i) falls.push(far);
      drips.push([2 * i, own]);             // each set belongs to the piece it hangs from
    });
    glints = [];
    marks.filter((m, i) => i % 2 === 0).forEach((m, i) => {
      const b = dist[Math.min(m, dist.length - 1)], o = hw * 0.6 * (i % 2 ? -1 : 1), a = Math.max(200 * k, b - 330 * k);
      const add = (p, q) => glints.push([q, `M${run(p, q, o).join("L")}`]);
      add(a, a + 300 * k); add(a + 345 * k, a + 372 * k);
      if (i < cross.length - 1) add(b + 420 * k, b + 520 * k);
    });
    const sw = Math.max(8, 23 * k);
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`); svg.setAttribute("width", W); svg.setAttribute("height", H); svg.style.height = H + "px";
    const parts = cuts.slice(1).map((to, i) => `<path data-p="${i}" d="${piece(Math.max(0, cuts[i] - 4), to, false)}"/>`).join("") + drips.map(([i, d]) => `<g class="drips" data-p="${i}">${d}</g>`).join("") + `<path class="running"/>`;
    svg.innerHTML = `<ellipse class="shade" fill="#4b1b9c" opacity=".3"/><ellipse cx="${bertX + hb.width * 0.6}" cy="${floor + 1}" rx="${hb.width * 0.5}" ry="${hb.width * 0.045}" fill="#4b1b9c" opacity=".3"/><ellipse class="cork-shade" fill="#4b1b9c" opacity="0"/><g class="under"></g><g stroke-linejoin="round"><g stroke="${RIM}" fill="${RIM}" stroke-width="${sw * 1.75}">${parts}</g><g stroke="${LINE}" fill="${LINE}" stroke-width="${sw}">${parts}</g><g fill="${INK}">${parts}</g></g><g fill="none" stroke="${SHINE}" stroke-width="${15 * k}" stroke-linecap="round" stroke-linejoin="round">${glints.map(g => `<path class="glint" d="${g[1]}"/>`).join("")}</g>${bottleArt}`;
    /* The bottle: tilt is 0 standing and 90 on its side. The ink inside it stays level, and the
       cork flies off to the left and lands where the ink is about to run over it. */
    const flask = $(".flask", svg), liquid = $(".liquid", flask), stopper = $(".cork", svg), shade = $(".shade", svg), corkShade = $(".cork-shade", svg);
    $(".under", svg).append(stopper);
    stand = a => {
      tilt = a;
      const t = a / 90, set = `translate(${bx + slide * t} ${floor}) scale(${kb}) rotate(${-a} -108 -4)`;
      flask.setAttribute("transform", set);
      liquid.setAttribute("transform", `rotate(${a} 0 -80) translate(0 ${-124 + 40 * t})`);
      shade.setAttribute("cx", bx + (slide - 168 * kb) * t); shade.setAttribute("cy", floor + 2 * kb);
      shade.setAttribute("rx", (124 + 26 * t) * kb); shade.setAttribute("ry", 13 * kb);
      if (cork <= 0) stopper.setAttribute("transform", set);
      else {
        const c = Math.min(cork, 1), up = Math.sin(c * Math.PI) * (small ? 210 : 120), cx = small ? bx - 190 * kb + (bertX - 3 - bx + 190 * kb) * c : bx - (190 + 330 * c) * kb;      // on a phone it lands behind the bottle, by his foot
        corkShade.setAttribute("cx", cx); corkShade.setAttribute("cy", floor + ((small ? 0 : 74) + 32) * kb);
        corkShade.setAttribute("rx", 36 * kb); corkShade.setAttribute("ry", 6 * kb); corkShade.setAttribute("opacity", 0.3 * c ** 3);
        stopper.setAttribute("transform", `translate(${cx} ${floor - (170 * (1 - c) + up - (small ? 0 : 74 * c)) * kb}) scale(${kb}) rotate(${-50 - 400 * c}) translate(0 245)`);
      }
    };
    stand(tilt);

    /* the surface of the pool: a long strip of waves that slides along by exactly one wave, for ever */
    const m = Math.max(k, 0.5), wl = 130 * m, wave = 2 * wl, deep = bather.offsetHeight, rise = 46 * m;
    const strip = (el, hi, lo, drop, seconds, paintWave) => {
      const w = Math.ceil(W / wave + 2) * wave;
      let d = `M${-wave} ${rise + drop}`;
      for (let wx = -wave, j = 0; wx < w; wx += wl, j++) d += `q${wl / 2} ${(j % 2 ? -hi : lo) * m} ${wl} 0`;
      const s = el.firstElementChild, tall = rise + deep;
      el.style.cssText = `top:${poolTop - rise}px;height:${tall}px;--wave:${wave}px;--t:${seconds}s`;
      s.setAttribute("width", w); s.setAttribute("height", tall); s.setAttribute("viewBox", `0 0 ${w} ${tall}`);
      s.innerHTML = paintWave(d, `${d}V${tall + 60}H${-wave}z`);
    };
    strip(back, 40, 34, 10 * m, 7, (d, full) => `<g stroke-linejoin="round"><path d="${full}" fill="${RIM}" stroke="${RIM}" stroke-width="${sw * 1.75}"/><path d="${full}" fill="${LINE}" stroke="${LINE}" stroke-width="${sw}"/><path d="${full}" fill="${INK}"/></g>`);
    strip(front, 26, 30, 44 * m, 9, (d, full) => `<path d="${full}" fill="${INK}"/><path d="${d}" fill="none" stroke="${SHINE}" stroke-width="${Math.max(4, 11 * k)}" stroke-dasharray="${wl * 1.1} ${wl * 0.9}" stroke-linecap="round"/>`);
    /* where the ink pours in, there is no line across it */
    spout.style.cssText = `left:${x - hw * 0.93}px;top:${poolTop - rise * 1.4}px;width:${hw * 1.86}px;height:${rise * 3}px`;
    /* drops */
    drops.forEach(d => d.remove());
    drops = falls.map((f, i) => { const d = document.createElement("i"); d.className = "drop"; d.hidden = true; d.style.cssText = `left:${f[0] - hw * 0.15}px;top:${f[2] - 4 * k}px;--far:${Math.max(30, room - f[1] + 10 * k)}px;animation-delay:${(i * 0.83).toFixed(2)}s`; page.append(d); return d; });

    /* where the floating Bert should be for each height on the page: he crosses over
       while the crossing passes the middle of the screen */
    const pad = Math.min(innerHeight * 0.3, 300);
    stops = [[cross[0] - 40, Math.min(90 * k, total)], [cross[0] + turn * 0.9, dist[marks[0]]]];
    for (let i = 1; i < cross.length; i++) stops.push([cross[i] - pad, dist[marks[2 * i - 1]]], [cross[i] + pad, dist[Math.min(marks[2 * i], dist.length - 1)]]);
    stops.push([Math.max(poolTop, stops.at(-1)[0] + 60), total]);
    startAt = dist[marks[0]] - turn * 0.35;
    /* and where the front of the ink should be: the same, but further down the screen */
    lead = [[cross[0], Math.min(cuts[1] + 160 * k, total)]];
    for (let i = 1; i < cross.length; i++) lead.push([cross[i] - 130, dist[marks[2 * i - 1]]], [cross[i] + 130, dist[Math.min(marks[2 * i], dist.length - 1)]]);
    lead.push([Math.max(poolTop, lead.at(-1)[0] + 60), total]);
    if (calm.matches) { tipped = true; cork = 1; stand(90); }   // no animation wanted: show it already spilled
    reached = calm.matches ? total : was * total;
    shown = -1;
    reveal();
    aim(true);
  };
  const along = (table, y) => {
    let i = 1; while (i < table.length - 1 && table[i][0] < y) i++;
    const [y1, d1] = table[i - 1], [y2, d2] = table[i];
    return d1 + (d2 - d1) * Math.min(1, Math.max(0, (y - y1) / (y2 - y1 || 1)));
  };

  /* ---------- Ink frames round Bertdropper and Bert Bot ---------- */
  const dipped = () => $$(".tool").forEach((tool, which) => {
    const w = tool.clientWidth, h = tool.clientHeight;
    const t = Math.min(27, Math.max(15, innerWidth * 0.019)), r = Math.min(54, Math.max(32, innerWidth * 0.042)), x0 = -t, y0 = -t, x1 = w + t, y1 = h + t, line = [];
    /* walk round a rounded box, letting the edge swell in and out */
    const put = (x, y, nx, ny, d) => { const s = (Math.sin(d / 61 + which * 2) + 0.7 * Math.sin(d / 27 + which)) * t * 0.13; line.push(`${(x + nx * s).toFixed(1)} ${(y + ny * s).toFixed(1)}`); };
    let d = 0;
    const side = (ax, ay, bx, by, nx, ny) => { const n = Math.ceil(Math.hypot(bx - ax, by - ay) / 11), l = Math.hypot(bx - ax, by - ay) / n; for (let i = 0; i < n; i++, d += l) put(ax + (bx - ax) * i / n, ay + (by - ay) * i / n, nx, ny, d); };
    const bend = (cx, cy, a) => { for (let i = 0; i < 9; i++, d += r * Math.PI / 18) { const q = a + Math.PI / 2 * i / 9; put(cx + r * Math.cos(q), cy + r * Math.sin(q), Math.cos(q), Math.sin(q), d); } };
    side(x0 + r, y0, x1 - r, y0, 0, -1); bend(x1 - r, y0 + r, -Math.PI / 2); side(x1, y0 + r, x1, y1 - r, 1, 0); bend(x1 - r, y1 - r, 0);
    side(x1 - r, y1, x0 + r, y1, 0, 1); bend(x0 + r, y1 - r, Math.PI / 2); side(x0, y1 - r, x0, y0 + r, -1, 0); bend(x0 + r, y0 + r, Math.PI);
    const body = `M${line.join("L")}z`;
    const drips = (which ? [[0.16, 30, 0.42], [0.55, 52, 0.55], [0.66, 24, 0.38], [0.87, 38, 0.46]] : [[0.12, 40, 0.48], [0.23, 22, 0.38], [0.44, 34, 0.44], [0.8, 56, 0.56]]).map(([at, long, fat]) => {
      const x = x0 + (x1 - x0) * at, g = t * fat, l = long * t / 27, y = y1 - t * 0.35;
      return `M${x - g * 1.9} ${y}C${x - g} ${y + t * 0.3} ${x - g} ${y + t * 0.5} ${x - g} ${y + t * 0.4 + l}a${g} ${g} 0 0 0 ${2 * g} 0C${x + g} ${y + t * 0.5} ${x + g} ${y + t * 0.3} ${x + g * 1.9} ${y}z`;
    }).join("");
    const both = `<path d="${body}"/><path d="${drips}"/>`, svg = $(".frame", tool), arc = (a, b, k) => { const p = []; for (let i = 0; i <= 10; i++) { const q = a + (b - a) * i / 10; p.push(`${(x0 + r + (r - t * 0.42) * Math.cos(q)).toFixed(1)} ${(y0 + r + (r - t * 0.42) * Math.sin(q)).toFixed(1)}`); } return "M" + p.join("L") + k; };
    svg.setAttribute("width", w); svg.setAttribute("height", h);
    svg.innerHTML = `<g stroke-linejoin="round"><g fill="${RIM}" stroke="${RIM}" stroke-width="19">${both}</g><g fill="${LINE}" stroke="${LINE}" stroke-width="10">${both}</g><g fill="${INK}">${both}</g></g><g fill="none" stroke="${SHINE}" stroke-width="${t * 0.2}" stroke-linecap="round"><path d="${arc(Math.PI * 1.04, Math.PI * 1.46, `L${x0 + r + w * 0.16} ${y0 + t * 0.42}`)}"/><path d="M${x0 + r + w * 0.2} ${y0 + t * 0.42}h${t * 0.5}"/><path d="M${x1 - t * 0.42} ${y1 - r - h * 0.2}v${h * 0.11}"/></g>`;
  });

  /* ---------- Theatre lights round the video ----------
     A frame with as many bulbs as fit, evenly spaced. They chase while the video waits, and go steady and dim once it plays. */
  const lights = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  lights.setAttribute("class", "marquee"); lights.setAttribute("aria-hidden", "true"); $(".screen").append(lights);
  const marquee = () => {
    const box = $(".screen"), w = box.clientWidth, h = film.clientHeight, t = Math.min(38, Math.max(17, innerWidth * 0.0225));
    const rounded = (at, r) => { const g = at - t * 0.1; return `M${-g + r} ${-g}H${w + g - r}a${r} ${r} 0 0 1 ${r} ${r}V${h + g - r}a${r} ${r} 0 0 1 ${-r} ${r}H${-g + r}a${r} ${r} 0 0 1 ${-r} ${-r}V${-g + r}a${r} ${r} 0 0 1 ${r} ${-r}z`; };
    const lap = t * 0.12, outer = rounded(t, t * 0.95), hole = rounded(-lap, t * 0.42), ring = `${outer}${hole}`;      // it sits a hair over the edge of the picture
    lights.setAttribute("width", w); lights.setAttribute("height", h);
    lights.innerHTML = `<path d="${outer}" fill="none" stroke="${RIM}" stroke-width="${t * 0.62}"/><path d="${ring}" fill="${LINE}" fill-rule="evenodd" stroke="${LINE}" stroke-width="${t * 0.3}"/><path d="${ring}" fill="#5a12c4" fill-rule="evenodd"/><path d="${rounded(t * 0.86, t * 0.84)}${rounded(t * 0.66, t * 0.68)}" fill="${INK}" fill-rule="evenodd"/><path d="${rounded(t * 0.18, t * 0.46)}${rounded(0, t * 0.4)}" fill="${INK}" fill-rule="evenodd"/><path class="track" d="${rounded(t * 0.42, t * 0.62)}" fill="none"/>`;
    const track = $(".track", lights), long = track.getTotalLength(), n = 2 * Math.round(long / (t * 1.62) / 2), r = t * 0.235;
    let bulbs = "";
    for (let i = 0; i < n; i++) {
      const { x, y } = track.getPointAtLength((i + 0.5) * long / n), at = `cx="${x.toFixed(1)}" cy="${y.toFixed(1)}"`;
      bulbs += `<g class="bulb${i % 2 ? " odd" : ""}"><circle ${at} r="${(r * 1.34).toFixed(1)}" fill="${LINE}"/><circle ${at} r="${r.toFixed(1)}" fill="#b98aff"/><g class="on"><circle ${at} r="${(r * 2.1).toFixed(1)}" fill="#fff2b8" opacity=".34"/><circle ${at} r="${r.toFixed(1)}" fill="#fff0a8"/><circle cx="${(x - r * 0.3).toFixed(1)}" cy="${(y - r * 0.32).toFixed(1)}" r="${(r * 0.36).toFixed(1)}" fill="#fff"/></g></g>`;
    }
    lights.insertAdjacentHTML("beforeend", bulbs);
  };

  /* ---------- Knock it over and let it run ---------- */
  let shown = -1, pouring = 0, lastPour = 0;
  const reveal = () => {
    let now = 0; while (now < cuts.length - 1 && reached >= cuts[now + 1] - 0.5) now++;
    if (now !== shown) {
      const first = shown < 0;
      shown = now;
      for (const e of $$("[data-p]", svg)) { const on = +e.dataset.p < now; if (on && first) e.classList.add("still"); e.style.display = on ? "" : "none"; }
      drops.forEach((d, i) => { d.hidden = 2 * (i + 1) >= now; });
    }
    const live = now < cuts.length - 1 && reached > 1, d = live ? piece(Math.max(0, cuts[now] - 4), reached, true) : "";
    for (const e of $$(".running", svg)) e.setAttribute("d", d);
    $$(".glint", svg).forEach((e, i) => e.classList.toggle("lit", glints[i][0] < reached - hw));
    spout.hidden = reached < total - 1;
  };
  const goal = () => {
    if (!tipped) return 0;
    if (calm.matches) return total;
    const top = -page.getBoundingClientRect().top;
    if (top > lead[0][0] && along(lead, top - 150) > reached) reached = along(lead, top - 150);   // jumped ahead: catch up out of sight
    return Math.max(reached, along(lead, top + innerHeight * 0.88));
  };
  const pour = t => {
    pouring = 0;
    const dt = Math.min(0.05, (t - lastPour) / 1000 || 0.016), to = goal(), gap = to - reached;
    lastPour = t;
    if (gap > 0) reached = Math.min(to, reached + dt * Math.min(5200, Math.max(620 * Math.max(0.6, hw / 92), gap * 2.4)));
    reveal();
    if (goal() - reached > 0.5) pouring = requestAnimationFrame(pour);
    aim();
  };
  const runInk = () => { if (tipped && !pouring && goal() - reached > 0.5) { lastPour = performance.now(); pouring = requestAnimationFrame(pour); } };
  const knock = () => {
    if (tipped || !stand) return;
    if (calm.matches) { tipped = true; cork = 1; stand(90); reached = total; reveal(); aim(true); return; }
    const kick = $(".hero .bert");
    const t0 = performance.now() + 620;
    kick.style.transformOrigin = "78% 97%";
    kick.animate([
      { transform: "none", easing: "ease-in-out" },
      { transform: "rotate(-7deg)", offset: 0.42, easing: "cubic-bezier(.6,0,1,.7)" },              // winds up
      { transform: "rotate(9deg) translateX(-3%)", offset: 0.56, easing: "ease-out" },                // boots it
      { transform: "rotate(-3deg)", offset: 0.8, easing: "ease-in-out" }, { transform: "none" }], { duration: 1200 });
    const fall = t => {
      const p = (t - t0) / 560;
      if (p < 0) return requestAnimationFrame(fall);
      const q = p - 1;
      cork = Math.max(0, (p - 0.5) * 1.15);
      stand(p < 1 ? 90 * (0.12 * Math.sqrt(p) + 0.88 * p ** 2.6) : q < 0.5 ? 90 - 11 * Math.sin(q / 0.5 * Math.PI) : q < 0.85 ? 90 - 4 * Math.sin((q - 0.5) / 0.35 * Math.PI) : 90);
      if (p >= 0.94 && !tipped) { tipped = true; runInk(); }
      if (q < 0.95) requestAnimationFrame(fall);
    };
    requestAnimationFrame(fall);
  };
  new IntersectionObserver((es, io) => {
    if (es.at(-1).isIntersecting) { io.disconnect(); setTimeout(knock, 1300); }
  }, { rootMargin: "0px 0px 60px 0px" }).observe($(".floor"));
  addEventListener("scroll", () => { if (!tipped && page.getBoundingClientRect().top < -(bends[0].offsetTop - innerHeight * 0.35)) { if (page.getBoundingClientRect().top < -bends[0].offsetTop) { tipped = true; cork = 1; stand?.(90); } else knock(); } runInk(); }, { passive: true });

  /* ---------- Bert floats down it as you scroll ---------- */
  let want = 0, now = -1, floating = 0, bob = 0;
  const place = () => {
    const [x, y, a] = spot(now), w = rafter.offsetWidth, h = rafter.offsetHeight, sway = calm.matches ? 0 : Math.sin(bob) * 0.09;
    rafter.style.transform = `translate(${x - w / 2}px, ${y - h / 2}px) rotate(${a - Math.PI / 2 + sway}rad)`;
  };
  const drift = () => {
    floating = 0;
    const gap = want - now;
    now += Math.abs(gap) < 0.5 ? gap : gap * 0.11;
    bob += 0.05;
    place();
    if (Math.abs(want - now) > 0.5) floating = requestAnimationFrame(drift);
  };
  const aim = jump => {
    if (!stops.length) return;
    const y = innerHeight * 0.52 - page.getBoundingClientRect().top;
    /* he pops up out of the ink once it has rounded the first bend */
    want = Math.max(startAt, Math.min(along(stops, y), reached - hw * 1.9));
    const on = reached > startAt + hw * 2.4 && y > stops[0][0] + hw * 0.6 && want < total - hw * 2.4;
    if (on !== rafter.classList.contains("on")) {
      rafter.classList.toggle("on", on);
      if (on && jump !== true) { now = want; const [px, py] = spot(want); splashAt(px, py, rafter.offsetWidth, 7); }
    }
    if (now < 0 || jump === true || calm.matches) { now = want; place(); }
    else if (!floating) floating = requestAnimationFrame(drift);
  };
  /* ---------- Back to the top ----------
     Turns up once you are past the video, so it never sits on the player's buttons. Bert gets yeeted up there with you. */
  const toTop = $(".to-top"), past = $(".story");
  const offerTop = () => toTop.classList.toggle("on", past.getBoundingClientRect().top < innerHeight * 0.2);
  addEventListener("scroll", offerTop, { passive: true }); addEventListener("resize", offerTop); offerTop();
  toTop.addEventListener("click", () => {
    if (!calm.matches) {
      const b = toTop.getBoundingClientRect(), up = heroImg.cloneNode(), w = b.width * 0.9, h = w * 948 / 372;
      up.className = "yeeted"; up.removeAttribute("style"); up.alt = "";
      up.style.cssText = `width:${w}px;height:${h}px;left:${b.left + b.width / 2 - w / 2}px;top:${b.top - h * 0.3}px`;
      document.body.append(up);
      const far = b.top + h;
      up.animate([
        { transform: "translate(0, 0) rotate(0) scale(1.15, .6)", easing: "cubic-bezier(.2, .8, .4, 1)" },
        { transform: `translate(${-w * 0.6}px, ${-far * 0.45}px) rotate(-200deg) scale(1)`, offset: 0.4, easing: "cubic-bezier(.5, 0, .9, .6)" },
        { transform: `translate(${-w * 1.5}px, ${-far - h}px) rotate(-560deg) scale(1)` }
      ], { duration: 950 }).onfinish = () => up.remove();
    }
    scrollTo({ top: 0, behavior: calm.matches ? "auto" : "smooth" });
    $(".top a").focus({ preventScroll: true });
  });

  /* ---------- Splash ---------- */
  const splash = () => { const b = bather.getBoundingClientRect(), p = page.getBoundingClientRect(); splashAt(b.left - p.left + b.width / 2, topOf(pool) + 14, b.width, 11, true); };
  const splashAt = (cx, cy, w, many, rings) => {
    if (calm.matches) return;
    for (let i = 0; i < many; i++) {
      const e = document.createElement("i"), size = w * (0.05 + Math.random() * 0.08), side = i % 2 ? 1 : -1, dx = side * w * (0.25 + Math.random() * 0.75), up = w * (0.45 + Math.random() * 0.8);
      e.className = "splash";
      e.style.cssText = `width:${size}px;height:${size}px`;
      page.append(e);
      const from = cx + side * w * 0.22;
      e.animate([
        { transform: `translate(${from}px, ${cy}px) scale(.5)`, easing: "cubic-bezier(.2,.7,.5,1)" },
        { transform: `translate(${from + dx * 0.55}px, ${cy - up}px) scale(1)`, easing: "cubic-bezier(.5,0,.9,.5)" },
        { transform: `translate(${from + dx}px, ${cy + 10}px) scale(.8)` }
      ], { duration: 720 + Math.random() * 380 }).onfinish = () => e.remove();
    }
    for (let i = 0; rings && i < 3; i++) {
      const e = document.createElement("i");
      e.className = "ripple";
      e.style.cssText = `width:${w}px;height:${w * 0.2}px;opacity:0`;
      page.append(e);
      const mid = `translate(${cx - w / 2}px, ${cy + w * 0.02}px)`;
      e.animate([{ transform: `${mid} scale(.7)`, opacity: 1 }, { transform: `${mid} scale(2.1)`, opacity: 0 }], { duration: 1500, delay: i * 260, easing: "ease-out" }).onfinish = () => e.remove();
    }
  };
  addEventListener("scroll", aim, { passive: true });
  let later = 0, lastH = 0, lastW = 0;
  new ResizeObserver(() => {
    if (page.offsetHeight === lastH && page.clientWidth === lastW) return;
    clearTimeout(later);
    later = setTimeout(() => { lastH = page.offsetHeight; lastW = page.clientWidth; flow(); }, 60);
  }).observe(page);
  flow();
  document.fonts?.ready.then(flow);
})();
