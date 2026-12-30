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

  const gl = canvas.getContext("webgl2", { alpha: true, depth: false, stencil: false, antialias: false })
    || canvas.getContext("webgl", { alpha: true, depth: false, stencil: false, antialias: false });
  if (!gl) return;

  const isWebGL2 = typeof WebGL2RenderingContext !== "undefined" && gl instanceof WebGL2RenderingContext;
  const halfFloat = isWebGL2 ? gl.HALF_FLOAT : (gl.getExtension("OES_texture_half_float")?.HALF_FLOAT_OES);
  if (!halfFloat) return;
  if (isWebGL2) {
    gl.getExtension("EXT_color_buffer_float");
  } else {
    gl.getExtension("OES_texture_half_float_linear");
  }
  gl.getExtension("OES_texture_float_linear");

  const config = {
    SIM_RESOLUTION: 128,
    DYE_RESOLUTION: 512,
    DENSITY_DISSIPATION: 2.6,
    VELOCITY_DISSIPATION: 1.6,
    PRESSURE: 0.8,
    PRESSURE_ITERATIONS: 16,
    CURL: 26,
    SPLAT_RADIUS: 0.0018,
    SPLAT_FORCE: 5200,
  };

  function compileShader(type, source) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    return shader;
  }

  function createProgram(vsSource, fsSource) {
    const prog = gl.createProgram();
    gl.attachShader(prog, compileShader(gl.VERTEX_SHADER, vsSource));
    gl.attachShader(prog, compileShader(gl.FRAGMENT_SHADER, fsSource));
    gl.linkProgram(prog);
    const uniforms = {};
    const count = gl.getProgramParameter(prog, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < count; i += 1) {
      const name = gl.getActiveUniform(prog, i).name;
      uniforms[name] = gl.getUniformLocation(prog, name);
    }
    return { program: prog, uniforms };
  }

  const baseVS = `
    precision highp float;
    attribute vec2 aPosition;
    varying vec2 vUv;
    varying vec2 vL;
    varying vec2 vR;
    varying vec2 vT;
    varying vec2 vB;
    uniform vec2 texelSize;
    void main () {
      vUv = aPosition * 0.5 + 0.5;
      vL = vUv - vec2(texelSize.x, 0.0);
      vR = vUv + vec2(texelSize.x, 0.0);
      vT = vUv + vec2(0.0, texelSize.y);
      vB = vUv - vec2(0.0, texelSize.y);
      gl_Position = vec4(aPosition, 0.0, 1.0);
    }
  `;

  const displayFS = `
    precision highp float;
    varying vec2 vUv;
    uniform sampler2D uTexture;
    void main () {
      vec3 c = texture2D(uTexture, vUv).rgb;
      float a = max(c.r, max(c.g, c.b));
      gl_FragColor = vec4(c, a);
    }
  `;

  const splatFS = `
    precision highp float;
    varying vec2 vUv;
    uniform sampler2D uTarget;
    uniform float aspectRatio;
    uniform vec3 color;
    uniform vec2 point;
    uniform float radius;
    void main () {
      vec2 p = vUv - point.xy;
      p.x *= aspectRatio;
      vec3 splat = exp(-dot(p, p) / radius) * color;
      vec3 base = texture2D(uTarget, vUv).xyz;
      gl_FragColor = vec4(base + splat, 1.0);
    }
  `;

  const advectionFS = `
    precision highp float;
    varying vec2 vUv;
    uniform sampler2D uVelocity;
    uniform sampler2D uSource;
    uniform vec2 texelSize;
    uniform float dt;
    uniform float dissipation;
    void main () {
      vec2 coord = vUv - dt * texture2D(uVelocity, vUv).xy * texelSize;
      vec4 result = texture2D(uSource, coord);
      float decay = 1.0 + dissipation * dt;
      gl_FragColor = result / decay;
    }
  `;

  const divergenceFS = `
    precision mediump float;
    varying vec2 vUv;
    varying vec2 vL;
    varying vec2 vR;
    varying vec2 vT;
    varying vec2 vB;
    uniform sampler2D uVelocity;
    void main () {
      float L = texture2D(uVelocity, vL).x;
      float R = texture2D(uVelocity, vR).x;
      float T = texture2D(uVelocity, vT).y;
      float B = texture2D(uVelocity, vB).y;
      float div = 0.5 * (R - L + T - B);
      gl_FragColor = vec4(div, 0.0, 0.0, 1.0);
    }
  `;

  const curlFS = `
    precision mediump float;
    varying vec2 vUv;
    varying vec2 vL;
    varying vec2 vR;
    varying vec2 vT;
    varying vec2 vB;
    uniform sampler2D uVelocity;
    void main () {
      float L = texture2D(uVelocity, vL).y;
      float R = texture2D(uVelocity, vR).y;
      float T = texture2D(uVelocity, vT).x;
      float B = texture2D(uVelocity, vB).x;
      float vorticity = R - L - T + B;
      gl_FragColor = vec4(0.5 * vorticity, 0.0, 0.0, 1.0);
    }
  `;

  const vorticityFS = `
    precision highp float;
    varying vec2 vUv;
    varying vec2 vL;
    varying vec2 vR;
    varying vec2 vT;
    varying vec2 vB;
    uniform sampler2D uVelocity;
    uniform sampler2D uCurl;
    uniform float curl;
    uniform float dt;
    void main () {
      float L = texture2D(uCurl, vL).x;
      float R = texture2D(uCurl, vR).x;
      float T = texture2D(uCurl, vT).x;
      float B = texture2D(uCurl, vB).x;
      float C = texture2D(uCurl, vUv).x;
      vec2 force = 0.5 * vec2(abs(T) - abs(B), abs(R) - abs(L));
      force /= length(force) + 0.0001;
      force *= curl * C;
      force.y *= -1.0;
      vec2 vel = texture2D(uVelocity, vUv).xy + force * dt;
      gl_FragColor = vec4(clamp(vel, -1000.0, 1000.0), 0.0, 1.0);
    }
  `;

  const pressureFS = `
    precision mediump float;
    varying vec2 vUv;
    varying vec2 vL;
    varying vec2 vR;
    varying vec2 vT;
    varying vec2 vB;
    uniform sampler2D uPressure;
    uniform sampler2D uDivergence;
    void main () {
      float L = texture2D(uPressure, vL).x;
      float R = texture2D(uPressure, vR).x;
      float T = texture2D(uPressure, vT).x;
      float B = texture2D(uPressure, vB).x;
      float div = texture2D(uDivergence, vUv).x;
      float pressure = (L + R + B + T - div) * 0.25;
      gl_FragColor = vec4(pressure, 0.0, 0.0, 1.0);
    }
  `;

  const gradientSubtractFS = `
    precision mediump float;
    varying vec2 vUv;
    varying vec2 vL;
    varying vec2 vR;
    varying vec2 vT;
    varying vec2 vB;
    uniform sampler2D uPressure;
    uniform sampler2D uVelocity;
    void main () {
      float L = texture2D(uPressure, vL).x;
      float R = texture2D(uPressure, vR).x;
      float T = texture2D(uPressure, vT).x;
      float B = texture2D(uPressure, vB).x;
      vec2 vel = texture2D(uVelocity, vUv).xy - vec2(R - L, T - B);
      gl_FragColor = vec4(vel, 0.0, 1.0);
    }
  `;

  const clearFS = `
    precision mediump float;
    varying vec2 vUv;
    uniform sampler2D uTexture;
    uniform float value;
    void main () {
      gl_FragColor = value * texture2D(uTexture, vUv);
    }
  `;

  const quadBuf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, -1, 1, 1, 1, 1, -1]), gl.STATIC_DRAW);
  const quadIdx = gl.createBuffer();
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, quadIdx);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array([0, 1, 2, 0, 2, 3]), gl.STATIC_DRAW);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.enableVertexAttribArray(0);

  function blit(target) {
    if (!target) {
      gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    } else {
      gl.viewport(0, 0, target.width, target.height);
      gl.bindFramebuffer(gl.FRAMEBUFFER, target.fbo);
    }
    gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 0);
  }

  function createFBO(w, h, internalFormat, format) {
    gl.activeTexture(gl.TEXTURE0);
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, internalFormat, w, h, 0, format, halfFloat, null);
    const fbo = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    return {
      texture: tex,
      fbo,
      width: w,
      height: h,
      texelSizeX: 1 / w,
      texelSizeY: 1 / h,
      attach(id) {
        gl.activeTexture(gl.TEXTURE0 + id);
        gl.bindTexture(gl.TEXTURE_2D, tex);
        return id;
      },
    };
  }

  function createDoubleFBO(w, h, internalFormat, format) {
    let fbo1 = createFBO(w, h, internalFormat, format);
    let fbo2 = createFBO(w, h, internalFormat, format);
    return {
      width: w,
      height: h,
      texelSizeX: fbo1.texelSizeX,
      texelSizeY: fbo1.texelSizeY,
      get read() { return fbo1; },
      get write() { return fbo2; },
      swap() { const t = fbo1; fbo1 = fbo2; fbo2 = t; },
    };
  }

  const rgbaFormat = isWebGL2 ? gl.RGBA16F : gl.RGBA;
  const rgFormat = isWebGL2 ? gl.RG16F : gl.RGBA;
  const rgBase = isWebGL2 ? gl.RG : gl.RGBA;
  const rFormat = isWebGL2 ? gl.R16F : gl.RGBA;
  const rBase = isWebGL2 ? gl.RED : gl.RGBA;

  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const w = Math.floor(window.innerWidth * dpr);
    const h = Math.floor(window.innerHeight * dpr);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
  }
  resizeCanvas();
  window.addEventListener("resize", resizeCanvas, { passive: true });

  const aspect = canvas.width / Math.max(canvas.height, 1);
  const simW = Math.round(config.SIM_RESOLUTION * aspect);
  const simH = config.SIM_RESOLUTION;
  const dyeW = Math.round(config.DYE_RESOLUTION * aspect);
  const dyeH = config.DYE_RESOLUTION;

  const dye = createDoubleFBO(dyeW, dyeH, rgbaFormat, gl.RGBA);
  const velocity = createDoubleFBO(simW, simH, rgFormat, rgBase);
  const divergence = createFBO(simW, simH, rFormat, rBase);
  const curl = createFBO(simW, simH, rFormat, rBase);
  const pressure = createDoubleFBO(simW, simH, rFormat, rBase);

  const splatProg = createProgram(baseVS, splatFS);
  const advectProg = createProgram(baseVS, advectionFS);
  const divProg = createProgram(baseVS, divergenceFS);
  const curlProg = createProgram(baseVS, curlFS);
  const vortProg = createProgram(baseVS, vorticityFS);
  const pressProg = createProgram(baseVS, pressureFS);
  const gradProg = createProgram(baseVS, gradientSubtractFS);
  const clearProg = createProgram(baseVS, clearFS);
  const dispProg = createProgram(baseVS, displayFS);

  function splat(x, y, dx, dy, color) {
    gl.useProgram(splatProg.program);
    gl.uniform1i(splatProg.uniforms.uTarget, velocity.read.attach(0));
    gl.uniform1f(splatProg.uniforms.aspectRatio, canvas.width / canvas.height);
    gl.uniform2f(splatProg.uniforms.point, x, y);
    gl.uniform3f(splatProg.uniforms.color, dx, dy, 0.0);
    gl.uniform1f(splatProg.uniforms.radius, config.SPLAT_RADIUS);
    blit(velocity.write);
    velocity.swap();

    gl.uniform1i(splatProg.uniforms.uTarget, dye.read.attach(0));
    gl.uniform3f(splatProg.uniforms.color, color.r, color.g, color.b);
    blit(dye.write);
    dye.swap();
  }

  let prevX = 0.5;
  let prevY = 0.5;
  let hasPointer = false;

  window.addEventListener("pointermove", (e) => {
    const x = e.clientX / window.innerWidth;
    const y = 1.0 - e.clientY / window.innerHeight;
    if (!hasPointer) {
      prevX = x;
      prevY = y;
      hasPointer = true;
      return;
    }
    const dx = (x - prevX) * config.SPLAT_FORCE;
    const dy = (y - prevY) * config.SPLAT_FORCE;
    prevX = x;
    prevY = y;
    if (Math.abs(dx) > 0.01 || Math.abs(dy) > 0.01) {
      splat(x, y, dx, dy, { r: 0.14, g: 0.24, b: 0.02 });
    }
  }, { passive: true });

  // Gentle initial swirl so hero looks alive immediately
  setTimeout(() => {
    splat(0.32, 0.45, 220, 90, { r: 0.16, g: 0.26, b: 0.02 });
    splat(0.68, 0.55, -200, -80, { r: 0.12, g: 0.22, b: 0.02 });
  }, 180);

  let lastTime = Date.now();
  function step() {
    const now = Date.now();
    const dt = Math.min((now - lastTime) / 1000, 0.0166);
    lastTime = now;

    gl.disable(gl.BLEND);

    gl.useProgram(curlProg.program);
    gl.uniform2f(curlProg.uniforms.texelSize, velocity.texelSizeX, velocity.texelSizeY);
    gl.uniform1i(curlProg.uniforms.uVelocity, velocity.read.attach(0));
    blit(curl);

    gl.useProgram(vortProg.program);
    gl.uniform2f(vortProg.uniforms.texelSize, velocity.texelSizeX, velocity.texelSizeY);
    gl.uniform1i(vortProg.uniforms.uVelocity, velocity.read.attach(0));
    gl.uniform1i(vortProg.uniforms.uCurl, curl.attach(1));
    gl.uniform1f(vortProg.uniforms.curl, config.CURL);
    gl.uniform1f(vortProg.uniforms.dt, dt);
    blit(velocity.write);
    velocity.swap();

    gl.useProgram(divProg.program);
    gl.uniform2f(divProg.uniforms.texelSize, velocity.texelSizeX, velocity.texelSizeY);
    gl.uniform1i(divProg.uniforms.uVelocity, velocity.read.attach(0));
    blit(divergence);

    gl.useProgram(clearProg.program);
    gl.uniform1i(clearProg.uniforms.uTexture, pressure.read.attach(0));
    gl.uniform1f(clearProg.uniforms.value, config.PRESSURE);
    blit(pressure.write);
    pressure.swap();

    gl.useProgram(pressProg.program);
    gl.uniform2f(pressProg.uniforms.texelSize, velocity.texelSizeX, velocity.texelSizeY);
    gl.uniform1i(pressProg.uniforms.uDivergence, divergence.attach(0));
    for (let i = 0; i < config.PRESSURE_ITERATIONS; i += 1) {
      gl.uniform1i(pressProg.uniforms.uPressure, pressure.read.attach(1));
      blit(pressure.write);
      pressure.swap();
    }

    gl.useProgram(gradProg.program);
    gl.uniform2f(gradProg.uniforms.texelSize, velocity.texelSizeX, velocity.texelSizeY);
    gl.uniform1i(gradProg.uniforms.uPressure, pressure.read.attach(0));
    gl.uniform1i(gradProg.uniforms.uVelocity, velocity.read.attach(1));
    blit(velocity.write);
    velocity.swap();

    gl.useProgram(advectProg.program);
    gl.uniform2f(advectProg.uniforms.texelSize, velocity.texelSizeX, velocity.texelSizeY);
    const velId = velocity.read.attach(0);
    gl.uniform1i(advectProg.uniforms.uVelocity, velId);
    gl.uniform1i(advectProg.uniforms.uSource, velId);
    gl.uniform1f(advectProg.uniforms.dt, dt);
    gl.uniform1f(advectProg.uniforms.dissipation, config.VELOCITY_DISSIPATION);
    blit(velocity.write);
    velocity.swap();

    gl.uniform1i(advectProg.uniforms.uVelocity, velocity.read.attach(0));
    gl.uniform1i(advectProg.uniforms.uSource, dye.read.attach(1));
    gl.uniform1f(advectProg.uniforms.dissipation, config.DENSITY_DISSIPATION);
    blit(dye.write);
    dye.swap();

    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.enable(gl.BLEND);
    gl.useProgram(dispProg.program);
    gl.uniform1i(dispProg.uniforms.uTexture, dye.read.attach(0));
    blit(null);

    requestAnimationFrame(step);
  }

  requestAnimationFrame(step);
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

function setupCommandPalette(data) {
  const overlay = document.getElementById("cmd-overlay");
  const input = document.getElementById("cmd-input");
  const list = document.getElementById("cmd-list");
  const trigger = document.getElementById("cmd-trigger");
  if (!overlay || !input || !list) return;

  const endpoint = `${window.location.origin}/mcp`;
  const commands = [
    { label: "Go to About", tag: "Section", run: () => { window.location.hash = "#about"; } },
    { label: "Go to Career / Experience", tag: "Section", run: () => { window.location.hash = "#experience"; } },
    { label: "Go to Featured Projects", tag: "Section", run: () => { window.location.hash = "#projects"; } },
    { label: "Go to Technical Skills", tag: "Section", run: () => { window.location.hash = "#skills"; } },
    { label: "Go to Connect", tag: "Section", run: () => { window.location.hash = "#contact"; } },
    { label: "Open MCP Server Console", tag: "Page", run: () => { window.location.href = "/mcp.html"; } },
    {
      label: "Copy MCP Endpoint URL",
      tag: "Copy",
      run: () => navigator.clipboard?.writeText(endpoint),
    },
    ...(data?.contact?.email
      ? [
          {
            label: `Copy Email (${data.contact.email})`,
            tag: "Copy",
            run: () => navigator.clipboard?.writeText(data.contact.email),
          },
        ]
      : []),
    ...(data?.contact?.github
      ? [{ label: "Open GitHub Profile", tag: "Link", run: () => window.open(data.contact.github, "_blank", "noopener") }]
      : []),
    ...(data?.contact?.linkedin
      ? [{ label: "Open LinkedIn Profile", tag: "Link", run: () => window.open(data.contact.linkedin, "_blank", "noopener") }]
      : []),
    ...(data?.contact?.resumeUrl
      ? [{ label: "View Full Résumé", tag: "Link", run: () => window.open(data.contact.resumeUrl, "_blank", "noopener") }]
      : []),
    ...(data?.projects || [])
      .filter((p) => p.links?.live)
      .map((p) => ({
        label: `Launch ${p.name} Live`,
        tag: "Live",
        run: () => window.open(p.links.live, "_blank", "noopener"),
      })),
  ];

  let filtered = commands;
  let selectedIdx = 0;

  function renderList() {
    list.replaceChildren();
    if (filtered.length === 0) {
      list.append(el("div", "cmd-empty", "No matching commands."));
      return;
    }
    filtered.forEach((cmd, idx) => {
      const btn = el("button", `cmd-item${idx === selectedIdx ? " selected" : ""}`);
      btn.type = "button";
      btn.setAttribute("role", "option");
      btn.setAttribute("aria-selected", String(idx === selectedIdx));
      btn.append(el("span", "", cmd.label), el("span", "cmd-item-tag", cmd.tag));
      btn.addEventListener("mouseenter", () => {
        selectedIdx = idx;
        renderList();
      });
      btn.addEventListener("click", () => {
        execute(idx);
      });
      list.append(btn);
    });
  }

  function openPalette() {
    overlay.classList.add("open");
    overlay.setAttribute("aria-hidden", "false");
    input.value = "";
    filtered = commands;
    selectedIdx = 0;
    renderList();
    setTimeout(() => input.focus(), 10);
  }

  function closePalette() {
    overlay.classList.remove("open");
    overlay.setAttribute("aria-hidden", "true");
  }

  function execute(idx) {
    const cmd = filtered[idx];
    if (!cmd) return;
    closePalette();
    cmd.run();
  }

  input.addEventListener("input", () => {
    const q = input.value.trim().toLowerCase();
    filtered = q
      ? commands.filter(
          (c) => c.label.toLowerCase().includes(q) || c.tag.toLowerCase().includes(q)
        )
      : commands;
    selectedIdx = 0;
    renderList();
  });

  input.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (filtered.length > 0) {
        selectedIdx = (selectedIdx + 1) % filtered.length;
        renderList();
      }
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (filtered.length > 0) {
        selectedIdx = (selectedIdx - 1 + filtered.length) % filtered.length;
        renderList();
      }
    } else if (e.key === "Enter") {
      e.preventDefault();
      execute(selectedIdx);
    } else if (e.key === "Escape") {
      closePalette();
    }
  });

  overlay.addEventListener("click", (e) => {
    if (e.target === overlay) closePalette();
  });

  if (trigger) {
    trigger.addEventListener("click", openPalette);
  }

  window.addEventListener("keydown", (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      if (overlay.classList.contains("open")) {
        closePalette();
      } else {
        openPalette();
      }
    } else if (e.key === "Escape" && overlay.classList.contains("open")) {
      closePalette();
    }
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
    setupCommandPalette(data);
    observeReveals();
  } catch (err) {
    console.error("Failed to load portfolio data:", err);
    startTyping("DEV RAJPUT");
    setupCommandPalette(null);
    observeReveals();
  }
}

initPortfolio();
