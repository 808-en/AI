let currentMode = 'general';
let currentLangCode = 'en';
let knowledgeNotes = {};
let grammarData = {};
let selectedModel = 'carbon';
let attachedFile = null;
let recognition = null;
let inferenceQueue = Promise.resolve();
let preferredRuntime = 'auto';

const siteThemes = ['bloxd', 'bloxdhub', 'crimson', 'emerald', 'amethyst', 'sunset'];
const suggestedPromptBank = [
    'Where can I find Moonstone Ore?',
    'How many Diamonds do I need to craft a Diamond Chestplate?',
    'What should I do first when starting a new survival world?',
    'Which pickaxe do I need to mine Iron Ore?',
    'How do I find Diamonds safely?',
    'What is the fastest way to gather wood?',
    'How do I make a reliable food source?',
    'What meats can I get from farm animals?',
    'What is a good starter base location?',
    'How can I protect my items in survival?',
    'How do I set my respawn point?',
    'What materials should I bring before exploring a cave?',
    'How can I prepare for a fight in survival PvP?',
    'What is the best way to defend my bed in Bedwars?',
    'When should I rush another base in Bedwars?',
    'What should I spend Coal and Iron on in Bedwars?',
    'How can my team protect the middle island?',
    'What is a good strategy for defending a Bedwars base?',
    'What is the best kit to use in Frontline?',
    'When is it worth buying a Bedwars upgrade?',
    'What is the best Sniper Rifle?',
    'What should I build to organize my resources?',
    'How can I make my base safe against mobs?',
    'What are some useful items to carry while exploring?',
    'How do I plan a safe mining trip?',
    'What should I craft after getting my first Iron?',
    'How can I improve my early-game armor?',
    'What is a good way to travel between distant bases?',
    'How do I prepare for a long adventure?',
    'Can you help me brainstorm a Creative castle build?'
];
const siteFonts = [
    'ABeeZee', 'Alegreya', 'Alegreya Sans', 'Alfa Slab One', 'Archivo', 'Arimo', 'Asap', 'Assistant',
    'Barlow', 'Barlow Condensed', 'Bebas Neue', 'Bitter', 'Cabin', 'Cairo', 'Catamaran', 'Chakra Petch', 'Chivo',
    'Comfortaa', 'Cormorant Garamond', 'DM Mono', 'DM Sans', 'DM Serif Display', 'Dosis',
    'EB Garamond', 'Exo 2', 'Fira Code', 'Fira Sans', 'Frank Ruhl Libre', 'Gabarito',
    'Heebo', 'Hind', 'IBM Plex Mono', 'IBM Plex Sans', 'IBM Plex Serif', 'Inconsolata',
    'Instrument Sans', 'Inter', 'Josefin Sans', 'Jost', 'Karla', 'Lato', 'Lexend',
    'Libre Baskerville', 'Libre Franklin', 'Lilita One', 'Lora', 'Manrope', 'Merriweather',
    'Merriweather Sans', 'Montserrat', 'M PLUS 1', 'Mulish', 'Nanum Gothic', 'Newsreader',
    'Noto Sans', 'Noto Sans Mono', 'Noto Serif', 'Nunito', 'Nunito Sans', 'Open Sans',
    'Orbitron', 'Oswald', 'Outfit', 'Oxygen', 'PT Sans', 'PT Serif', 'Pacifico', 'Playfair Display',
    'Plus Jakarta Sans', 'Poppins', 'Public Sans', 'Quicksand', 'Rajdhani', 'Raleway',
    'Readex Pro', 'Roboto', 'Roboto Condensed', 'Roboto Mono', 'Roboto Slab', 'Rokkitt',
    'Rubik', 'Saira', 'Sora', 'Source Code Pro', 'Source Sans 3', 'Source Serif 4', 'Space Grotesk',
    'Space Mono', 'Spectral', 'Spline Sans', 'Tajawal', 'Teko', 'Titillium Web', 'Ubuntu',
    'Ubuntu Mono', 'Urbanist', 'Varela Round', 'Work Sans', 'Yanone Kaffeesatz', 'Zilla Slab'
];

const languages = [
    { code: 'en', name: 'English', flag: '🇺🇸' }, { code: 'es', name: 'Spanish', flag: '🇪🇸' },
    { code: 'de', name: 'German', flag: '🇩🇪' }, { code: 'ru', name: 'Russian', flag: '🇷🇺' },
    { code: 'zh-CN', name: 'Chinese (Simplified)', flag: '🇨🇳' }, { code: 'zh-TW', name: 'Chinese (Traditional)', flag: '🇹🇼' },
    { code: 'ar', name: 'Arabic', flag: '🇸🇦' }, { code: 'vi', name: 'Vietnamese', flag: '🇻🇳' },
    { code: 'ja', name: 'Japanese', flag: '🇯🇵' }, { code: 'fr', name: 'French', flag: '🇫🇷' },
    { code: 'fr-CA', name: 'French (Canadian)', flag: '🇨🇦' }, { code: 'pt', name: 'Portuguese (Portugal)', flag: '🇵🇹' },
    { code: 'pt-BR', name: 'Portuguese (Brazil)', flag: '🇧🇷' }
];

// These are response profiles for one local model, not separate foundation models.
const modelSettings = {
    carbon: { name: 'Carbon', description: 'Balanced · Local AI', icon: 'fa-cube', notes: './TRAINING_NOTES.json', temperature: 0.7, maxTokens: 512, available: true },
    xenon: { name: 'Xenon', description: 'More detailed · Local AI', icon: 'fa-brain', notes: './TRAINING_NOTES.json', temperature: 0.65, maxTokens: 768, available: true },
    hydrogen: { name: 'Hydrogen', description: 'Concise · Local AI', icon: 'fa-bolt', notes: './TRAINING_NOTES.json', temperature: 0.55, maxTokens: 256, available: true },
    neon: { name: 'Neon', description: 'Work in progress', icon: 'fa-wand-magic-sparkles', notes: null, strategy: 'unavailable', available: false }
};

const legacyModelIds = { standard: 'carbon', 'model-2': 'xenon', 'model-3': 'hydrogen' };
const LOCAL_MODEL_ID = 'SmolLM2-360M-Instruct-q4f16_1-MLC';
const WEBLLM_MODULE_URL = 'https://esm.run/@mlc-ai/web-llm@0.2.89';
const CPU_MODEL_ID = 'onnx-community/SmolLM2-135M-Instruct-ONNX';
const TRANSFORMERS_MODULE_URL = 'https://esm.run/@huggingface/transformers@3.7.2';
let localEnginePromise = null;
let cpuPipelinePromise = null;

document.addEventListener('DOMContentLoaded', async () => {
    populateLanguages();
    populateFontOptions();
    initializePreferences();
    renderWelcomeScreen();
    setupModelPicker();
    await loadKnowledgeBases();
    const saved = localStorage.getItem('selectedModel') || 'carbon';
    selectModel(legacyModelIds[saved] || saved, false);
    updateRuntimeStatus();
});

async function loadKnowledgeBases() {
    try {
        const response = await fetch('./ENGLISH_AND_GRAMMAR.json');
        if (response.ok) grammarData = await response.json();
    } catch (error) { console.warn('English and grammar notes could not be loaded.', error); }
    knowledgeNotes = await loadModelNotes('carbon') || {};
}

async function loadModelNotes(model) {
    const settings = modelSettings[model];
    if (!settings?.available || !settings.notes) return null;
    try {
        const response = await fetch(settings.notes);
        return response.ok ? await response.json() : null;
    } catch (error) { return null; }
}

function initializePreferences() {
    const theme = localStorage.getItem('siteTheme') || 'bloxd';
    const font = localStorage.getItem('siteFont') || 'Inter';
    const agentIcon = localStorage.getItem('agentIcon') || 'logo';
    const savedRuntime = localStorage.getItem('aiRuntime');
    preferredRuntime = ['auto', 'webgpu', 'cpu'].includes(savedRuntime) ? savedRuntime : 'auto';
    document.getElementById('agent-icon-select').value = agentIcon;
    document.getElementById('ai-runtime').value = preferredRuntime;
    setSiteTheme(theme, false);
    setSiteFont(font, false);
    setAgentIcon(agentIcon, false);
    ['showGrid', 'compactLayout', 'reducedMotion'].forEach(preference => {
        const enabled = localStorage.getItem(preference) === 'true';
        document.getElementById(preference.replace(/[A-Z]/g, match => `-${match.toLowerCase()}`)).checked = enabled;
        document.body.classList.toggle(preference.replace(/[A-Z]/g, match => `-${match.toLowerCase()}`), enabled);
    });
}
function setSiteTheme(theme, save = true) {
    const selectedTheme = siteThemes.includes(theme) ? theme : 'bloxd';
    document.documentElement.dataset.theme = selectedTheme;
    document.querySelectorAll('[data-theme-choice]').forEach(button => {
        button.setAttribute('aria-pressed', String(button.dataset.themeChoice === selectedTheme));
    });
    if (save) localStorage.setItem('siteTheme', selectedTheme);
}
function populateFontOptions() {
    const selector = document.getElementById('site-font');
    siteFonts.forEach(font => {
        const option = document.createElement('option');
        option.value = font;
        option.textContent = font;
        selector.appendChild(option);
    });
}
function setSiteFont(font, save = true) {
    const selectedFont = siteFonts.includes(font) ? font : 'Inter';
    document.documentElement.style.setProperty('--font-family', `"${selectedFont}", sans-serif`);
    const selector = document.getElementById('site-font');
    if (selector) selector.value = selectedFont;
    document.getElementById('font-search').value = '';
    filterSiteFonts('');
    selector.style.fontFamily = `"${selectedFont}", sans-serif`;
    let stylesheet = document.getElementById('selected-google-font');
    if (!stylesheet) {
        stylesheet = document.createElement('link');
        stylesheet.id = 'selected-google-font';
        stylesheet.rel = 'stylesheet';
        document.head.appendChild(stylesheet);
    }
    const fontUrl = new URL('https://fonts.googleapis.com/css2');
    fontUrl.searchParams.set('family', selectedFont);
    fontUrl.searchParams.set('display', 'swap');
    stylesheet.href = fontUrl.toString();
    document.getElementById('font-search').style.fontFamily = `"${selectedFont}", sans-serif`;
    if (save) localStorage.setItem('siteFont', selectedFont);
}
function filterSiteFonts(query) {
    const normalizedQuery = query.trim().toLocaleLowerCase();
    const options = Array.from(document.getElementById('site-font').options);
    const matchingOptions = options.filter(option => {
        const matches = option.textContent.toLocaleLowerCase().includes(normalizedQuery);
        option.hidden = !matches;
        return matches;
    });
    document.getElementById('font-count').textContent = `${matchingOptions.length} of ${siteFonts.length} fonts available`;
    const selector = document.getElementById('site-font');
    if (matchingOptions.length && !matchingOptions.some(option => option.value === selector.value)) {
        selector.value = matchingOptions[0].value;
    }
}
function setPreference(preference, enabled) {
    const className = preference.replace(/[A-Z]/g, match => `-${match.toLowerCase()}`);
    document.body.classList.toggle(className, enabled);
    localStorage.setItem(preference, String(enabled));
}
function resetSettings() {
    ['siteTheme', 'siteFont', 'showGrid', 'compactLayout', 'reducedMotion', 'aiRuntime', 'agentIcon', 'displayMode', 'textTheme', 'backgroundTheme', 'accentColor'].forEach(key => localStorage.removeItem(key));
    document.getElementById('ai-runtime').value = 'auto';
    document.getElementById('agent-icon-select').value = 'logo';
    preferredRuntime = 'auto';
    setSiteTheme('bloxd');
    setSiteFont('Inter');
    setAgentIcon('logo');
    ['showGrid', 'compactLayout', 'reducedMotion'].forEach(preference => {
        document.getElementById(preference.replace(/[A-Z]/g, match => `-${match.toLowerCase()}`)).checked = false;
        setPreference(preference, false);
    });
    updateRuntimeStatus();
}
function showSettingsTab(tab, button) {
    document.querySelectorAll('.settings-tab').forEach(element => {
        const isSelected = element === button;
        element.setAttribute('aria-selected', String(isSelected));
        element.tabIndex = isSelected ? 0 : -1;
    });
    document.querySelectorAll('.settings-panel').forEach(panel => {
        panel.hidden = panel.id !== `settings-panel-${tab}`;
    });
}
function setAIRuntime(runtime) {
    preferredRuntime = ['auto', 'webgpu', 'cpu'].includes(runtime) ? runtime : 'auto';
    localStorage.setItem('aiRuntime', preferredRuntime);
    updateRuntimeStatus();
}
function updateRuntimeStatus() {
    if (preferredRuntime === 'webgpu' && !navigator.gpu) {
        setAIStatus('WebGPU is not available here. Choose Automatic or CPU fallback in Settings.', 'warning');
    } else if (preferredRuntime === 'cpu') {
        setAIStatus('CPU fallback selected · model loads on first message', 'ready');
    } else if (preferredRuntime === 'webgpu') {
        setAIStatus('WebGPU Beta selected · model loads on first message', 'warning');
    } else if (navigator.gpu) {
        setAIStatus('Automatic · WebGPU when available, otherwise CPU fallback', 'ready');
    } else {
        setAIStatus('Automatic · using the CPU-compatible fallback', 'ready');
    }
}
function setAgentIcon(icon, save = true) {
    document.querySelectorAll('[data-agent-icon]').forEach(element => {
        if (icon === 'logo') {
            const image = document.createElement('img');
            image.className = 'agent-icon-image'; image.dataset.agentIcon = ''; image.src = 'logo.jpg'; image.alt = 'Bloxd.AI logo';
            image.onerror = () => { const fallback = document.createElement('i'); fallback.className = 'fa-solid fa-robot agent-icon'; fallback.dataset.agentIcon = ''; image.replaceWith(fallback); };
            element.replaceWith(image);
        } else {
            const iconClass = `agent-icon fa-solid ${icon === 'computer' ? 'fa-computer' : 'fa-robot'}`;
            if (element instanceof HTMLImageElement) {
                const replacement = document.createElement('i');
                replacement.className = iconClass;
                replacement.dataset.agentIcon = '';
                element.replaceWith(replacement);
            } else {
                element.className = iconClass;
            }
        }
    });
    if (save) localStorage.setItem('agentIcon', icon);
}
function switchMode(mode, navItem) {
    currentMode = mode;
    document.querySelectorAll('.nav-item').forEach(element => element.classList.remove('active'));
    navItem?.classList.add('active');
    const title = document.getElementById('chat-title'); const history = document.getElementById('chat-history'); const input = document.getElementById('user-input');
    history.innerHTML = '';
    const modes = {
        general: ['General Agent', 'Hello! I am Bloxd.AI. Ask me about Bloxd.io, survival strategies, or game mechanics!', 'Ask anything...'],
        constructor: ['BloxdHub Post Constructor', "I'm ready to help you construct an engaging BloxdHub post.", 'Topic for your post...'],
        analyzer: ['BloxdHub Post Analyzer', "Paste a draft of your BloxdHub post here, and I'll analyze it for engagement and clarity.", 'Paste draft here...']
    };
    const [heading, welcome, placeholder] = modes[mode] || modes.general;
    title.innerText = heading; input.placeholder = placeholder;
    renderWelcomeScreen(welcome, mode === 'general');
}
function openCodingEnv() { document.getElementById('coding-env').style.display = 'flex'; }
function closeCodingEnv() { document.getElementById('coding-env').style.display = 'none'; }
function toggleRightSidebar() {
    const collapsed = document.getElementById('right-sidebar').classList.toggle('collapsed');
    document.getElementById('show-sidebar-btn').style.display = collapsed ? 'block' : 'none';
}
function openSettings() { document.getElementById('settings-modal').style.display = 'flex'; }
function closeSettings() { document.getElementById('settings-modal').style.display = 'none'; }
function toggleLangDropdown() { document.getElementById('lang-dropdown').classList.toggle('show'); }
function populateLanguages() {
    const dropdown = document.getElementById('lang-dropdown');
    languages.forEach(language => {
        const option = document.createElement('button'); option.type = 'button'; option.className = 'lang-option';
        option.textContent = `${language.flag} ${language.name}`; option.onclick = () => setLanguage(language); dropdown.appendChild(option);
    });
}
function setLanguage(language) {
    currentLangCode = language.code; document.getElementById('current-lang').innerText = language.name;
    document.getElementById('lang-dropdown').classList.remove('show');
    translateAndAppend(`Language successfully changed to ${language.name}. How can I help you?`, 'agent', 'main');
}
async function translateText(text, targetLang) {
    if (targetLang === 'en') return text;
    try {
        const response = await fetch(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=en|${targetLang}`);
        if (!response.ok) throw new Error('Translation request failed');
        const data = await response.json(); return data.responseData?.translatedText || text;
    } catch (error) {
        const fallback = grammarData?.error_handling?.translation_failure;
        return `${text} ${fallback?.includes('Offline') ? '[Translation Service Offline]' : '[Translation Failed]'}`;
    }
}

function setupModelPicker() {
    const select = document.getElementById('model-select');
    const control = select?.closest('.model-control');
    if (!select || !control) return;
    const style = document.createElement('style');
    style.textContent = `
      .model-control{position:relative}.model-image{display:none!important}.model-select{position:absolute!important;width:1px!important;height:1px!important;padding:0!important;margin:-1px!important;overflow:hidden!important;clip:rect(0,0,0,0)!important;white-space:nowrap!important;border:0!important}
      .model-picker{position:relative;min-width:190px}.model-trigger{width:100%;display:flex;align-items:center;gap:10px;padding:8px 11px;border:1px solid var(--border-color);border-radius:14px;background:var(--surface-color);color:var(--text-primary);cursor:pointer;text-align:left}.model-trigger:hover,.model-trigger[aria-expanded=true]{border-color:var(--accent-color)}
      .model-trigger-icon,.model-option-icon{width:30px;height:30px;flex:0 0 30px;border-radius:10px;display:grid;place-items:center;background:color-mix(in srgb,var(--accent-color) 12%,transparent);color:var(--accent-color)}.model-trigger-copy,.model-option-copy{display:flex;flex-direction:column;gap:2px;min-width:0;flex:1}.model-trigger-name,.model-option-name{font-size:.88rem;font-weight:650}.model-trigger-description,.model-option-description{font-size:.72rem;color:var(--text-secondary);white-space:nowrap}.model-trigger-chevron{color:var(--text-secondary);font-size:.8rem}
      .model-menu{display:none;position:absolute;right:0;bottom:calc(100% + 9px);width:min(310px,calc(100vw - 32px));padding:6px;background:var(--surface-color);border:1px solid var(--border-color);border-radius:16px;box-shadow:0 12px 32px #0003;z-index:500}.model-picker.open .model-menu{display:block}.model-option{width:100%;display:flex;align-items:center;gap:10px;padding:10px;border:0;border-radius:11px;background:transparent;color:var(--text-primary);text-align:left;cursor:pointer}.model-option:hover,.model-option[aria-selected=true]{background:var(--input-bg)}.model-option:disabled{opacity:.55;cursor:not-allowed}.model-option-badge{font-size:.62rem;color:var(--text-secondary);border:1px solid var(--border-color);padding:3px 6px;border-radius:99px;white-space:nowrap}.model-option[aria-selected=true] .model-option-badge{color:var(--accent-color);border-color:var(--accent-color)}
      @media(max-width:760px){.model-picker{min-width:0}.model-trigger{gap:6px;padding:7px}.model-trigger-icon{width:26px;height:26px;flex-basis:26px}.model-trigger-description{display:none}.model-menu{right:0}}
    `;
    document.head.appendChild(style);
    select.innerHTML = Object.keys(modelSettings).map(id => `<option value="${id}" ${modelSettings[id].available ? '' : 'disabled'}>${modelSettings[id].name}${modelSettings[id].available ? '' : ' (Work in progress)'}</option>`).join('');
    const picker = document.createElement('div'); picker.className = 'model-picker'; picker.innerHTML = `<button type="button" class="model-trigger" aria-haspopup="listbox" aria-expanded="false"><span class="model-trigger-icon"><i class="fa-solid fa-cube"></i></span><span class="model-trigger-copy"><span class="model-trigger-name">Carbon</span><span class="model-trigger-description">Balanced · Local AI</span></span><i class="fa-solid fa-chevron-up model-trigger-chevron"></i></button><div class="model-menu" role="listbox" aria-label="Choose a response profile"></div>`;
    select.after(picker);
    const menu = picker.querySelector('.model-menu');
    Object.entries(modelSettings).forEach(([id, model]) => {
        const option = document.createElement('button'); option.type = 'button'; option.className = 'model-option';
        option.setAttribute('role', 'option'); option.dataset.model = id; option.disabled = !model.available;
        option.innerHTML = `<span class="model-option-icon"><i class="fa-solid ${model.icon}"></i></span><span class="model-option-copy"><span class="model-option-name">${model.name}</span><span class="model-option-description">${model.description}</span></span>${model.available ? (id === 'carbon' ? '<span class="model-option-badge">DEFAULT</span>' : '') : '<span class="model-option-badge">WIP</span>'}`;
        option.addEventListener('click', () => { if (model.available) { selectModel(id); closeModelPicker(picker); } }); menu.appendChild(option);
    });
    const trigger = picker.querySelector('.model-trigger');
    trigger.addEventListener('click', () => { const open = picker.classList.toggle('open'); trigger.setAttribute('aria-expanded', String(open)); });
    trigger.addEventListener('keydown', event => {
        if (event.key === 'ArrowDown' || event.key === 'Enter' || event.key === ' ') { event.preventDefault(); picker.classList.add('open'); trigger.setAttribute('aria-expanded', 'true'); menu.querySelector('.model-option:not(:disabled)')?.focus(); }
    });
    menu.addEventListener('keydown', event => {
        const options = [...menu.querySelectorAll('.model-option:not(:disabled)')]; const index = options.indexOf(document.activeElement);
        if (event.key === 'Escape') { closeModelPicker(picker); trigger.focus(); }
        if (event.key === 'ArrowDown') { event.preventDefault(); options[(index + 1) % options.length]?.focus(); }
        if (event.key === 'ArrowUp') { event.preventDefault(); options[(index - 1 + options.length) % options.length]?.focus(); }
    });
    document.addEventListener('click', event => { if (!picker.contains(event.target)) closeModelPicker(picker); });
}
function closeModelPicker(picker) { picker.classList.remove('open'); picker.querySelector('.model-trigger')?.setAttribute('aria-expanded', 'false'); }
function selectModel(model, save = true) {
    if (!modelSettings[model]?.available) model = 'carbon';
    selectedModel = model;
    const select = document.getElementById('model-select'); if (select) select.value = model;
    const picker = document.querySelector('.model-picker');
    if (picker) {
        const settings = modelSettings[model];
        picker.querySelector('.model-trigger-icon i').className = `fa-solid ${settings.icon}`;
        picker.querySelector('.model-trigger-name').textContent = settings.name;
        picker.querySelector('.model-trigger-description').textContent = settings.description;
        picker.querySelectorAll('.model-option').forEach(option => {
            const active = option.dataset.model === model;
            option.setAttribute('aria-selected', String(active));
            const badge = option.querySelector('.model-option-badge');
            if (badge && option.dataset.model !== 'neon') badge.textContent = active ? 'SELECTED' : (option.dataset.model === 'carbon' ? 'DEFAULT' : '');
            if (badge && !badge.textContent) badge.remove();
        });
    }
    if (save) localStorage.setItem('selectedModel', model);
}

function handleAttachment(event) {
    const file = event.target.files?.[0]; if (!file) return;
    if (!file.type.startsWith('image/') && !/\.(txt|csv)$/i.test(file.name)) { alert('Choose one image, .txt file, or .csv file.'); event.target.value = ''; return; }
    attachedFile = file; document.getElementById('attachment-name').textContent = file.name; document.getElementById('attachment-preview').classList.add('visible');
}
function clearAttachment() { attachedFile = null; document.getElementById('attachment-input').value = ''; document.getElementById('attachment-preview').classList.remove('visible'); document.getElementById('attachment-name').textContent = ''; }
async function toggleDictation() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) { alert('Voice dictation is not supported in this browser.'); return; }
    const button = document.getElementById('microphone-button');
    if (recognition) { recognition.stop(); recognition = null; button.classList.remove('recording'); return; }
    recognition = new SpeechRecognition(); recognition.lang = currentLangCode; recognition.interimResults = true; recognition.continuous = false;
    recognition.onresult = event => { document.getElementById('user-input').value = Array.from(event.results).map(result => result[0].transcript).join(' '); };
    recognition.onerror = recognition.onend = () => { button.classList.remove('recording'); recognition = null; };
    button.classList.add('recording'); try { recognition.start(); } catch (error) { button.classList.remove('recording'); recognition = null; }
}
function handleKeyPress(event) { if (event.key === 'Enter') sendMessage(); }
function handleCodeKeyPress(event) { if (event.key === 'Enter') sendCodeMessage(); }
async function sendMessage() {
    const input = document.getElementById('user-input'); const text = input.value.trim(); if (!text && !attachedFile) return;
    const file = attachedFile; let messageText = text;
    if (file && !file.type.startsWith('image/')) messageText += `${messageText ? '\n\n' : ''}${file.name}:\n${await file.text()}`;
    if (file?.type.startsWith('image/')) messageText += `${messageText ? '\n\n' : ''}[Image attached: ${file.name}. The local text model cannot inspect image contents.]`;
    appendUserMessage(messageText, file); input.value = ''; clearAttachment();
    if (!file && isKnowledgeCommand(text)) {
        appendKnowledgeDump('main');
        return;
    }
    showTypingIndicator('main');
    generateResponse('main');
}
function appendUserMessage(text, file) {
    clearWelcomeScreen();
    const history = document.getElementById('chat-history'); const message = document.createElement('div'); message.className = 'message user'; message.textContent = text || file?.name || '';
    if (file?.type.startsWith('image/')) { const attachment = document.createElement('div'); attachment.className = 'message-attachment'; const image = document.createElement('img'); image.src = URL.createObjectURL(file); image.alt = file.name; attachment.appendChild(image); message.appendChild(attachment); }
    else if (file) { const attachment = document.createElement('div'); attachment.className = 'message-attachment'; attachment.textContent = file.name; message.appendChild(attachment); }
    history.appendChild(message); history.scrollTop = history.scrollHeight;
}
function sendCodeMessage() {
    const input = document.getElementById('code-user-input'); const text = input.value.trim(); if (!text) return;
    appendRawMessage('user', text, 'code'); input.value = '';
    if (isKnowledgeCommand(text)) {
        appendKnowledgeDump('code');
        return;
    }
    showTypingIndicator('code'); generateResponse('code');
}
function isKnowledgeCommand(text) {
    return String(text).trim().toLowerCase() === '///knowledge';
}
function appendKnowledgeDump(target) {
    const noteEntries = knowledgeNotes?.submissions || [];
    const response = [
        `Loaded reference material — ${noteEntries.length} note entries.`,
        'These files are retrieved as context; they are not model training or learned weights.',
        '',
        'TRAINING_NOTES.json',
        JSON.stringify(knowledgeNotes, null, 2),
        '',
        'ENGLISH_AND_GRAMMAR.json',
        JSON.stringify(grammarData, null, 2)
    ].join('\n');
    appendRawMessage('agent', response, target);
}
function getAgentIconMarkup() {
    const icon = localStorage.getItem('agentIcon') || 'logo';
    if (icon === 'computer') return '<i class="fa-solid fa-computer agent-icon" data-agent-icon></i>';
    if (icon === 'logo') return '<img class="agent-icon-image" data-agent-icon src="logo.jpg" alt="Bloxd.AI logo" onerror="this.outerHTML=\'<i class=&quot;fa-solid fa-robot agent-icon&quot; data-agent-icon></i>\'">';
    return '<i class="fa-solid fa-robot agent-icon" data-agent-icon></i>';
}
function renderWelcomeScreen(welcome = 'Ask me about Bloxd.io, survival strategies, or game mechanics!', showPrompts = true) {
    const main = document.getElementById('main-chat');
    const screen = document.getElementById('welcome-screen');
    document.getElementById('welcome-brand').innerHTML = getAgentIconMarkup();
    const heading = screen.querySelector('h2');
    const description = screen.querySelector('p');
    const promptContainer = document.getElementById('suggested-prompts');
    const intro = welcome.replace(/^Hello! I am Bloxd\.AI\.\s*/i, '').trim();
    heading.textContent = "Hello, I'm Bloxd.AI";
    description.textContent = intro || 'Ask about Bloxd.io gameplay, crafting, or survival.';
    promptContainer.replaceChildren();
    if (showPrompts) {
        const shuffled = [...suggestedPromptBank];
        for (let index = shuffled.length - 1; index > 0; index--) {
            const swapIndex = Math.floor(Math.random() * (index + 1));
            [shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]];
        }
        shuffled.slice(0, 4).forEach(prompt => {
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'suggested-prompt';
            button.textContent = prompt;
            button.addEventListener('click', () => useSuggestedPrompt(prompt));
            promptContainer.appendChild(button);
        });
    }
    screen.hidden = false;
    main.classList.add('welcome-mode');
}
function clearWelcomeScreen() {
    document.getElementById('welcome-screen').hidden = true;
    document.getElementById('main-chat').classList.remove('welcome-mode');
}
function useSuggestedPrompt(prompt) {
    document.getElementById('user-input').value = prompt;
    sendMessage();
}
function formatMessageText(text) {
    const safe = String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#039;');
    return safe.replace(/\[(.*?)\]\((https?:\/\/.*?)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>').replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>').replace(/\n/g, '<br>');
}
async function translateAndAppend(englishText, sender, target) {
    const history = document.getElementById(target === 'main' ? 'chat-history' : 'code-chat-history');
    history.querySelector('.typing-indicator')?.remove();
    appendRawMessage(sender, await translateText(englishText, currentLangCode), target);
}
function appendRawMessage(sender, text, target) {
    if (target === 'main') clearWelcomeScreen();
    const history = document.getElementById(target === 'main' ? 'chat-history' : 'code-chat-history'); const message = document.createElement('div'); message.className = `message ${sender}`;
    if (sender === 'agent') {
        const icon = target === 'code' ? '<i class="fa-solid fa-robot agent-icon" style="color:#4af626"></i>' : getAgentIconMarkup();
        const content = document.createElement('div'); content.innerHTML = formatMessageText(text); message.innerHTML = icon; message.appendChild(content);
    } else message.textContent = text;
    history.appendChild(message); history.scrollTop = history.scrollHeight;
}
function showTypingIndicator(target) {
    const history = document.getElementById(target === 'main' ? 'chat-history' : 'code-chat-history'); const indicator = document.createElement('div');
    indicator.className = 'message agent typing-indicator';
    indicator.innerHTML = `<img class="typing-animation" src="thinking.gif" alt="" onerror="this.hidden=true"><span>${modelSettings[selectedModel].name} is thinking…</span>`;
    history.appendChild(indicator); history.scrollTop = history.scrollHeight;
}

function applyWritingNotes(text) {
    let result = String(text || '').replace(/[ \t]+/g, ' ').replace(/ {2,}/g, ' ').replace(/\s+([,.;!?])/g, '$1').replace(/([.!?])([A-Za-z])/g, '$1 $2').trim();
    const rules = grammarData?.language_rules || {};
    for (const filler of ['basically', 'um', 'uh']) result = result.replace(new RegExp(`\\b${filler}\\b[,.]?\\s*`, 'gi'), '');
    if (rules.punctuation?.spacing === 'Single space after periods') result = result.replace(/\. {2,}/g, '. ');
    return result;
}
function buildModelContext(mode = currentMode) {
    const identity = grammarData?.system_identity || {}; const rules = grammarData?.language_rules || {}; const tone = grammarData?.tone_guidelines || {};
    return [identity.persona, identity.core_directive, `Use ${rules.primary_language || 'clear English'} with ${rules.grammar_strictness || 'careful'} grammar and ${rules.vocabulary_complexity || 'clear'} vocabulary.`, ...(rules.syntax_preferences || []), rules.punctuation?.oxford_comma ? 'Use the Oxford comma.' : '', tone[`${mode}_mode`] || tone[mode] || tone.general].filter(Boolean).join(' ');
}
function setAIStatus(message, state = 'ready') {
    const status = document.getElementById('ai-status');
    if (!status) return;
    status.replaceChildren();
    if (state === 'loading') {
        const animation = document.createElement('img');
        animation.className = 'ai-state-animation';
        animation.src = /generating locally/i.test(message) ? 'thinking.gif' : 'loading.gif';
        animation.alt = '';
        animation.onerror = () => { animation.hidden = true; };
        status.appendChild(animation);
    }
    const text = document.createElement('span');
    text.textContent = message;
    status.appendChild(text);
    status.dataset.state = state;
}
async function getLocalEngine() {
    if (!navigator.gpu) throw new Error('WebGPU is not available. Try a recent Chrome or Edge browser on a device with WebGPU enabled.');
    if (!localEnginePromise) {
        localEnginePromise = (async () => {
            setAIStatus('Loading local AI engine…', 'loading');
            const { CreateMLCEngine } = await import(WEBLLM_MODULE_URL);
            return CreateMLCEngine(LOCAL_MODEL_ID, {
                initProgressCallback: progress => {
                    const fraction = Number(progress?.progress);
                    const label = Number.isFinite(fraction) && fraction > 0
                        ? `Preparing local AI · ${Math.round(fraction * 100)}%`
                        : (progress?.text || 'Preparing local AI model…');
                    setAIStatus(label, 'loading');
                }
            });
        })().catch(error => {
            localEnginePromise = null;
            throw error;
        });
    }
    return localEnginePromise;
}
async function getCpuPipeline() {
    if (!cpuPipelinePromise) {
        cpuPipelinePromise = (async () => {
            setAIStatus('Loading CPU fallback model…', 'loading');
            const { pipeline } = await import(TRANSFORMERS_MODULE_URL);
            return pipeline('text-generation', CPU_MODEL_ID, {
                dtype: 'q4',
                progress_callback: progress => {
                    const fraction = Number(progress?.progress);
                    const label = Number.isFinite(fraction) && fraction > 0
                        ? `Preparing CPU model · ${Math.round(fraction * 100)}%`
                        : (progress?.file || progress?.status || 'Preparing CPU model…');
                    setAIStatus(label, 'loading');
                }
            });
        })().catch(error => {
            cpuPipelinePromise = null;
            throw error;
        });
    }
    return cpuPipelinePromise;
}
async function getInferenceRuntime() {
    if (preferredRuntime === 'cpu') return { type: 'cpu', pipeline: await getCpuPipeline() };
    if (preferredRuntime === 'webgpu') {
        return { type: 'webgpu', engine: await getLocalEngine() };
    }
    if (navigator.gpu) {
        try {
            return { type: 'webgpu', engine: await getLocalEngine() };
        } catch (error) {
            console.warn('WebGPU initialization failed; falling back to CPU inference.', error);
            setAIStatus('WebGPU unavailable · switching to CPU fallback…', 'warning');
        }
    }
    return { type: 'cpu', pipeline: await getCpuPipeline() };
}
async function generateWithCpu(pipeline, messages, profile) {
    const result = await pipeline(messages, {
        max_new_tokens: profile.maxTokens,
        temperature: profile.temperature,
        do_sample: profile.temperature > 0,
        return_full_text: false
    });
    const generated = result?.[0]?.generated_text;
    const content = Array.isArray(generated)
        ? generated.filter(message => message.role === 'assistant').at(-1)?.content
        : generated;
    if (typeof content !== 'string' || !content.trim()) {
        throw new Error('The CPU model returned an empty response.');
    }
    return content.trim();
}
function getRelevantKnowledge(userText, target, notes) {
    const entries = (notes?.submissions || []).filter(entry => target === 'code' ? entry.category === 'Coding' : entry.category !== 'Coding');
    const terms = String(userText).toLowerCase().match(/[a-z0-9_]{3,}/g) || [];
    const ranked = entries.map((entry, order) => {
        const searchable = [...(entry.keywords || []), entry.category, entry.content].join(' ').toLowerCase();
        const score = terms.reduce((sum, term) => sum + (searchable.includes(term) ? term.length : 0), 0);
        return { entry, order, score };
    }).filter(item => item.score > 0).sort((a, b) => b.score - a.score || a.order - b.order);
    return ranked.slice(0, 4).map(({ entry }) => {
        const links = Array.isArray(entry.links) ? `\nSources: ${entry.links.join(' ')}` : '';
        return `[${entry.category}]\n${entry.content}${links}`;
    });
}
function getConversationMessages(target) {
    const history = document.getElementById(target === 'main' ? 'chat-history' : 'code-chat-history');
    return [...(history?.querySelectorAll('.message.user, .message.agent') || [])]
        .filter(element => !element.classList.contains('typing-indicator'))
        .slice(-6)
        .map(element => {
            const role = element.classList.contains('user') ? 'user' : 'assistant';
            const text = role === 'assistant' ? (element.querySelector(':scope > div')?.textContent || '') : element.textContent;
            const content = text.trim();
            return { role, content: content.length > 1200 ? `${content.slice(0, 1200)}\n[Earlier content shortened to fit the local model.]` : content };
        })
        .filter(message => message.content);
}
function buildSystemPrompt(target, notes, conversation, mode) {
    const modeGuidance = target === 'code'
        ? 'You are the Bloxd.io coding assistant. Help design, explain, and debug JavaScript for the Bloxd Code API. Do not invent API names. If the supplied notes do not establish an API detail, say so and direct the user to https://github.com/Bloxdy/code-api.'
        : mode === 'constructor'
            ? 'Help the user create a useful, engaging BloxdHub post. Ask for missing details when needed; write a complete draft tailored to the topic rather than a generic template.'
            : mode === 'analyzer'
                ? 'Analyze the user’s submitted draft. Give specific, evidence-based feedback on clarity, structure, tone, and grammar, then suggest concrete revisions without replacing the author’s intent.'
                : 'Answer the user directly. Explain your reasoning clearly, ask a focused clarifying question when essential information is missing, and be honest about uncertainty.';
    const relevantKnowledge = getRelevantKnowledge(conversation.at(-1)?.content || '', target, notes);
    const languageRules = buildModelContext(mode);
    const knowledgeContext = relevantKnowledge.length
        ? `\n\nRelevant project notes (may be incomplete or outdated; do not present uncertain details as verified facts):\n${relevantKnowledge.join('\n\n')}`
        : '';
    return `${languageRules}\n${modeGuidance}\nWrite your answer in English; the interface handles translation into the selected language. You are running locally in a small model; prioritize accuracy over confidence.${knowledgeContext}`;
}
function createStreamingMessage(target) {
    const history = document.getElementById(target === 'main' ? 'chat-history' : 'code-chat-history');
    history.querySelector('.typing-indicator')?.remove();
    const message = document.createElement('div');
    message.className = 'message agent';
    message.innerHTML = target === 'code'
        ? '<i class="fa-solid fa-robot agent-icon" style="color:#4af626"></i>'
        : getAgentIconMarkup();
    const content = document.createElement('div');
    message.appendChild(content);
    history.appendChild(message);
    history.scrollTop = history.scrollHeight;
    return { content, history, message };
}
async function generateWithWebGpu(engine, messages, profile, target) {
    const stream = await engine.chat.completions.create({
        messages,
        temperature: profile.temperature,
        max_tokens: profile.maxTokens,
        stream: true
    });
    const { content, history, message } = createStreamingMessage(target);
    let response = '';
    try {
        for await (const chunk of stream) {
            response += chunk.choices?.[0]?.delta?.content || '';
            content.innerHTML = formatMessageText(applyWritingNotes(response));
            history.scrollTop = history.scrollHeight;
        }
    } catch (error) {
        message.remove();
        throw error;
    }
    if (!response.trim()) {
        message.remove();
        throw new Error('The WebGPU model returned an empty response.');
    }
    content.innerHTML = formatMessageText(await translateText(applyWritingNotes(response.trim()), currentLangCode));
}
function generateResponse(target) {
    const conversation = getConversationMessages(target);
    const mode = currentMode;
    const profileId = selectedModel;
    const editorCode = target === 'code' ? (document.querySelector('.code-editor')?.value.trim() || '') : '';
    const request = inferenceQueue.then(() => runInference(target, conversation, mode, profileId, editorCode));
    inferenceQueue = request.catch(error => console.error('Queued local AI response failed:', error));
    return request;
}
async function runInference(target, conversation, mode, profileId, editorCode) {
    try {
        const notes = knowledgeNotes;
        const conversationMessages = conversation.map(message => ({ ...message }));
        const latestMessage = conversationMessages.at(-1);
        if (editorCode && latestMessage) {
            const codeContext = editorCode.length > 4000
                ? `${editorCode.slice(0, 4000)}\n// [Remaining editor content omitted to fit the local model.]`
                : editorCode;
            latestMessage.content += `\n\nCurrent code editor contents:\n\`\`\`javascript\n${codeContext}\n\`\`\``;
        }
        const messages = [
            { role: 'system', content: buildSystemPrompt(target, notes, conversation, mode) },
            ...conversationMessages
        ];
        const profile = modelSettings[profileId] || modelSettings.carbon;
        setAIStatus(`${profile.name} is generating locally…`, 'loading');
        const runtime = await getInferenceRuntime();
        if (runtime.type === 'webgpu') {
            try {
                await generateWithWebGpu(runtime.engine, messages, profile, target);
                setAIStatus('Ready · running locally with WebGPU', 'ready');
            } catch (error) {
                if (preferredRuntime !== 'auto') throw error;
                console.warn('WebGPU generation failed; falling back to CPU inference.', error);
                setAIStatus('WebGPU failed · switching to CPU fallback…', 'warning');
                const cpuPipeline = await getCpuPipeline();
                const response = await generateWithCpu(cpuPipeline, messages, profile);
                await translateAndAppend(applyWritingNotes(response), 'agent', target);
                setAIStatus('Ready · running locally on CPU', 'ready');
            }
        } else {
            const response = await generateWithCpu(runtime.pipeline, messages, profile);
            await translateAndAppend(applyWritingNotes(response), 'agent', target);
            setAIStatus('Ready · running locally on CPU', 'ready');
        }
    } catch (error) {
        console.error('Local AI inference failed:', error);
        const explanation = error instanceof Error ? error.message : 'Unknown model error';
        setAIStatus('Local AI could not respond · check browser support and network access', 'error');
        await translateAndAppend(`I couldn't start the local AI model. ${explanation} The model downloads on first use, so check your connection and try again.`, 'agent', target);
    }
}

window.addEventListener('click', event => {
    if (!event.target.closest('.lang-selector')) document.getElementById('lang-dropdown')?.classList.remove('show');
    if (event.target.id === 'settings-modal') closeSettings();
});
