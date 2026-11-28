let currentMode = 'general';
let currentLangCode = 'en';
let trainingData = {};
let grammarData = {};
let selectedModel = 'carbon';
let attachedFile = null;
let recognition = null;
let deviceColorScheme = null;

const languages = [
    { code: 'en', name: 'English', flag: '🇺🇸' }, { code: 'es', name: 'Spanish', flag: '🇪🇸' },
    { code: 'de', name: 'German', flag: '🇩🇪' }, { code: 'ru', name: 'Russian', flag: '🇷🇺' },
    { code: 'zh-CN', name: 'Chinese (Simplified)', flag: '🇨🇳' }, { code: 'zh-TW', name: 'Chinese (Traditional)', flag: '🇹🇼' },
    { code: 'ar', name: 'Arabic', flag: '🇸🇦' }, { code: 'vi', name: 'Vietnamese', flag: '🇻🇳' },
    { code: 'ja', name: 'Japanese', flag: '🇯🇵' }, { code: 'fr', name: 'French', flag: '🇫🇷' },
    { code: 'fr-CA', name: 'French (Canadian)', flag: '🇨🇦' }, { code: 'pt', name: 'Portuguese (Portugal)', flag: '🇵🇹' },
    { code: 'pt-BR', name: 'Portuguese (Brazil)', flag: '🇧🇷' }
];

// Model definitions are deliberately data-driven: connect an inference adapter and
// model-specific endpoint here when a hosted AI backend is added. The current app is
// static/browser-based, so active profiles share the local training corpus.
const modelSettings = {
    carbon: { name: 'Carbon', description: 'Balanced · Default', icon: 'fa-cube', notes: './TRAINING_NOTES.json', strategy: 'balanced', available: true },
    xenon: { name: 'Xenon', description: 'More deliberate · Longer thinking', icon: 'fa-brain', notes: './TRAINING_NOTES.json', strategy: 'thorough', available: true },
    hydrogen: { name: 'Hydrogen', description: 'Quick answers · Fastest', icon: 'fa-bolt', notes: './TRAINING_NOTES.json', strategy: 'fast', available: true },
    neon: { name: 'Neon', description: 'Work in progress', icon: 'fa-wand-magic-sparkles', notes: null, strategy: 'unavailable', available: false }
};

const legacyModelIds = { standard: 'carbon', 'model-2': 'xenon', 'model-3': 'hydrogen' };

document.addEventListener('DOMContentLoaded', async () => {
    populateLanguages();
    initializePreferences();
    setupModelPicker();
    deviceColorScheme = window.matchMedia('(prefers-color-scheme: dark)');
    deviceColorScheme.addEventListener?.('change', updateDeviceAppearance);
    await loadKnowledgeBases();
    const saved = localStorage.getItem('selectedModel') || 'carbon';
    selectModel(legacyModelIds[saved] || saved, false);
});

async function loadKnowledgeBases() {
    try {
        const response = await fetch('./ENGLISH_AND_GRAMMAR.json');
        if (response.ok) grammarData = await response.json();
    } catch (error) { console.warn('English and grammar notes could not be loaded.', error); }
    trainingData = await loadModelNotes('carbon') || {};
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
    const displayMode = localStorage.getItem('displayMode') || 'device';
    const textTheme = localStorage.getItem('textTheme') || 'default';
    const backgroundTheme = localStorage.getItem('backgroundTheme') || 'default';
    const agentIcon = localStorage.getItem('agentIcon') || 'robot';
    const accentColor = localStorage.getItem('accentColor') || '#0b57d0';
    document.getElementById('display-mode').value = displayMode;
    document.getElementById('text-theme').value = textTheme;
    document.getElementById('background-theme').value = backgroundTheme;
    document.getElementById('agent-icon-select').value = agentIcon;
    setDisplayMode(displayMode, false);
    setTextTheme(textTheme, false);
    setBackgroundTheme(backgroundTheme, false);
    setAgentIcon(agentIcon, false);
    document.documentElement.style.setProperty('--accent-color', accentColor);
    document.querySelectorAll('.theme-btn').forEach(button => button.classList.toggle('active', (button.getAttribute('onclick') || '').includes(accentColor)));
}

function setDisplayMode(mode, save = true) {
    document.body.classList.remove('dark-mode', 'device-dark');
    if (mode === 'dark') document.body.classList.add('dark-mode');
    else if (mode === 'device') updateDeviceAppearance();
    if (save) localStorage.setItem('displayMode', mode);
}
function updateDeviceAppearance() {
    const selector = document.getElementById('display-mode');
    if (selector?.value === 'device') document.body.classList.toggle('device-dark', Boolean(deviceColorScheme?.matches));
}
function setTextTheme(theme, save = true) {
    document.body.classList.remove('text-serif', 'text-mono', 'text-rounded');
    if (theme !== 'default') document.body.classList.add(`text-${theme}`);
    if (save) localStorage.setItem('textTheme', theme);
}
function setBackgroundTheme(theme, save = true) {
    document.body.classList.remove('background-slate', 'background-forest', 'background-dusk');
    if (theme !== 'default') document.body.classList.add(`background-${theme}`);
    if (save) localStorage.setItem('backgroundTheme', theme);
}
function setAgentIcon(icon, save = true) {
    document.querySelectorAll('[data-agent-icon]').forEach(element => {
        if (icon === 'logo') {
            const image = document.createElement('img');
            image.className = 'agent-icon-image'; image.dataset.agentIcon = ''; image.src = 'agent-icon.png'; image.alt = 'Agent logo';
            image.onerror = () => { const fallback = document.createElement('i'); fallback.className = 'fa-solid fa-robot agent-icon'; fallback.dataset.agentIcon = ''; image.replaceWith(fallback); };
            element.replaceWith(image);
        } else {
            element.removeAttribute('src'); element.className = `agent-icon fa-solid ${icon === 'computer' ? 'fa-computer' : 'fa-robot'}`;
        }
    });
    if (save) localStorage.setItem('agentIcon', icon);
}
function setTheme(color, buttonElement) {
    document.documentElement.style.setProperty('--accent-color', color);
    document.querySelectorAll('.theme-btn').forEach(button => button.classList.remove('active'));
    buttonElement?.classList.add('active'); localStorage.setItem('accentColor', color);
}
function setThemeFromPreference(color) {
    document.documentElement.style.setProperty('--accent-color', color);
    document.querySelectorAll('.theme-btn').forEach(button => button.classList.toggle('active', (button.getAttribute('onclick') || '').includes(color)));
}
function switchMode(mode, navItem) {
    currentMode = mode;
    document.querySelectorAll('.nav-item').forEach(element => element.classList.remove('active'));
    navItem?.classList.add('active');
    const title = document.getElementById('chat-title'); const history = document.getElementById('chat-history'); const input = document.getElementById('user-input');
    history.innerHTML = '';
    const modes = {
        general: ['General Agent', 'Hello! I am Bloxd Agent Blue. Ask me about Bloxd.io, survival strategies, or game mechanics!', 'Ask anything...'],
        constructor: ['BloxdHub Post Constructor', "I'm ready to help you construct an engaging BloxdHub post.", 'Topic for your post...'],
        analyzer: ['BloxdHub Post Analyzer', "Paste a draft of your BloxdHub post here, and I'll analyze it for engagement and clarity.", 'Paste draft here...']
    };
    const [heading, welcome, placeholder] = modes[mode] || modes.general;
    title.innerText = heading; input.placeholder = placeholder; translateAndAppend(welcome, 'agent', 'main');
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
    const picker = document.createElement('div'); picker.className = 'model-picker'; picker.innerHTML = `<button type="button" class="model-trigger" aria-haspopup="listbox" aria-expanded="false"><span class="model-trigger-icon"><i class="fa-solid fa-cube"></i></span><span class="model-trigger-copy"><span class="model-trigger-name">Carbon</span><span class="model-trigger-description">Balanced · Default</span></span><i class="fa-solid fa-chevron-up model-trigger-chevron"></i></button><div class="model-menu" role="listbox" aria-label="Choose an AI model"></div>`;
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
    appendUserMessage(messageText, file); input.value = ''; clearAttachment(); showTypingIndicator('main');
    setTimeout(() => generateResponse(messageText, 'main'), selectedModel === 'hydrogen' ? 100 : 350);
}
function appendUserMessage(text, file) {
    const history = document.getElementById('chat-history'); const message = document.createElement('div'); message.className = 'message user'; message.textContent = text || file?.name || '';
    if (file?.type.startsWith('image/')) { const attachment = document.createElement('div'); attachment.className = 'message-attachment'; const image = document.createElement('img'); image.src = URL.createObjectURL(file); image.alt = file.name; attachment.appendChild(image); message.appendChild(attachment); }
    else if (file) { const attachment = document.createElement('div'); attachment.className = 'message-attachment'; attachment.textContent = file.name; message.appendChild(attachment); }
    history.appendChild(message); history.scrollTop = history.scrollHeight;
}
function sendCodeMessage() {
    const input = document.getElementById('code-user-input'); const text = input.value.trim(); if (!text) return;
    appendRawMessage('user', text, 'code'); input.value = ''; showTypingIndicator('code'); setTimeout(() => generateResponse(text, 'code'), selectedModel === 'hydrogen' ? 100 : 350);
}
function getAgentIconMarkup() {
    const icon = localStorage.getItem('agentIcon') || 'robot';
    if (icon === 'computer') return '<i class="fa-solid fa-computer agent-icon" data-agent-icon></i>';
    if (icon === 'logo') return '<img class="agent-icon-image" data-agent-icon src="agent-icon.png" alt="Agent logo" onerror="this.outerHTML=\'<i class=&quot;fa-solid fa-robot agent-icon&quot; data-agent-icon></i>\'">';
    return '<i class="fa-solid fa-robot agent-icon" data-agent-icon></i>';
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
    const history = document.getElementById(target === 'main' ? 'chat-history' : 'code-chat-history'); const message = document.createElement('div'); message.className = `message ${sender}`;
    if (sender === 'agent') {
        const icon = target === 'code' ? '<i class="fa-solid fa-robot agent-icon" style="color:#4af626"></i>' : getAgentIconMarkup();
        const content = document.createElement('div'); content.innerHTML = formatMessageText(text); message.innerHTML = icon; message.appendChild(content);
    } else message.textContent = text;
    history.appendChild(message); history.scrollTop = history.scrollHeight;
}
function showTypingIndicator(target) {
    const history = document.getElementById(target === 'main' ? 'chat-history' : 'code-chat-history'); const indicator = document.createElement('div');
    indicator.className = 'message agent typing-indicator'; indicator.textContent = `${modelSettings[selectedModel].name} is thinking…`; history.appendChild(indicator); history.scrollTop = history.scrollHeight;
}

function findTrainingEntry(notes, query, target) {
    const entries = (notes?.submissions || []).filter(entry => target !== 'code' || entry.category === 'Coding');
    const ranked = entries.map((entry, order) => ({ entry, order, score: (entry.keywords || []).reduce((total, word) => total + (query.includes(String(word).toLowerCase()) ? String(word).length + 1 : 0), 0) }))
        .filter(item => item.score > 0).sort((a, b) => b.score - a.score || a.order - b.order);
    return ranked[0]?.entry || null;
}
function applyWritingNotes(text) {
    let result = String(text || '').replace(/[ \t]+/g, ' ').replace(/ {2,}/g, ' ').replace(/\s+([,.;!?])/g, '$1').replace(/([.!?])([A-Za-z])/g, '$1 $2').trim();
    const rules = grammarData?.language_rules || {};
    for (const filler of ['basically', 'um', 'uh']) result = result.replace(new RegExp(`\\b${filler}\\b[,.]?\\s*`, 'gi'), '');
    if (rules.punctuation?.spacing === 'Single space after periods') result = result.replace(/\. {2,}/g, '. ');
    return result;
}
function buildModelContext() {
    const identity = grammarData?.system_identity || {}; const rules = grammarData?.language_rules || {}; const tone = grammarData?.tone_guidelines || {};
    return [identity.persona, identity.core_directive, `Use ${rules.primary_language || 'clear English'} with ${rules.grammar_strictness || 'careful'} grammar and ${rules.vocabulary_complexity || 'clear'} vocabulary.`, ...(rules.syntax_preferences || []), rules.punctuation?.oxford_comma ? 'Use the Oxford comma.' : '', tone[currentMode] || tone.general].filter(Boolean).join(' ');
}
async function generateResponse(userText, target) {
    const query = String(userText || '').toLowerCase(); let response = '';
    const notes = selectedModel === 'carbon' && target === 'code' ? trainingData : await loadModelNotes(selectedModel);
    if (!notes) response = grammarData?.error_handling?.missing_knowledge || 'The selected model’s training notes are not available yet.';
    else if (target === 'code') {
        const match = findTrainingEntry(notes, query, 'code');
        response = match ? `Here is what I found in my documentation:\n\n${match.content}` : 'I can help with the Bloxd.io Code API. Ask about health, spawning, callbacks, or messages, or check the [Official Code API](https://github.com/Bloxdy/code-api).';
    } else if (currentMode === 'general') {
        const match = findTrainingEntry(notes, query, 'main');
        response = match ? match.content : (grammarData?.error_handling?.missing_knowledge || 'My training data lacks specifics on this matter; however, based on standard Bloxd.io heuristics, check the current game mode and server rules before acting.');
    } else if (currentMode === 'constructor') {
        response = `Drafting post…\n\n**Title: ${userText}**\n\nHey Bloxd community! Here is a guide to ${userText}. Share your best tips and experiences in the comments!\n\n#Bloxd #Gameplay`;
    } else if (currentMode === 'analyzer') {
        const words = String(userText).trim().split(/\s+/).filter(Boolean).length;
        response = `**Draft review**\n- **Clarity:** ${words < 8 ? 'Add context so readers understand your main point.' : 'Your draft communicates a topic; consider making the main point explicit.'}\n- **Engagement:** End with a specific question to invite replies.\n- **English and grammar:** ${grammarData?.language_rules?.grammar_strictness || 'Careful'} grammar guidance is enabled; review spelling, punctuation, and sentence flow.`;
    }
    // Build context from the supplied notes for future inference adapters, and apply
    // deterministic cleanup to retrieved/generated text before optional translation.
    void buildModelContext();
    response = applyWritingNotes(response);
    await translateAndAppend(response, 'agent', target);
}

window.addEventListener('click', event => {
    if (!event.target.closest('.lang-selector')) document.getElementById('lang-dropdown')?.classList.remove('show');
    if (event.target.id === 'settings-modal') closeSettings();
});
