(() => {
  "use strict";
  const S = window.SITE || {};
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = t => String(t ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
    const lerp = (a, b, t) => a + (b - a) * t;
  const ease = t => 1 - Math.pow(1 - t, 3);
  const root = document.documentElement;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
  if (reduce) root.classList.add("reduce");

  const ytId = id => encodeURIComponent(String(id).trim());
  const ytThumb = id => `https://i.ytimg.com/vi/${ytId(id)}/hqdefault.jpg`;
  const ratioOf = r => { const [w, h] = String(r || "16:9").split(":").map(Number); return w > 0 && h > 0 ? [w, h] : [16, 9]; };

  requestAnimationFrame(() => root.classList.add("ready"));

  /* ================= Showreel ================= */
  const reel = S.showreel || {};
  const heroMedia = $("#heroMedia");
  if (reel.video) {
    heroMedia.innerHTML = `<video src="${esc(reel.video)}" ${reel.poster ? `poster="${esc(reel.poster)}"` : ""} muted loop playsinline autoplay preload="metadata"></video>`;
  } else if (reel.youtube) {
    const id = ytId(reel.youtube);
    heroMedia.innerHTML = `<img src="${ytThumb(reel.youtube)}" alt="" loading="eager"><iframe src="https://www.youtube-nocookie.com/embed/${id}?autoplay=1&mute=1&loop=1&playlist=${id}&controls=0&modestbranding=1&playsinline=1&rel=0" title="Showreel preview" allow="autoplay; encrypted-media" tabindex="-1" aria-hidden="true"></iframe>`;
  }

  /* ================= Work ================= */
  const items = Array.isArray(S.work) ? S.work : [];
  const cats = ["All", ...(S.categories || [...new Set(items.map(i => i.category))])];
  const tints = ["rgba(199,255,61,.16)", "rgba(199,255,61,.08)", "rgba(244,243,239,.08)", "rgba(199,255,61,.12)", "rgba(244,243,239,.05)"];
  const grid = $("#workGrid"), filters = $("#filters");
  let active = "All";

  filters.innerHTML = cats.map(c => {
    const n = c === "All" ? items.length : items.filter(i => i.category === c).length;
    return `<button class="filter" role="tab" type="button" aria-selected="${c === active}" data-cat="${esc(c)}">${esc(c)}<sup>${n}</sup></button>`;
  }).join("");

  grid.innerHTML = items.map((it, i) => {
    const [w, h] = ratioOf(it.ratio);
    const poster = it.poster || it.image || (it.youtube ? ytThumb(it.youtube) : "");
    const isVideo = !!(it.video || it.youtube);
    const tint = tints[i % tints.length];
    const media = poster
      ? `<img src="${esc(poster)}" alt="${esc(it.title)}" loading="lazy" decoding="async" draggable="false">`
      : `<div class="work-ph" style="--gc:${tint};--gx:${20 + (i * 23) % 60}%;--gy:${15 + (i * 37) % 60}%"><b>${esc(it.category)}</b></div>`;
    const hover = it.video ? `<video data-src="${esc(it.video)}" muted loop playsinline preload="none"></video>` : "";
    const label = isVideo || !it.image ? "Play" : "View";
    return `<button class="work" type="button" data-i="${i}" data-cat="${esc(it.category)}" style="--r:${w / h}" aria-label="${label} ${esc(it.title)}">
      <div class="work-media">
        ${media}${hover}
        <span class="work-n">${String(i + 1).padStart(2, "0")}</span>
        ${it.length ? `<span class="work-len">${esc(it.length)}</span>` : ""}
        ${it.image && !isVideo ? "" : `<span class="work-play" aria-hidden="true"></span>`}
      </div>
      <div class="work-info"><h3>${esc(it.title)}</h3><p>${esc(it.client || "")} <span>· ${esc(it.category)}</span></p></div>
    </button>`;
  }).join("");

  filters.addEventListener("click", e => {
    const b = e.target.closest(".filter"); if (!b) return;
    active = b.dataset.cat;
    $$(".filter", filters).forEach(f => f.setAttribute("aria-selected", f === b));
    $$(".work", grid).forEach(w => {
      const show = active === "All" || w.dataset.cat === active;
      w.classList.toggle("out", !show);
    });
    layoutWork();
    if (mode === "pin") { const top = workSec.offsetTop; if (scrollY > top) scrollTo({ top, behavior: "smooth" }); }
    else grid.scrollTo({ left: 0, behavior: "smooth" });
  });

  /* horizontal reel: pinned on desktop, swipe on touch */
  const workSec = $("#work"), viewport = $(".work-viewport"), bar = $("#workBar"), count = $("#workCount");
  let mode = "swipe", dist = 0;
  const pinMQ = matchMedia("(min-width: 861px) and (hover: hover) and (pointer: fine)");
  const visibleCards = () => $$(".work:not(.out)", grid);
  function layoutWork() {
    mode = pinMQ.matches && !reduce ? "pin" : "swipe";
    root.classList.toggle("work-pinned", mode === "pin");
    grid.style.transform = "";
    if (mode === "pin") {
      dist = Math.max(0, grid.scrollWidth - viewport.clientWidth);
      workSec.style.height = `${innerHeight + dist}px`;
    } else { dist = 0; workSec.style.height = ""; }
    updWork();
  }
  function workProgress() {
    if (mode === "pin") return dist ? clamp((scrollY - workSec.offsetTop) / dist, 0, 1) : 0;
    const m = grid.scrollWidth - grid.clientWidth; return m > 0 ? grid.scrollLeft / m : 0;
  }
  function updWork() {
    const p = workProgress();
    if (mode === "pin") grid.style.transform = `translate3d(${(-p * dist).toFixed(1)}px,0,0)`;
    bar.style.transform = `scaleX(${Math.max(p, .02)})`;
    const n = visibleCards().length;
    count.textContent = `${String(n ? Math.round(p * (n - 1)) + 1 : 0).padStart(2, "0")} / ${String(n).padStart(2, "0")}`;
  }
  function stepWork(d) {
    const c = visibleCards()[0]; const px = (c ? c.offsetWidth : 400) + 20;
    if (mode === "pin") scrollBy({ top: d * px, behavior: "smooth" });
    else grid.scrollBy({ left: d * px, behavior: "smooth" });
  }
  $("#workPrev").addEventListener("click", () => stepWork(-1));
  $("#workNext").addEventListener("click", () => stepWork(1));
  grid.addEventListener("scroll", () => { if (mode === "swipe") updWork(); }, { passive: true });
  pinMQ.addEventListener?.("change", layoutWork);
  addEventListener("resize", layoutWork);
  addEventListener("load", layoutWork);
  layoutWork();

  // hover previews for uploaded mp4s
  if (fine) {
    grid.addEventListener("pointerover", e => {
      const v = e.target.closest(".work")?.querySelector("video"); if (!v) return;
      if (!v.src) v.src = v.dataset.src;
      v.play().then(() => v.classList.add("playing")).catch(() => {});
    });
    grid.addEventListener("pointerout", e => {
      const w = e.target.closest(".work"); if (!w || w.contains(e.relatedTarget)) return;
      const v = w.querySelector("video"); if (v) { v.pause(); v.classList.remove("playing"); }
    });
  }

  /* ================= Player ================= */
  const dlg = $("#player"), stage = $("#playerStage");
  let list = [], idx = 0, lastFocus = null;

  function render() {
    const it = list[idx];
    const [w, h] = ratioOf(it.ratio);
    $("#playerTitle").textContent = it.title + (it.client ? " — " + it.client : "");
    $("#playerCount").textContent = `${String(idx + 1).padStart(2, "0")} / ${String(list.length).padStart(2, "0")}`;
    let inner;
    if (it.video) inner = `<video src="${esc(it.video)}" ${it.poster ? `poster="${esc(it.poster)}"` : ""} controls autoplay playsinline></video>`;
    else if (it.youtube) inner = `<iframe src="https://www.youtube-nocookie.com/embed/${ytId(it.youtube)}?autoplay=1&rel=0&modestbranding=1" title="${esc(it.title)}" allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowfullscreen></iframe>`;
    else if (it.image) inner = `<img src="${esc(it.image)}" alt="${esc(it.title)}">`;
    else inner = `<div class="player-empty"><b>${esc(it.title)}</b>Video coming soon</div>`;
    stage.innerHTML = `<div class="pbox" style="--ratio:${w}/${h};--r:${w / h}">${inner}</div>`;
    const multi = list.length > 1;
    $("#playerPrev").hidden = !multi; $("#playerNext").hidden = !multi;
  }
  function openPlayer(arr, i) {
    list = arr; idx = i; lastFocus = document.activeElement;
    render(); dlg.showModal(); document.body.classList.add("locked");
  }
  const step = d => { idx = (idx + d + list.length) % list.length; render(); };
  $("#playerPrev").addEventListener("click", () => step(-1));
  $("#playerNext").addEventListener("click", () => step(1));
  $("#playerClose").addEventListener("click", () => dlg.close());
  dlg.addEventListener("click", e => { if (e.target === dlg || e.target === stage) dlg.close(); });
  dlg.addEventListener("keydown", e => {
    if (e.key === "ArrowRight" && list.length > 1) step(1);
    if (e.key === "ArrowLeft" && list.length > 1) step(-1);
  });
  dlg.addEventListener("close", () => { stage.innerHTML = ""; document.body.classList.remove("locked"); lastFocus?.focus?.(); });

  grid.addEventListener("click", e => {
    const card = e.target.closest(".work"); if (!card) return;
    const visible = $$(".work:not(.out)", grid).map(w => items[+w.dataset.i]);
    openPlayer(visible, visible.indexOf(items[+card.dataset.i]));
  });
  $("#reelPlay").addEventListener("click", () => openPlayer([{ title: "Showreel", client: "Ali Hassan", ratio: "16:9", ...reel }], 0));

  /* ================= Reviews ================= */
  const rv = $("#reviews");
  if (Array.isArray(S.reviews) && S.reviews.length) {
    rv.innerHTML = S.reviews.map(r => `<blockquote class="review reveal"><div class="review-stars" aria-label="5 stars">★★★★★</div><p>“${esc(r.text)}”</p><cite>${esc(r.name)}${r.country ? " · " + esc(r.country) : ""}</cite></blockquote>`).join("");
  }

  /* ================= Contact ================= */
  const C = S.contact || {};
  if (C.email) {
    const b = $("#emailBtn"); b.hidden = false; $("#emailText").textContent = C.email;
    b.addEventListener("click", async () => {
      try { await navigator.clipboard.writeText(C.email); $("#emailAct").textContent = "Copied ✓"; }
      catch { location.href = "mailto:" + C.email; return; }
      setTimeout(() => ($("#emailAct").textContent = "Copy"), 1800);
    });
  }
  if (C.whatsapp) {
    const d = String(C.whatsapp).replace(/\D/g, "");
    const a = $("#waBtn"); a.hidden = false;
    a.href = `https://wa.me/${d}?text=${encodeURIComponent("Hi Ali, I'd like to discuss a video project.")}`;
    $("#waText").textContent = "+" + d;
  }

  const form = $("#contactForm"), status = $("#formStatus");
  $("#w3fKey").value = C.web3formsKey || "";
  const say = (msg, err) => { status.textContent = msg; status.classList.toggle("err", !!err); };
  form.addEventListener("submit", async e => {
    e.preventDefault();
    let ok = true;
    $$(".field", form).forEach(f => {
      const el = f.querySelector("input,textarea");
      const bad = !el.value.trim() || (el.type === "email" && !/^\S+@\S+\.\S+$/.test(el.value));
      f.classList.toggle("invalid", bad); if (bad && ok) { el.focus(); ok = false; }
    });
    if (!ok) return say("Please fill in your name, a valid email and a short message.", true);
    const d = new FormData(form);
    if (!C.web3formsKey) {
      if (C.email) {
        location.href = `mailto:${C.email}?subject=${encodeURIComponent("Project: " + d.get("service"))}&body=${encodeURIComponent(`${d.get("message")}\n\n— ${d.get("name")} (${d.get("email")})`)}`;
        return say("Opening your email app…");
      }
      return say("The form isn't connected yet. Please message me on Fiverr for now.", true);
    }
    const btn = form.querySelector("button[type=submit]"); btn.disabled = true; say("Sending…");
    try {
      const res = await fetch(form.action, { method: "POST", body: d, headers: { Accept: "application/json" } });
      const j = await res.json();
      if (j.success) { form.reset(); say("Thanks! I'll reply within a day."); }
      else say("Something went wrong. Please try WhatsApp or Fiverr.", true);
    } catch { say("Network error. Please try WhatsApp or Fiverr.", true); }
    btn.disabled = false;
  });

  /* ================= Reveal + counters ================= */
  const countUp = el => {
    const target = +el.dataset.count, t0 = performance.now(), dur = 1400;
    const f = now => { const p = clamp((now - t0) / dur, 0, 1); el.textContent = Math.round(target * ease(p)); if (p < 1) requestAnimationFrame(f); };
    requestAnimationFrame(f);
  };
  if ("IntersectionObserver" in window && !reduce) {
    const io = new IntersectionObserver(es => es.forEach(en => {
      if (!en.isIntersecting) return;
      const el = en.target;
      const sibs = [...el.parentElement.children].filter(c => c.classList.contains("reveal"));
      el.style.transitionDelay = `${Math.min(sibs.indexOf(el), 6) * 70}ms`;
      el.classList.add("in");
      el.querySelectorAll("[data-count]").forEach(countUp);
      io.unobserve(el);
    }), { rootMargin: "0px 0px -8% 0px", threshold: .08 });
    $$(".reveal").forEach(el => io.observe(el));
  } else {
    $$(".reveal").forEach(el => el.classList.add("in"));
    $$("[data-count]").forEach(el => (el.textContent = el.dataset.count));
  }

  /* ================= Nav ================= */
  const nav = $("#nav"), menuBtn = $("#menuBtn"), menu = $("#mobileMenu");
  const toggleMenu = open => {
    menuBtn.setAttribute("aria-expanded", open); menu.hidden = !open;
    menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    document.body.classList.toggle("locked", open);
  };
  menuBtn.addEventListener("click", () => toggleMenu(menu.hidden));
  menu.addEventListener("click", e => { if (e.target.closest("a")) toggleMenu(false); });
  addEventListener("keydown", e => { if (e.key === "Escape" && !menu.hidden) toggleMenu(false); });

  const links = $$(".nav-links a");
  if ("IntersectionObserver" in window) {
    const so = new IntersectionObserver(es => es.forEach(en => {
      if (en.isIntersecting) links.forEach(a => a.classList.toggle("active", a.getAttribute("href") === "#" + en.target.id));
    }), { rootMargin: "-45% 0px -50% 0px" });
    ["work", "services", "process", "about", "contact"].forEach(id => { const s = document.getElementById(id); if (s) so.observe(s); });
  }

  /* ================= Scroll: nav, hero ================= */
  const hero = $("#top"), frame = $("#heroFrame"), copy = $(".hero-copy"), tc = $("#heroTc");
  const corners = $$(".hud-corner.tl,.hud-corner.tr", frame);
  const sticky = $(".hero-sticky"), foot = $(".hero-foot");
  let lastY = scrollY, base = null, ticking = false;
  const pad2 = n => String(Math.floor(n)).padStart(2, "0");
  function measure() {
    ["left", "top", "width", "height", "right", "bottom", "borderRadius"].forEach(k => (frame.style[k] = ""));
    const r = frame.getBoundingClientRect(), sr = sticky.getBoundingClientRect();
    base = { x: r.left - sr.left, y: r.top - sr.top, w: r.width, h: r.height };
  }
  function onScroll() {
    ticking = false;
    const y = scrollY;
    nav.classList.toggle("scrolled", y > 8);
    if (menu.hidden) nav.classList.toggle("hide", y > lastY && y > 400 && !nav.matches(":focus-within"));
    lastY = y;
    if (mode === "pin") updWork();
    if (reduce || !base) return;
    const range = hero.offsetHeight - innerHeight;
    const p = clamp((y - hero.offsetTop) / (range || 1), 0, 1);
    const e = ease(clamp(p / .75, 0, 1));
    const vw = innerWidth, vh = innerHeight;
    let tw = vw, th = vw * 9 / 16;
    if (th > vh) { th = vh; tw = vh * 16 / 9; }
    const tx = (vw - tw) / 2, ty = (vh - th) / 2;
    frame.style.right = "auto"; frame.style.bottom = "auto";
    frame.style.left = `${lerp(base.x, tx, e)}px`;
    frame.style.top = `${lerp(base.y, ty, e)}px`;
    frame.style.width = `${lerp(base.w, tw, e)}px`;
    frame.style.height = `${lerp(base.h, th, e)}px`;
    frame.style.borderRadius = `${lerp(12, 0, e)}px`;
    foot.style.opacity = String(1 - clamp(p * 4, 0, 1));
    copy.style.opacity = String(1 - clamp(p * 2.2, 0, 1));
    copy.style.transform = `translateY(${-p * 120}px)`;
    corners.forEach(c => (c.style.opacity = e > .6 ? 1 : 0));
    const secs = p * 60;
    tc.textContent = `00:00:${pad2(secs)}:${pad2((secs * 25) % 25)}`;
  }
  const req = () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } };
  addEventListener("scroll", req, { passive: true });
  addEventListener("resize", () => { if (!reduce) measure(); req(); });
  if (!reduce) { measure(); addEventListener("load", () => { measure(); onScroll(); }); }
  onScroll();

  $("#year").textContent = new Date().getFullYear();
})();
