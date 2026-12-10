"use strict";

/* =========================================================
   «Я — студент ВШЭ» · JavaScript
   Все функции объявлены здесь, а привязка обработчиков и работа
   с DOM выполняются в обработчике window.onload (внизу файла).
   ========================================================= */

/* ---------- Вспомогательные функции ---------- */

// Случайное целое число из диапазона [min, max]
function rnd(min, max) {
  min = Math.ceil(min);
  max = Math.floor(max);
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

// Случайный элемент массива
function pick(arr) {
  return arr[rnd(0, arr.length - 1)];
}

function pad(n) {
  return String(n).padStart(2, "0");
}

function timeNow() {
  const d = new Date();
  return pad(d.getHours()) + ":" + pad(d.getMinutes());
}

function formatSeconds(s) {
  return Math.floor(s / 60) + ":" + pad(s % 60);
}

function $(selector, root) {
  return (root || document).querySelector(selector);
}

function $$(selector, root) {
  return Array.from((root || document).querySelectorAll(selector));
}

/* ---------- Данные для чата ---------- */

// Правила автоответов: если в сообщении встретилось слово, начинающееся
// с одного из ключей, бот выбирает СЛУЧАЙНЫЙ ответ из списка replies.
const BOT_RULES = [
  {
    keys: ["привет", "здравств", "добрый", "хай", "hello", "hey"],
    replies: [
      "Привет! Рад видеть вас на моей странице 👋 О чём хотите поговорить?",
      "Здравствуйте! Я Денис. Спрашивайте про учёбу, данные или ИИ-агентов.",
      "Хай! Как раз собирался проверить, что нового на сайте 😄"
    ]
  },
  {
    keys: ["как дела", "как жизнь", "как ты", "как вы"],
    replies: [
      "Всё отлично: учусь, пишу код и разбираюсь в новых темах. А у вас?",
      "Спасибо, хорошо! Сейчас как раз доделываю этот сайт 🙂"
    ]
  },
  {
    keys: ["учеб", "вшэ", "универ", "студент", "прикладн", "математ", "лекци", "сесси"],
    replies: [
      "Я учусь на прикладной математике в ВШЭ. Больше всего люблю, когда формулы превращаются в рабочие решения.",
      "Учёба в ВШЭ — это много математики, программирования и проектов. Отличная база для работы с данными.",
      "Прикладная математика — моё направление. Здесь теория встречается с практикой, это здорово."
    ]
  },
  {
    keys: ["аналитик", "данн", "sql", "python", "питон", "статист", "a b", "ab", "эксперимент", "метрик"],
    replies: [
      "Данные — моя тема! SQL и Python для меня основные инструменты, а статистика помогает не обманываться красивыми графиками.",
      "Продуктовая аналитика — это про метрики, гипотезы и эксперименты. Мне это очень интересно.",
      "Люблю A/B-тесты: они честно показывают, что сработало, а что только казалось."
    ]
  },
  {
    keys: ["ии", "ai", "агент", "нейро", "llm", "gpt", "claude", "модел"],
    replies: [
      "ИИ-агенты — одна из моих любимых тем: интересно, как научить модель использовать инструменты и решать задачи по шагам.",
      "С ИИ-агентами я экспериментирую: смотрю, как они работают с данными и где ошибаются.",
      "Тема ИИ сейчас везде, но самое интересное — измерять, действительно ли агент стал полезнее."
    ]
  },
  {
    keys: ["сайт", "html", "css", "javascript", "js", "веб", "код", "карт"],
    replies: [
      "Сайт сделан на чистых HTML, CSS и JavaScript, а карта работает на OpenLayers. Всё вручную 💪",
      "Эту страницу я делал для курса по веб-разработке. Нажмите на маркер на карте — там подсказка!"
    ]
  },
  {
    keys: ["почт", "контакт", "связ", "написат", "телеграм", "форм", "email"],
    replies: [
      "Удобнее всего написать через форму на странице «Обратная связь» — она в меню сверху.",
      "Контакты и форма обратной связи лежат на отдельной странице. Загляните туда 📬"
    ]
  },
  {
    keys: ["стажиров", "работ", "вакан", "сотруднич", "проект", "предложен"],
    replies: [
      "Интересные проекты и стажировки в аналитике мне всегда интересны. Расскажите подробнее в форме обратной связи!",
      "Звучит заманчиво! Опишите задачу в форме обратной связи, и я отвечу."
    ]
  },
  {
    keys: ["спасиб", "благодар", "thanks"],
    replies: ["Пожалуйста! Обращайтесь 😊", "Рад был помочь!", "Всегда пожалуйста 🙌"]
  },
  {
    keys: ["пока", "до свидан", "увидимс", "bye"],
    replies: ["Пока! Заходите ещё 👋", "До встречи! Было приятно пообщаться.", "Всего доброго!"]
  }
];

const FALLBACK_REPLIES = [
  "Интересная мысль! Расскажите подробнее?",
  "Хм, нужно подумать. Попробуйте спросить про учёбу, данные или ИИ-агентов.",
  "Понял вас 🙂 Могу рассказать про ВШЭ, аналитику или этот сайт.",
  "Хороший вопрос! Давайте продолжим — что именно вам интересно?"
];

const VOICE_REPLIES = [
  "Получил ваше голосовое 🎧 Отвечу текстом, мне так удобнее.",
  "Спасибо за голосовое! Звучит интересно, давайте обсудим подробнее.",
  "Голосовое дошло 👍 Если хотите, продублируйте текстом — отвечу точнее."
];

// Подбор ответа по ключевым словам
function findReply(text) {
  const clean = text.toLowerCase().replace(/ё/g, "е");
  // слова разделены пробелами, чтобы искать начало слова (в том числе из двух слов)
  const haystack = " " + clean.split(/[^a-zа-я0-9+#]+/).filter(Boolean).join(" ");
  const matched = BOT_RULES.filter(function (rule) {
    return rule.keys.some(function (key) {
      return haystack.includes(" " + key);
    });
  });
  const rule = matched.length ? pick(matched) : null;
  return pick(rule ? rule.replies : FALLBACK_REPLIES);
}

/* ---------- Тема оформления ---------- */
function initTheme() {
  const root = document.documentElement;
  const btn = $("#theme-toggle");
  let saved = null;
  try { saved = localStorage.getItem("theme"); } catch (e) { /* хранилище недоступно */ }
  const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;

  function apply(theme) {
    root.setAttribute("data-theme", theme);
    if (btn) {
      btn.textContent = theme === "dark" ? "☀️" : "🌙";
      btn.setAttribute("aria-label", theme === "dark" ? "Включить светлую тему" : "Включить тёмную тему");
    }
  }

  apply(saved || (prefersDark ? "dark" : "light"));

  if (btn) {
    btn.onclick = function () {
      const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      apply(next);
      try { localStorage.setItem("theme", next); } catch (e) { /* ничего страшного */ }
    };
  }
}

/* ---------- Мобильное меню ---------- */
function initNav() {
  const btn = $("#nav-toggle");
  const nav = $("#site-nav");
  if (!btn || !nav) return;

  btn.onclick = function () {
    const open = nav.classList.toggle("is-open");
    btn.setAttribute("aria-expanded", String(open));
  };
  $$("a", nav).forEach(function (link) {
    link.addEventListener("click", function () {
      nav.classList.remove("is-open");
      btn.setAttribute("aria-expanded", "false");
    });
  });
}

/* ---------- Плавное появление секций ---------- */
function initReveal() {
  const blocks = $$("main > section:not(.hero):not(.page-hero)");
  if (!("IntersectionObserver" in window)) return;

  const observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08 });

  blocks.forEach(function (block) {
    block.classList.add("reveal");
    observer.observe(block);
  });
}

/* ---------- Интерактивная карта (OpenLayers) ---------- */
// Поменяйте координаты и подпись на свои (долгота, широта)
const MAP_POINT = {
  lon: 37.4097,
  lat: 55.8033,
  title: "МИЭМ им. А. Н. Тихонова НИУ ВШЭ",
  text: "Здесь я учусь: Москва, ул. Таллинская, 34"
};

function initMap() {
  const mapEl = $("#map");
  if (!mapEl) return;

  if (typeof ol === "undefined") {
    mapEl.innerHTML = '<p class="map-fallback">Не удалось загрузить карту. Проверьте подключение к интернету.</p>';
    return;
  }

  const center = ol.proj.fromLonLat([MAP_POINT.lon, MAP_POINT.lat]);

  const marker = new ol.Feature({ geometry: new ol.geom.Point(center) });
  marker.setStyle(new ol.style.Style({
    image: new ol.style.Circle({
      radius: 10,
      fill: new ol.style.Fill({ color: "#ffb703" }),
      stroke: new ol.style.Stroke({ color: "#0f2d69", width: 4 })
    })
  }));

  const view = new ol.View({ center: center, zoom: 15 });

  const popupEl = document.createElement("div");
  popupEl.className = "map-popup";
  const popupTitle = document.createElement("strong");
  popupTitle.textContent = MAP_POINT.title;
  const popupText = document.createElement("div");
  popupText.textContent = MAP_POINT.text;
  popupEl.append(popupTitle, popupText);

  const popup = new ol.Overlay({
    element: popupEl,
    positioning: "bottom-center",
    offset: [0, -18]
  });
  popup.setPosition(center);

  const map = new ol.Map({
    target: mapEl,
    layers: [
      new ol.layer.Tile({ source: new ol.source.OSM() }),
      new ol.layer.Vector({ source: new ol.source.Vector({ features: [marker] }) })
    ],
    overlays: [popup],
    view: view
  });

  // клик по маркеру показывает / скрывает подсказку
  map.on("singleclick", function (evt) {
    const hit = map.hasFeatureAtPixel(evt.pixel);
    popup.setPosition(hit && !popup.getPosition() ? center : undefined);
  });
  map.on("pointermove", function (evt) {
    map.getTargetElement().style.cursor = map.hasFeatureAtPixel(evt.pixel) ? "pointer" : "";
  });

  // кнопка «вернуться к ВШЭ»
  const home = $("#map-home");
  if (home) {
    home.onclick = function () {
      view.animate({ center: center, zoom: 16, duration: 700 });
      popup.setPosition(center);
    };
  }
}

/* ---------- Виртуальный чат (фиктивный, ничего не отправляется) ---------- */
function initChat() {
  const root = $("#chat");
  if (!root) return;

  const toggle = $("#chat-toggle");
  const panel = $("#chat-panel");
  const closeBtn = $("#chat-close");
  const log = $("#chat-log");
  const form = $("#chat-form");
  const input = $("#chat-input");
  const mic = $("#chat-mic");
  const rec = $("#chat-rec");
  const recTime = $("#chat-rec-time");
  let greeted = false;

  function scrollDown() {
    log.scrollTop = log.scrollHeight;
  }

  // content: { text } или { audioUrl, seconds }
  function addMessage(who, content) {
    const msg = document.createElement("div");
    msg.className = "msg msg--" + who;

    if (content.audioUrl) {
      const audio = document.createElement("audio");
      audio.controls = true;
      audio.preload = "metadata";
      audio.src = content.audioUrl;
      const cap = document.createElement("span");
      cap.className = "msg__cap";
      cap.textContent = "🎤 Голосовое сообщение · " + formatSeconds(content.seconds);
      msg.append(audio, cap);
    } else {
      const p = document.createElement("p");
      p.textContent = content.text;
      msg.append(p);
    }

    if (who !== "system") {
      const t = document.createElement("time");
      t.textContent = timeNow();
      msg.append(t);
    }
    log.append(msg);
    scrollDown();
    return msg;
  }

  // Ответ «автора»: через случайную паузу и с индикатором набора текста.
  // text === null означает, что пришло голосовое сообщение.
  function botReply(text) {
    const typing = document.createElement("div");
    typing.className = "msg msg--bot typing";
    typing.setAttribute("aria-label", "Денис печатает");
    for (let i = 0; i < 3; i++) typing.append(document.createElement("span"));
    log.append(typing);
    scrollDown();

    setTimeout(function () {
      typing.remove();
      addMessage("bot", { text: text === null ? pick(VOICE_REPLIES) : findReply(text) });
    }, rnd(800, 1700));
  }

  function setOpen(open) {
    panel.hidden = !open;
    toggle.setAttribute("aria-expanded", String(open));
    if (open) {
      if (!greeted) {
        greeted = true;
        addMessage("system", { text: "Чат учебный: сообщения никуда не отправляются" });
        setTimeout(function () {
          addMessage("bot", { text: "Привет! Я Денис 👋 Напишите мне, например «привет», «ИИ» или «SQL», или запишите голосовое 🎤" });
        }, 400);
      }
      input.focus();
    }
  }

  toggle.onclick = function () { setOpen(panel.hidden); };
  closeBtn.onclick = function () { setOpen(false); };
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && !panel.hidden) setOpen(false);
  });

  // отправка текста
  form.onsubmit = function (e) {
    e.preventDefault();
    const text = input.value.trim();
    if (!text) return;
    addMessage("me", { text: text });
    input.value = "";
    botReply(text);
  };

  /* --- голосовые сообщения (MediaRecorder) --- */
  let recorder = null;
  let stream = null;
  let chunks = [];
  let startedAt = 0;
  let tick = null;

  const canRecord = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder);
  if (!canRecord) {
    mic.disabled = true;
    mic.title = "Запись голоса не поддерживается в этом браузере";
  }

  function setRecordingUI(on) {
    rec.hidden = !on;
    input.hidden = on;
    mic.classList.toggle("is-active", on);
    mic.setAttribute("aria-label", on ? "Остановить запись и отправить" : "Записать голосовое сообщение");
  }

  mic.onclick = async function () {
    // повторный клик — остановить запись и отправить
    if (recorder && recorder.state === "recording") {
      recorder.stop();
      return;
    }

    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch (err) {
      addMessage("system", { text: "Нет доступа к микрофону. Разрешите его в настройках браузера." });
      return;
    }

    chunks = [];
    recorder = new MediaRecorder(stream);
    recorder.ondataavailable = function (e) {
      if (e.data && e.data.size) chunks.push(e.data);
    };
    recorder.onstop = function () {
      clearInterval(tick);
      stream.getTracks().forEach(function (track) { track.stop(); });
      setRecordingUI(false);
      const seconds = Math.max(1, Math.round((Date.now() - startedAt) / 1000));
      const blob = new Blob(chunks, { type: recorder.mimeType || "audio/webm" });
      recorder = null;
      if (!blob.size) return;
      addMessage("me", { audioUrl: URL.createObjectURL(blob), seconds: seconds });
      botReply(null);
    };

    startedAt = Date.now();
    recTime.textContent = "0:00";
    tick = setInterval(function () {
      recTime.textContent = formatSeconds(Math.round((Date.now() - startedAt) / 1000));
    }, 250);
    recorder.start();
    setRecordingUI(true);
  };
}

/* ---------- Форма обратной связи ---------- */
const FIELD_LABELS = {
  name: "Имя",
  email: "Email",
  phone: "Телефон",
  birthday: "Дата рождения",
  city: "Город",
  role: "Кто вы",
  topic: "Тема обращения",
  rating: "Оценка сайта",
  color: "Любимый цвет",
  coffee: "Чашек кофе в день",
  time: "Удобное время для связи",
  site: "Ваш сайт",
  message: "Сообщение",
  file: "Файл",
  subscribe: "Подписка на новости"
};

function initFeedbackForm() {
  const form = $("#feedback-form");
  if (!form) return;

  const range = $("#rating");
  const rangeOut = $("#rating-out");
  const message = $("#message");
  const counter = $("#message-counter");
  const result = $("#form-result");
  const resultList = $("#result-list");

  function syncOutputs() {
    rangeOut.textContent = range.value + " / 10";
    counter.textContent = message.value.length + " / " + message.maxLength;
  }

  range.oninput = syncOutputs;
  message.oninput = syncOutputs;
  syncOutputs();

  form.onsubmit = function (e) {
    e.preventDefault(); // форма учебная: на сервер ничего не уходит
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    const data = new FormData(form);
    resultList.replaceChildren();

    data.forEach(function (value, key) {
      if (key === "agree" || !FIELD_LABELS[key]) return;
      let shown = value;
      if (value instanceof File) shown = value.name;
      if (key === "subscribe") shown = "да";
      if (key === "rating") shown = value + " / 10";
      if (!shown) return;

      const dt = document.createElement("dt");
      dt.textContent = FIELD_LABELS[key];
      const dd = document.createElement("dd");
      dd.textContent = shown;
      resultList.append(dt, dd);
    });

    form.reset();          // очищаем поля (onreset скрывает блок результата)
    syncOutputs();
    result.hidden = false; // ...поэтому показываем результат после сброса
    result.scrollIntoView({ behavior: "smooth", block: "nearest" });
  };

  form.onreset = function () {
    // после reset значения обновятся в следующем кадре
    setTimeout(syncOutputs, 0);
    result.hidden = true;
  };
}

/* ---------- Запуск: вся привязка событий и работа с DOM здесь ---------- */
window.onload = function () {
  initTheme();
  initNav();
  initReveal();
  initMap();
  initChat();
  initFeedbackForm();
};
