const API_BASE_URL = "http://127.0.0.1:8000";
const STORAGE = {
  language: "sewasahaya.language",
  service: "sewasahaya.selectedServiceId",
  clarification: "sewasahaya.clarification",
  clarificationSuggestion: "sewasahaya.clarificationSuggestion",
  verification: "sewasahaya.verificationResult",
  guidedForm: "sewasahaya.guidedFormId",
  guidedValues: "sewasahaya.guidedValues",
  guidedDrafts: "sewasahaya.guidedFormDrafts",
};

function safeJsonParse(raw, fallback) {
  try { return raw ? JSON.parse(raw) : fallback; } catch { return fallback; }
}

const storedGuidedDrafts = safeJsonParse(localStorage.getItem(STORAGE.guidedDrafts), {});
const legacyGuidedValues = safeJsonParse(localStorage.getItem(STORAGE.guidedValues), {});

const state = {
  language: localStorage.getItem(STORAGE.language) || "singlish",
  services: [],
  selectedServiceId: localStorage.getItem(STORAGE.service) || "",
  verification: safeJsonParse(localStorage.getItem(STORAGE.verification), null),
  clarification: safeJsonParse(
    localStorage.getItem(STORAGE.clarificationSuggestion) ||
      localStorage.getItem(STORAGE.clarification),
    null
  ),
  guidedForms: [],
  guidedFormId: localStorage.getItem(STORAGE.guidedForm) || "",
  guidedDrafts: storedGuidedDrafts && typeof storedGuidedDrafts === "object" ? storedGuidedDrafts : {},
  guidedValues: legacyGuidedValues && typeof legacyGuidedValues === "object" ? legacyGuidedValues : {},
  selectedFile: null,
  previewUrl: null,
};

function read(key, fallback = "") {
  try { return localStorage.getItem(key) || fallback; } catch { return fallback; }
}

function save(key, value) {
  try {
    if (value === undefined || value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, typeof value === "string" ? value : JSON.stringify(value));
  } catch {}
}

function localized(value, fallback = "") {
  if (!value) return fallback;
  if (typeof value === "string") return value;
  return value[state.language] || value.singlish || value.en || Object.values(value)[0] || fallback;
}

function escapeHtml(value) {
  const div = document.createElement("div");
  div.textContent = String(value ?? "");
  return div.innerHTML;
}

function buildPortalChrome() {
  const page = document.body.dataset.page || "home";
  const active = {
    home: "index.html", checklist: "checklist.html", verify: "verify.html",
    prep: "prep.html", guided: "guided-forms.html",
  }[page];
  const header = document.getElementById("portal-header");
  if (header) {
    header.innerHTML = `
      <div class="top-utility"><div class="portal-container utility-inner">
        <div class="utility-left"><span class="privacy-badge">No Permanent Storage</span></div>
        <div class="utility-right"><span class="live-status"><span class="status-dot"></span><span id="backend-status">Checking backend</span></span><div class="lang-switcher" aria-label="Language"><button class="lang-btn ${state.language === "sinhala" ? "active" : ""}" data-language="sinhala" type="button">සිංහල</button><button class="lang-btn ${state.language === "tamil" ? "active" : ""}" data-language="tamil" type="button">தமிழ்</button><button class="lang-btn ${state.language === "singlish" ? "active" : ""}" data-language="singlish" type="button">Singlish</button></div></div>
      </div></div>
      <header class="main-header"><div class="portal-container header-inner">
        <a class="brand" href="index.html" aria-label="SewaSahaya AI home"><span class="brand-mark">SS</span><span class="brand-copy"><strong>SewaSahaya AI</strong><small>Sri Lanka Civic Pre-Check</small></span></a>
        <form class="global-search" id="global-search-form"><input id="global-search-input" type="search" placeholder="Search services, certificates, NIC..." aria-label="Global service search"><button type="submit" aria-label="Search">⌕</button></form>
        <nav class="main-nav" aria-label="Primary navigation">
          <a class="nav-link ${active === "index.html" ? "active" : ""}" href="index.html">Home</a>
          <a class="nav-link ${active === "checklist.html" ? "active" : ""}" href="checklist.html">Smart Checklist</a>
          <a class="nav-link ${active === "verify.html" ? "active" : ""}" href="verify.html">Form Check</a>
          <a class="nav-link ${active === "prep.html" ? "active" : ""}" href="prep.html">Visit & Counter Prep</a>
          <a class="nav-link ${active === "guided-forms.html" ? "active" : ""}" href="guided-forms.html">Guided Forms</a>
        </nav>
      </div></header>`;
  }
  const footer = document.getElementById("portal-footer");
  if (footer) {
    footer.innerHTML = `<footer class="portal-footer"><div class="portal-container footer-inner"><div class="footer-brand"><strong>SewaSahaya AI</strong><span>Unofficial public-service preparation assistant</span></div><nav class="footer-links" aria-label="Footer"><a href="index.html">Home</a><a href="checklist.html">Smart Checklist</a><a href="verify.html">Form Check</a><a href="prep.html">Counter Prep</a><a href="guided-forms.html">Guided Forms</a></nav><p class="footer-disclaimer">AI guidance is for preparation only. Final approval and official requirements rest with the relevant Sri Lankan government office. Uploaded images are processed transiently and are not permanently stored.</p></div></footer>`;
  }

  document.querySelectorAll(".lang-btn").forEach(button => {
    button.addEventListener("click", () => {
      if (page === "home") {
        return;
      }
      state.language = button.dataset.language;
      save(STORAGE.language, state.language);
      document.querySelectorAll(".lang-btn").forEach(b => b.classList.toggle("active", b === button));
      location.reload();
    });
  });

  const searchForm = document.getElementById("global-search-form");
  if (searchForm) searchForm.addEventListener("submit", event => {
    event.preventDefault();
    const query = document.getElementById("global-search-input").value.trim();
    if (!query) return;
    save(STORAGE.clarification, { query, fromGlobalSearch: true });
    save(STORAGE.clarificationSuggestion, { query, fromGlobalSearch: true });
    const guidedMatch = /birth|marriage|death|nic|appointment|b63|certificate|uppanna|uppenna|pirappu/i.test(query);
    if (guidedMatch) {
      if (/birth|b63|uppenna/i.test(query)) save(STORAGE.guidedForm, "birth-certificate-app");
      else if (/marriage/i.test(query)) save(STORAGE.guidedForm, "marriage-certificate-app");
      else if (/death|funeral/i.test(query)) save(STORAGE.guidedForm, "death-certificate-app");
      else if (/nic/i.test(query)) save(STORAGE.guidedForm, "nic-application");
      else if (/appointment/i.test(query)) save(STORAGE.guidedForm, "appointment");
    }
    location.href = guidedMatch ? "guided-forms.html" : "checklist.html";
  });
}

async function checkBackendHealth() {
  try {
    const response = await fetch(`${API_BASE_URL}/health`);
    if (!response.ok) throw new Error();
    const data = await response.json();
    const el = document.getElementById("backend-status");
    if (el) el.textContent = data.gemini_configured ? "Backend online • Gemini ready" : "Backend online • Gemini optional";
  } catch {
    const el = document.getElementById("backend-status");
    if (el) el.textContent = "Backend offline";
  }
}

async function loadServices() {
  try {
    const response = await fetch(`${API_BASE_URL}/api/services`);
    if (!response.ok) throw new Error();
    const data = await response.json();
    state.services = data.services || [];
  } catch {
    state.services = [];
  }
  if (document.body.dataset.page === "home" && state.services.length) {
    const count = document.getElementById("home-service-count");
    if (count) count.textContent = `${state.services.length} services`;
  }
  return state.services;
}

function getService(id) {
  return state.services.find(service => service.id === id);
}

function initHome() {
  document.querySelectorAll(".popular-card").forEach(card => {
    card.addEventListener("click", () => {
      const serviceId = card.dataset.service;
      save(STORAGE.service, serviceId);
      state.selectedServiceId = serviceId;
      const guidedMapping = {
        "birth-certificate-app": "birth-certificate-app",
        "marriage-certificate-app": "marriage-certificate-app",
        "death-certificate-app": "death-certificate-app",
        "nic-application": "nic-application",
        "appointment": "appointment",
      };
      if (guidedMapping[serviceId]) {
        save(STORAGE.guidedForm, guidedMapping[serviceId]);
      }
      if (card.dataset.target === "guided-forms.html" || card.dataset.target === "prep.html") {
        save(STORAGE.clarificationSuggestion, { suggested_service_id: serviceId });
      }
      location.href = card.dataset.target || "checklist.html";
    });
  });
}

function initChecklist() {
  const search = document.getElementById("service-search");
  const directory = document.getElementById("service-directory");
  const categoryPills = document.getElementById("category-pills");
  const clarifyBanner = document.getElementById("clarify-banner");
  const clarifyMessage = document.getElementById("clarify-message");
  const clarifySelect = document.getElementById("clarify-select-btn");
  let selectedCategory = "all";
  let suggestedId = state.clarification?.suggested_service_id || "";

  function renderPills() {
    const categories = [...new Set(state.services.map(s => s.category))];
    categoryPills.innerHTML = `<button type="button" class="category-pill ${selectedCategory === "all" ? "active" : ""}" data-category="all">All</button>` +
      categories.map(cat => `<button type="button" class="category-pill ${selectedCategory === cat ? "active" : ""}" data-category="${escapeHtml(cat)}">${escapeHtml(cat)}</button>`).join("");
  }

  function renderDirectory() {
    const query = search.value.trim().toLowerCase();
    const filtered = state.services.filter(service => {
      const categoryMatch = selectedCategory === "all" || service.category === selectedCategory;
      const text = `${service.id} ${localized(service.title)} ${localized(service.summary)} ${service.category}`.toLowerCase();
      return categoryMatch && (!query || text.includes(query));
    });
    directory.innerHTML = filtered.length ? filtered.map(service => `
      <button type="button" class="service-card ${state.selectedServiceId === service.id ? "active" : ""}" data-service-id="${service.id}">
        <strong>${escapeHtml(localized(service.title))}</strong><small>${escapeHtml(service.category)}</small>
      </button>`).join("") : `<p class="empty-state">No matching services. Try a different phrase.</p>`;
  }

  function selectService(id) {
    state.selectedServiceId = id;
    save(STORAGE.service, id);
    renderDirectory();
    const service = getService(id);
    if (!service) return;
    document.getElementById("selected-service-title").textContent = localized(service.title);
    document.getElementById("selected-service-category").textContent = service.category;
    document.getElementById("selected-service-office").textContent = `Relevant office: ${localized(service.office)}`;
    document.getElementById("checklist-items").innerHTML = (service.checklist || []).map(item =>
      `<label class="checklist-item"><input type="checkbox"><span>${escapeHtml(localized(item.label))}</span>${item.required ? `<span class="required">Required</span>` : ""}</label>`
    ).join("") || `<p class="empty-state">No checklist items available.</p>`;
    document.getElementById("service-steps").innerHTML = (service.steps?.[state.language] || service.steps?.singlish || []).map(step => `<li>${escapeHtml(step)}</li>`).join("");
    document.getElementById("service-next-steps").textContent = localized(service.next_steps);
  }

  renderPills();
  renderDirectory();
  if (state.selectedServiceId) selectService(state.selectedServiceId);

  categoryPills.addEventListener("click", event => {
    const button = event.target.closest("[data-category]");
    if (!button) return;
    selectedCategory = button.dataset.category;
    renderPills(); renderDirectory();
  });
  directory.addEventListener("click", event => {
    const card = event.target.closest("[data-service-id]");
    if (card) selectService(card.dataset.serviceId);
  });
  search.addEventListener("input", renderDirectory);

  async function clarify() {
    const query = search.value.trim();
    if (!query) return;
    try {
      const response = await fetch(`${API_BASE_URL}/api/clarify-intent`, {
        method: "POST", headers: {"Content-Type":"application/json"},
        body: JSON.stringify({ query, language: state.language }),
      });
      if (response.ok) {
        const data = await response.json();
        suggestedId = data.suggested_service_id || data.service_id || "";
        if (suggestedId) {
          clarifyBanner.hidden = false;
          clarifyMessage.textContent = data.clarification_message || data.message || "A matching government service was identified.";
          clarifySelect.dataset.serviceId = suggestedId;
          save(STORAGE.clarification, { suggested_service_id: suggestedId, message: clarifyMessage.textContent });
          save(STORAGE.clarificationSuggestion, { suggested_service_id: suggestedId, message: clarifyMessage.textContent });
          return;
        }
      }
    } catch {}
    const queryLower = query.toLowerCase();
    const match = state.services.find(service => {
      const haystack = `${service.id} ${localized(service.title)} ${localized(service.summary)} ${(service.keywords || []).join(" ")}`.toLowerCase();
      return queryLower.split(/\s+/).some(word => word.length > 2 && haystack.includes(word));
    });
    if (match) {
      suggestedId = match.id;
      clarifySelect.dataset.serviceId = match.id;
      clarifyMessage.textContent = `Suggested: ${localized(match.title)}`;
      clarifyBanner.hidden = false;
    }
  }
  document.getElementById("clarify-btn").addEventListener("click", clarify);
  search.addEventListener("keydown", event => { if (event.key === "Enter") { event.preventDefault(); clarify(); } });
  clarifySelect.addEventListener("click", () => {
    if (suggestedId) selectService(suggestedId);
    clarifyBanner.hidden = true;
  });
  document.getElementById("clarify-dismiss-btn").addEventListener("click", () => { clarifyBanner.hidden = true; });
  const voiceButton = document.getElementById("voice-search-btn");
  const voiceStatus = document.getElementById("voice-search-status");
  if (voiceButton) {
    voiceButton.addEventListener("click", () => {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!SpeechRecognition) {
        voiceStatus.textContent = "Voice search is not supported by this browser. Please type your request.";
        voiceStatus.hidden = false;
        return;
      }
      const recognition = new SpeechRecognition();
      recognition.lang = state.language === "sinhala" ? "si-LK" : state.language === "tamil" ? "ta-LK" : "en-LK";
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;
      recognition.onstart = () => {
        voiceStatus.textContent = "Listening...";
        voiceStatus.hidden = false;
        voiceButton.disabled = true;
      };
      recognition.onresult = event => {
        const transcript = event.results[0][0].transcript;
        search.value = transcript;
        clarify();
      };
      recognition.onerror = () => {
        voiceStatus.textContent = "Voice search could not start. Please type your request.";
        voiceStatus.hidden = false;
      };
      recognition.onend = () => {
        voiceButton.disabled = false;
      };
      recognition.start();
    });
  }
  document.getElementById("listen-service-btn").addEventListener("click", () => {
    const service = getService(state.selectedServiceId);
    if (!service || !("speechSynthesis" in window)) return;
    speechSynthesis.cancel();
    const text = `${localized(service.title)}. ${localized(service.summary)}. ${localized(service.office)}`;
    speechSynthesis.speak(new SpeechSynthesisUtterance(text));
  });
  document.getElementById("retry-services-btn").addEventListener("click", async () => { await loadServices(); initChecklist(); });

  if (state.clarification?.query) search.value = state.clarification.query;
  if (suggestedId) {
    clarifyBanner.hidden = false;
    clarifySelect.dataset.serviceId = suggestedId;
  }
}

async function initVerify() {
  const select = document.getElementById("verify-service-select");
  select.innerHTML = state.services.map(service =>
    `<option value="${service.id}">${escapeHtml(localized(service.title))}</option>`
  ).join("");
  if (state.selectedServiceId && state.services.some(service => service.id === state.selectedServiceId)) {
    select.value = state.selectedServiceId;
  } else if (select.options.length) {
    state.selectedServiceId = select.value;
    save(STORAGE.service, state.selectedServiceId);
  }
  select.addEventListener("change", () => {
    state.selectedServiceId = select.value;
    save(STORAGE.service, select.value);
    state.verification = null;
    save(STORAGE.verification, null);
    document.getElementById("result-placeholder").hidden = false;
    document.getElementById("result-container").hidden = true;
  });

  const input = document.getElementById("document-input");
  const dropZone = document.getElementById("drop-zone");
  const previewWrap = document.getElementById("image-preview-wrap");
  const preview = document.getElementById("image-preview");
  const fileError = document.getElementById("file-error");

  function selectFile(file) {
    fileError.hidden = true;
    if (!["image/jpeg","image/png","image/webp"].includes(file?.type)) {
      fileError.textContent = "Please select a JPG, PNG or WEBP image."; fileError.hidden = false; return;
    }
    if (file.size > 5 * 1024 * 1024) {
      fileError.textContent = "Image exceeds the 5 MB limit."; fileError.hidden = false; return;
    }
    state.selectedFile = file;
    if (state.previewUrl) URL.revokeObjectURL(state.previewUrl);
    state.previewUrl = URL.createObjectURL(file);
    preview.src = state.previewUrl;
    document.getElementById("file-meta").textContent = `${file.name} · ${Math.round(file.size / 1024)} KB`;
    previewWrap.hidden = false;
  }
  dropZone.addEventListener("click", () => input.click());
  dropZone.addEventListener("keydown", event => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); input.click(); } });
  ["dragenter","dragover"].forEach(type => dropZone.addEventListener(type, event => { event.preventDefault(); dropZone.classList.add("dragging"); }));
  ["dragleave","drop"].forEach(type => dropZone.addEventListener(type, event => { event.preventDefault(); dropZone.classList.remove("dragging"); }));
  dropZone.addEventListener("drop", event => selectFile(event.dataTransfer.files[0]));
  input.addEventListener("change", () => selectFile(input.files[0]));
  document.getElementById("clear-file-btn").addEventListener("click", () => {
    state.selectedFile = null; input.value = ""; previewWrap.hidden = true;
  });

  if (state.verification) renderVerification(state.verification);

  document.getElementById("verify-form").addEventListener("submit", async event => {
    event.preventDefault();
    if (!state.selectedFile) { fileError.textContent = "Choose a form or document image first."; fileError.hidden = false; return; }
    const loading = document.getElementById("loading-panel");
    const errorBox = document.getElementById("verify-error-box");
    const button = document.getElementById("verify-btn");
    loading.hidden = false; errorBox.hidden = true; button.disabled = true;
    document.getElementById("verify-btn-text").textContent = "Checking...";
    const form = new FormData();
    form.append("service_id", select.value);
    form.append("language", state.language);
    form.append("file", state.selectedFile);
    try {
      const response = await fetch(`${API_BASE_URL}/api/verify-form`, { method:"POST", body:form });
      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || "Verification could not be completed.");
      state.verification = data; save(STORAGE.verification, data);
      renderVerification(data);
    } catch (error) {
      errorBox.hidden = false;
      document.getElementById("verify-error-text").textContent = error.message || "Could not reach the verification backend.";
    } finally {
      loading.hidden = true; button.disabled = false;
      document.getElementById("verify-btn-text").textContent = "Run AI Pre-Check";
    }
  });

  document.getElementById("listen-result-btn").addEventListener("click", () => {
    if (!state.verification || !("speechSynthesis" in window)) return;
    speechSynthesis.cancel();
    speechSynthesis.speak(new SpeechSynthesisUtterance(`${state.verification.overall_status}. ${state.verification.next_steps_summary || ""}`));
  });
}

function setList(id, items, empty = "None reported.") {
  const list = document.getElementById(id);
  list.innerHTML = items?.length ? items.map(item => `<li>${escapeHtml(item)}</li>`).join("") : `<li>${escapeHtml(empty)}</li>`;
}

function renderVerification(data) {
  document.getElementById("result-placeholder").hidden = true;
  document.getElementById("result-container").hidden = false;
  const banner = document.getElementById("status-banner");
  banner.className = `status-banner ${data.overall_status || ""}`;
  document.getElementById("result-status-badge").textContent = (data.overall_status || "needs_attention").replace("_"," ");
  document.getElementById("result-confidence-note").textContent = data.confidence_note || "";
  setList("verified-items-list", data.verified_items);
  setList("issues-items-list", data.missing_or_incorrect_items);
  setList("supporting-docs-list", data.missing_supporting_documents);
  document.getElementById("next-steps-summary-text").textContent = data.next_steps_summary || "";
  document.getElementById("result-disclaimer-text").textContent = data.disclaimer || "";
}

function initPrep() {
  const service = getService(state.selectedServiceId);
  document.getElementById("prep-service-title").textContent = service ? localized(service.title) : "Selected service";
  const vp = service?.visit_prep || {};
  document.getElementById("visit-prep-hours").innerHTML = Object.entries(vp.typical_hours || {}).map(([k,v]) => `<strong>${escapeHtml(k)}:</strong> ${escapeHtml(v)}<br>`).join("") || "Confirm opening hours with the office.";
  document.getElementById("visit-prep-fees").innerHTML = Object.entries(vp.fee_note || {}).map(([k,v]) => `<strong>${escapeHtml(k)}:</strong> ${escapeHtml(v)}<br>`).join("") || "Confirm applicable fees at the counter.";
  document.getElementById("visit-prep-expect-list").innerHTML = (vp.what_to_expect?.[state.language] || vp.what_to_expect?.singlish || []).map(v => `<li>${escapeHtml(v)}</li>`).join("") || "<li>Bring originals and photocopies.</li>";
  document.getElementById("prep-disclaimer").textContent = localized(vp.disclaimer) || "Indicative guidance only. Confirm hours, fees and requirements directly with the relevant office.";

  const verified = state.verification?.verified_items || [];
  const fixes = state.verification?.missing_or_incorrect_items || [];
  const checklist = service?.checklist?.filter(item => item.required).map(item => localized(item.label)) || [];
  setList("readiness-verified-list", verified, "No image pre-check completed yet.");
  setList("readiness-fix-list", fixes, "Review and bring the required originals.");
  setList("readiness-checklist-list", checklist, "Select a service on the Smart Checklist page.");
  document.getElementById("readiness-subtitle").textContent = service ? `Preparation draft for ${localized(service.title)}` : "Select a service to personalize this summary.";
  document.getElementById("readiness-footer-note").textContent = "Final requirements and approval rest with the relevant government officer.";

  document.getElementById("copy-summary-btn").addEventListener("click", async () => {
    const copyButton = document.getElementById("copy-summary-btn");
    copyButton.disabled = true;
    const text = ["SewaSahaya AI - Counter Readiness", document.getElementById("prep-service-title").textContent,
      "Fix or bring:", ...Array.from(document.querySelectorAll("#readiness-fix-list li")).map(li => `- ${li.textContent}`),
      "Checklist:", ...Array.from(document.querySelectorAll("#readiness-checklist-list li")).map(li => `- ${li.textContent}`)].join("\n");
    let copied = false;
    try {
      if (navigator.clipboard && window.isSecureContext) await navigator.clipboard.writeText(text);
      else throw new Error("Clipboard unavailable");
      copied = true;
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.setAttribute("readonly", "");
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      copied = document.execCommand("copy");
      textarea.remove();
    }
    const feedback = document.getElementById("copy-feedback");
    feedback.textContent = copied ? "Readiness summary copied!" : "Copy unavailable. Use the Print Summary button.";
    feedback.hidden = false;
    if (copied) document.getElementById("copy-summary-label").textContent = "Copied!";
    copyButton.disabled = false;
    setTimeout(() => {
      document.getElementById("copy-summary-label").textContent = "Copy Summary";
    }, 1800);
  });
  document.getElementById("print-summary-btn").addEventListener("click", () => window.print());
}

async function initGuidedForms() {
  let forms = [];
  try {
    const response = await fetch(`${API_BASE_URL}/api/guided-forms`);
    if (response.ok) forms = (await response.json()).guided_forms || [];
  } catch {}
  if (!forms.length) {
    try { const fallback = await fetch("app.js"); } catch {}
  }
  state.guidedForms = forms;
  const grid = document.getElementById("gf-directory-grid");
  const search = document.getElementById("gf-search");
  let category = "all";

  function filtered() {
    const query = search.value.trim().toLowerCase();
    return forms.filter(form => {
      const catOk = category === "all" || form.category === category;
      const text = `${form.id} ${localized(form.title)} ${localized(form.description)} ${localized(form.category_label)} ${(form.keywords || []).join(" ")}`.toLowerCase();
      return catOk && (!query || text.includes(query));
    });
  }
  function renderDirectory() {
    const list = filtered();
    document.getElementById("gf-directory-empty").hidden = list.length > 0;
    grid.innerHTML = list.map(form => `<button type="button" class="gf-directory-card ${state.guidedFormId === form.id ? "active" : ""}" data-form-id="${form.id}"><strong>${escapeHtml(localized(form.title))}</strong><p>${escapeHtml(localized(form.description))}</p><span class="tag">${form.fields?.length || 0} fields</span></button>`).join("");
  }

  const categories = [...new Set(forms.map(form => form.category))];
  document.getElementById("gf-category-pills").innerHTML = `<button type="button" class="category-pill ${category === "all" ? "active" : ""}" data-category="all">All</button>` +
    categories.map(cat => `<button type="button" class="category-pill" data-category="${escapeHtml(cat)}">${escapeHtml(forms.find(f => f.category === cat)?.category_label?.[state.language] || cat)}</button>`).join("");
  document.getElementById("gf-category-pills").addEventListener("click", event => {
    const button = event.target.closest("[data-category]");
    if (!button) return;
    category = button.dataset.category;
    document.querySelectorAll("#gf-category-pills .category-pill").forEach(b => b.classList.toggle("active", b === button));
    renderDirectory();
  });
  search.addEventListener("input", renderDirectory);
  grid.addEventListener("click", event => {
    const card = event.target.closest("[data-form-id]");
    if (card) selectGuidedForm(card.dataset.formId);
  });

  if (forms.length) {
    const selected = state.guidedFormId && forms.some(f => f.id === state.guidedFormId) ? state.guidedFormId : forms[0].id;
    selectGuidedForm(selected);
  }
  renderDirectory();

  document.getElementById("gf-clear-btn").addEventListener("click", () => {
    state.guidedValues = {};
    state.guidedDrafts[state.guidedFormId || ""] = {};
    save(STORAGE.guidedValues, {});
    save(STORAGE.guidedDrafts, state.guidedDrafts);
    if (state.guidedFormId) selectGuidedForm(state.guidedFormId);
  });
  document.getElementById("gf-dynamic-form").addEventListener("submit", event => {
    event.preventDefault();
    renderGuidedSummary();
  });
  document.getElementById("gf-copy-btn").addEventListener("click", async () => {
    const text = Array.from(document.querySelectorAll(".summary-row")).map(row => `${row.querySelector("strong").textContent}: ${row.querySelector("span").textContent}`).join("\n");
    const button = document.getElementById("gf-copy-btn");
    let copied = false;
    try {
      if (navigator.clipboard && window.isSecureContext) await navigator.clipboard.writeText(text);
      else throw new Error("Clipboard unavailable");
      copied = true;
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      copied = document.execCommand("copy");
      textarea.remove();
    }
    const original = button.textContent;
    button.textContent = copied ? "Copied!" : "Copy unavailable";
    setTimeout(() => { button.textContent = original; }, 1800);
  });
  document.getElementById("gf-print-btn").addEventListener("click", () => window.print());
}

function validateLocal(field, value) {
  const clean = value.trim();
  if (!clean) return { status:"error", message:"This field is required.", valid:false };
  if (field.rule === "full_name") {
    if (/[\d@#$%^&*_=+<>?/\\|{}[\]~]/.test(clean) || /\b[A-Za-z]\b/.test(clean)) return {status:"error",message:"Use the full name, not initials.",valid:false};
    if (clean.split(/\s+/).length < 2) return {status:"warning",message:"Add the surname or family name.",valid:false};
  }
  if (field.rule === "past_date" && !/^\d{4}-\d{2}-\d{2}$/.test(clean)) {
    return {status:"error",message:"Use YYYY-MM-DD format.",valid:false};
  }
  if (field.rule === "sri_lanka_nic" && !/^(?:\d{9}[VvXx]|\d{12})$/.test(clean.replace(/\s/g,""))) return {status:"error",message:"Use 9 digits plus V/X or 12 digits.",valid:false};
  if (field.rule === "sri_lanka_phone" && !/^(?:0\d{9}|\+94\d{9})$/.test(clean.replace(/[\s-]/g,""))) return {status:"error",message:"Use 07XXXXXXXX or +947XXXXXXXX.",valid:false};
  if (field.type === "text" && clean.length < 2) return {status:"warning",message:"Enter a little more detail.",valid:false};
  return {status:"valid",message:"Good fit.",valid:true};
}

async function assistGuidedField(form, field, value) {
  const box = document.getElementById("gf-assist-active");
  box.className = "gf-assist-box";
  box.innerHTML = `<span class="gf-assist-badge">Checking format...</span>`;
  try {
    const response = await fetch(`${API_BASE_URL}/api/field-assist`, {
      method:"POST", headers:{"Content-Type":"application/json"},
      body:JSON.stringify({
        service_title: localized(form.title), field_id:field.id,
        field_label:localized(field.label), field_rule:field.rule || "non_empty",
        expected_format:localized(field.placeholder), current_value:value, language:state.language,
      })
    });
    if (!response.ok) throw new Error();
    const data = await response.json();
    box.className = `gf-assist-box ${data.is_valid_fit ? "good" : "attention"}`;
    box.innerHTML = `<span class="gf-assist-badge">${data.is_valid_fit ? "Good Fit" : "Check Format / Suggestion"}</span>${data.issue_reason ? `<p>${escapeHtml(data.issue_reason)}</p>` : ""}<strong>Suggested Answer / Format</strong><p>${escapeHtml(data.suggested_correction_hint || "")}</p><code>${escapeHtml(data.sample_pattern || "")}</code>${data.sample_pattern ? `<button type="button" class="btn small secondary gf-use-example">Use Example Format</button>` : ""}`;
    box.querySelector(".gf-use-example")?.addEventListener("click", () => {
      const input = document.getElementById(`gf-input-${field.id}`);
      if (input) { input.value = data.sample_pattern; input.dispatchEvent(new Event("input", {bubbles:true})); }
    });
  } catch {
    const local = validateLocal(field, value);
    box.className = `gf-assist-box ${local.valid ? "good" : "attention"}`;
    box.innerHTML = `<span class="gf-assist-badge">${local.valid ? "Good Fit" : "Check Format / Suggestion"}</span><p>${escapeHtml(local.message)}</p>`;
  }
}

function selectGuidedForm(formId) {
  state.guidedFormId = formId;
  save(STORAGE.guidedForm, formId);
  if (!state.guidedDrafts || typeof state.guidedDrafts !== "object") state.guidedDrafts = {};
  if (!state.guidedDrafts[formId]) {
    const legacyHasValues = Object.keys(state.guidedValues || {}).length > 0;
    state.guidedDrafts[formId] = legacyHasValues ? state.guidedValues : {};
  }
  state.guidedValues = state.guidedDrafts[formId] || {};
  const form = state.guidedForms.find(f => f.id === formId);
  if (!form) return;
  document.getElementById("gf-editor-panel").hidden = false;
  document.getElementById("gf-active-category").textContent = localized(form.category_label);
  document.getElementById("gf-active-title").textContent = localized(form.title);
  document.getElementById("gf-active-desc").textContent = localized(form.description);
  document.getElementById("gf-active-office").textContent = `Relevant office: ${localized(form.office)}`;
  document.querySelectorAll(".gf-directory-card").forEach(card => card.classList.toggle("active", card.dataset.formId === formId));
  const container = document.getElementById("gf-fields-container");
  container.innerHTML = "";
  let timers = {};

  (form.fields || []).forEach(field => {
    const saved = state.guidedValues[field.id] || "";
    const wrapper = document.createElement("div");
    wrapper.className = "gf-field";
    const id = `gf-input-${field.id}`;
    const inputTag = field.type === "textarea" ? "textarea" : field.type === "select" ? "select" : "input";
    const input = document.createElement(inputTag);
    input.id = id; input.name = field.id;
    if (inputTag === "input") input.type = field.type === "tel" ? "tel" : field.type === "date" ? "date" : "text";
    input.value = saved;
    if (inputTag === "select") {
      input.innerHTML = `<option value="">${escapeHtml(localized(field.placeholder) || "Select")}</option>` +
        (field.options || []).map(option => `<option value="${escapeHtml(option.value)}" ${saved === option.value ? "selected" : ""}>${escapeHtml(localized(option.label))}</option>`).join("");
    } else input.placeholder = localized(field.placeholder);
    const feedback = document.createElement("p"); feedback.className = "gf-feedback";
    wrapper.innerHTML = `<label for="${id}">${escapeHtml(localized(field.label))}${field.required ? " *" : ""}</label>`;
    wrapper.appendChild(input);
    const hint = document.createElement("small"); hint.textContent = localized(field.hint); wrapper.appendChild(hint); wrapper.appendChild(feedback); container.appendChild(wrapper);

    const update = (event) => {
      const value = event.target.value;
      state.guidedValues[field.id] = value;
      state.guidedDrafts[state.guidedFormId] = state.guidedValues;
      save(STORAGE.guidedValues, state.guidedValues);
      save(STORAGE.guidedDrafts, state.guidedDrafts);
      const local = validateLocal(field, value);
      input.className = local.status; feedback.className = `gf-feedback ${local.status}`; feedback.textContent = local.message;
      renderGuidedSummary();
      clearTimeout(timers[field.id]);
      timers[field.id] = setTimeout(() => assistGuidedField(form, field, value), 800);
    };
    input.addEventListener(field.type === "select" ? "change" : "input", update);
  });
  renderGuidedSummary();
}

function renderGuidedSummary() {
  const form = state.guidedForms.find(f => f.id === state.guidedFormId);
  if (!form) return;
  const rows = document.getElementById("gf-summary-rows");
  rows.innerHTML = (form.fields || []).map(field => {
    const value = state.guidedValues[field.id] || "";
    return `<div class="summary-row"><span>${escapeHtml(value || "Not filled")}</span><strong>${escapeHtml(localized(field.label))}</strong></div>`;
  }).join("");
}

async function init() {
  buildPortalChrome();
  await Promise.all([checkBackendHealth(), loadServices()]);
  const page = document.body.dataset.page;
  if (page === "home") initHome();
  if (page === "checklist") initChecklist();
  if (page === "verify") initVerify();
  if (page === "prep") initPrep();
  if (page === "guided") initGuidedForms();
}

document.addEventListener("DOMContentLoaded", init);
