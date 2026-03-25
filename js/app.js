// ── app.js ── Main application controller

// ── State ──
const State = {
  countryA: null,
  countryB: null,
  mode: null,
  provider: null,  // 'anthropic' | 'openai' | 'gemini' | 'groq' | 'openrouter'
  apiKey: null,
};

// ── DOM refs ──
const $ = id => document.getElementById(id);

const Screens = {
  search: $('screen-search'),
  comparePick: $('screen-compare-pick'),
  loading: $('screen-loading'),
  results: $('screen-results'),
};

// ── Show Screen ──
function showScreen(name) {
  Object.values(Screens).forEach(s => s.classList.remove('active'));
  Screens[name].classList.add('active');
}

// ── Provider Config ──
const PROVIDERS = {
  anthropic: {
    label: 'Anthropic Claude',
    icon: '◈',
    placeholder: 'sk-ant-…',
    models: ['claude-sonnet-4-20250514', 'claude-3-5-haiku-20241022'],
    defaultModel: 'claude-sonnet-4-20250514',
    docsUrl: 'https://console.anthropic.com',
    docsLabel: 'console.anthropic.com',
  },
  openai: {
    label: 'OpenAI GPT',
    icon: '⬡',
    placeholder: 'sk-…',
    models: ['gpt-4o', 'gpt-4o-mini', 'gpt-4-turbo'],
    defaultModel: 'gpt-4o',
    docsUrl: 'https://platform.openai.com/api-keys',
    docsLabel: 'platform.openai.com',
  },
  gemini: {
    label: 'Google Gemini',
    icon: '✦',
    placeholder: 'AIza…',
    models: ['gemini-2.0-flash', 'gemini-1.5-pro'],
    defaultModel: 'gemini-2.0-flash',
    docsUrl: 'https://aistudio.google.com/app/apikey',
    docsLabel: 'aistudio.google.com',
  },
  groq: {
    label: 'Groq',
    icon: '⚡',
    placeholder: 'gsk_…',
    models: ['llama-3.3-70b-versatile', 'mixtral-8x7b-32768'],
    defaultModel: 'llama-3.3-70b-versatile',
    docsUrl: 'https://console.groq.com/keys',
    docsLabel: 'console.groq.com',
  },
  openrouter: {
    label: 'OpenRouter',
    icon: '⟁',
    placeholder: 'sk-or-…',
    models: ['anthropic/claude-sonnet-4', 'openai/gpt-4o', 'google/gemini-2.0-flash'],
    defaultModel: 'anthropic/claude-sonnet-4',
    docsUrl: 'https://openrouter.ai/keys',
    docsLabel: 'openrouter.ai',
  },
};

// ── Retrieve stored credentials ──
function getCredentials() {
  const provider = State.provider || localStorage.getItem('geo_provider') || 'anthropic';
  const apiKey = State.apiKey || localStorage.getItem('geo_api_key_' + provider);
  const model = localStorage.getItem('geo_model_' + provider) || PROVIDERS[provider]?.defaultModel;
  return { provider, apiKey, model };
}

// ── API Key Modal ──
function openApiModal() {
  const { provider, apiKey, model } = getCredentials();
  const cfg = PROVIDERS[provider];

  // Build provider selector tabs
  const providerTabs = Object.entries(PROVIDERS).map(([key, p]) =>
    `<button class="provider-tab${key === provider ? ' active' : ''}" data-provider="${key}">${p.icon} ${p.label}</button>`
  ).join('');

  // Build model selector
  const modelOptions = cfg.models.map(m =>
    `<option value="${m}"${m === model ? ' selected' : ''}>${m}</option>`
  ).join('');

  $('api-modal').innerHTML = `
    <div class="modal-box">
      <div class="modal-icon">🔑</div>
      <h3 class="modal-title">Configure AI Provider</h3>
      <p class="modal-desc">Choose your AI provider and enter your API key. Your key is stored locally only.</p>

      <div class="provider-tabs" id="provider-tabs">${providerTabs}</div>

      <div class="modal-field-group">
        <label class="modal-label">API Key</label>
        <input type="password" id="api-key-input" placeholder="${cfg.placeholder}" class="modal-input" value="${apiKey || ''}" />
        <p class="modal-hint">Get your key at <a href="${cfg.docsUrl}" target="_blank">${cfg.docsLabel}</a></p>
      </div>

      <div class="modal-field-group">
        <label class="modal-label">Model</label>
        <select id="model-select" class="modal-input modal-select">
          ${modelOptions}
        </select>
      </div>

      <div class="modal-actions">
        <button class="btn-modal-cancel" id="btn-modal-cancel">Cancel</button>
        <button class="btn-modal-save" id="btn-save-key">Save & Continue</button>
      </div>
    </div>
  `;
  $('api-modal').classList.add('open');

  // Provider tab switching
  $('provider-tabs').addEventListener('click', e => {
    const btn = e.target.closest('[data-provider]');
    if (!btn) return;
    const newProvider = btn.dataset.provider;
    const newCfg = PROVIDERS[newProvider];
    const storedKey = localStorage.getItem('geo_api_key_' + newProvider) || '';
    const storedModel = localStorage.getItem('geo_model_' + newProvider) || newCfg.defaultModel;

    document.querySelectorAll('.provider-tab').forEach(b => b.classList.toggle('active', b === btn));

    $('api-key-input').placeholder = newCfg.placeholder;
    $('api-key-input').value = storedKey;

    const hint = $('api-modal').querySelector('.modal-hint');
    hint.innerHTML = `Get your key at <a href="${newCfg.docsUrl}" target="_blank">${newCfg.docsLabel}</a>`;

    const sel = $('model-select');
    sel.innerHTML = newCfg.models.map(m =>
      `<option value="${m}"${m === storedModel ? ' selected' : ''}>${m}</option>`
    ).join('');
  });

  $('btn-modal-cancel').addEventListener('click', closeApiModal);

  $('btn-save-key').addEventListener('click', () => {
    const key = $('api-key-input').value.trim();
    const selectedProvider = $('provider-tabs').querySelector('.provider-tab.active')?.dataset.provider || provider;
    const selectedModel = $('model-select').value;

    if (!key) { $('api-key-input').classList.add('shake'); setTimeout(() => $('api-key-input').classList.remove('shake'), 400); return; }

    localStorage.setItem('geo_provider', selectedProvider);
    localStorage.setItem('geo_api_key_' + selectedProvider, key);
    localStorage.setItem('geo_model_' + selectedProvider, selectedModel);
    State.provider = selectedProvider;
    State.apiKey = key;

    closeApiModal();
    if (State._pendingAction) { State._pendingAction(); State._pendingAction = null; }
  });

  setTimeout(() => $('api-key-input').focus(), 100);
}

function closeApiModal() {
  $('api-modal').classList.remove('open');
}

// ── Country Search Logic ──
function bindSearch(inputId, dropdownId, onSelect) {
  const input = $(inputId);
  const dropdown = $(dropdownId);
  let active = -1;

  input.addEventListener('input', () => {
    const q = input.value.trim();
    const results = q.length >= 1 ? searchCountries(q) : [];
    renderDropdown(dropdown, results, onSelect, input);
    active = -1;
  });

  input.addEventListener('keydown', e => {
    const items = dropdown.querySelectorAll('li');
    if (!items.length) return;
    if (e.key === 'ArrowDown') { active = Math.min(active + 1, items.length - 1); updateActive(items, active); e.preventDefault(); }
    if (e.key === 'ArrowUp')   { active = Math.max(active - 1, 0); updateActive(items, active); e.preventDefault(); }
    if (e.key === 'Enter' && active >= 0) { items[active].click(); }
    if (e.key === 'Escape') { closeDropdown(dropdown); input.blur(); }
  });

  document.addEventListener('click', e => {
    if (!input.contains(e.target) && !dropdown.contains(e.target)) closeDropdown(dropdown);
  });
}

function updateActive(items, idx) {
  items.forEach((li, i) => li.classList.toggle('active', i === idx));
}

function renderDropdown(dropdown, results, onSelect, input) {
  dropdown.innerHTML = '';
  if (results.length === 0) {
    if (input.value.trim().length > 0) {
      dropdown.innerHTML = '<li class="dropdown-empty">No countries found</li>';
      dropdown.classList.add('open');
    } else {
      closeDropdown(dropdown);
    }
    return;
  }
  results.forEach(country => {
    const li = document.createElement('li');
    li.innerHTML = `
      <span class="flag">${country.flag}</span>
      <span class="country-info">
        <span>${country.name}</span>
        <span class="country-sub">${country.region}</span>
      </span>`;
    li.addEventListener('click', () => {
      onSelect(country);
      input.value = '';
      closeDropdown(dropdown);
    });
    dropdown.appendChild(li);
  });
  dropdown.classList.add('open');
}

function closeDropdown(dropdown) {
  dropdown.classList.remove('open');
}

// ── Select Country A ──
function selectCountryA(country) {
  State.countryA = country;
  $('pill-flag').textContent = country.flag;
  $('pill-name').textContent = country.name;
  $('selected-pill').style.display = 'inline-flex';
  $('action-buttons').style.display = 'flex';
  $('search-clear').style.display = 'flex';
  $('country-input').value = '';
  closeDropdown($('dropdown'));
}

function clearCountryA() {
  State.countryA = null;
  $('selected-pill').style.display = 'none';
  $('action-buttons').style.display = 'none';
  $('search-clear').style.display = 'none';
  $('country-input').value = '';
}

// ── Select Country B ──
function selectCountryB(country) {
  State.countryB = country;
  $('pill-flag-b').textContent = country.flag;
  $('pill-name-b').textContent = country.name;
  $('selected-pill-b').style.display = 'inline-flex';
  $('btn-compare-go').style.display = 'flex';
  $('country-input-b').value = '';
  closeDropdown($('dropdown-b'));
}

function clearCountryB() {
  State.countryB = null;
  $('selected-pill-b').style.display = 'none';
  $('btn-compare-go').style.display = 'none';
  $('country-input-b').value = '';
}

// ── Loading Steps ──
const STEPS = ['lstep-1','lstep-2','lstep-3','lstep-4'];
let stepTimer = null;
function startLoadingSteps() {
  STEPS.forEach(s => { const el = $(s); el.classList.remove('active','done'); });
  $('lstep-1').classList.add('active');
  let i = 1;
  stepTimer = setInterval(() => {
    if (i < STEPS.length) {
      $(STEPS[i-1]).classList.remove('active');
      $(STEPS[i-1]).classList.add('done');
      $(STEPS[i]).classList.add('active');
      i++;
    }
  }, 900);
}
function stopLoadingSteps() {
  clearInterval(stepTimer);
  STEPS.forEach(s => { const el = $(s); el.classList.remove('active'); el.classList.add('done'); });
}

// ── Unified AI Call ──
async function callAI(prompt) {
  const { provider, apiKey, model } = getCredentials();
  if (!apiKey) throw new Error('NO_API_KEY');

  let responseText = '';

  if (provider === 'anthropic') {
    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
        'anthropic-dangerous-direct-browser-access': 'true',
      },
      body: JSON.stringify({ model, max_tokens: 8000, messages: [{ role: 'user', content: prompt }] }),
    });
    if (!res.ok) { const e = await res.json().catch(() => ({})); throw new Error(e.error?.message || `API error ${res.status}`); }
    const d = await res.json();
    responseText = d.content?.find(b => b.type === 'text')?.text || '';

  } else if (provider === 'openai' || provider === 'openrouter') {
    const baseUrl = provider === 'openrouter' ? 'https://openrouter.ai/api/v1' : 'https://api.openai.com/v1';
    const extraHeaders = provider === 'openrouter' ? { 'HTTP-Referer': 'https://geopolitica-extension.local' } : {};
    const res = await fetch(`${baseUrl}/chat/completions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${apiKey}`, ...extraHeaders },
      body: JSON.stringify({ model, max_tokens: 8000, messages: [{ role: 'user', content: prompt }] }),
    });
    if (!res.ok) { const e = await res.json().catch(() => ({})); throw new Error(e.error?.message || `API error ${res.status}`); }
    const d = await res.json();
    responseText = d.choices?.[0]?.message?.content || '';

  } else if (provider === 'gemini') {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig: { maxOutputTokens: 8000 } }),
    });
    if (!res.ok) { const e = await res.json().catch(() => ({})); throw new Error(e.error?.message || `API error ${res.status}`); }
    const d = await res.json();
    responseText = d.candidates?.[0]?.content?.parts?.[0]?.text || '';

  } else if (provider === 'groq') {
    const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${apiKey}` },
      body: JSON.stringify({ model, max_tokens: 8000, messages: [{ role: 'user', content: prompt }] }),
    });
    if (!res.ok) { const e = await res.json().catch(() => ({})); throw new Error(e.error?.message || `API error ${res.status}`); }
    const d = await res.json();
    responseText = d.choices?.[0]?.message?.content || '';
  }

  const clean = responseText.replace(/^```json\s*/i,'').replace(/^```\s*/,'').replace(/```\s*$/,'').trim();
  return JSON.parse(clean);
}

// ── Run Single Country Report ──
async function runSingleCountry() {
  const country = State.countryA;
  showScreen('loading');
  $('loading-label').textContent = `Analyzing ${country.name}…`;
  startLoadingSteps();
  try {
    const data = await callAI(SINGLE_COUNTRY_PROMPT(country));
    stopLoadingSteps();
    showCountryResults(data, country);
  } catch (err) {
    stopLoadingSteps();
    showError(err.message, runSingleCountry);
  }
}

// ── Run Comparison Report ──
async function runComparison() {
  const cA = State.countryA;
  const cB = State.countryB;
  showScreen('loading');
  $('loading-label').textContent = `Analyzing ${cA.name} ↔ ${cB.name}…`;
  startLoadingSteps();
  try {
    const data = await callAI(COMPARE_PROMPT(cA, cB));
    stopLoadingSteps();
    showComparisonResults(data, cA, cB);
  } catch (err) {
    stopLoadingSteps();
    showError(err.message, runComparison);
  }
}

// ── Show Country Results ──
function showCountryResults(data, country) {
  $('results-flag').textContent = country.flag;
  $('results-title').textContent = country.name;
  $('results-subtitle').textContent = `${country.region} · Country Intelligence Report`;
  const { provider } = getCredentials();
  $('results-meta').textContent = `200 DATAPOINTS · ${PROVIDERS[provider]?.label?.toUpperCase() || 'AI'}`;
  const { tabs, panels } = renderCountryReport(data, country);
  buildTabs(tabs, panels);
  showScreen('results');
  animateBars();
}

// ── Show Comparison Results ──
function showComparisonResults(data, cA, cB) {
  $('results-flag').textContent = `${cA.flag}${cB.flag}`;
  $('results-title').textContent = `${cA.name} & ${cB.name}`;
  $('results-subtitle').textContent = `Bilateral Relations Analysis`;
  const { provider } = getCredentials();
  $('results-meta').textContent = `200 DATAPOINTS · ${PROVIDERS[provider]?.label?.toUpperCase() || 'AI'}`;
  const { tabs, panels } = renderComparisonReport(data, cA, cB);
  buildTabs(tabs, panels);
  showScreen('results');
  animateBars();
}

// ── Build Tab System ──
function buildTabs(tabs, panels) {
  const nav = $('tabs-nav');
  const content = $('tabs-content');
  nav.innerHTML = '';
  content.innerHTML = '';

  tabs.forEach((tab, idx) => {
    const btn = document.createElement('button');
    btn.className = 'tab-btn' + (idx === 0 ? ' active' : '');
    btn.innerHTML = `<span>${tab.icon}</span> ${tab.label}`;
    btn.addEventListener('click', () => {
      nav.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      content.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
      btn.classList.add('active');
      $('panel-' + tab.id).classList.add('active');
      animateBars();
    });
    nav.appendChild(btn);

    const panel = document.createElement('div');
    panel.className = 'tab-panel' + (idx === 0 ? ' active' : '');
    panel.id = 'panel-' + tab.id;
    panel.innerHTML = panels[tab.id] || '<p style="color:var(--text-muted);padding:16px">No data</p>';
    content.appendChild(panel);
  });
}

// ── Show Error ──
function showError(msg, retryFn) {
  const isNoKey = msg === 'NO_API_KEY';
  $('results-flag').textContent = '⚠️';
  $('results-title').textContent = 'Error';
  $('results-subtitle').textContent = '';
  $('results-meta').textContent = '';
  $('tabs-nav').innerHTML = '';
  $('tabs-content').innerHTML = `
    <div class="error-state">
      <div class="error-icon">⚠️</div>
      <div class="error-title">${isNoKey ? 'API Key Required' : 'Request Failed'}</div>
      <div class="error-desc">${isNoKey ? 'Please configure your AI provider and API key.' : `Error: ${msg}`}</div>
      <button class="error-retry" id="error-retry-btn">${isNoKey ? 'Configure Provider' : 'Try Again'}</button>
    </div>`;
  showScreen('results');
  $('error-retry-btn').addEventListener('click', () => {
    if (isNoKey) { State._pendingAction = retryFn; openApiModal(); }
    else { retryFn(); }
  });
}

// ── Event Listeners ──
bindSearch('country-input', 'dropdown', selectCountryA);
$('search-clear').addEventListener('click', clearCountryA);
$('pill-remove').addEventListener('click', clearCountryA);

$('btn-single').addEventListener('click', () => {
  if (!State.countryA) return;
  const { apiKey } = getCredentials();
  if (!apiKey) { State._pendingAction = runSingleCountry; openApiModal(); return; }
  runSingleCountry();
});

$('btn-compare').addEventListener('click', () => {
  if (!State.countryA) return;
  $('compare-country-a-name').textContent = State.countryA.name;
  clearCountryB();
  showScreen('comparePick');
});

bindSearch('country-input-b', 'dropdown-b', selectCountryB);
$('pill-remove-b').addEventListener('click', clearCountryB);
$('back-from-compare').addEventListener('click', () => showScreen('search'));

$('btn-compare-go').addEventListener('click', () => {
  if (!State.countryA || !State.countryB) return;
  const { apiKey } = getCredentials();
  if (!apiKey) { State._pendingAction = runComparison; openApiModal(); return; }
  runComparison();
});

$('back-from-results').addEventListener('click', () => {
  clearCountryA();
  clearCountryB();
  showScreen('search');
});

// Settings button in header — click to configure provider
document.querySelector('.header-tag').addEventListener('click', () => openApiModal());
document.querySelector('.header-tag').style.cursor = 'pointer';

// Long-press logo also opens settings
let logoPress;
document.querySelector('.logo-wrap').addEventListener('mousedown', () => {
  logoPress = setTimeout(() => openApiModal(), 800);
});
document.querySelector('.logo-wrap').addEventListener('mouseup', () => clearTimeout(logoPress));
document.querySelector('.logo-wrap').addEventListener('mouseleave', () => clearTimeout(logoPress));

// ── Init ──
(function init() {
  State.provider = localStorage.getItem('geo_provider') || 'anthropic';
  State.apiKey = localStorage.getItem('geo_api_key_' + State.provider);
  showScreen('search');
})();
