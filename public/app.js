const state = {
  slug: "dev-rajput",
  mcpUrl: `${window.location.origin}/mcp`,
  activeTool: "get_profile",
  activeClient: "gemini",
  showRawRpc: false,
  lastRpcPayload: null,
  lastParsedText: "",
};

const els = {
  navInitials: document.getElementById("nav-initials"),
  navBrand: document.getElementById("nav-brand"),
  navLatency: document.getElementById("nav-latency"),
  heroLatency: document.getElementById("hero-latency"),
  heroWatermark: document.getElementById("hero-watermark"),
  metaName: document.getElementById("meta-name"),
  metaRole: document.getElementById("meta-role"),
  mcpUrl: document.getElementById("mcp-url"),
  copyUrlBtn: document.getElementById("copy-url-btn"),
  portraitFrame: document.getElementById("portrait-frame"),
  portraitPlaceholder: document.getElementById("portrait-placeholder"),
  toolButtons: document.querySelectorAll(".tool-btn"),
  searchForm: document.getElementById("search-form"),
  searchInput: document.getElementById("search-input"),
  activeToolLabel: document.getElementById("active-tool-label"),
  consoleLatency: document.getElementById("console-latency"),
  consoleOutput: document.getElementById("console-output"),
  toggleRawBtn: document.getElementById("toggle-raw-btn"),
  tabButtons: document.querySelectorAll(".tab-btn"),
  connectSnippet: document.getElementById("connect-snippet"),
  copySnippetBtn: document.getElementById("copy-snippet-btn"),
};

function getClientSnippet(client) {
  const { slug, mcpUrl } = state;
  switch (client) {
    case "gemini":
      return `gemini mcp add --transport http ${slug} ${mcpUrl}`;
    case "claude":
      return `claude mcp add --transport http ${slug} ${mcpUrl}`;
    case "cursor":
      return JSON.stringify(
        {
          mcpServers: {
            [slug]: {
              url: mcpUrl,
            },
          },
        },
        null,
        2
      );
    case "json":
    default:
      return JSON.stringify(
        {
          mcpServers: {
            [slug]: {
              transport: "http",
              url: mcpUrl,
            },
          },
        },
        null,
        2
      );
  }
}

function renderConnectSnippet() {
  els.connectSnippet.textContent = getClientSnippet(state.activeClient);
}

async function copyWithFeedback(button, text, defaultLabel) {
  try {
    await navigator.clipboard.writeText(text);
    button.textContent = "COPIED";
    button.classList.add("is-copied");
    setTimeout(() => {
      button.textContent = defaultLabel;
      button.classList.remove("is-copied");
    }, 1600);
  } catch {
    button.textContent = "FAILED";
    setTimeout(() => {
      button.textContent = defaultLabel;
    }, 1600);
  }
}

async function loadConfigAndHealth() {
  const t0 = performance.now();
  try {
    const [healthRes, configRes] = await Promise.all([
      fetch("/health"),
      fetch("/api/config"),
    ]);
    const latency = Math.max(1, Math.round(performance.now() - t0));

    if (healthRes.ok) {
      els.navLatency.textContent = `${latency}MS`;
      els.heroLatency.textContent = `${latency}MS`;
    }

    if (configRes.ok) {
      const cfg = await configRes.json();
      state.slug = cfg.server?.slug || state.slug;
      state.mcpUrl = cfg.server?.publicUrl || `${window.location.origin}/mcp`;

      els.navInitials.textContent = cfg.identity.initials;
      els.navBrand.textContent = cfg.identity.brandName;
      els.heroWatermark.textContent = cfg.identity.watermarkName;
      els.metaName.textContent = cfg.identity.fullName;
      els.metaRole.textContent = cfg.identity.role;
      els.mcpUrl.textContent = state.mcpUrl;
      document.title = `MCP Server | ${cfg.identity.fullName}`;

      if (cfg.identity.avatarUrl) {
        const img = document.createElement("img");
        img.src = cfg.identity.avatarUrl;
        img.alt = `${cfg.identity.fullName} portrait`;
        els.portraitFrame.classList.add("has-photo");
        els.portraitPlaceholder.replaceWith(img);
      }

      renderConnectSnippet();
    }
  } catch (err) {
    console.error("Failed to load config/health:", err);
  }
}

function renderConsoleOutput() {
  if (state.showRawRpc) {
    els.consoleOutput.textContent = JSON.stringify(state.lastRpcPayload, null, 2);
  } else {
    els.consoleOutput.textContent = state.lastParsedText;
  }
}

async function callMcpTool(toolName, args = {}) {
  state.activeTool = toolName;
  els.activeToolLabel.textContent = `tools/call → ${toolName}`;
  els.consoleOutput.textContent = `Calling ${toolName}...`;

  els.toolButtons.forEach((btn) => {
    btn.classList.toggle("is-active", btn.dataset.tool === toolName);
  });

  const rpcRequest = {
    jsonrpc: "2.0",
    id: Date.now(),
    method: "tools/call",
    params: {
      name: toolName,
      arguments: args,
    },
  };

  const t0 = performance.now();
  try {
    const res = await fetch("/mcp", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json, text/event-stream",
      },
      body: JSON.stringify(rpcRequest),
    });

    const elapsed = Math.max(1, Math.round(performance.now() - t0));
    els.consoleLatency.textContent = `${elapsed} ms`;

    const data = await res.json();
    state.lastRpcPayload = { request: rpcRequest, response: data };
    state.lastParsedText =
      data?.result?.content?.[0]?.text ?? JSON.stringify(data, null, 2);

    renderConsoleOutput();
  } catch (err) {
    els.consoleOutput.textContent = `Request failed: ${err.message}`;
  }
}

// Event bindings
els.copyUrlBtn.addEventListener("click", () => {
  copyWithFeedback(els.copyUrlBtn, state.mcpUrl, "COPY URL");
});

els.copySnippetBtn.addEventListener("click", () => {
  copyWithFeedback(els.copySnippetBtn, getClientSnippet(state.activeClient), "COPY");
});

els.toolButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    const tool = btn.dataset.tool;
    const args =
      tool === "search_portfolio"
        ? { query: els.searchInput.value.trim() || "Claude API" }
        : {};
    callMcpTool(tool, args);
  });
});

els.searchForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const query = els.searchInput.value.trim();
  if (!query) return;
  callMcpTool("search_portfolio", { query });
});

els.toggleRawBtn.addEventListener("click", () => {
  state.showRawRpc = !state.showRawRpc;
  els.toggleRawBtn.classList.toggle("is-active", state.showRawRpc);
  if (state.lastRpcPayload) {
    renderConsoleOutput();
  }
});

els.tabButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    state.activeClient = btn.dataset.client;
    els.tabButtons.forEach((b) => {
      const active = b.dataset.client === state.activeClient;
      b.classList.toggle("is-active", active);
      b.setAttribute("aria-selected", String(active));
    });
    renderConnectSnippet();
  });
});

// Init
renderConnectSnippet();
loadConfigAndHealth();
callMcpTool("get_profile");
