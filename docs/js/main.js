(function () {
  "use strict";
  const D = window.PORTFOLIO || { profile: {}, projects: [] };
  const P = D.profile || {};
  const PR = (D.projects || []).slice().sort((a, b) => String(b.year).localeCompare(String(a.year)));
  const page = document.body.getAttribute("data-page");
  const app = document.getElementById("app");
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const para = (t) => String(t || "").split(/\n\s*\n/).filter((x) => x.trim()).map((x) => "<p>" + esc(x.trim()) + "</p>").join("");
  const link = (p) => "project.html?id=" + encodeURIComponent(p.id);
  const name = P.name || "Your Name";
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const socials = [["LinkedIn", P.linkedin], ["Instagram", P.instagram], ["Behance", P.behance]].filter((x) => x[1]);
  const tools = [].concat.apply([], (P.software || []).map((g) => g.items || []));
  document.title = name + ", architecture portfolio";

  const card = (p, i) => '<div class="cw" data-reveal style="--d:' + ((i % 3) * 0.1) + 's"><a class="card" href="' + link(p) + '"><div class="ph"><img src="' + esc(p.cover) + '" alt="' + esc(p.title) +
    '" loading="lazy"><span class="glare"></span></div><div class="cap"><span class="no">' + String(i + 1).padStart(2, "0") + " / " + esc(p.year) + "</span><h3>" + esc(p.title) +
    '</h3><p class="tags">' + [p.type, p.location].filter(Boolean).map((x) => "<span>" + esc(x) + "</span>").join("") + "</p></div></a></div>";

  const views = {
    home() {
      const years = new Set(PR.map((p) => p.year)).size;
      const mq = tools.length ? '<div class="marq" aria-hidden="true"><div class="mt">' + tools.map((t) => "<span>" + esc(t) + "</span>").join("") + '</div><div class="mt">' + tools.map((t) => "<span>" + esc(t) + "</span>").join("") + "</div></div>" : "";
      return '<section class="hero"><canvas id="stage" aria-hidden="true"></canvas><div class="hero-in wrap">' +
        '<p class="tag"><span class="dot"></span>Architecture portfolio</p>' +
        '<h1 class="hname grad" data-scramble="' + esc(name) + '" data-text="' + esc(name) + '">' + esc(name) + "</h1>" +
        '<p class="lede">' + esc(P.title) + '</p><p class="status">' + esc([P.status, P.university].filter(Boolean).join("  /  ")) + "</p>" +
        '<div class="cta-row"><a class="btn primary magnet" href="projects.html">View projects</a><a class="btn magnet" href="contact.html">Get in touch</a></div></div>' +
        '<div class="hud tr">X <b id="hx">0.00</b><br>Y <b id="hy">0.00</b></div><div class="hud br">Scroll</div></section>' + mq +
        (P.intro ? '<section class="statement wrap" data-reveal><p class="grad" style="display:inline-block">' + esc(P.intro) + "</p></section>" : "") +
        '<section class="wrap"><div class="stats">' +
        [[PR.length, "Projects"], [years, "Years of work"], [tools.length, "Tools and skills"]].map((s, i) =>
          '<div class="stat" data-reveal style="--d:' + i * 0.1 + 's"><div class="num grad" data-count="' + s[0] + '">0</div><p>' + s[1] + "</p></div>").join("") + "</div></section>" +
        '<section class="wrap"><h2 class="sec-h" data-reveal><small>01</small>Selected work</h2>' +
        (PR.length ? '<div class="stagger">' + PR.slice(0, 3).map(card).join("") + "</div>" : '<p class="empty">Projects will appear here.</p>') +
        '<a class="big-cta" href="projects.html" data-reveal><small>' + PR.length + ' projects, sorted by year</small><span class="grad">All projects &rarr;</span></a></section>';
    },

    projects() {
      const types = [...new Set(PR.map((p) => p.type).filter(Boolean))];
      return '<div class="wrap"><h1 class="ptitle grad" data-scramble="Projects">Projects</h1><div class="filters" role="group" aria-label="Filter by type">' +
        ["All"].concat(types).map((t, i) => '<button class="chip magnet" data-t="' + esc(t) + '" aria-pressed="' + (i === 0) + '">' + esc(t) + "</button>").join("") + '</div><div id="groups"></div></div>';
    },

    project() {
      const id = new URLSearchParams(location.search).get("id");
      const i = PR.findIndex((p) => p.id === id);
      if (i < 0) return '<div class="wrap"><h1 class="ptitle grad">Not found</h1><p><a class="btn" href="projects.html">Back to all projects</a></p></div>';
      const p = PR[i], nx = PR[i + 1] || PR[0];
      document.title = p.title + ", " + name;
      const meta = [["Year", p.year], ["Semester", p.semester], ["Type", p.type], ["Location", p.location], ["Tools", (p.tools || []).join(", ")]]
        .filter((m) => m[1]).map((m) => "<div><dt>" + m[0] + "</dt><dd>" + esc(m[1]) + "</dd></div>").join("");
      return '<section class="phero"><img src="' + esc(p.cover) + '" alt="' + esc(p.title) + '"><div class="shade"></div><div class="lines"></div><div class="hero-in wrap"><p class="tag"><span class="dot"></span>' +
        esc([p.type, p.year].filter(Boolean).join(" / ")) + '</p><h1 class="grad" data-scramble="' + esc(p.title) + '">' + esc(p.title) + "</h1></div></section>" +
        '<div class="wrap"><dl class="meta" data-reveal>' + meta + '</dl><div class="story"><p class="lead" data-reveal>' + esc(p.summary) + '</p><div class="prose" data-reveal>' + para(p.description) + "</div></div>" +
        ((p.images || []).length ? '<div class="gallery">' + p.images.map((im, k) => '<button class="zoom" data-reveal data-i="' + (k + 1) + '" aria-label="Enlarge image"><img src="' + esc(im) +
          '" alt="' + esc(p.title) + ", drawing " + (k + 1) + '" loading="lazy"></button>').join("") + "</div>" : "") + "</div>" +
        (nx && nx.id !== p.id ? '<a class="next" href="' + link(nx) + '"><img src="' + esc(nx.cover) + '" alt=""><div class="shade"></div><div class="hero-in wrap"><small>Next project</small><strong class="grad">' + esc(nx.title) + "</strong></div></a>" : "") +
        '<dialog id="lb"><div class="lbwrap"><button id="lb-prev" aria-label="Previous image">Prev</button><img alt=""><button id="lb-next" aria-label="Next image">Next</button></div><button id="lb-close" aria-label="Close">Close</button></dialog>';
    },

    about() {
      const sw = (P.software || []).map((g) => '<div class="sw"><h3>' + esc(g.group) + '</h3><div class="pills">' + (g.items || []).map((x) => "<span>" + esc(x) + "</span>").join("") + "</div></div>").join("");
      const edu = (P.education || []).map((e) => "<li><strong>" + esc(e.degree) + "</strong><span>" + esc([e.institution, e.period].filter(Boolean).join(", ")) + "</span></li>").join("");
      const aw = (P.awards || []).map((a) => "<li>" + esc(a) + "</li>").join("");
      return '<div class="wrap"><h1 class="ptitle grad" data-scramble="About">About</h1><div class="about' + (P.portrait ? "" : " solo") + '">' +
        (P.portrait ? '<div class="portrait-f" data-reveal><img src="' + esc(P.portrait) + '" alt="Portrait of ' + esc(name) + '"></div>' : "") +
        '<div><div class="prose" data-reveal>' + para(P.bio) + "</div>" +
        (edu ? '<h2 data-reveal>EDUCATION</h2><ul class="rows" data-reveal>' + edu + "</ul>" : "") +
        (sw ? '<h2 data-reveal>SOFTWARE AND SKILLS</h2><div data-reveal>' + sw + "</div>" : "") +
        (aw ? '<h2 data-reveal>AWARDS AND WORKSHOPS</h2><ul class="rows" data-reveal>' + aw + "</ul>" : "") +
        '<p style="margin-top:3rem"><a class="btn primary magnet" href="cv.html">View CV</a></p></div></div></div>';
    },

    contact() {
      return '<div class="wrap"><h1 class="ptitle grad" data-scramble="Contact">Contact</h1>' +
        (P.email ? '<a class="big-link grad" href="mailto:' + esc(P.email) + '">' + esc(P.email) + "</a>" : "") +
        '<div class="contact-btns">' + socials.map((s) => '<a class="btn magnet" href="' + esc(s[1]) + '" target="_blank" rel="noopener">' + s[0] + " &#8599;</a>").join("") + "</div>" +
        '<ul class="contact-list">' + (P.phone ? "<li><span>PHONE</span>" + esc(P.phone) + "</li>" : "") + (P.location ? "<li><span>BASED IN</span>" + esc(P.location) + "</li>" : "") + "</ul></div>";
    },

    cv() {
      const li = (arr, fn) => (arr || []).length ? "<ul>" + arr.map(fn).join("") + "</ul>" : "";
      const sec = (t, body) => (body ? "<h2>" + t + "</h2>" + body : "");
      return '<div class="wrap"><article class="paper"><h1>' + esc(name) + "</h1><p>" + esc([P.title, P.status].filter(Boolean).join(", ")) + '</p><p class="note">' +
        esc([P.email, P.phone, P.location].filter(Boolean).join("  |  ")) + (socials.length ? "<br>" + socials.map((s) => esc(s[1])).join("<br>") : "") + "</p>" +
        sec("Profile", para(P.bio)) +
        sec("Education", li(P.education, (e) => "<li><b>" + esc(e.degree) + "</b><br>" + esc([e.institution, e.period].filter(Boolean).join(", ")) + "</li>")) +
        sec("Selected projects", li(PR, (p) => "<li><b>" + esc(p.title) + "</b>, " + esc([p.year, p.type, p.location].filter(Boolean).join(", ")) +
          ((p.tools || []).length ? '<br><span class="note">Tools: ' + esc(p.tools.join(", ")) + "</span>" : "") + "</li>")) +
        sec("Software and skills", li(P.software, (g) => "<li><b>" + esc(g.group) + ":</b> " + esc((g.items || []).join(", ")) + "</li>")) +
        sec("Awards and workshops", li(P.awards, (a) => "<li>" + esc(a) + "</li>")) +
        sec("Languages", "<p>" + esc((P.languages || []).join(", ")) + "</p>") +
        '<button class="btn noprint" onclick="window.print()">Save as PDF</button><p class="note noprint">In the print window, choose "Save as PDF".</p></article></div>';
    },
  };

  // ---------- effects ----------
  function observeReveals() {
    if (!("IntersectionObserver" in window)) { $$("[data-reveal]").forEach((e) => e.classList.add("in")); return; }
    const io = new IntersectionObserver((en) => en.forEach((x) => { if (x.isIntersecting) { x.target.classList.add("in"); io.unobserve(x.target); } }), { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    $$("[data-reveal]:not(.in)").forEach((e) => io.observe(e));
  }

  function scramble(el, text, dur) {
    if (reduce) { el.textContent = text; return; }
    const set = "!<>-_\\/[]{}=+*^?#01", start = performance.now();
    (function tick(now) {
      const p = Math.min((now - start) / dur, 1);
      let out = "";
      for (let i = 0; i < text.length; i++) {
        const ch = text[i];
        out += ch === " " || i < p * text.length ? ch : set[Math.floor(Math.random() * set.length)];
      }
      el.textContent = out;
      if (p < 1) requestAnimationFrame(tick); else el.textContent = text;
    })(start);
  }

  function counters() {
    const io = new IntersectionObserver((en) => en.forEach((x) => {
      if (!x.isIntersecting) return;
      io.unobserve(x.target);
      const to = +x.target.getAttribute("data-count"), t0 = performance.now();
      (function tick(now) {
        const p = reduce ? 1 : Math.min((now - t0) / 1400, 1);
        x.target.textContent = Math.round(to * (1 - Math.pow(1 - p, 3)));
        if (p < 1) requestAnimationFrame(tick);
      })(t0);
    }), { threshold: 0.5 });
    $$("[data-count]").forEach((e) => io.observe(e));
  }

  function tilt() {
    if (!fine || reduce) return;
    document.addEventListener("pointermove", (e) => {
      const c = e.target.closest && e.target.closest(".card");
      if (!c) return;
      const r = c.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      c.style.setProperty("--rx", ((0.5 - py) * 9).toFixed(2) + "deg");
      c.style.setProperty("--ry", ((px - 0.5) * 11).toFixed(2) + "deg");
      c.style.setProperty("--mx", (px * 100).toFixed(1) + "%");
      c.style.setProperty("--my", (py * 100).toFixed(1) + "%");
    });
    document.addEventListener("pointerout", (e) => {
      const c = e.target.closest && e.target.closest(".card");
      if (c && !c.contains(e.relatedTarget)) { c.style.setProperty("--rx", "0deg"); c.style.setProperty("--ry", "0deg"); }
    });
  }

  function magnet() {
    if (!fine || reduce) return;
    document.addEventListener("pointermove", (e) => {
      $$(".magnet").forEach((b) => {
        const r = b.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2, dx = e.clientX - cx, dy = e.clientY - cy;
        const near = Math.hypot(dx, dy) < Math.max(r.width, r.height) * 0.9;
        b.style.transform = near ? "translate(" + dx * 0.22 + "px," + dy * 0.3 + "px)" : "";
      });
    });
  }

  function cursor() {
    if (!fine) return;
    const dot = document.createElement("div"), ring = document.createElement("div");
    dot.id = "cdot"; ring.id = "cring";
    document.body.append(dot, ring);
    document.body.classList.add("has-cursor");
    let x = -100, y = -100, rx = -100, ry = -100;
    document.addEventListener("pointermove", (e) => { x = e.clientX; y = e.clientY; dot.style.transform = "translate(" + x + "px," + y + "px)"; });
    (function loop() { rx += (x - rx) * 0.16; ry += (y - ry) * 0.16; ring.style.transform = "translate(" + rx + "px," + ry + "px)"; requestAnimationFrame(loop); })();
    document.addEventListener("mouseover", (e) => {
      const t = e.target.closest("a, button, .card");
      const view = e.target.closest(".card, .zoom, .next");
      ring.classList.toggle("hov", !!t && !view);
      ring.classList.toggle("view", !!view);
      ring.textContent = view ? "VIEW" : "";
    });
  }

  function progress() {
    const bar = document.createElement("div"); bar.id = "prog"; document.body.appendChild(bar);
    const upd = () => { const h = document.documentElement.scrollHeight - innerHeight; bar.style.width = (h > 0 ? (scrollY / h) * 100 : 0) + "%"; };
    addEventListener("scroll", upd, { passive: true }); upd();
  }

  function hud() {
    const hx = $("#hx"), hy = $("#hy");
    if (!hx) return;
    document.addEventListener("pointermove", (e) => { hx.textContent = ((e.clientX / innerWidth - 0.5) * 2).toFixed(2); hy.textContent = ((e.clientY / innerHeight - 0.5) * 2).toFixed(2); });
  }

  // ---------- page specific ----------
  const after = {
    projects() {
      const st = { t: "All" };
      const draw = () => {
        const list = PR.filter((p) => st.t === "All" || p.type === st.t);
        const years = [...new Set(list.map((p) => p.year))];
        let n = 0;
        $("#groups").innerHTML = years.map((y) => '<section class="yg"><h2 class="yr">' + esc(y) + '</h2><div class="grid">' +
          list.filter((p) => p.year === y).map((p) => card(p, n++)).join("") + "</div></section>").join("") || '<p class="empty">No projects here yet.</p>';
        $$("[data-t]").forEach((b) => b.setAttribute("aria-pressed", b.getAttribute("data-t") === st.t));
        observeReveals();
      };
      draw();
      app.addEventListener("click", (e) => { const b = e.target.closest("[data-t]"); if (b) { st.t = b.getAttribute("data-t"); draw(); } });
    },

    project() {
      const lb = $("#lb");
      if (!lb) return;
      const p = PR.find((x) => x.id === new URLSearchParams(location.search).get("id"));
      const imgs = [p.cover].concat(p.images || []), im = $("img", lb);
      let cur = 0;
      const show = (i) => { cur = (i + imgs.length) % imgs.length; im.src = imgs[cur]; if (!lb.open) lb.showModal(); };
      app.addEventListener("click", (e) => { const b = e.target.closest("[data-i]"); if (b) show(+b.getAttribute("data-i")); });
      $(".phero").addEventListener("click", () => show(0));
      $("#lb-prev").onclick = () => show(cur - 1);
      $("#lb-next").onclick = () => show(cur + 1);
      $("#lb-close").onclick = () => lb.close();
      lb.addEventListener("click", (e) => { if (e.target === lb) lb.close(); });
      document.addEventListener("keydown", (e) => { if (!lb.open) return; if (e.key === "ArrowLeft") show(cur - 1); if (e.key === "ArrowRight") show(cur + 1); });
      const hi = $(".phero > img");
      if (!reduce) addEventListener("scroll", () => { if (scrollY < innerHeight * 1.2) hi.style.transform = "translateY(" + scrollY * 0.22 + "px)"; }, { passive: true });
    },
  };

  // ---------- boot ----------
  app.innerHTML = views[page] ? views[page]() : "";
  const nav = [["projects.html", "Projects", "projects"], ["about.html", "About", "about"], ["cv.html", "CV", "cv"], ["contact.html", "Contact", "contact"]];
  $("#site-header").innerHTML = '<header class="bar"><a class="mark" href="index.html">' + esc(name) + '</a><nav aria-label="Main">' +
    nav.map((n) => '<a href="' + n[0] + '"' + (page === n[2] || (page === "project" && n[2] === "projects") ? ' aria-current="page"' : "") + ">" + n[1] + "</a>").join("") + "</nav></header>";
  $("#site-footer").innerHTML = '<footer class="foot"><span>' + esc(name) + '</span><span class="links">' +
    (P.email ? '<a href="mailto:' + esc(P.email) + '">' + esc(P.email) + "</a>" : "") +
    socials.map((s) => '<a href="' + esc(s[1]) + '" target="_blank" rel="noopener">' + s[0] + "</a>").join("") + "</span></footer>";
  const bg = document.createElement("div"); bg.className = "bgfx"; bg.innerHTML = "<i></i><i></i><i></i>"; document.body.prepend(bg);
  if (after[page]) after[page]();

  function start() {
    document.body.classList.add("go");
    $$("[data-scramble]").forEach((el, i) => setTimeout(() => scramble(el, el.getAttribute("data-scramble"), 900), i * 120));
    observeReveals(); counters(); tilt(); magnet(); cursor(); progress(); hud();
    if (page === "home" && window.initScene) window.initScene($("#stage"));
  }

  let seen = false;
  try { seen = sessionStorage.getItem("seen") === "1"; sessionStorage.setItem("seen", "1"); } catch (e) { seen = true; }
  if (page === "home" && !seen && !reduce) {
    const L = document.createElement("div");
    L.id = "loader";
    L.innerHTML = '<div class="box"><div class="row"><span>LOADING PORTFOLIO</span><span id="lpct">0%</span></div><div class="track"><div class="fill" id="lfill"></div></div></div>';
    document.body.appendChild(L);
    const t0 = performance.now();
    (function tick(now) {
      const p = Math.min((now - t0) / 1300, 1);
      $("#lpct").textContent = Math.round(p * 100) + "%"; $("#lfill").style.width = p * 100 + "%";
      if (p < 1) requestAnimationFrame(tick); else { L.classList.add("out"); setTimeout(() => L.remove(), 800); start(); }
    })(t0);
  } else start();
})();
