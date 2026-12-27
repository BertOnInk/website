(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia("(prefers-reduced-motion: reduce)");

  const TOKEN = "0x62c99FAc20B33b5423fdf9226179e973A8353e36";
  const PAIR = "0xbe5f0cdf57fc2f9186a3187e59dedb1b7a02476b";
  const BURN = "000000000000000000000000000000000000dead";
  const INK_RPC = "https://rpc-gel.inkonchain.com";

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
     One spring drives both Bert's squash and the depth of the rainbow behind the wordmark. */
  const bert = $(".bert"), bertImg = $("img", bert);
  const layers = $$(".hero .wordmark [data-layer]");
  let x = 0, v = 0, held = false, raf = 0, last = 0, pressedAt = 0, audio;

  const draw = () => {
    bertImg.style.transform = `scale(${1 + x * 0.13}, ${1 - x * 0.22})`;
    const depth = x > 0 ? 1 - x * 0.85 : 1 - x * 2.4;
    for (const l of layers) {
      const n = +l.dataset.layer * depth;
      l.setAttribute("transform", `translate(${(n * 30.4).toFixed(1)} ${(n * -30.4).toFixed(1)})`);
    }
  };
  const tick = now => {
    let dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    for (; dt > 0; dt -= 0.004) {
      const h = Math.min(dt, 0.004);
      v += (-(held ? 420 : 300) * (x - (held ? 1 : 0)) - (held ? 34 : 7.5) * v) * h;
      x += v * h;
    }
    if (!held && Math.abs(x) < 0.002 && Math.abs(v) < 0.02) { x = v = 0; raf = 0; draw(); return; }
    draw();
    raf = requestAnimationFrame(tick);
  };
  const wake = () => { if (!raf && !calm.matches) { last = performance.now(); raf = requestAnimationFrame(tick); } };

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
  const press = () => { if (held) return; held = true; pressedAt = performance.now(); wake(); };
  const release = quiet => {
    if (!held) return;
    held = false;
    bert.classList.add("squeezed");
    if (!quiet) squeak((performance.now() - pressedAt) / 1000);
    wake();
  };
  bert.addEventListener("pointerdown", e => { if (e.button === 0) press(); });
  addEventListener("pointerup", () => release(false));
  addEventListener("pointercancel", () => release(true));
  bert.addEventListener("contextmenu", e => { if (held) e.preventDefault(); });
  bert.addEventListener("keydown", e => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); press(); } });
  bert.addEventListener("keyup", e => { if (e.key === " " || e.key === "Enter") release(false); });
  bert.addEventListener("blur", () => release(true));
  bert.addEventListener("click", e => { if (e.detail === 0 && !held) { press(); setTimeout(release, 160); } }); // screen readers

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
      stats.hidden = false;
    } catch { /* leave the strip as it is; it stays hidden if it never loaded */ }
  };
  const loadBurn = async () => {
    try {
      const r = await fetch(INK_RPC, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "eth_call", params: [{ to: TOKEN, data: "0x70a08231" + BURN.padStart(64, "0") }, "latest"] })
      });
      const whole = BigInt((await r.json()).result) / 10n ** 18n;
      $("[data-burned]").textContent = whole.toLocaleString("en-US") + " BERT";
      $(".burn").hidden = false;
    } catch { /* stays hidden */ }
  };
  loadStats(); loadBurn();
  setInterval(() => { if (!document.hidden) loadStats(); }, 60000);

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
  const fold = $(".fold"), roomy = matchMedia("(min-width: 901px)");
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

  /* ---------- Mailchimp sign-up, answered on the page ---------- */
  const form = $(".signup"), line = $(".msg-line");
  form.addEventListener("submit", e => {
    e.preventDefault();
    if ($(".hp input", form).value) return;
    const btn = $("button", form), cb = "mc" + Date.now(), s = document.createElement("script");
    const done = text => { line.textContent = text; btn.disabled = false; delete window[cb]; s.remove(); clearTimeout(timer); };
    const failed = "That didn't reach Mailchimp. Check your connection and any ad blocker, then try again.";
    const timer = setTimeout(() => done(failed), 10000);
    window[cb] = r => {
      if (r.result === "success") { form.reset(); return done("You're in. If a confirmation email arrives, open it to finish."); }
      const plain = new DOMParser().parseFromString(String(r.msg), "text/html").body.textContent.replace(/^\d+ - /, "");
      done(plain);
    };
    s.onerror = () => done(failed);
    btn.disabled = true;
    line.textContent = "Signing you up\u2026";
    s.src = form.action.replace("/post?", "/post-json?") + "&" + new URLSearchParams({ EMAIL: form.EMAIL.value, c: cb });
    document.head.append(s);
  });
})();
