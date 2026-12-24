/* ============================================================
   NOVEL STUDIO — вся логика
   ============================================================ */
'use strict';

/* ============================================================
   SUPABASE
   ============================================================ */
const SUPABASE_URL = "https://fbkdcdnxjrljuuqhmcwn.supabase.co";
const SUPABASE_KEY = "sb_publishable_XAGjwoYgHBdwfS9OT_tjIA_Zq2NS377";

function supabaseEnabled() {
  return !!(SUPABASE_URL && SUPABASE_KEY);
}
function supabaseHeaders(extra = {}) {
  return Object.assign({
    'apikey': SUPABASE_KEY,
    'Authorization': 'Bearer ' + SUPABASE_KEY,
    'Content-Type': 'application/json'
  }, extra);
}

/* ---------- Утилиты ---------- */
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
const uid = (p = 'id') => p + '_' + Math.random().toString(36).slice(2, 9);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const sleep = ms => new Promise(r => setTimeout(r, ms));

function toast(msg, ms = 2200) {
  const t = $('#toast');
  if (!t) return;
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(t._t);
  t._t = setTimeout(() => t.classList.remove('show'), ms);
}
function escapeHtml(s) {
  return String(s ?? '').replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));
}
function escapeAttr(s) { return escapeHtml(s); }
function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch (e) { return fallback; }
}
function writeJson(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); return true; }
  catch (e) { return false; }
}
function plural(n, forms) {
  const m10 = n % 10, m100 = n % 100;
  if (m100 >= 11 && m100 <= 14) return forms[2];
  if (m10 === 1) return forms[0];
  if (m10 >= 2 && m10 <= 4) return forms[1];
  return forms[2];
}
function formatDate(ts) {
  const d = new Date(ts);
  return d.toLocaleDateString('ru-RU') + ' ' +
    d.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
}
function formatShortDate(ts) {
  const d = new Date(ts);
  return d.toLocaleDateString('ru-RU', { day: '2-digit', month: 'short' });
}

/* ============================================================
   ДЕМО-НОВЕЛЛЫ (для общей библиотеки)
   ============================================================ */
function demoProject() {
  return {
    meta: {
      title: 'Туманная цитадель',
      author: 'Демо-автор',
      description: 'Ты просыпаешься в холодных подземельях древней цитадели. Найди путь к свету — или растворись во тьме навсегда.',
      startScene: 's1',
      rpgEnabled: true,
      tags: ['фэнтези', 'rpg', 'приключения']
    },
    stats: [
      { id: 'hp', name: 'Здоровье', value: 60, max: 100 },
      { id: 'wit', name: 'Смекалка', value: 10, max: 50 },
      { id: 'rep', name: 'Репутация', value: 0, max: 50 }
    ],
    scenes: [
      {
        id: 's1', title: 'Пробуждение', speaker: 'Рассказчик',
        text: 'Ты открываешь глаза. Холодный туман стелется по каменному полу. Где-то вдалеке слышен глухой гул.\n\nЧто ты сделаешь?',
        bg: { mode: 'ai', prompt: 'dark medieval dungeon, cold fog, stone floor, cinematic', url: '', dataUrl: '' },
        portrait: { mode: 'ai', prompt: 'young adventurer, messy hair, determined eyes, fantasy', url: '', dataUrl: '' },
        isEnding: false, endingType: 'none',
        choices: [
          { id: uid('c'), text: 'Оглядеться по сторонам', require: { stat: '', min: 0 }, effects: [{ stat: 'wit', delta: 2 }], next: 's2' },
          { id: uid('c'), text: 'Крикнуть в темноту', require: { stat: '', min: 0 }, effects: [{ stat: 'hp', delta: -5 }], next: 's2' },
          { id: uid('c'), text: 'Тихо идти вперёд (Смекалка ≥ 12)', require: { stat: 'wit', min: 12 }, effects: [{ stat: 'rep', delta: 3 }], next: 's2' }
        ],
        nextScene: '', useNextButton: false
      },
      {
        id: 's2', title: 'Развилка', speaker: 'Незнакомец',
        text: 'Перед тобой две двери. Из-за одной доносится шёпот, из-за другой — звон оружия.',
        bg: { mode: 'ai', prompt: 'two old doors in a dark corridor, torchlight, fantasy', url: '', dataUrl: '' },
        portrait: { mode: 'ai', prompt: 'mysterious hooded stranger, lantern, fantasy', url: '', dataUrl: '' },
        isEnding: false, endingType: 'none',
        choices: [
          { id: uid('c'), text: 'Открыть дверь с шёпотом', require: { stat: '', min: 0 }, effects: [{ stat: 'rep', delta: 5 }], next: 's3' },
          { id: uid('c'), text: 'Войти туда, где оружие', require: { stat: '', min: 0 }, effects: [{ stat: 'hp', delta: -10 }], next: 's3' }
        ],
        nextScene: '', useNextButton: false
      },
      {
        id: 's3', title: 'Финал', speaker: 'Рассказчик',
        text: 'Ты выходишь к свету. История подходит к концу.',
        bg: { mode: 'ai', prompt: 'sunrise over fantasy mountains, epic, cinematic', url: '', dataUrl: '' },
        portrait: { mode: 'ai', prompt: '', url: '', dataUrl: '' },
        isEnding: false, endingType: 'none',
        choices: [
          { id: uid('c'), text: 'Хорошая концовка', require: { stat: '', min: 0 }, effects: [], next: 'end_good' },
          { id: uid('c'), text: 'Плохая концовка', require: { stat: '', min: 0 }, effects: [], next: 'end_bad' },
          { id: uid('c'), text: 'Секретная концовка (Репутация ≥ 20)', require: { stat: 'rep', min: 20 }, effects: [], next: 'end_secret' },
          { id: uid('c'), text: 'Нейтральная концовка', require: { stat: '', min: 0 }, effects: [], next: 'end_neutral' }
        ],
        nextScene: '', useNextButton: false
      },
      {
        id: 'end_good', title: 'Хорошая концовка', speaker: 'Рассказчик',
        text: 'Ты победил тьму и вернул свет в эти земли. Люди будут петь о тебе.',
        bg: { mode: 'ai', prompt: 'hero standing in golden light, victory, epic fantasy', url: '', dataUrl: '' },
        portrait: { mode: 'ai', prompt: '', url: '', dataUrl: '' },
        isEnding: true, endingType: 'good', choices: []
      },
      {
        id: 'end_bad', title: 'Плохая концовка', speaker: 'Рассказчик',
        text: 'Тьма поглотила тебя. Твоё имя стёрто из памяти.',
        bg: { mode: 'ai', prompt: 'dark abyss, ruined land, ominous, fantasy', url: '', dataUrl: '' },
        portrait: { mode: 'ai', prompt: '', url: '', dataUrl: '' },
        isEnding: true, endingType: 'bad', choices: []
      },
      {
        id: 'end_secret', title: 'Секретная концовка', speaker: 'Рассказчик',
        text: 'Ты раскрыл тайну, скрытую за пределами реальности. Мир изменился навсегда.',
        bg: { mode: 'ai', prompt: 'cosmic portal, stars, secret truth, surreal fantasy', url: '', dataUrl: '' },
        portrait: { mode: 'ai', prompt: '', url: '', dataUrl: '' },
        isEnding: true, endingType: 'secret', choices: []
      },
      {
        id: 'end_neutral', title: 'Нейтральная концовка', speaker: 'Рассказчик',
        text: 'Ты просто ушёл. Мир остался прежним — ни лучше, ни хуже.',
        bg: { mode: 'ai', prompt: 'lonely road at dusk, neutral mood, fantasy', url: '', dataUrl: '' },
        portrait: { mode: 'ai', prompt: '', url: '', dataUrl: '' },
        isEnding: true, endingType: 'neutral', choices: []
      }
    ]
  };
}

function demoProjectDetective() {
  return {
    meta: {
      title: 'Тень в переулке',
      author: 'Демо-автор',
      description: 'Ночной город, дождливая улица и странное исчезновение. Ты — частный детектив, которому поручено разобраться.',
      startScene: 'd1',
      rpgEnabled: true,
      tags: ['детектив', 'нуар', 'мистика']
    },
    stats: [
      { id: 'wit', name: 'Смекалка', value: 20, max: 60 },
      { id: 'cool', name: 'Хладнокровие', value: 15, max: 50 },
      { id: 'trust', name: 'Доверие', value: 0, max: 50 }
    ],
    scenes: [
      {
        id: 'd1', title: 'Дождливый вечер', speaker: 'Рассказчик',
        text: 'Ты стоишь под фонарём, наблюдая за переулком. Капли дождя стучат по шляпе. В руке — записка от клиентки.\n\nЧто ты сделаешь?',
        bg: { mode: 'ai', prompt: 'rainy noir city street at night, detective, cinematic', url: '', dataUrl: '' },
        portrait: { mode: 'ai', prompt: 'noir detective, trench coat, hat, rain, realistic', url: '', dataUrl: '' },
        isEnding: false, endingType: 'none',
        choices: [
          { id: uid('c'), text: 'Прочитать записку ещё раз', require: { stat: '', min: 0 }, effects: [{ stat: 'wit', delta: 3 }], next: 'd2' },
          { id: uid('c'), text: 'Окликнуть прохожего', require: { stat: '', min: 0 }, effects: [{ stat: 'trust', delta: 2 }], next: 'd2' }
        ],
        nextScene: '', useNextButton: false
      },
      {
        id: 'd2', title: 'Свидетель', speaker: 'Старик у ларька',
        text: '«Я видел мужчину в сером пальто. Он вышел из переулка и растворился в толпе.»',
        bg: { mode: 'ai', prompt: 'old man at street kiosk at night, rainy noir, warm light', url: '', dataUrl: '' },
        portrait: { mode: 'ai', prompt: 'old man, grey coat, night street, realistic portrait', url: '', dataUrl: '' },
        isEnding: false, endingType: 'none',
        choices: [
          { id: uid('c'), text: 'Показать фотографию', require: { stat: '', min: 0 }, effects: [{ stat: 'wit', delta: 4 }], next: 'd3' },
          { id: uid('c'), text: 'Надавить на свидетеля', require: { stat: 'cool', min: 18 }, effects: [{ stat: 'trust', delta: -3 }, { stat: 'wit', delta: 5 }], next: 'd3' },
          { id: uid('c'), text: 'Просто уйти', require: { stat: '', min: 0 }, effects: [], next: 'd3' }
        ],
        nextScene: '', useNextButton: false
      },
      {
        id: 'd3', title: 'Финал', speaker: 'Рассказчик',
        text: 'Дело подходит к концу. Ты чувствуешь, что разгадка близка.',
        bg: { mode: 'ai', prompt: 'detective silhouette, city lights, dramatic, noir finale', url: '', dataUrl: '' },
        portrait: { mode: 'ai', prompt: '', url: '', dataUrl: '' },
        isEnding: false, endingType: 'none',
        choices: [
          { id: uid('c'), text: 'Раскрыть дело (Хорошая концовка)', require: { stat: '', min: 0 }, effects: [], next: 'd_end_good' },
          { id: uid('c'), text: 'Ошибиться (Плохая концовка)', require: { stat: '', min: 0 }, effects: [], next: 'd_end_bad' },
          { id: uid('c'), text: 'Найти скрытую правду (Секретная, Смекалка ≥ 30)', require: { stat: 'wit', min: 30 }, effects: [], next: 'd_end_secret' }
        ],
        nextScene: '', useNextButton: false
      },
      {
        id: 'd_end_good', title: 'Хорошая концовка', speaker: 'Рассказчик',
        text: 'Дело раскрыто. Город снова может спать спокойно.',
        bg: { mode: 'ai', prompt: 'sunrise over noir city, calm, cinematic', url: '', dataUrl: '' },
        portrait: { mode: 'ai', prompt: '', url: '', dataUrl: '' },
        isEnding: true, endingType: 'good', choices: []
      },
      {
        id: 'd_end_bad', title: 'Плохая концовка', speaker: 'Рассказчик',
        text: 'Ты ошибся. Настоящий преступник остался на свободе.',
        bg: { mode: 'ai', prompt: 'dark rainy alley, alone, noir, sad mood', url: '', dataUrl: '' },
        portrait: { mode: 'ai', prompt: '', url: '', dataUrl: '' },
        isEnding: true, endingType: 'bad', choices: []
      },
      {
        id: 'd_end_secret', title: 'Секретная концовка', speaker: 'Рассказчик',
        text: 'Ты раскрыл нечто большее, чем простое дело. Город хранит тайны.',
        bg: { mode: 'ai', prompt: 'mysterious glowing symbol in dark city, surreal noir', url: '', dataUrl: '' },
        portrait: { mode: 'ai', prompt: '', url: '', dataUrl: '' },
        isEnding: true, endingType: 'secret', choices: []
      }
    ]
  };
}

function demoProjectRomance() {
  return {
    meta: {
      title: 'Письмо с маяка',
      author: 'Демо-автор',
      description: 'Ты приезжаешь в приморский городок и находишь старое письмо в шкатулке. Что оно изменит в твоей жизни?',
      startScene: 'r1',
      rpgEnabled: false,
      tags: ['романтика', 'драма', 'классика']
    },
    stats: [
      { id: 'trust', name: 'Доверие', value: 0, max: 50 }
    ],
    scenes: [
      {
        id: 'r1', title: 'Приморский городок', speaker: 'Рассказчик',
        text: 'Ты выходишь из автобуса. Свежий ветер пахнет солью и морем. В руках — старый ключ от дома бабушки.\n\nЧто ты сделаешь?',
        bg: { mode: 'ai', prompt: 'cozy seaside town, sunny day, sea breeze, cinematic', url: '', dataUrl: '' },
        portrait: { mode: 'ai', prompt: 'young traveler, backpack, curious eyes, seaside, realistic', url: '', dataUrl: '' },
        isEnding: false, endingType: 'none',
        choices: [
          { id: uid('c'), text: 'Сначала пойти к морю', require: { stat: '', min: 0 }, effects: [], next: 'r2' },
          { id: uid('c'), text: 'Сразу направиться к дому', require: { stat: '', min: 0 }, effects: [], next: 'r2' }
        ],
        nextScene: '', useNextButton: false
      },
      {
        id: 'r2', title: 'Старая шкатулка', speaker: 'Рассказчик',
        text: 'В шкафу ты находишь шкатулку с письмом. Отправитель — таинственный смотритель маяка.',
        bg: { mode: 'ai', prompt: 'old attic room, dusty chest, letter, warm light', url: '', dataUrl: '' },
        portrait: { mode: 'ai', prompt: '', url: '', dataUrl: '' },
        isEnding: false, endingType: 'none',
        choices: [
          { id: uid('c'), text: 'Прочитать письмо', require: { stat: '', min: 0 }, effects: [], next: 'r3' },
          { id: uid('c'), text: 'Отложить, сначала осмотреться', require: { stat: '', min: 0 }, effects: [], next: 'r3' }
        ],
        nextScene: '', useNextButton: false
      },
      {
        id: 'r3', title: 'Маяк', speaker: 'Смотритель маяка',
        text: '«Я ждал, что кто-то найдёт это письмо. Здесь, у моря, время идёт иначе».\n\nОн улыбается и приглашает на чай.',
        bg: { mode: 'ai', prompt: 'lighthouse by the sea, sunset, warm mood, cinematic', url: '', dataUrl: '' },
        portrait: { mode: 'ai', prompt: 'lighthouse keeper, kind eyes, weathered face, seaside', url: '', dataUrl: '' },
        isEnding: false, endingType: 'none',
        choices: [
          { id: uid('c'), text: 'Остаться на чай', require: { stat: '', min: 0 }, effects: [], next: 'r_end_good' },
          { id: uid('c'), text: 'Вежливо отказаться', require: { stat: '', min: 0 }, effects: [], next: 'r_end_neutral' }
        ],
        nextScene: '', useNextButton: false
      },
      {
        id: 'r_end_good', title: 'Тёплая концовка', speaker: 'Рассказчик',
        text: 'Ты остаёшься на чай и находишь нового друга. Иногда письма меняют жизнь.',
        bg: { mode: 'ai', prompt: 'lighthouse tea table, sunset, warm and cozy', url: '', dataUrl: '' },
        portrait: { mode: 'ai', prompt: '', url: '', dataUrl: '' },
        isEnding: true, endingType: 'good', choices: []
      },
      {
        id: 'r_end_neutral', title: 'Нейтральная концовка', speaker: 'Рассказчик',
        text: 'Ты уходишь, оставив письмо в шкатулке. Может быть, в другой раз.',
        bg: { mode: 'ai', prompt: 'seaside road, quiet, thoughtful mood, cinematic', url: '', dataUrl: '' },
        portrait: { mode: 'ai', prompt: '', url: '', dataUrl: '' },
        isEnding: true, endingType: 'neutral', choices: []
      }
    ]
  };
}

/* ============================================================
   ХРАНИЛИЩА
   ============================================================ */
const PROJECT_KEY = 'novel_studio_project_v1';
const LIBRARY_MY_KEY = 'novel_studio_my_novels_v1';
const LIBRARY_PUBLIC_KEY = 'novel_studio_public_novels_v1';
const PROFILE_KEY = 'novel_studio_profile_v1';
const ACTION_LOG_KEY = 'novel_studio_action_log_v1';
const AI_KEY = 'novel_studio_ai_key_v1';

let PROJECT = null;
let CURRENT_SCENE_ID = null;
let aiApiKey = '';
let genState = { generating: false };

let MY_NOVELS = [];
let PUBLIC_NOVELS = [];   // локальный кэш общей библиотеки
let libraryTab = 'my';
let librarySearch = '';
let libraryTagFilter = '';
let editingNovelId = null;

let PROFILE = { loggedIn: false, name: '' };
let ACTION_LOG = [];

/* ============================================================
   НОРМАЛИЗАЦИЯ ПРОЕКТА
   ============================================================ */
function normalizeProject(p) {
  if (!p || !p.meta) p = { meta: {} };
  if (!p.meta.title) p.meta.title = 'Без названия';
  if (p.meta.author === undefined) p.meta.author = '';
  if (p.meta.description === undefined) p.meta.description = '';
  if (p.meta.startScene === undefined) p.meta.startScene = '';
  if (p.meta.rpgEnabled === undefined) p.meta.rpgEnabled = true;
  if (!Array.isArray(p.meta.tags)) p.meta.tags = [];
  if (!Array.isArray(p.stats)) p.stats = [];
  if (!Array.isArray(p.scenes)) p.scenes = [];

  p.stats.forEach(st => {
    if (st.value === undefined) st.value = 0;
    if (!st.max || st.max < 1) st.max = 100;
  });

  p.scenes.forEach(sc => {
    if (sc.title === undefined) sc.title = 'Сцена';
    if (sc.speaker === undefined) sc.speaker = '';
    if (sc.text === undefined) sc.text = '';
    if (sc.isEnding === undefined) sc.isEnding = false;
    if (sc.endingType === undefined) sc.endingType = 'none';
    if (!Array.isArray(sc.choices)) sc.choices = [];
    if (sc.nextScene === undefined) sc.nextScene = '';
    if (sc.useNextButton === undefined) sc.useNextButton = sc.choices.length === 0 && !sc.isEnding;
    ['bg', 'portrait'].forEach(f => {
      sc[f] = sc[f] || {};
      if (sc[f].mode === undefined) sc[f].mode = 'ai';
      if (sc[f].prompt === undefined) sc[f].prompt = '';
      if (sc[f].url === undefined) sc[f].url = '';
      if (sc[f].dataUrl === undefined) sc[f].dataUrl = '';
    });
    sc.choices.forEach(ch => {
      if (ch.id === undefined) ch.id = uid('c');
      if (ch.text === undefined) ch.text = '';
      ch.require = ch.require || { stat: '', min: 0 };
      if (ch.require.stat === undefined) ch.require.stat = '';
      if (ch.require.min === undefined) ch.require.min = 0;
      if (!Array.isArray(ch.effects)) ch.effects = [];
      if (ch.next === undefined) ch.next = '';
    });
  });

  if (!p.scenes.length) p.scenes = demoProject().scenes;
  if (!p.meta.startScene || !p.scenes.some(s => s.id === p.meta.startScene)) {
    p.meta.startScene = p.scenes[0].id;
  }
  return p;
}

/* ============================================================
   ХРАНЕНИЕ ПРОЕКТА
   ============================================================ */
let saveTimer = null;
function saveProject(immediate = false) {
  if (saveTimer) clearTimeout(saveTimer);
  const doSave = () => {
    const ok = writeJson(PROJECT_KEY, PROJECT);
    if (!ok) toast('⚠ Не удалось сохранить (переполнено хранилище)');
    if (editingNovelId) syncNovelToLibrary();
  };
  if (immediate) doSave();
  else saveTimer = setTimeout(doSave, 300);
}

function syncNovelToLibrary() {
  if (!editingNovelId) return;
  const idx = MY_NOVELS.findIndex(n => n.id === editingNovelId);
  if (idx >= 0) {
    const novel = MY_NOVELS[idx];
    novel.title = PROJECT.meta.title || 'Без названия';
    novel.author = PROJECT.meta.author || '';
    novel.description = PROJECT.meta.description || '';
    novel.tags = Array.isArray(PROJECT.meta.tags) ? PROJECT.meta.tags.slice() : [];
    novel.scenesCount = PROJECT.scenes.length;
    novel.updatedAt = Date.now();
    novel.project = JSON.parse(JSON.stringify(PROJECT));
    saveLibrary();
  }
}

function loadProject() {
  const saved = readJson(PROJECT_KEY, null);
  if (saved && saved.meta && Array.isArray(saved.scenes)) {
    normalizeProject(saved);
    return saved;
  }
  const demo = normalizeProject(demoProject());
  initPublicLibraryIfEmpty();
  return demo;
}

function initPublicLibraryIfEmpty() {
  const saved = readJson(LIBRARY_PUBLIC_KEY, null);
  if (saved && Array.isArray(saved) && saved.length > 0) {
    PUBLIC_NOVELS = saved;
    return;
  }
  const demos = [demoProject(), demoProjectDetective(), demoProjectRomance()].map(p => {
    const np = normalizeProject(p);
    return {
      id: uid('pub'),
      title: np.meta.title,
      author: np.meta.author,
      description: np.meta.description,
      tags: np.meta.tags.slice(),
      scenesCount: np.scenes.length,
      updatedAt: Date.now(),
      plays: Math.floor(Math.random() * 200) + 20,
      project: np
    };
  });
  PUBLIC_NOVELS = demos;
  writeJson(LIBRARY_PUBLIC_KEY, PUBLIC_NOVELS);
}

function loadLibrary() {
  MY_NOVELS = readJson(LIBRARY_MY_KEY, []);
  if (!Array.isArray(MY_NOVELS)) MY_NOVELS = [];
  initPublicLibraryIfEmpty();
}

function saveLibrary() {
  writeJson(LIBRARY_MY_KEY, MY_NOVELS);
  writeJson(LIBRARY_PUBLIC_KEY, PUBLIC_NOVELS);
}

/* ============================================================
   ПРОФИЛЬ И ЛОГ ДЕЙСТВИЙ
   ============================================================ */
function loadProfile() {
  const saved = readJson(PROFILE_KEY, null);
  if (saved && saved.loggedIn) PROFILE = saved;
  else PROFILE = { loggedIn: false, name: '' };
  const log = readJson(ACTION_LOG_KEY, []);
  ACTION_LOG = Array.isArray(log) ? log : [];
}
function saveProfile() { writeJson(PROFILE_KEY, PROFILE); }
function saveActionLog() {
  if (ACTION_LOG.length > 200) ACTION_LOG = ACTION_LOG.slice(-200);
  writeJson(ACTION_LOG_KEY, ACTION_LOG);
}
function logAction(text) {
  ACTION_LOG.push({ ts: Date.now(), text: text });
  saveActionLog();
}

/* ============================================================
   СОСТОЯНИЕ ПЛЕЕРА
   ============================================================ */
const player = {
  currentSceneId: null,
  stats: {},
  finished: false,
  playingNovelId: null
};

function resetPlayerState() {
  player.stats = {};
  PROJECT.stats.forEach(s => { player.stats[s.id] = s.value; });
  player.currentSceneId = PROJECT.meta.startScene || PROJECT.scenes[0].id;
  player.finished = false;
  const eb = $('#endBanner');
  if (eb) eb.classList.remove('show');
}
function getScene(id) {
  return PROJECT.scenes.find(s => s.id === id) || null;
}

/* ============================================================
   РЕНДЕР RPG-ПАНЕЛИ
   ============================================================ */
let flashedDir = 1;
function renderRPG(flashed = null) {
  const bar = $('#rpgBar');
  if (!bar) return;
  bar.innerHTML = '';
  if (!PROJECT.meta.rpgEnabled) { bar.classList.add('hidden'); return; }
  bar.classList.remove('hidden');
  PROJECT.stats.forEach(st => {
    const val = player.stats[st.id] ?? st.value;
    const max = Math.max(1, st.max || 100);
    const pct = clamp((val / max) * 100, 0, 100);
    const el = document.createElement('div');
    el.className = 'stat' + (flashed === st.id ? ' flash-' + (flashedDir > 0 ? 'up' : 'down') : '');
    el.innerHTML = `
      <div class="stat-bar"><i style="width:${pct}%"></i></div>
      <div>
        <div class="stat-name">${escapeHtml(st.name)}</div>
        <div class="stat-val${flashed === st.id ? ' pulse' : ''}">${val}</div>
      </div>`;
    bar.appendChild(el);
  });
}

/* ============================================================
   РАЗРЕШЕНИЕ КАРТИНКИ СЦЕНЫ
   ============================================================ */
function sceneImageSource(scene, field) {
  const obj = scene[field];
  if (!obj) return '';
  if (obj.mode === 'url' && obj.url) return obj.url;
  if (obj.mode === 'file' && obj.dataUrl) return obj.dataUrl;
  if (obj.mode === 'ai' && obj.prompt) {
    return `https://image.pollinations.ai/prompt/${encodeURIComponent(obj.prompt)}?width=${field === 'bg' ? 1280 : 512}&height=${field === 'bg' ? 720 : 768}&nologo=true&model=flux`;
  }
  if (obj.dataUrl) return obj.dataUrl;
  if (obj.url) return obj.url;
  if (obj.prompt) {
    return `https://image.pollinations.ai/prompt/${encodeURIComponent(obj.prompt)}?width=${field === 'bg' ? 1280 : 512}&height=${field === 'bg' ? 720 : 768}&nologo=true&model=flux`;
  }
  return '';
}

let activeBg = 'A';
function setBackground(scene) {
  const nextId = activeBg === 'A' ? 'B' : 'A';
  const nextEl = $('#bgLayer' + nextId);
  const curEl = $('#bgLayer' + activeBg);
  if (!nextEl || !curEl) return;
  const src = sceneImageSource(scene, 'bg');
  if (src) nextEl.style.backgroundImage = `url("${src}")`;
  else nextEl.style.backgroundImage = 'linear-gradient(160deg,#141a26,#0a0d13)';
  void nextEl.offsetWidth;
  nextEl.classList.add('active');
  curEl.classList.remove('active');
  activeBg = nextId;
}

let portraitToken = 0;
function setPortrait(scene) {
  const img = $('#portrait');
  if (!img) return;
  const token = ++portraitToken;
  const src = sceneImageSource(scene, 'portrait');
  if (!src) { img.classList.remove('visible'); img.style.display = 'none'; return; }
  if (img.getAttribute('src') === src && img.classList.contains('visible')) return;
  img.classList.remove('visible');
  const pre = new Image();
  pre.onload = () => {
    if (token !== portraitToken) return;
    img.src = src;
    img.style.display = 'block';
    requestAnimationFrame(() => img.classList.add('visible'));
  };
  pre.onerror = () => {
    if (token === portraitToken) { img.classList.remove('visible'); img.style.display = 'none'; }
  };
  pre.src = src;
}

/* ============================================================
   РЕНДЕР СЦЕНЫ
   ============================================================ */
function renderScene(sceneId) {
  const scene = getScene(sceneId);
  if (!scene) { toast('Сцена не найдена: ' + sceneId); return; }
  player.currentSceneId = sceneId;

  $('#sceneTitle').textContent = scene.title || 'Сцена';
  $('#speaker').textContent = scene.speaker || '';
  $('#dialogText').textContent = scene.text || '';

  setBackground(scene);
  setPortrait(scene);
  renderRPG();

  const dialogBox = $('#dialogBox');
  if (dialogBox) {
    dialogBox.style.animation = 'none';
    void dialogBox.offsetWidth;
    dialogBox.style.animation = '';
  }

  if (scene.isEnding) {
    renderChoices(scene);
    showEnding(scene);
    return;
  }
  const eb = $('#endBanner');
  if (eb) eb.classList.remove('show');
  renderChoices(scene);
}

/* ---------- Варианты ответа / кнопка "Далее" ---------- */
function renderChoices(scene) {
  const box = $('#choices');
  box.innerHTML = '';

  if (scene.isEnding) return;

  const choices = scene.choices || [];

  if (choices.length > 0) {
    choices.forEach((ch, i) => {
      const req = ch.require || { stat: '', min: 0 };
      const rpg = !!PROJECT.meta.rpgEnabled;
      const locked = rpg && req.stat && req.min > 0 && (player.stats[req.stat] ?? 0) < req.min;

      const btn = document.createElement('button');
      btn.className = 'choice' + (locked ? ' locked' : '');
      btn.style.animationDelay = (i * 0.06) + 's';

      const textDiv = document.createElement('div');
      textDiv.textContent = ch.text || '(без текста)';
      btn.appendChild(textDiv);

      if (rpg) {
        const meta = document.createElement('div');
        meta.className = 'choice-meta';

        if (locked) {
          const statName = (PROJECT.stats.find(s => s.id === req.stat) || {}).name || req.stat;
          const r = document.createElement('span');
          r.className = 'req';
          r.textContent = `🔒 Требуется ${statName} ≥ ${req.min}`;
          meta.appendChild(r);
        }

        (ch.effects || []).forEach(ef => {
          if (!ef.stat || !ef.delta) return;
          const statName = (PROJECT.stats.find(s => s.id === ef.stat) || {}).name || ef.stat;
          const sp = document.createElement('span');
          sp.className = ef.delta > 0 ? 'delta-up' : 'delta-down';
          sp.textContent = `${statName} ${ef.delta > 0 ? '+' : ''}${ef.delta}`;
          meta.appendChild(sp);
        });

        if (meta.childNodes.length) btn.appendChild(meta);
      }

      if (locked) btn.disabled = true;
      else btn.addEventListener('click', () => chooseOption(ch));
      box.appendChild(btn);
    });
    return;
  }

  const nextId = scene.nextScene || '';
  if (!nextId) return;

  const wrap = document.createElement('div');
  wrap.className = 'next-btn-wrap';
  const btn = document.createElement('button');
  btn.className = 'next-btn';
  btn.textContent = 'Далее →';
  btn.onclick = () => {
    if (nextId) renderScene(nextId);
    else toast('Следующая сцена не указана');
  };
  wrap.appendChild(btn);
  box.appendChild(wrap);
}

function chooseOption(choice) {
  if (player.finished) return;

  if (PROJECT.meta.rpgEnabled) {
    let flashedStat = null, dir = 1;
    (choice.effects || []).forEach(ef => {
      if (!ef.stat || !ef.delta) return;
      const st = PROJECT.stats.find(s => s.id === ef.stat);
      const max = st ? Math.max(1, st.max || 100) : 100;
      const cur = player.stats[ef.stat] ?? 0;
      player.stats[ef.stat] = clamp(cur + ef.delta, 0, max);
      flashedStat = ef.stat;
      dir = ef.delta > 0 ? 1 : -1;
    });
    if (flashedStat) {
      flashedDir = dir;
      renderRPG(flashedStat);
      setTimeout(() => renderRPG(), 750);
    }
  }

  if (choice.next) renderScene(choice.next);
  else toast('У варианта нет перехода');
}

function showEnding(scene) {
  player.finished = true;
  const eb = $('#endBanner');
  const card = $('#endCard');
  const type = scene.endingType || 'neutral';
  card.className = 'end-card ' + type;

  const titles = {
    good: '✨ Хорошая концовка',
    bad: '💀 Плохая концовка',
    secret: '🔮 Секретная концовка',
    neutral: '⚖ Нейтральная концовка'
  };
  $('#endTitle').textContent = titles[type] || 'Концовка';
  $('#endDesc').textContent = scene.text || '';
  eb.classList.add('show');

  if (PROFILE.loggedIn && PROJECT.meta.title) {
    logAction(`Прошёл(ла) новеллу «${PROJECT.meta.title}» (концовка: ${titles[type] || type})`);
  }
}

function startPlayer() {
  resetPlayerState();
  const start = PROJECT.meta.startScene || (PROJECT.scenes[0] && PROJECT.scenes[0].id);
  if (!start) { toast('Нет сцен'); return; }
  renderScene(start);
}

/* ============================================================
   ТИТУЛЬНЫЙ ЭКРАН
   ============================================================ */
function renderTitle() {
  if (!PROJECT) return;
  const meta = PROJECT.meta || {};
  $('#titleName').textContent = meta.title || 'Без названия';
  $('#titleAuthor').textContent = meta.author ? 'Автор: ' + meta.author : '';

  const descEl = $('#titleDesc');
  if (meta.description) { descEl.textContent = meta.description; descEl.classList.remove('hidden'); }
  else { descEl.classList.add('hidden'); descEl.textContent = ''; }

  const tagsEl = $('#titleTags');
  if (tagsEl) {
    if (Array.isArray(meta.tags) && meta.tags.length) {
      tagsEl.innerHTML = meta.tags.map(t =>
        `<span class="tag" style="color:var(--accent-2);border-color:var(--accent-2)">${escapeHtml(t)}</span>`
      ).join('');
    } else tagsEl.innerHTML = '';
  }

  const firstScene = getScene(meta.startScene) || PROJECT.scenes[0];
  const bgSrc = firstScene ? sceneImageSource(firstScene, 'bg') : '';
  const bgEl = $('#titleBg');
  if (bgSrc) bgEl.style.backgroundImage = `url("${bgSrc}")`;
  else bgEl.style.backgroundImage = 'linear-gradient(160deg,#1a2030,#0a0d13)';

  const hintEl = $('#titleHint');
  if (hintEl) {
    const sc = PROJECT.scenes.length;
    hintEl.textContent = `${sc} ${plural(sc, ['сцена', 'сцены', 'сцен'])} · RPG-система ${meta.rpgEnabled ? 'включена' : 'выключена'}`;
  }
}

/* ============================================================
   РЕЖИМ АВТОРА
   ============================================================ */
let editingSceneId = null;
let imageTabState = { bg: 'ai', portrait: 'ai' };

function renderAuthor() {
  if (!CURRENT_SCENE_ID) CURRENT_SCENE_ID = PROJECT.scenes[0] ? PROJECT.scenes[0].id : null;
  editingSceneId = CURRENT_SCENE_ID;
  renderSceneList();
  renderAuthorEditor();
}

/* ---------- Список сцен с Drag & Drop ---------- */
function renderSceneList() {
  const list = $('#sceneList');
  list.innerHTML = '';

  PROJECT.scenes.forEach((sc, idx) => {
    const el = document.createElement('div');
    el.className = 'scene-item' + (sc.id === editingSceneId ? ' active' : '');
    el.draggable = true;
    el.dataset.sceneId = sc.id;
    el.dataset.sceneIndex = idx;

    let tags = '';
    if (sc.isEnding) {
      const map = { good: 'end-good', bad: 'end-bad', secret: 'end-secret', neutral: 'end-neutral' };
      const label = { good: 'Хорошая', bad: 'Плохая', secret: 'Секретная', neutral: 'Нейтральная' };
      tags += `<span class="tag ${map[sc.endingType] || ''}">${label[sc.endingType] || 'Концовка'}</span>`;
    }
    if (sc.id === PROJECT.meta.startScene) tags += `<span class="tag start">Старт</span>`;
    if (!sc.isEnding && (!sc.choices || sc.choices.length === 0)) {
      tags += `<span class="tag">Далее</span>`;
    }

    el.innerHTML = `
      <div class="si-grip">⋮⋮</div>
      <div class="si-title">${escapeHtml(sc.title || 'Без названия')}</div>
      <div class="si-sub">${escapeHtml(sc.speaker || '')}</div>
      <div class="si-tags">${tags}</div>`;

    el.addEventListener('click', () => {
      CURRENT_SCENE_ID = sc.id;
      editingSceneId = sc.id;
      renderAuthor();
    });

    attachSceneDragHandlers(el);
    list.appendChild(el);
  });
}

let dragState = { draggingId: null, dropTargetId: null, dropPosition: null };

function attachSceneDragHandlers(el) {
  const id = el.dataset.sceneId;

  el.addEventListener('dragstart', e => {
    dragState.draggingId = id;
    e.dataTransfer.effectAllowed = 'move';
    try { e.dataTransfer.setData('text/plain', id); } catch (err) {}
    el.classList.add('dragging');
  });

  el.addEventListener('dragend', () => {
    el.classList.remove('dragging');
    $$('.scene-item').forEach(n => n.classList.remove('drag-over-top', 'drag-over-bottom'));
    dragState.draggingId = null;
    dragState.dropTargetId = null;
    dragState.dropPosition = null;
  });

  el.addEventListener('dragover', e => {
    if (!dragState.draggingId || dragState.draggingId === id) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';

    const rect = el.getBoundingClientRect();
    const midY = rect.top + rect.height / 2;
    const pos = e.clientY < midY ? 'top' : 'bottom';

    $$('.scene-item').forEach(n => n.classList.remove('drag-over-top', 'drag-over-bottom'));
    el.classList.add(pos === 'top' ? 'drag-over-top' : 'drag-over-bottom');

    dragState.dropTargetId = id;
    dragState.dropPosition = pos;
  });

  el.addEventListener('dragleave', () => {
    el.classList.remove('drag-over-top', 'drag-over-bottom');
  });

  el.addEventListener('drop', e => {
    e.preventDefault();
    el.classList.remove('drag-over-top', 'drag-over-bottom');
    if (!dragState.draggingId || dragState.draggingId === id) return;
    moveSceneTo(dragState.draggingId, id, dragState.dropPosition || 'bottom');
  });
}

function moveSceneTo(draggingId, targetId, position) {
  const fromIdx = PROJECT.scenes.findIndex(s => s.id === draggingId);
  if (fromIdx === -1) return;

  const [moved] = PROJECT.scenes.splice(fromIdx, 1);

  // Заново ищем индекс target (после удаления dragged)
  let toIdx = PROJECT.scenes.findIndex(s => s.id === targetId);
  if (toIdx === -1) {
    // Цель почему-то пропала — возвращаем как было
    PROJECT.scenes.splice(fromIdx, 0, moved);
    return;
  }

  if (position === 'bottom') toIdx++;

  PROJECT.scenes.splice(toIdx, 0, moved);

  saveProject(true);
  renderSceneList();
  // Если редактируемая сцена — перемещённая или рядом, просто перерисуем редактор
  renderAuthorEditor();
  toast('Порядок сцен обновлён');
}

/* ---------- Редактор картинки ---------- */
function renderImageEditor(scene, field) {
  const obj = scene[field] || {};
  const tab = imageTabState[field] || obj.mode || 'ai';
  const label = field === 'bg' ? 'Фон сцены' : 'Портрет персонажа';
  const icon = field === 'bg' ? '🌄' : '🧑';
  const src = sceneImageSource(scene, field);

  const tabs = [
    { id: 'ai', label: '✨ ИИ' },
    { id: 'url', label: '🔗 URL' },
    { id: 'file', label: '📁 Файл' }
  ];

  let html = `<div class="custom-image-block" data-field="${field}">`;
  html += `<h4>${icon} ${label}</h4>`;

  html += `<div class="custom-preview">`;
  if (src) {
    html += `<img src="${escapeAttr(src)}" alt="">`;
  } else {
    html += `<div style="width:120px;height:80px;border-radius:6px;border:1px dashed var(--border);display:flex;align-items:center;justify-content:center;font-size:11px;color:var(--muted)">нет картинки</div>`;
  }
  html += `<div class="custom-info">`;

  html += `<div class="image-source-tabs">`;
  tabs.forEach(t => {
    html += `<button class="image-source-tab ${tab === t.id ? 'active' : ''}" data-img-tab="${t.id}" data-img-field="${field}">${t.label}</button>`;
  });
  html += `</div>`;

  html += `<div class="image-source-body ${tab !== 'ai' ? 'hidden' : ''}" data-img-body="ai" data-img-field="${field}">`;
  html += `<div class="field" style="margin-bottom:6px"><label>Описание на английском</label>
    <input type="text" data-img-prompt="${field}" value="${escapeAttr(obj.prompt || '')}" placeholder="например: dark forest, fog, cinematic"></div>`;
  html += `<button class="btn small primary" data-img-gen="${field}" ${genState.generating ? 'disabled' : ''}>Сгенерировать</button>`;
  html += `<div class="gen-status" data-gen-status="${field}"></div>`;
  html += `</div>`;

  html += `<div class="image-source-body ${tab !== 'url' ? 'hidden' : ''}" data-img-body="url" data-img-field="${field}">`;
  html += `<div class="field" style="margin-bottom:6px"><label>Ссылка на картинку</label>
    <input type="text" data-img-url="${field}" value="${escapeAttr(obj.url || '')}" placeholder="https://..."></div>`;
  html += `</div>`;

  // Убрали дублирующую кнопку "Убрать" внутри файловой вкладки — осталась только общая снизу
  html += `<div class="image-source-body ${tab !== 'file' ? 'hidden' : ''}" data-img-body="file" data-img-field="${field}">`;
  html += `<button class="btn small primary" data-img-upload="${field}">Загрузить с компьютера</button>`;
  html += `</div>`;

  if (src) {
    html += `<div class="custom-actions"><button class="btn small danger" data-img-clear-all="${field}">✕ Убрать картинку</button></div>`;
  }

  html += `</div></div></div>`;
  return html;
}

/* ---------- Редактор проекта ---------- */
function renderAuthorEditor() {
  const box = $('#authorEditor');
  box.innerHTML = '';

  const rpg = !!PROJECT.meta.rpgEnabled;

  box.insertAdjacentHTML('beforeend', `
    <label class="rpg-toggle">
      <input type="checkbox" id="rpgEnabled" ${rpg ? 'checked' : ''}>
      <div>
        <span>Включить RPG-систему</span>
        <span class="rpg-toggle-hint">Характеристики, эффекты и условия у вариантов ответа</span>
      </div>
    </label>
  `);

  const metaCard = document.createElement('div');
  metaCard.className = 'card';
  metaCard.innerHTML = `
    <h3>⚙ Настройки новеллы</h3>
    <div class="row">
      <div class="field"><label>Название</label>
        <input type="text" id="metaTitle" value="${escapeAttr(PROJECT.meta.title || '')}"></div>
      <div class="field"><label>Автор</label>
        <input type="text" id="metaAuthor" value="${escapeAttr(PROJECT.meta.author || '')}"></div>
    </div>
    <div class="field"><label>Короткое описание</label>
      <textarea id="metaDesc">${escapeHtml(PROJECT.meta.description || '')}</textarea></div>
    <div class="field"><label>Теги (через запятую)</label>
      <input type="text" id="metaTags" value="${escapeAttr((PROJECT.meta.tags || []).join(', '))}" placeholder="фэнтези, детектив, rpg, драма"></div>
    <div class="field"><label>Стартовая сцена</label>
      <select id="metaStart">${PROJECT.scenes.map(s =>
        `<option value="${s.id}" ${s.id === PROJECT.meta.startScene ? 'selected' : ''}>${escapeHtml(s.title || s.id)}</option>`
      ).join('')}</select></div>
  `;
  box.appendChild(metaCard);

  if (rpg) {
    const statsCard = document.createElement('div');
    statsCard.className = 'card';
    statsCard.innerHTML = `<h3>📊 Характеристики</h3><div id="statsList"></div>
      <button class="btn small" id="btnAddStat">+ Характеристика</button>`;
    box.appendChild(statsCard);
  }

  const scene = getScene(editingSceneId);
  if (scene) {
    const scCard = document.createElement('div');
    scCard.className = 'card';
    scCard.innerHTML = `
      <h3>🎬 Сцена: ${escapeHtml(scene.title || 'Без названия')}</h3>
      <div class="row">
        <div class="field"><label>Название сцены (для автора)</label>
          <input type="text" id="scTitle" value="${escapeAttr(scene.title || '')}"></div>
        <div class="field"><label>Имя говорящего</label>
          <input type="text" id="scSpeaker" value="${escapeAttr(scene.speaker || '')}"></div>
      </div>
      <div class="field"><label>Текст диалога</label>
        <textarea id="scText">${escapeHtml(scene.text || '')}</textarea></div>
      <div class="row">
        <div class="field"><label>Тип сцены</label>
          <select id="scEndingType">
            <option value="none" ${!scene.isEnding ? 'selected' : ''}>Обычная</option>
            <option value="good" ${scene.isEnding && scene.endingType === 'good' ? 'selected' : ''}>Концовка: Хорошая</option>
            <option value="bad" ${scene.isEnding && scene.endingType === 'bad' ? 'selected' : ''}>Концовка: Плохая</option>
            <option value="secret" ${scene.isEnding && scene.endingType === 'secret' ? 'selected' : ''}>Концовка: Секретная</option>
            <option value="neutral" ${scene.isEnding && scene.endingType === 'neutral' ? 'selected' : ''}>Концовка: Нейтральная</option>
          </select></div>
      </div>

      ${renderImageEditor(scene, 'bg')}
      ${renderImageEditor(scene, 'portrait')}
    `;
    box.appendChild(scCard);

    if (!scene.isEnding) {
      const chCard = document.createElement('div');
      chCard.className = 'card';

      const hasChoices = (scene.choices || []).length > 0;
      const useNext = !hasChoices;

      let choicesHtml = `<h3>💬 Варианты ответа</h3>`;
      choicesHtml += `<div class="chk" style="margin-bottom:12px">
        <input type="checkbox" id="useNextButton" ${useNext ? 'checked' : ''}>
        <label for="useNextButton">Сцена без выбора: кнопка «Далее →»</label>
      </div>`;

      choicesHtml += `<div id="choicesEdit" class="${useNext ? 'hidden' : ''}"></div>`;

      choicesHtml += `<div id="nextSceneBlock" class="${useNext ? '' : 'hidden'}">
        <div class="field"><label>Следующая сцена</label>
          <select id="scNextScene">${['', ...PROJECT.scenes.filter(s => s.id !== scene.id).map(s => s.id)].map(id =>
            `<option value="${id}" ${id === (scene.nextScene || '') ? 'selected' : ''}>${id ? escapeHtml((PROJECT.scenes.find(s => s.id === id) || {}).title || id) : '— Не выбрано —'}</option>`
          ).join('')}</select></div>
      </div>`;

      choicesHtml += `<button class="btn small" id="btnAddChoice" style="margin-top:10px">+ Вариант ответа</button>`;

      chCard.innerHTML = choicesHtml;
      box.appendChild(chCard);
      if (!useNext) renderChoicesEditor(scene, $('#choicesEdit', chCard));
    }
  } else {
    const empty = document.createElement('div');
    empty.className = 'card';
    empty.innerHTML = `<p style="color:var(--muted)">Выберите сцену слева или создайте новую.</p>`;
    box.appendChild(empty);
  }

  bindAuthorEvents();
  if (rpg) renderStatsEditor($('#statsList'));
}

function renderStatsEditor(container) {
  if (!container) return;
  container.innerHTML = '';
  PROJECT.stats.forEach((st, idx) => {
    const row = document.createElement('div');
    row.className = 'row';
    row.style.marginBottom = '8px';
    row.innerHTML = `
      <div class="field" style="margin:0"><label>ID</label>
        <input type="text" value="${escapeAttr(st.id)}" data-stat-id="${idx}" class="stat-id"></div>
      <div class="field" style="margin:0"><label>Название</label>
        <input type="text" value="${escapeAttr(st.name)}" data-stat-name="${idx}" class="stat-name-input"></div>
      <div class="field" style="margin:0"><label>Старт</label>
        <input type="number" min="0" value="${st.value}" data-stat-value="${idx}" class="stat-value"></div>
      <div class="field" style="margin:0"><label>Макс (≥1)</label>
        <input type="number" min="1" value="${st.max}" data-stat-max="${idx}" class="stat-max"></div>`;
    container.appendChild(row);
  });
}

function renderChoicesEditor(scene, container) {
  if (!container) return;
  container.innerHTML = '';
  const rpg = !!PROJECT.meta.rpgEnabled;

  (scene.choices || []).forEach((ch, ci) => {
    const el = document.createElement('div');
    el.className = 'choice-edit';
    el.dataset.choiceIndex = ci;

    let effectChips = '';
    if (rpg) {
      effectChips = (ch.effects || []).map((ef, ei) => `
        <div class="delta-chip" data-effect-index="${ei}">
          <select class="ef-stat">${PROJECT.stats.map(s =>
            `<option value="${s.id}" ${s.id === ef.stat ? 'selected' : ''}>${escapeHtml(s.name)}</option>`
          ).join('')}</select>
          <input type="number" class="ef-delta" value="${ef.delta}" step="1">
        </div>`).join('');
    }

    let reqBlock = '';
    if (rpg) {
      reqBlock = `
        <div class="row">
          <div class="field"><label>Требуемый навык</label>
            <select class="ch-req-stat">${['', ...PROJECT.stats.map(s => s.id)].map(id =>
              `<option value="${id}" ${id === (ch.require && ch.require.stat) ? 'selected' : ''}>${id ? escapeHtml((PROJECT.stats.find(s => s.id === id) || {}).name || id) : '— Нет —'}</option>`
            ).join('')}</select></div>
          <div class="field"><label>Мин. значение</label>
            <input type="number" class="ch-req-min" value="${(ch.require && ch.require.min) || 0}"></div>
        </div>`;
    }

    let effectsBlock = '';
    if (rpg) {
      effectsBlock = `
        <div class="field"><label>Эффекты на характеристики</label>
          <div class="delta-row">${effectChips || '<span style="color:var(--muted);font-size:12px">Нет эффектов</span>'}</div>
          <button class="btn small" data-add-effect="${ci}" style="margin-top:6px">+ Эффект</button>
        </div>`;
    }

    el.innerHTML = `
      <div class="ce-head">
        <span class="ce-title">Вариант ${ci + 1}</span>
        <button class="btn small danger" data-remove-choice="${ci}">✕</button>
      </div>
      <div class="field"><label>Текст варианта</label>
        <input type="text" class="ch-text" value="${escapeAttr(ch.text || '')}"></div>
      <div class="field"><label>Переход к сцене</label>
        <select class="ch-next">${PROJECT.scenes.map(s =>
          `<option value="${s.id}" ${s.id === ch.next ? 'selected' : ''}>${escapeHtml(s.title || s.id)}</option>`
        ).join('')}</select></div>
      ${reqBlock}
      ${effectsBlock}
    `;
    container.appendChild(el);
  });
}

/* ---------- Привязка событий редактора ---------- */
function bindAuthorEvents() {
  const rpgChk = $('#rpgEnabled');
  if (rpgChk) rpgChk.onchange = e => {
    PROJECT.meta.rpgEnabled = e.target.checked;
    saveProject(true);
    renderAuthorEditor();
    if (currentScreen === 'player') renderRPG();
  };

  const mt = $('#metaTitle');
  if (mt) mt.oninput = e => { PROJECT.meta.title = e.target.value; saveProject(); };
  const ma = $('#metaAuthor');
  if (ma) ma.oninput = e => { PROJECT.meta.author = e.target.value; saveProject(); };
  const md = $('#metaDesc');
  if (md) md.oninput = e => { PROJECT.meta.description = e.target.value; saveProject(); };
  const mtg = $('#metaTags');
  if (mtg) mtg.oninput = e => {
    PROJECT.meta.tags = e.target.value.split(',').map(t => t.trim()).filter(t => t.length > 0);
    saveProject();
  };
  const ms = $('#metaStart');
  if (ms) ms.onchange = e => { PROJECT.meta.startScene = e.target.value; saveProject(); renderSceneList(); };

  const addStat = $('#btnAddStat');
  if (addStat) addStat.onclick = () => {
    const id = 'stat_' + uid();
    PROJECT.stats.push({ id, name: 'Новая характеристика', value: 10, max: 50 });
    saveProject(); renderAuthorEditor();
  };
  $$('.stat-id').forEach(inp => inp.oninput = e => {
    const idx = +e.target.dataset.statId;
    const oldId = PROJECT.stats[idx].id;
    const newId = e.target.value.trim() || oldId;
    PROJECT.stats[idx].id = newId;
    PROJECT.scenes.forEach(sc => (sc.choices || []).forEach(ch => {
      if (ch.require && ch.require.stat === oldId) ch.require.stat = newId;
      (ch.effects || []).forEach(ef => { if (ef.stat === oldId) ef.stat = newId; });
    }));
    saveProject();
  });
  $$('.stat-name-input').forEach(inp => inp.oninput = e => {
    const idx = +e.target.dataset.statName;
    PROJECT.stats[idx].name = e.target.value;
    saveProject();
  });
  $$('.stat-value').forEach(inp => inp.oninput = e => {
    const idx = +e.target.dataset.statValue;
    const max = Math.max(1, PROJECT.stats[idx].max || 100);
    let v = +e.target.value || 0;
    v = clamp(v, 0, max);
    e.target.value = v;
    PROJECT.stats[idx].value = v;
    saveProject();
  });
  $$('.stat-max').forEach(inp => inp.oninput = e => {
    const idx = +e.target.dataset.statMax;
    let m = Math.floor(+e.target.value) || 1;
    if (m < 1) m = 1;
    e.target.value = m;
    PROJECT.stats[idx].max = m;
    if (PROJECT.stats[idx].value > m) PROJECT.stats[idx].value = m;
    saveProject();
  });

  const scene = getScene(editingSceneId);
  if (!scene) return;

  const setField = (sel, fn) => {
    const el = $(sel);
    if (el) el.oninput = e => { fn(e.target.value); saveProject(); renderSceneList(); };
  };
  setField('#scTitle', v => scene.title = v);
  setField('#scSpeaker', v => scene.speaker = v);
  const scText = $('#scText');
  if (scText) scText.oninput = e => { scene.text = e.target.value; saveProject(); };

  const scEndingType = $('#scEndingType');
  if (scEndingType) scEndingType.onchange = e => {
    const v = e.target.value;
    if (v === 'none') { scene.isEnding = false; scene.endingType = 'none'; }
    else { scene.isEnding = true; scene.endingType = v; }
    saveProject();
    renderAuthorEditor();
  };

  const useNextChk = $('#useNextButton');
  if (useNextChk) useNextChk.onchange = e => {
    scene.useNextButton = e.target.checked;
    if (e.target.checked && (scene.choices || []).length === 0) {
      if (!scene.nextScene) {
        const other = PROJECT.scenes.find(s => s.id !== scene.id);
        scene.nextScene = other ? other.id : '';
      }
    } else if (!e.target.checked) {
      if (!(scene.choices || []).length) {
        scene.choices = [{
          id: uid('c'), text: 'Продолжить',
          require: { stat: '', min: 0 }, effects: [],
          next: scene.nextScene || ''
        }];
      }
    }
    saveProject();
    renderAuthorEditor();
  };

  const scNextScene = $('#scNextScene');
  if (scNextScene) scNextScene.onchange = e => {
    scene.nextScene = e.target.value;
    saveProject();
  };

  $$('.image-source-tab').forEach(btn => btn.onclick = () => {
    const field = btn.dataset.imgField;
    const tab = btn.dataset.imgTab;
    imageTabState[field] = tab;
    if (scene[field]) scene[field].mode = tab;
    saveProject();
    renderAuthorEditor();
  });

  $$('[data-img-prompt]').forEach(inp => inp.oninput = e => {
    const field = inp.dataset.imgPrompt;
    scene[field] = scene[field] || {};
    scene[field].prompt = e.target.value;
    saveProject();
  });

  $$('[data-img-url]').forEach(inp => inp.oninput = e => {
    const field = inp.dataset.imgUrl;
    scene[field] = scene[field] || {};
    scene[field].url = e.target.value;
    scene[field].mode = 'url';
    saveProject();
  });

  $$('[data-img-gen]').forEach(btn => btn.onclick = () => {
    const field = btn.dataset.imgGen;
    generateImageForScene(scene, field);
  });

  $$('[data-img-upload]').forEach(btn => btn.onclick = () => {
    const field = btn.dataset.imgUpload;
    triggerFileUpload(scene, field);
  });

  // Единая кнопка "Убрать картинку" (файловая вкладка больше не имеет своей кнопки)
  $$('[data-img-clear-all]').forEach(btn => btn.onclick = () => {
    const field = btn.dataset.imgClearAll;
    scene[field] = scene[field] || {};
    scene[field].url = '';
    scene[field].dataUrl = '';
    scene[field].prompt = '';
    scene[field].mode = imageTabState[field] || 'ai';
    saveProject(true);
    renderAuthorEditor();
    toast('Картинка убрана');
  });

  const addChoice = $('#btnAddChoice');
  if (addChoice) addChoice.onclick = () => {
    scene.choices = scene.choices || [];
    const other = PROJECT.scenes.find(s => s.id !== scene.id);
    scene.choices.push({
      id: uid('c'), text: 'Новый вариант',
      require: { stat: '', min: 0 }, effects: [],
      next: other ? other.id : scene.id
    });
    scene.useNextButton = false;
    saveProject();
    renderAuthorEditor();
  };
  $$('[data-remove-choice]').forEach(btn => btn.onclick = e => {
    const ci = +e.target.dataset.removeChoice;
    scene.choices.splice(ci, 1);
    saveProject(); renderAuthorEditor();
  });
  $$('.ch-text').forEach(inp => inp.oninput = e => {
    const ci = +inp.closest('.choice-edit').dataset.choiceIndex;
    scene.choices[ci].text = e.target.value;
    saveProject();
  });
  $$('.ch-next').forEach(sel => sel.onchange = e => {
    const ci = +sel.closest('.choice-edit').dataset.choiceIndex;
    scene.choices[ci].next = e.target.value;
    saveProject();
  });
  $$('.ch-req-stat').forEach(sel => sel.onchange = e => {
    const ci = +sel.closest('.choice-edit').dataset.choiceIndex;
    scene.choices[ci].require = scene.choices[ci].require || {};
    scene.choices[ci].require.stat = e.target.value;
    saveProject();
  });
  $$('.ch-req-min').forEach(inp => inp.oninput = e => {
    const ci = +inp.closest('.choice-edit').dataset.choiceIndex;
    scene.choices[ci].require = scene.choices[ci].require || {};
    scene.choices[ci].require.min = +e.target.value || 0;
    saveProject();
  });
  $$('.ef-stat').forEach(sel => sel.onchange = e => {
    const ci = +sel.closest('.choice-edit').dataset.choiceIndex;
    const ei = +sel.closest('.delta-chip').dataset.effectIndex;
    scene.choices[ci].effects[ei].stat = e.target.value;
    saveProject();
  });
  $$('.ef-delta').forEach(inp => inp.oninput = e => {
    const ci = +inp.closest('.choice-edit').dataset.choiceIndex;
    const ei = +inp.closest('.delta-chip').dataset.effectIndex;
    scene.choices[ci].effects[ei].delta = +e.target.value || 0;
    saveProject();
  });
  $$('[data-add-effect]').forEach(btn => btn.onclick = e => {
    const ci = +e.target.dataset.addEffect;
    scene.choices[ci].effects = scene.choices[ci].effects || [];
    scene.choices[ci].effects.push({ stat: PROJECT.stats[0] ? PROJECT.stats[0].id : '', delta: 0 });
    saveProject(); renderAuthorEditor();
  });
}

/* ============================================================
   ГЕНЕРАЦИЯ КАРТИНОК ЧЕРЕЗ POLLINATIONS
   ============================================================ */
const IMG_BASE = 'https://image.pollinations.ai/prompt/';

async function generateImageForScene(scene, field) {
  if (genState.generating) { toast('Дождитесь окончания генерации'); return; }
  const obj = scene[field] || {};
  const prompt = (obj.prompt || '').trim();
  const statusEl = $(`[data-gen-status="${field}"]`);

  if (!prompt) {
    if (statusEl) { statusEl.className = 'gen-status err'; statusEl.textContent = 'Введите описание на английском'; }
    toast('Введите описание картинки');
    return;
  }

  genState.generating = true;
  $$('[data-img-gen]').forEach(b => b.disabled = true);

  if (statusEl) {
    statusEl.className = 'gen-status loading';
    statusEl.innerHTML = '<span class="spinner"></span>Генерация...';
  }

  const w = field === 'bg' ? 1280 : 512;
  const h = field === 'bg' ? 720 : 768;
  const seed = Math.floor(Math.random() * 1e6);
  let url = `${IMG_BASE}${encodeURIComponent(prompt)}?width=${w}&height=${h}&seed=${seed}&nologo=true&model=flux`;
  if (aiApiKey) url += `&token=${encodeURIComponent(aiApiKey)}`;

  try {
    const res = await fetchWithTimeout(url, {}, 90000);
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const ct = res.headers.get('content-type') || '';
    if (!ct.startsWith('image/')) throw new Error('Ответ не изображение');
    const blob = await res.blob();
    if (blob.size < 1000) throw new Error('Пустой ответ');
    const dataUrl = await compressBlobToDataUrl(blob, field === 'bg' ? 1280 : 640);

    scene[field] = scene[field] || {};
    scene[field].dataUrl = dataUrl;
    scene[field].mode = 'file';
    imageTabState[field] = 'file';
    saveProject(true);
    if (statusEl) { statusEl.className = 'gen-status ok'; statusEl.textContent = '✓ Готово'; }
    toast('✓ Картинка сгенерирована');
    renderAuthorEditor();
  } catch (e) {
    console.error('Gen error:', e);
    if (statusEl) { statusEl.className = 'gen-status err'; statusEl.textContent = '✗ Ошибка: ' + e.message; }
    toast('Ошибка генерации: ' + e.message);
  } finally {
    genState.generating = false;
    $$('[data-img-gen]').forEach(b => b.disabled = false);
  }
}

async function fetchWithTimeout(url, opts = {}, timeoutMs = 90000) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try { return await fetch(url, Object.assign({}, opts, { signal: ctrl.signal })); }
  finally { clearTimeout(timer); }
}

function compressBlobToDataUrl(blob, maxW) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(blob);
    img.onload = () => {
      try {
        const scale = Math.min(1, maxW / img.width);
        const w = Math.round(img.width * scale);
        const h = Math.round(img.height * scale);
        const cv = document.createElement('canvas');
        cv.width = w; cv.height = h;
        const ctx = cv.getContext('2d');
        ctx.drawImage(img, 0, 0, w, h);
        const dataUrl = cv.toDataURL('image/jpeg', 0.82);
        URL.revokeObjectURL(url);
        resolve(dataUrl);
      } catch (e) { URL.revokeObjectURL(url); reject(e); }
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Ошибка декодирования')); };
    img.src = url;
  });
}

/* ============================================================
   ЗАГРУЗКА ФАЙЛА
   ============================================================ */
function triggerFileUpload(scene, field) {
  const inp = document.createElement('input');
  inp.type = 'file';
  inp.accept = 'image/png,image/jpeg,image/webp,image/gif';
  inp.style.display = 'none';
  inp.onchange = async e => {
    const file = e.target.files && e.target.files[0];
    if (file) await handleFileUpload(file, scene, field);
    setTimeout(() => inp.remove(), 100);
  };
  document.body.appendChild(inp);
  inp.click();
}

async function handleFileUpload(file, scene, field) {
  if (!file.type.startsWith('image/')) { toast('Это не изображение'); return; }
  if (file.size > 20 * 1024 * 1024) { toast('Файл слишком большой (макс. 20 МБ)'); return; }
  try {
    const blob = await compressImageFile(file, {
      maxWidth: field === 'bg' ? 1280 : 640,
      maxHeight: field === 'bg' ? 800 : 1000,
      quality: 0.82,
      format: 'image/webp'
    });
    const dataUrl = await blobToDataUrl(blob);
    scene[field] = scene[field] || {};
    scene[field].dataUrl = dataUrl;
    scene[field].mode = 'file';
    imageTabState[field] = 'file';
    saveProject(true);
    renderAuthorEditor();
    toast('✓ Изображение загружено');
  } catch (e) {
    console.error(e);
    toast('Ошибка загрузки: ' + e.message);
  }
}

function compressImageFile(file, opts) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      try {
        const { maxWidth = 1024, maxHeight = 1024, quality = 0.82, format = 'image/webp' } = opts || {};
        if (img.width > 12000 || img.height > 12000) {
          URL.revokeObjectURL(url);
          reject(new Error('Слишком большое изображение (>12000px)'));
          return;
        }
        const scale = Math.min(1, maxWidth / img.width, maxHeight / img.height);
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const cv = document.createElement('canvas');
        cv.width = w; cv.height = h;
        const ctx = cv.getContext('2d');
        ctx.drawImage(img, 0, 0, w, h);
        URL.revokeObjectURL(url);
        cv.toBlob(b => {
          if (!b) { reject(new Error('Не удалось сжать изображение')); return; }
          resolve(b);
        }, format, quality);
      } catch (e) { URL.revokeObjectURL(url); reject(e); }
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Не удалось прочитать файл')); };
    img.src = url;
  });
}

function blobToDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result);
    r.onerror = () => reject(new Error('Ошибка чтения'));
    r.readAsDataURL(blob);
  });
}

/* ============================================================
   СОЗДАНИЕ / УДАЛЕНИЕ СЦЕН
   ============================================================ */
function addScene() {
  const id = uid('s');
  const newScene = {
    id,
    title: 'Новая сцена',
    speaker: 'Рассказчик',
    text: 'Текст сцены...',
    bg: { mode: 'ai', prompt: '', url: '', dataUrl: '' },
    portrait: { mode: 'ai', prompt: '', url: '', dataUrl: '' },
    isEnding: false,
    endingType: 'none',
    choices: [],
    nextScene: '',
    useNextButton: false
  };
  PROJECT.scenes.push(newScene);
  CURRENT_SCENE_ID = id;
  editingSceneId = id;
  saveProject(true);
  renderAuthor();
  toast('Сцена добавлена');
}

/* ============================================================
   ЭКСПОРТ / ИМПОРТ / СБРОС
   ============================================================ */
function exportProject() {
  const data = JSON.stringify(PROJECT, null, 2);
  const blob = new Blob([data], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = (PROJECT.meta.title || 'novel').replace(/[^\w\u0400-\u04FF-]+/g, '_') + '.json';
  a.click();
  URL.revokeObjectURL(url);
  toast('⭳ Новелла скачана');
}

function importProjectFile(file) {
  const reader = new FileReader();
  reader.onload = e => {
    try {
      const p = JSON.parse(e.target.result);
      if (!p.meta || !Array.isArray(p.scenes)) throw new Error('Неверный формат файла');
      normalizeProject(p);
      PROJECT = p;
      saveProject(true);
      CURRENT_SCENE_ID = PROJECT.scenes[0] ? PROJECT.scenes[0].id : null;
      editingSceneId = CURRENT_SCENE_ID;
      editingNovelId = null;
      renderAuthor();
      renderTitle();
      toast('⭱ Новелла загружена');
    } catch (err) {
      toast('⚠ Ошибка импорта: ' + err.message);
    }
  };
  reader.readAsText(file);
}

function resetToDemo() {
  if (!confirm('Сбросить текущую новеллу к демо? Все изменения будут потеряны.')) return;
  PROJECT = normalizeProject(demoProject());
  saveProject(true);
  CURRENT_SCENE_ID = PROJECT.scenes[0].id;
  editingSceneId = CURRENT_SCENE_ID;
  editingNovelId = null;
  renderAuthor();
  renderTitle();
  toast('↺ Загружена демо-новелла');
}

/* ============================================================
   СОХРАНЕНИЕ В БИБЛИОТЕКУ
   ============================================================ */
function saveToLibrary() {
  if (!PROJECT) return;
  const title = (PROJECT.meta.title || 'Без названия').trim();

  // Ищем существующую мою новеллу
  let novelId = editingNovelId;
  let idx = novelId ? MY_NOVELS.findIndex(n => n.id === novelId) : -1;

  if (idx === -1) {
    // Если по id не нашли — попробуем по названию
    idx = MY_NOVELS.findIndex(n => n.title === title);
    if (idx >= 0) novelId = MY_NOVELS[idx].id;
  }

  if (!novelId) novelId = uid('novel');

  const novel = {
    id: novelId,
    title: title,
    author: PROJECT.meta.author || PROFILE.name || 'Аноним',
    description: PROJECT.meta.description || '',
    tags: Array.isArray(PROJECT.meta.tags) ? PROJECT.meta.tags.slice() : [],
    scenesCount: PROJECT.scenes.length,
    updatedAt: Date.now(),
    project: JSON.parse(JSON.stringify(PROJECT))
  };

  if (idx >= 0) {
    MY_NOVELS[idx] = novel;
  } else {
    MY_NOVELS.push(novel);
  }
  editingNovelId = novelId;
  saveLibrary();

  if (PROFILE.loggedIn) {
    logAction(`Сохранил(а) новеллу «${title}» в библиотеку`);
  }

  // Переходим в Библиотеку → Мои новеллы
  libraryTab = 'my';
  showScreen('library');
  toast('💾 Сохранено в Мои новеллы');
}

/* ============================================================
   БИБЛИОТЕКА
   ============================================================ */
function renderLibrary() {
  $$('.lib-tab').forEach(t => t.classList.toggle('active', t.dataset.libTab === libraryTab));

  const searchInput = $('#libSearchInput');
  if (searchInput && searchInput.value !== librarySearch) searchInput.value = librarySearch;

  renderTagCloud();
  renderTagFilter();
  renderLibraryList();

  // Если вкладка "Общая библиотека" и Supabase включён — обновим с сервера (если ещё не загружали)
  if (libraryTab === 'public' && supabaseEnabled() && !PUBLIC_NOVELS._loadedFromSupabase) {
    fetchPublicLibraryFromSupabase();
  }
}

function collectAllTags() {
  const source = libraryTab === 'public' ? PUBLIC_NOVELS : MY_NOVELS;
  const set = new Set();
  source.forEach(n => (n.tags || []).forEach(t => set.add(t.toLowerCase())));
  return Array.from(set).sort();
}

function renderTagCloud() {
  const cloud = $('#libTagCloud');
  if (!cloud) return;
  const tags = collectAllTags();
  if (!tags.length) { cloud.innerHTML = ''; return; }
  cloud.innerHTML = tags.map(t =>
    `<span class="lib-tag-chip ${libraryTagFilter === t ? 'active' : ''}" data-tag="${escapeAttr(t)}">#${escapeHtml(t)}</span>`
  ).join('');
  $$('.lib-tag-chip', cloud).forEach(chip => chip.onclick = () => {
    const t = chip.dataset.tag;
    libraryTagFilter = (libraryTagFilter === t) ? '' : t;
    renderLibrary();
  });
}

function renderTagFilter() {
  const el = $('#libTagFilter');
  if (!el) return;
  if (!libraryTagFilter) { el.innerHTML = ''; return; }
  el.innerHTML = `<span>Фильтр: <b style="color:var(--accent-2)">#${escapeHtml(libraryTagFilter)}</b></span>
    <button class="clear-filter" id="clearTagFilter">✕ сбросить</button>`;
  const btn = $('#clearTagFilter');
  if (btn) btn.onclick = () => { libraryTagFilter = ''; renderLibrary(); };
}

function renderLibraryList() {
  const list = $('#libraryList');
  if (!list) return;
  const source = libraryTab === 'public' ? PUBLIC_NOVELS : MY_NOVELS;

  const q = librarySearch.trim().toLowerCase();
  const filtered = source.filter(novel => {
    if (libraryTagFilter) {
      const has = (novel.tags || []).some(t => t.toLowerCase() === libraryTagFilter);
      if (!has) return false;
    }
    if (q) {
      const inTitle = (novel.title || '').toLowerCase().includes(q);
      const inTags = (novel.tags || []).some(t => t.toLowerCase().includes(q));
      if (!inTitle && !inTags) return false;
    }
    return true;
  }).sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));

  if (!filtered.length) {
    list.innerHTML = `<p style="color:var(--muted);text-align:center;padding:20px">${libraryTab === 'public' ? 'Новелл не найдено' : 'У вас пока нет новелл. Создайте новую или сохраните из редактора.'}</p>`;
    return;
  }

  list.innerHTML = '';
  filtered.forEach((novel, i) => {
    const card = document.createElement('div');
    card.className = 'lib-card';
    card.style.animationDelay = (i * 0.04) + 's';

    const firstScene = novel.project && novel.project.scenes
      ? (novel.project.scenes.find(s => s.id === novel.project.meta.startScene) || novel.project.scenes[0])
      : null;
    const thumb = firstScene ? sceneImageSource(firstScene, 'bg') : '';
    const isMine = libraryTab === 'my';

    let actions = '';
    if (isMine) {
      actions = `
        <button class="btn small primary" data-lib-play="${novel.id}">▶ Играть</button>
        <button class="btn small publish" data-lib-publish="${novel.id}">🌐 Опубликовать</button>
        <button class="btn small" data-lib-edit="${novel.id}">✎ Редактировать</button>
        <button class="btn small danger" data-lib-delete="${novel.id}">🗑 Удалить</button>`;
    } else {
      actions = `<button class="btn small primary" data-lib-play="${novel.id}">▶ Играть</button>`;
    }

    const tagsHtml = (novel.tags || []).length
      ? `<div class="lib-tags">${novel.tags.map(t =>
          `<span class="lib-tag" data-tag="${escapeAttr(t)}">#${escapeHtml(t)}</span>`
        ).join('')}</div>`
      : '';

    const playsStr = libraryTab === 'public' && novel.plays
      ? ` · 👁 ${novel.plays}`
      : '';

    card.innerHTML = `
      <div class="lib-thumb">${thumb ? `<img src="${escapeAttr(thumb)}" alt="">` : '📖'}</div>
      <div class="lib-info">
        <div class="lib-title">${escapeHtml(novel.title || 'Без названия')}
          ${libraryTab === 'public' ? '<span class="lib-pub-badge">🌐</span>' : ''}
        </div>
        <div class="lib-author">${novel.author ? 'Автор: ' + escapeHtml(novel.author) : 'Автор не указан'}</div>
        <div class="lib-sub">${novel.scenesCount || 0} ${plural(novel.scenesCount || 0, ['сцена', 'сцены', 'сцен'])} · ${formatShortDate(novel.updatedAt)}${playsStr}</div>
        ${novel.description ? `<div class="lib-desc">${escapeHtml(novel.description)}</div>` : ''}
        ${tagsHtml}
      </div>
      <div class="lib-actions">${actions}</div>`;

    list.appendChild(card);
  });

  $$('[data-lib-play]', list).forEach(btn => btn.onclick = () => playNovelFromLibrary(btn.dataset.libPlay));
  $$('[data-lib-edit]', list).forEach(btn => btn.onclick = () => editNovelFromLibrary(btn.dataset.libEdit));
  $$('[data-lib-delete]', list).forEach(btn => btn.onclick = () => deleteNovelFromLibrary(btn.dataset.libDelete));
  $$('[data-lib-publish]', list).forEach(btn => btn.onclick = () => publishNovelById(btn.dataset.libPublish));
  $$('.lib-tag', list).forEach(tag => tag.onclick = () => {
    libraryTagFilter = tag.dataset.tag.toLowerCase();
    renderLibrary();
  });
}

/* ---------- Действия с новеллами ---------- */
function playNovelFromLibrary(id) {
  const source = libraryTab === 'public' ? PUBLIC_NOVELS : MY_NOVELS;
  const novel = source.find(n => n.id === id);
  if (!novel) return;

  // Восстановим project (для общих, из Supabase, он может быть в поле data или project)
  const projectData = novel.project || novel.data || null;
  if (!projectData) {
    toast('У новеллы нет данных проекта');
    return;
  }
  PROJECT = normalizeProject(JSON.parse(JSON.stringify(projectData)));
  CURRENT_SCENE_ID = PROJECT.scenes[0] ? PROJECT.scenes[0].id : null;
  editingNovelId = null;

  if (libraryTab === 'public') {
    novel.plays = (novel.plays || 0) + 1;
    if (supabaseEnabled() && novel.remote_id) {
      incrementPlaysInSupabase(novel);
    } else {
      saveLibrary();
    }
  }

  if (PROFILE.loggedIn) logAction(`Начал(а) играть «${PROJECT.meta.title}»`);
  showScreen('player');
}

function editNovelFromLibrary(id) {
  const novel = MY_NOVELS.find(n => n.id === id);
  if (!novel) return;
  PROJECT = normalizeProject(JSON.parse(JSON.stringify(novel.project)));
  CURRENT_SCENE_ID = PROJECT.scenes[0] ? PROJECT.scenes[0].id : null;
  editingSceneId = CURRENT_SCENE_ID;
  editingNovelId = id;
  saveProject(true);
  showScreen('author');
}

function deleteNovelFromLibrary(id) {
  if (!confirm('Удалить новеллу из библиотеки безвозвратно?')) return;
  const idx = MY_NOVELS.findIndex(n => n.id === id);
  if (idx === -1) return;
  const title = MY_NOVELS[idx].title;
  MY_NOVELS.splice(idx, 1);
  saveLibrary();
  if (PROFILE.loggedIn) logAction(`Удалил(а) новеллу «${title}»`);
  if (editingNovelId === id) editingNovelId = null;
  renderLibrary();
  toast('Удалено');
}

function createNewNovel() {
  const id = uid('novel');
  const p = normalizeProject(demoProject());
  p.meta.title = 'Новая новелла';
  p.meta.author = PROFILE.loggedIn ? PROFILE.name : 'Автор';
  p.meta.description = '';
  p.meta.tags = [];
  p.meta.rpgEnabled = true;
  p.scenes = [
    {
      id: 's1', title: 'Начало', speaker: 'Рассказчик',
      text: 'Текст первой сцены...',
      bg: { mode: 'ai', prompt: '', url: '', dataUrl: '' },
      portrait: { mode: 'ai', prompt: '', url: '', dataUrl: '' },
      isEnding: false, endingType: 'none',
      choices: [], nextScene: 'end1', useNextButton: true
    },
    {
      id: 'end1', title: 'Концовка', speaker: 'Рассказчик',
      text: 'Конец истории.',
      bg: { mode: 'ai', prompt: '', url: '', dataUrl: '' },
      portrait: { mode: 'ai', prompt: '', url: '', dataUrl: '' },
      isEnding: true, endingType: 'good', choices: []
    }
  ];
  p.meta.startScene = 's1';
  p.stats = [
    { id: 'hp', name: 'Здоровье', value: 50, max: 100 },
    { id: 'wit', name: 'Смекалка', value: 10, max: 50 }
  ];

  const novel = {
    id, title: p.meta.title, author: p.meta.author, description: p.meta.description,
    tags: [], scenesCount: p.scenes.length, updatedAt: Date.now(), project: p
  };
  MY_NOVELS.push(novel);
  saveLibrary();

  PROJECT = p;
  CURRENT_SCENE_ID = PROJECT.scenes[0].id;
  editingSceneId = CURRENT_SCENE_ID;
  editingNovelId = id;
  saveProject(true);

  if (PROFILE.loggedIn) logAction(`Создал(а) новеллу «${p.meta.title}»`);
  showScreen('author');
  toast('Создана новая новелла');
}

/* ============================================================
   ПУБЛИКАЦИЯ (ЛОКАЛЬНО + SUPABASE)
   ============================================================ */
function publishCurrentNovel() {
  if (!PROJECT || !PROJECT.meta.title) { toast('Сначала создайте новеллу'); return; }

  const title = PROJECT.meta.title;
  const author = PROJECT.meta.author || (PROFILE.loggedIn ? PROFILE.name : 'Аноним');

  if (supabaseEnabled()) {
    publishToSupabase(PROJECT, author);
  } else {
    publishLocally(PROJECT, author);
  }
}

function publishNovelById(id) {
  const novel = MY_NOVELS.find(n => n.id === id);
  if (!novel) return;
  const p = normalizeProject(JSON.parse(JSON.stringify(novel.project)));
  const author = p.meta.author || (PROFILE.loggedIn ? PROFILE.name : 'Аноним');
  if (supabaseEnabled()) {
    publishToSupabase(p, author);
  } else {
    publishLocally(p, author);
  }
}

function publishLocally(project, author) {
  const title = project.meta.title || 'Без названия';
  const existingIdx = PUBLIC_NOVELS.findIndex(n =>
    n.title === title && n.author === author
  );

  const novel = {
    id: existingIdx >= 0 ? PUBLIC_NOVELS[existingIdx].id : uid('pub'),
    title,
    author,
    description: project.meta.description || '',
    tags: Array.isArray(project.meta.tags) ? project.meta.tags.slice() : [],
    scenesCount: project.scenes.length,
    updatedAt: Date.now(),
    plays: existingIdx >= 0 ? (PUBLIC_NOVELS[existingIdx].plays || 0) : 0,
    project: JSON.parse(JSON.stringify(project))
  };

  if (existingIdx >= 0) PUBLIC_NOVELS[existingIdx] = novel;
  else PUBLIC_NOVELS.push(novel);

  saveLibrary();
  if (PROFILE.loggedIn) logAction(`Опубликовал(а) новеллу «${title}» в общую библиотеку`);
  toast('🌐 Опубликовано в общую библиотеку (локально)');
  renderLibrary();
}

async function publishToSupabase(project, author) {
  const title = project.meta.title || 'Без названия';
  const novelId = editingNovelId || uid('novel');

  const payload = {
    novel_id: novelId,
    title: title,
    author: author,
    description: project.meta.description || '',
    tags: Array.isArray(project.meta.tags) ? project.meta.tags : [],
    scenes_count: project.scenes.length,
    project_data: project,
    updated_at: new Date().toISOString(),
    plays: 0
  };

  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/public_novels`, {
      method: 'POST',
      headers: supabaseHeaders({ 'Prefer': 'resolution=merge-duplicates' }),
      body: JSON.stringify(payload)
    });
    if (!res.ok) {
      const txt = await res.text().catch(() => '');
      throw new Error('HTTP ' + res.status + ' ' + txt.slice(0, 120));
    }
    if (PROFILE.loggedIn) logAction(`Опубликовал(а) новеллу «${title}» в облачную библиотеку`);
    toast('🌐 Опубликовано в облачную библиотеку');
    // Обновим локальный кэш и загрузим с сервера
    PUBLIC_NOVELS._loadedFromSupabase = false;
    fetchPublicLibraryFromSupabase();
    renderLibrary();
  } catch (e) {
    console.error('Supabase publish error:', e);
    toast('⚠ Ошибка публикации: ' + e.message);
  }
}

async function fetchPublicLibraryFromSupabase() {
  if (!supabaseEnabled()) {
    PUBLIC_NOVELS._loadedFromSupabase = true;
    return;
  }
  try {
    const res = await fetch(
      `${SUPABASE_URL}/rest/v1/public_novels?select=*&order=updated_at.desc`,
      { headers: supabaseHeaders() }
    );
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const rows = await res.json();
    if (!Array.isArray(rows)) throw new Error('Неверный ответ');

    PUBLIC_NOVELS = rows.map(r => ({
      id: r.novel_id || r.id || uid('pub'),
      remote_id: r.id || null,
      title: r.title || 'Без названия',
      author: r.author || 'Аноним',
      description: r.description || '',
      tags: Array.isArray(r.tags) ? r.tags : [],
      scenesCount: r.scenes_count || 0,
      updatedAt: r.updated_at ? new Date(r.updated_at).getTime() : Date.now(),
      plays: r.plays || 0,
      project: r.project_data || r.project || null
    }));
    PUBLIC_NOVELS._loadedFromSupabase = true;
    writeJson(LIBRARY_PUBLIC_KEY, PUBLIC_NOVELS.filter(n => n && n.title));
    renderLibrary();
  } catch (e) {
    console.warn('Supabase fetch error:', e);
    toast('⚠ Не удалось загрузить общую библиотеку, показан локальный кэш');
    PUBLIC_NOVELS._loadedFromSupabase = true;
  }
}

async function incrementPlaysInSupabase(novel) {
  if (!supabaseEnabled() || !novel.remote_id) return;
  try {
    const res = await fetch(
      `${SUPABASE_URL}/rest/v1/public_novels?id=eq.${encodeURIComponent(novel.remote_id)}`,
      {
        method: 'PATCH',
        headers: supabaseHeaders({ 'Prefer': 'return=minimal' }),
        body: JSON.stringify({ plays: (novel.plays || 0) })
      }
    );
    if (!res.ok) throw new Error('HTTP ' + res.status);
  } catch (e) {
    console.warn('Supabase plays increment error:', e);
  }
}

/* ============================================================
   ПРОФИЛЬ
   ============================================================ */
function renderProfile() {
  const isLogged = PROFILE.loggedIn;
  const name = isLogged ? PROFILE.name : 'Гость';
  const initial = isLogged ? (name[0] || '?').toUpperCase() : '?';

  $('#profileAvatar').textContent = initial;
  $('#profileName').textContent = isLogged ? name : 'Гость';
  $('#profileSub').textContent = isLogged
    ? 'Профиль сохранён локально в браузере'
    : 'Войдите, чтобы сохранять новеллы и историю действий';

  const actionsEl = $('#profileActions');
  if (isLogged) {
    actionsEl.innerHTML = `<button class="btn small danger" id="btnLogout">Выйти</button>`;
    const btn = $('#btnLogout');
    if (btn) btn.onclick = () => {
      PROFILE = { loggedIn: false, name: '' };
      saveProfile();
      refreshUserUI();
      renderProfile();
      toast('Вы вышли из профиля');
    };
  } else {
    actionsEl.innerHTML = `<button class="btn small primary" id="btnLoginProfile">Войти</button>`;
    const btn = $('#btnLoginProfile');
    if (btn) btn.onclick = openLoginModal;
  }

  const novelsEl = $('#profileNovels');
  const countEl = $('#profileNovelsCount');
  countEl.textContent = MY_NOVELS.length;

  if (!MY_NOVELS.length) {
    novelsEl.innerHTML = `<div class="profile-empty">У вас пока нет новелл. Создайте первую в редакторе.</div>`;
  } else {
    novelsEl.innerHTML = '';
    MY_NOVELS.slice().sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0)).forEach(novel => {
      const item = document.createElement('div');
      item.className = 'profile-item';
      item.innerHTML = `
        <div class="pi-info">
          <div class="pi-title">${escapeHtml(novel.title || 'Без названия')}</div>
          <div class="pi-sub">${novel.scenesCount} ${plural(novel.scenesCount, ['сцена', 'сцены', 'сцен'])} · ${formatDate(novel.updatedAt)}</div>
        </div>
        <div style="display:flex;gap:6px;flex-wrap:wrap">
          <button class="btn small primary" data-prof-play="${novel.id}">▶ Играть</button>
          <button class="btn small" data-prof-edit="${novel.id}">✎</button>
          <button class="btn small publish" data-prof-publish="${novel.id}">🌐</button>
        </div>`;
      novelsEl.appendChild(item);
    });

    $$('[data-prof-play]', novelsEl).forEach(btn => btn.onclick = () => {
      libraryTab = 'my';
      playNovelFromLibrary(btn.dataset.profPlay);
    });
    $$('[data-prof-edit]', novelsEl).forEach(btn => btn.onclick = () => editNovelFromLibrary(btn.dataset.profEdit));
    $$('[data-prof-publish]', novelsEl).forEach(btn => btn.onclick = () => {
      publishNovelById(btn.dataset.profPublish);
      renderProfile();
    });
  }

  const logEl = $('#profileLog');
  if (!ACTION_LOG.length) {
    logEl.innerHTML = `<div class="profile-empty">Действий пока нет.</div>`;
  } else {
    logEl.innerHTML = '';
    ACTION_LOG.slice().reverse().slice(0, 50).forEach(entry => {
      const item = document.createElement('div');
      item.className = 'profile-log-item';
      item.innerHTML = `
        <span class="log-time">${formatDate(entry.ts)}</span>
        <span>${escapeHtml(entry.text)}</span>`;
      logEl.appendChild(item);
    });
  }
}

/* ---------- Модалка входа ---------- */
function openLoginModal() {
  const modal = $('#loginModal');
  if (!modal) return;
  modal.classList.add('show');
  const inp = $('#loginInput');
  if (inp) { inp.value = PROFILE.name || ''; setTimeout(() => inp.focus(), 50); }
}
function closeLoginModal() {
  const modal = $('#loginModal');
  if (modal) modal.classList.remove('show');
}
function confirmLogin() {
  const inp = $('#loginInput');
  const name = (inp.value || '').trim();
  if (!name || name.length < 2) { toast('Введите имя (минимум 2 символа)'); inp.focus(); return; }
  PROFILE = { loggedIn: true, name: name };
  saveProfile();
  logAction(`Вошёл(ла) в профиль как «${name}»`);
  refreshUserUI();
  closeLoginModal();
  toast('✓ Добро пожаловать, ' + name);
  if (currentScreen === 'profile') renderProfile();
}

function refreshUserUI() {
  const area = $('#userArea');
  if (!area) return;
  if (PROFILE.loggedIn) {
    const initial = (PROFILE.name[0] || '?').toUpperCase();
    area.innerHTML = `
      <span class="user-chip" id="userChip" title="Профиль">
        <span class="avatar">${escapeHtml(initial)}</span>
        ${escapeHtml(PROFILE.name)}
      </span>`;
    const chip = $('#userChip');
    if (chip) chip.onclick = () => showScreen('profile');
  } else {
    area.innerHTML = `<button class="btn small primary" id="btnLogin">👤 Профиль</button>`;
    const btn = $('#btnLogin');
    if (btn) btn.onclick = openLoginModal;
  }
}

/* ============================================================
   НАВИГАЦИЯ
   ============================================================ */
let currentScreen = 'title';

function showScreen(name) {
  $$('.screen').forEach(s => s.classList.remove('active'));
  const map = {
    title: '#titleScreen',
    player: '#playerScreen',
    author: '#authorScreen',
    library: '#libraryScreen',
    profile: '#profileScreen'
  };
  const el = $(map[name]);
  if (el) el.classList.add('active');
  currentScreen = name;

  if (name === 'title') renderTitle();
  else if (name === 'player') startPlayer();
  else if (name === 'author') renderAuthor();
  else if (name === 'library') renderLibrary();
  else if (name === 'profile') renderProfile();
}

/* ============================================================
   ИНИЦИАЛИЗАЦИЯ
   ============================================================ */
function init() {
  loadProfile();
  loadLibrary();
  PROJECT = loadProject();
  aiApiKey = localStorage.getItem(AI_KEY) || '';
  CURRENT_SCENE_ID = PROJECT.scenes[0] ? PROJECT.scenes[0].id : null;
  editingSceneId = CURRENT_SCENE_ID;

  $('#navPlayer').onclick = () => showScreen('player');
  $('#navAuthor').onclick = () => showScreen('author');
  $('#navLibrary').onclick = () => showScreen('library');

  $('#titleStart').onclick = () => showScreen('player');
  $('#titleEditor').onclick = () => showScreen('author');

  $('#btnAddScene').onclick = addScene;
  $('#btnExport').onclick = exportProject;
  $('#btnImport').onclick = () => $('#fileImport').click();
  $('#fileImport').onchange = e => {
    const f = e.target.files[0];
    if (f) importProjectFile(f);
    e.target.value = '';
  };
  $('#btnResetDemo').onclick = resetToDemo;

  // Новые кнопки редактора
  const btnSave = $('#btnSaveToLibrary');
  if (btnSave) btnSave.onclick = saveToLibrary;
  const btnPub = $('#btnPublishFromEditor');
  if (btnPub) btnPub.onclick = publishCurrentNovel;

  // Библиотека
  $$('.lib-tab').forEach(t => t.onclick = () => {
    libraryTab = t.dataset.libTab;
    libraryTagFilter = '';
    renderLibrary();
  });
  const searchInput = $('#libSearchInput');
  if (searchInput) searchInput.oninput = e => {
    librarySearch = e.target.value;
    renderLibraryList();
  };
  const libNew = $('#libNew');
  if (libNew) libNew.onclick = createNewNovel;

  // Модалка входа
  const loginConfirm = $('#loginConfirm');
  if (loginConfirm) loginConfirm.onclick = confirmLogin;
  const loginCancel = $('#loginCancel');
  if (loginCancel) loginCancel.onclick = closeLoginModal;
  const loginInput = $('#loginInput');
  if (loginInput) loginInput.onkeydown = e => { if (e.key === 'Enter') confirmLogin(); };
  const modal = $('#loginModal');
  if (modal) modal.onclick = e => { if (e.target === modal) closeLoginModal(); };

  // Рестарт из финала
  $('#btnRestart').onclick = () => {
    const eb = $('#endBanner');
    if (eb) eb.classList.remove('show');
    showScreen('title');
  };

  // Скрываем портрет по умолчанию
  const portrait = $('#portrait');
  if (portrait) portrait.style.display = 'none';

  refreshUserUI();
  renderTitle();
  showScreen('title');

  // Если Supabase включён — попробуем подтянуть общую библиотеку в фоне
  if (supabaseEnabled()) {
    fetchPublicLibraryFromSupabase();
  }
}

document.addEventListener('DOMContentLoaded', init);