(() => {
  const S = window.SITE || {};
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (t) => String(t).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /* ---------- Galleries ---------- */
  const ytThumb = id => `https://i.ytimg.com/vi/${encodeURIComponent(id)}/hqdefault.jpg`;

  function videoCard(item, i, vertical) {
    const has = !!item.youtube;
    const bg = has ? ` style="background-image:url('${ytThumb(item.youtube)}')"` : "";
    return `<button class="card" type="button" ${has ? `data-yt="${esc(item.youtube)}"` : "disabled"} ${vertical ? 'data-vertical="1"' : ""} aria-label="Play ${esc(item.title)}">
      <div class="thumb${has ? "" : " ph"}"${bg}><span class="play" aria-hidden="true"></span></div>
      <div class="meta">${esc(item.title)}<span>${String(i + 1).padStart(2, "0")}</span></div>
    </button>`;
  }

  function designCard(item, i) {
    const has = !!item.image;
    return `<figure class="card">
      ${has ? `<img class="thumb" src="${esc(item.image)}" alt="${esc(item.title)}" loading="lazy">` : `<div class="thumb ph"></div>`}
      <figcaption class="meta">${esc(item.title)}<span>${String(i + 1).padStart(2, "0")}</span></figcaption>
    </figure>`;
  }

  const fill = (key, fn) => {
    const el = $(`[data-gallery="${key}"]`);
    if (el && Array.isArray(S[key])) el.innerHTML = S[key].map(fn).join("");
  };
  fill("sports", (v, i) => videoCard(v, i, false));
  fill("reels", (v, i) => videoCard(v, i, true));
  fill("ai", (v, i) => videoCard(v, i, false));
  fill("design", designCard);

  const rev = $('[data-gallery="reviews"]');
  if (rev) {
    rev.innerHTML = (S.reviews && S.reviews.length)
      ? S.reviews.map(r => `<blockquote class="review"><p>"${esc(r.text)}"</p><cite>${esc(r.name)}${r.country ? " · " + esc(r.country) : ""}</cite></blockquote>`).join("")
      : `<p class="review-empty">Client reviews coming soon. See them on <a href="https://www.fiverr.com/hasanalistrom" target="_blank" rel="noopener">Fiverr</a>.</p>`;
  }

  /* ---------- Hero reel ---------- */
  if (S.heroReelYoutube) {
    const id = encodeURIComponent(S.heroReelYoutube);
    $("#heroReel").innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${id}?autoplay=1&mute=1&loop=1&playlist=${id}&controls=0&modestbranding=1&playsinline=1" title="Showreel" allow="autoplay; encrypted-media" tabindex="-1"></iframe>`;
  }

  /* ---------- Player ---------- */
  const dlg = $("#player"), frame = $("#playerFrame");
  document.addEventListener("click", e => {
    const card = e.target.closest("[data-yt]");
    if (!card) return;
    frame.classList.toggle("vertical", !!card.dataset.vertical);
    frame.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(card.dataset.yt)}?autoplay=1&rel=0" title="Video" allow="autoplay; encrypted-media; fullscreen" allowfullscreen></iframe>`;
    dlg.showModal();
  });
  const closePlayer = () => { dlg.close(); };
  $(".player-close").addEventListener("click", closePlayer);
  dlg.addEventListener("click", e => { if (e.target === dlg) closePlayer(); });
  dlg.addEventListener("close", () => { frame.innerHTML = ""; });

  /* ---------- Contact ---------- */
  const c = S.contact || {};
  const wa = $("#waLink"), mail = $("#mailLink");
  if (c.whatsapp) { wa.href = `https://wa.me/${c.whatsapp.replace(/\D/g, "")}`; $("#waText").textContent = "+" + c.whatsapp.replace(/\D/g, ""); }
  else wa.hidden = true;
  if (c.email) { mail.href = `mailto:${c.email}`; $("#mailText").textContent = c.email; }
  else mail.hidden = true;

  const form = $("#contactForm"), status = $("#formStatus");
  $("#w3fKey").value = c.web3formsKey || "";
  form.addEventListener("submit", async e => {
    e.preventDefault();
    if (!c.web3formsKey) {
      if (c.email) {
        const d = new FormData(form);
        location.href = `mailto:${c.email}?subject=${encodeURIComponent("Project: " + d.get("service"))}&body=${encodeURIComponent(`${d.get("message")}\n\n${d.get("name")} (${d.get("email")})`)}`;
      } else {
        status.textContent = "The contact form isn't set up yet. Please reach out on Fiverr for now.";
      }
      return;
    }
    status.textContent = "Sending…";
    try {
      const res = await fetch(form.action, { method: "POST", body: new FormData(form), headers: { Accept: "application/json" } });
      const json = await res.json();
      status.textContent = json.success ? "Thanks! I'll get back to you within a day." : "Something went wrong. Please try WhatsApp or Fiverr.";
      if (json.success) form.reset();
    } catch {
      status.textContent = "Network error. Please try WhatsApp or Fiverr.";
    }
  });

  /* ---------- Timeline nav ---------- */
  const colors = ["#c6ff3d", "#3dd6ff", "#ff9f3d", "#b28cff", "#ff5f8f", "#5dffb1", "#ffd23d", "#7aa7ff", "#ff6b3d"];
  const sections = $$("main [data-clip]");
  const track = $("#tlTrack");
  track.innerHTML = sections.map((s, i) =>
    `<button class="clip" style="background:${colors[i % colors.length]}" data-target="${s.id}" aria-label="Go to ${esc(s.dataset.clip)}">${esc(s.dataset.clip)}</button>`).join("");
  const clips = $$(".clip", track);
  track.addEventListener("click", e => {
    const b = e.target.closest(".clip");
    if (b) document.getElementById(b.dataset.target).scrollIntoView({ behavior: "smooth" });
  });

  const playhead = $("#playhead"), tc = $("#timecode"), nav = $(".timeline");
  const fmt = n => String(Math.floor(n)).padStart(2, "0");
  let ticking = false;
  function update() {
    ticking = false;
    const max = document.documentElement.scrollHeight - innerHeight;
    const p = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0;
    const pad = parseFloat(getComputedStyle(nav).paddingLeft);
    playhead.style.left = `${pad + p * (nav.clientWidth - pad * 2)}px`;
    const secs = p * 90; // whole page = a 90s cut
    tc.textContent = `00:${fmt(secs / 60)}:${fmt(secs % 60)}:${fmt((secs * 25) % 25)}`;
    let active = 0;
    sections.forEach((s, i) => { if (s.getBoundingClientRect().top < innerHeight * 0.4) active = i; });
    clips.forEach((c, i) => c.classList.toggle("active", i === active));
  }
  addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  addEventListener("resize", update);
  update();

  $("#year").textContent = new Date().getFullYear();
})();
