"use strict";

const courseChecklist = (() => {
  const lessons = [
  [
    "architecture",
    "Системний дизайн і архітектура"
  ],
  [
    "requirements",
    "Вимоги та ціна вибору"
  ],
  [
    "boundaries",
    "Межі модулів і контракти API"
  ],
  [
    "state",
    "Що система має пам’ятати"
  ],
  [
    "messages",
    "Запити, події та черги"
  ],
  [
    "reliability",
    "Що станеться після збою"
  ],
  [
    "release",
    "Випуск змін і межі доступу"
  ],
  [
    "scale",
    "Масштабування й вартість"
  ],
  [
    "ai-boundary",
    "Місце ШІ в системі"
  ],
  [
    "decision",
    "Як обґрунтувати своє рішення"
  ]
];
  const ids = new Set(lessons.map(([id]) => id));
  const changeKey = "tochka-demo-course-v1-completed";
  let session = {};
  function dates() {
    try {
      const saved = JSON.parse(localStorage.getItem(changeKey));
      if (saved && typeof saved === "object" && !Array.isArray(saved)) session = saved;
    } catch {}
    return {...session};
  }
  function set(id, done) {
    if (!ids.has(id)) throw new Error("Невідомий урок");
    const next = dates();
    if (done) {
      const now = new Date();
      next[id] = [now.getFullYear(), String(now.getMonth()+1).padStart(2, "0"), String(now.getDate()).padStart(2, "0")].join("-");
    } else delete next[id];
    session = next;
    try { localStorage.setItem(changeKey, JSON.stringify(next)); } catch {}
    return Object.keys(next);
  }
  return {lessons, changeKey, dates, set, read: () => Object.keys(dates())};
})();
