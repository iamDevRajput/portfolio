function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

/* Typing animation in hero eyebrow */
function startTyping(targetText) {
  const target = document.getElementById("hero-typed");
  if (!target) return;
  let index = 0;
  target.textContent = "";

  const timer = setInterval(() => {
    index += 1;
    target.textContent = targetText.slice(0, index);
    if (index >= targetText.length) {
      clearInterval(timer);
    }
  }, 65);
}

/* Navbar hide/show on scroll + Scrollspy */
function setupNavbarAndScrollspy() {
  const navbar = document.getElementById("navbar");
  const progress = document.getElementById("scroll-progress");
  const navLinks = Array.from(document.querySelectorAll(".nav-link[data-sec]"));
  const sections = navLinks
    .map((link) => document.getElementById(link.dataset.sec))
    .filter(Boolean);

  function updateScrollState() {
    const y = window.scrollY;
    if (progress) {
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const pct = maxScroll > 0 ? Math.min(100, (y / maxScroll) * 100) : 0;
      progress.style.width = `${pct.toFixed(1)}%`;
    }
    if (y > window.innerHeight * 0.45) {
      navbar.classList.remove("hide");
      navbar.classList.add("on");
    } else {
      navbar.classList.add("hide");
      navbar.classList.remove("on");
    }

    const mid = y + window.innerHeight * 0.35;
    let activeId = "";
    for (const sec of sections) {
      if (sec.offsetTop <= mid) {
        activeId = sec.id;
      }
    }
    for (const link of navLinks) {
      link.classList.toggle("active", link.dataset.sec === activeId);
    }
  }

  window.addEventListener("scroll", updateScrollState, { passive: true });
  updateScrollState();

  const toggle = document.getElementById("menu-toggle");
  const mobileMenu = document.getElementById("mobile-menu");
  const mobLinks = document.querySelectorAll(".mob-link");

  function setMenu(open) {
    toggle.classList.toggle("menu-open", open);
    mobileMenu.classList.toggle("open", open);
    toggle.setAttribute("aria-expanded", String(open));
    mobileMenu.setAttribute("aria-hidden", String(!open));
    document.body.style.overflow = open ? "hidden" : "";
  }

  toggle.addEventListener("click", () => {
    setMenu(!mobileMenu.classList.contains("open"));
  });

  mobLinks.forEach((a) => {
    a.addEventListener("click", () => setMenu(false));
  });
}

/* Reveal observer */
function observeReveals() {
  const nodes = document.querySelectorAll(".reveal");
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );
  nodes.forEach((n) => io.observe(n));
}

/* Timeline render + scroll-focus + glowing progress line */
function renderTimeline(experience = [], education = []) {
  const container = document.getElementById("timeline-items");
  container.replaceChildren();

  const combined = [
    ...experience.map((item) => ({
      period: item.period,
      role: item.role,
      org: `${item.company} · ${item.location}`,
      summary: item.summary,
      highlights: item.highlights || [],
      stack: item.stack || [],
    })),
    ...education.map((edu) => ({
      period: edu.period,
      role: edu.degree,
      org: edu.institution,
      summary: edu.details,
      highlights: [],
      stack: ["B.Tech IT", "Backend Architecture", "AI Systems"],
    })),
  ];

  combined.forEach((entry, idx) => {
    const item = el("article", `tl-item${idx % 2 === 1 ? " right" : ""}`);
    const dot = el("span", "tl-dot");
    dot.setAttribute("aria-hidden", "true");

    const card = el("div", "tl-card");
    card.append(
      el("div", "tl-period", entry.period),
      el("h3", "tl-role", entry.role),
      el("div", "tl-org", entry.org),
      el("p", "tl-summary", entry.summary)
    );

    if (entry.highlights.length > 0) {
      const ul = el("ul", "tl-bullets");
      entry.highlights.slice(0, 4).forEach((h) => ul.append(el("li", "", h)));
      card.append(ul);
    }

    if (entry.stack.length > 0) {
      const tags = el("div", "tl-tags");
      entry.stack.forEach((t) => tags.append(el("span", "tl-tag", t)));
      card.append(tags);
    }

    item.append(dot, card);
    container.append(item);
  });

  const tl = document.getElementById("timeline");
  const progress = document.getElementById("tl-progress");
  const items = Array.from(container.querySelectorAll(".tl-item"));

  function updateTimeline() {
    if (!tl || items.length === 0) return;
    const rect = tl.getBoundingClientRect();
    const viewMid = window.innerHeight * 0.55;
    const pct = Math.max(0, Math.min(1, (viewMid - rect.top) / rect.height));
    progress.style.height = `${(pct * 100).toFixed(1)}%`;

    items.forEach((node) => {
      const r = node.getBoundingClientRect();
      const center = r.top + r.height / 2;
      const inFocus = center > window.innerHeight * 0.15 && center < window.innerHeight * 0.85;
      node.classList.toggle("focus", inFocus);
    });
  }

  window.addEventListener("scroll", updateTimeline, { passive: true });
  updateTimeline();
}

/* Projects alternating 60/40 cards */
function renderProjects(projects = []) {
  const container = document.getElementById("projects-list");
  container.replaceChildren();

  projects.forEach((project, idx) => {
    const num = String(idx + 1).padStart(2, "0");
    const row = el("article", `proj reveal${idx % 2 === 1 ? " flip" : ""}`);

    const media = el("div", "proj-media");
    const images = Array.isArray(project.images) ? project.images : [];

    if (images.length > 0) {
      media.classList.add("has-slides");
      const slidesWrap = el("div", "proj-slides");
      const slideEls = images.map((src, sIdx) => {
        const img = document.createElement("img");
        img.className = `proj-slide${sIdx === 0 ? " active" : ""}`;
        img.src = src;
        img.alt = `${project.name} screenshot ${sIdx + 1}`;
        img.loading = "lazy";
        slidesWrap.append(img);
        return img;
      });
      media.append(slidesWrap);

      if (images.length > 1) {
        let activeIdx = 0;
        let paused = false;
        const dotsWrap = el("div", "proj-dots");
        const dotEls = images.map((_, dIdx) => {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = `proj-dot${dIdx === 0 ? " active" : ""}`;
          btn.setAttribute("aria-label", `View ${project.name} slide ${dIdx + 1}`);
          btn.addEventListener("click", () => {
            goTo(dIdx);
          });
          dotsWrap.append(btn);
          return btn;
        });

        function goTo(nextIdx) {
          slideEls[activeIdx].classList.remove("active");
          dotEls[activeIdx].classList.remove("active");
          activeIdx = nextIdx;
          slideEls[activeIdx].classList.add("active");
          dotEls[activeIdx].classList.add("active");
        }

        media.addEventListener("mouseenter", () => {
          paused = true;
        });
        media.addEventListener("mouseleave", () => {
          paused = false;
        });

        setInterval(() => {
          if (!paused) {
            goTo((activeIdx + 1) % images.length);
          }
        }, 4000);

        media.append(dotsWrap);
      }
    } else {
      const bar = el("div", "proj-mock-bar");
      const dots = el("div", "proj-mock-dots");
      dots.append(el("span"), el("span"), el("span"));
      const route = el("span", "proj-mock-route", `/${project.id}`);
      bar.append(dots, route);

      const body = el("div", "proj-mock-body");
      const line1 = el("div", "");
      line1.append(el("span", "hl", "$ "), el("span", "", `inspect ${project.id} --architecture`));
      const line2 = el("div", "", `> ${project.impact}`);
      const line3 = el("div", "");
      line3.append(el("span", "hl", "stack: "), el("span", "", project.stack.join(" · ")));
      body.append(line1, line2, line3);

      const foot = el("div", "proj-mock-foot");
      foot.append(
        el("span", "", `${num} / PRODUCTION`),
        el("span", "", `${project.stack.length} MODULES`)
      );

      media.append(bar, body, foot);
    }

    // Info column
    const info = el("div", "proj-info");
    const status = el("div", "proj-status");
    const dot = el("span", "dot");
    dot.setAttribute("aria-hidden", "true");
    status.append(dot, el("span", "", `${num} · OPEN SOURCE`));

    const title = el("h3", "proj-title");
    title.append(el("span", "", project.name), el("span", "proj-arrow", "↗"));

    const desc = el("p", "proj-desc", project.description);

    const highlights = el("ul", "proj-highlights");
    highlights.append(
      el("li", "", project.tagline),
      el("li", "", project.impact)
    );

    const tags = el("div", "proj-tags");
    project.stack.forEach((tech) => tags.append(el("span", "proj-tag", tech)));

    const actions = el("div", "proj-actions");
    if (project.links?.live) {
      const liveBtn = el("a", "btn-ghost", "LIVE ↗");
      liveBtn.href = project.links.live;
      liveBtn.target = "_blank";
      liveBtn.rel = "noreferrer noopener";
      actions.append(liveBtn);
    }
    if (project.links?.github) {
      const srcLink = el("a", "proj-source", "SOURCE ↗");
      srcLink.href = project.links.github;
      srcLink.target = "_blank";
      srcLink.rel = "noreferrer noopener";
      actions.append(srcLink);
    }

    info.append(status, title, desc, highlights, tags, actions);
    row.append(media, info);
    container.append(row);
  });
}

/* 3 tilted infinite marquee rows for Skills */
function renderSkillsMarquee(groups = []) {
  const container = document.getElementById("skills-marquee");
  container.replaceChildren();

  const allSkills = groups.flatMap((g) => g.items);
  if (allSkills.length === 0) return;

  const third = Math.ceil(allSkills.length / 3);
  const rows = [
    allSkills.slice(0, third),
    allSkills.slice(third, third * 2),
    allSkills.slice(third * 2),
  ].map((r) => (r.length ? r : allSkills));

  rows.forEach((items, idx) => {
    const row = el("div", `marquee-row${idx === 1 ? " rev" : ""}`);
    const track = el("div", "marquee-track");

    // Duplicate twice for seamless infinite loop
    const repeated = [...items, ...items, ...items, ...items];
    repeated.forEach((skill) => {
      track.append(el("span", "skill-pill", skill));
    });

    row.append(track);
    container.append(row);
  });
}

function renderContact(contact = {}) {
  const primary = document.getElementById("contact-primary");
  if (contact.email) {
    primary.href = `mailto:${contact.email}`;
    primary.removeAttribute("target");
    primary.textContent = contact.email;
  } else if (contact.linkedin) {
    primary.href = contact.linkedin;
    primary.textContent = contact.linkedin.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
  }

  const socials = document.getElementById("contact-socials");
  socials.replaceChildren();

  const links = [
    contact.github ? { label: "GITHUB", href: contact.github } : null,
    contact.linkedin ? { label: "LINKEDIN", href: contact.linkedin } : null,
    contact.resumeUrl ? { label: "RÉSUMÉ", href: contact.resumeUrl } : null,
    contact.x ? { label: "X", href: contact.x } : null,
    { label: "MCP SERVER", href: "/mcp.html", internal: true },
  ].filter(Boolean);

  links.forEach((item) => {
    const a = el("a", "", item.label);
    a.href = item.href;
    if (!item.internal) {
      a.target = "_blank";
      a.rel = "noreferrer noopener";
    }
    socials.append(a);
  });
}

function setupMcpCopy() {
  const urlEl = document.getElementById("cta-mcp-url");
  const btn = document.getElementById("cta-copy-btn");
  if (!urlEl || !btn) return;
  const endpoint = `${window.location.origin}/mcp`;
  urlEl.textContent = endpoint;

  btn.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(endpoint);
      btn.textContent = "COPIED";
      setTimeout(() => {
        btn.textContent = "COPY";
      }, 1600);
    } catch {
      btn.textContent = "ERROR";
    }
  });
}

function setupFluidCursor() {
  const canvas = document.getElementById("fluid-canvas");
  if (!canvas) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  let width = 0;
  let height = 0;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  window.addEventListener("resize", resize, { passive: true });

  const wisps = [];
  let lastX = width * 0.5;
  let lastY = height * 0.45;
  let hasMoved = false;

  function spawnWisp(x, y, vx, vy, size, alpha) {
    if (wisps.length > 140) wisps.shift();
    wisps.push({
      x,
      y,
      vx: vx + (Math.random() - 0.5) * 0.6,
      vy: vy + (Math.random() - 0.5) * 0.6,
      size,
      alpha,
      life: 0,
      maxLife: 46 + Math.random() * 28,
      hueShift: Math.random(),
    });
  }

  window.addEventListener(
    "pointermove",
    (e) => {
      const x = e.clientX;
      const y = e.clientY;
      const dx = hasMoved ? x - lastX : 0;
      const dy = hasMoved ? y - lastY : 0;
      hasMoved = true;
      lastX = x;
      lastY = y;

      const speed = Math.min(Math.hypot(dx, dy), 48);
      const count = speed > 6 ? 3 : 1;
      for (let i = 0; i < count; i += 1) {
        const t = i / count;
        spawnWisp(
          x - dx * t,
          y - dy * t,
          dx * 0.12,
          dy * 0.12,
          28 + speed * 1.1 + Math.random() * 22,
          0.09 + Math.min(speed / 180, 0.1)
        );
      }
    },
    { passive: true }
  );

  // Subtle ambient swirl at startup so it feels alive immediately
  let tick = 0;
  function frame() {
    tick += 0.018;
    ctx.clearRect(0, 0, width, height);
    ctx.globalCompositeOperation = "lighter";

    if (!hasMoved && tick < 4.5 && Math.random() < 0.35) {
      const ax = width * 0.5 + Math.cos(tick * 1.3) * 140;
      const ay = height * 0.45 + Math.sin(tick * 1.7) * 70;
      spawnWisp(ax, ay, Math.cos(tick) * 0.5, Math.sin(tick) * 0.4, 48, 0.05);
    }

    for (let i = wisps.length - 1; i >= 0; i -= 1) {
      const p = wisps[i];
      p.life += 1;
      if (p.life >= p.maxLife) {
        wisps.splice(i, 1);
        continue;
      }

      // Curl-like swirl advection
      const angle =
        Math.sin(p.x * 0.004 + tick) * 1.4 +
        Math.cos(p.y * 0.004 - tick * 0.8) * 1.4;
      p.vx = p.vx * 0.96 + Math.cos(angle) * 0.08;
      p.vy = p.vy * 0.96 + Math.sin(angle) * 0.08 - 0.03;
      p.x += p.vx;
      p.y += p.vy;
      p.size += 0.85;

      const progress = p.life / p.maxLife;
      const fade = Math.sin(progress * Math.PI) * p.alpha;

      const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size);
      if (p.hueShift > 0.28) {
        grad.addColorStop(0, `rgba(170, 255, 0, ${fade})`);
        grad.addColorStop(0.45, `rgba(120, 210, 30, ${fade * 0.45})`);
      } else {
        grad.addColorStop(0, `rgba(210, 255, 130, ${fade * 0.85})`);
        grad.addColorStop(0.45, `rgba(130, 220, 90, ${fade * 0.35})`);
      }
      grad.addColorStop(1, "rgba(0, 0, 0, 0)");

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }

    requestAnimationFrame(frame);
  }

  requestAnimationFrame(frame);
}

function setupInteractiveHover() {
  if (window.matchMedia("(pointer: coarse)").matches) return;

  // Card spotlight tracking
  document.addEventListener(
    "pointermove",
    (e) => {
      const card = e.target.closest(".bento-card, .bento-wide, .tl-card");
      if (!card) return;
      const rect = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${e.clientX - rect.left}px`);
      card.style.setProperty("--my", `${e.clientY - rect.top}px`);
    },
    { passive: true }
  );

  // Magnetic pull on primary pill CTAs
  const magnets = document.querySelectorAll(".btn-lime, .hero-mcp, .nav-pill");
  magnets.forEach((btn) => {
    btn.addEventListener("pointermove", (e) => {
      const rect = btn.getBoundingClientRect();
      const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.18;
      const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.18;
      btn.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
    });
    btn.addEventListener("pointerleave", () => {
      btn.style.transform = "";
    });
  });
}

async function initPortfolio() {
  setupNavbarAndScrollspy();
  setupMcpCopy();
  setupFluidCursor();
  setupInteractiveHover();

  try {
    const res = await fetch("/api/portfolio");
    if (!res.ok) return;
    const data = await res.json();

    document.getElementById("nav-initials").textContent = data.identity.initials;
    document.getElementById("nav-brand").textContent = data.identity.watermarkName || data.identity.brandName;
    document.getElementById("main-watermark").textContent = data.identity.watermarkName;
    document.getElementById("hero-role").textContent = "Software & AI Engineer";
    if (data.identity.availability) {
      document.getElementById("hero-availability").textContent = data.identity.availability;
    }
    document.getElementById("footer-copy").textContent = `© 2026 ${data.identity.fullName}. Software & AI Engineer.`;
    document.title = `${data.identity.fullName} | Software & AI Engineer`;

    if (data.identity.avatarUrl) {
      const backdrop = document.getElementById("portrait-backdrop");
      const img = document.createElement("img");
      img.className = "portrait-img";
      img.src = data.identity.avatarUrl;
      img.alt = `${data.identity.fullName} portrait`;
      backdrop.append(img);
    }

    if (data.contact?.github) {
      document.getElementById("github-all-cta").href = data.contact.github;
    }
    const resumeCta = document.getElementById("resume-cta");
    if (data.contact?.resumeUrl) {
      resumeCta.href = data.contact.resumeUrl;
      resumeCta.textContent = "VIEW FULL RÉSUMÉ ↗";
    } else if (data.contact?.linkedin) {
      resumeCta.href = data.contact.linkedin;
      resumeCta.textContent = "VIEW LINKEDIN PROFILE ↗";
    }

    startTyping(data.identity.fullName.toUpperCase());
    renderTimeline(data.experience, data.education);
    renderProjects(data.projects);
    renderSkillsMarquee(data.skills);
    renderContact(data.contact);
    observeReveals();
  } catch (err) {
    console.error("Failed to load portfolio data:", err);
    startTyping("DEV RAJPUT");
    observeReveals();
  }
}

initPortfolio();
