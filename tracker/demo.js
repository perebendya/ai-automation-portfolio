// All examples are fictional. Each browser keeps its own copy of the tracker.
const demoStore = "tochka-demo-v1-state";

function demoDate(offset) {
  const date = new Date(today);
  date.setDate(date.getDate() + offset);
  return [date.getFullYear(), pad(date.getMonth() + 1), pad(date.getDate())].join("-");
}

const demoCatalogueVersion = 2;

function newDemo() {
  const jobs = demoVacancies.map(({postedDaysAgo, appliedDaysAgo, ...listing}) => {
    const {n, company, stage, result, scores} = listing;
    const posted = demoDate(-postedDaysAgo);
    const applied = appliedDaysAgo == null ? "" : demoDate(-appliedDaysAgo);
    const added = applied || demoDate(-Math.min(1, postedDaysAgo));
    const updated = n < 4 || applied === todayISO || added === todayISO ? todayISO : demoDate(-1);
    const history = [];
    if (applied) {
      history.push({at: applied + "T09:30:00+02:00", changes: {
        stage: {from: "у черзі", to: "подано"}, result: {from: "", to: "активна"}, applied: {from: "", to: applied}
      }});
      if (stage !== "подано") history.push({at: updated + "T10:00:00+02:00", changes: {stage: {from: "подано", to: stage}}});
    }
    if (result && result !== "активна") {
      history.push({at: updated + "T11:00:00+02:00", changes: {result: {from: applied ? "активна" : "", to: result}}});
    }
    return {...demoCompanies[company], ...listing, applied, updated, added, posted, firstSeen: posted, history,
      track: scores.fit === 3 ? "AI" : "запасний", focus: scores.fit === 3,
      payNote: "Місячна вилка у вигаданому оголошенні.", notes: listing.notes || [],
      ...(n === 7 ? {screening: {local: demoDate(1) + "T14:30", minutes: 30}} : {})
    };
  });
  const item = (id, text, done = false) => ({id, text, done});
  const prep = [
    { title: "Портфоліо", note: "Збери короткий кейс, який можна відкрити під час розмови.",
      items: [item("pf-case", "Зробити скриншот готового звіту"), item("pf-demo", "Перевірити демо на телефоні"), item("pf-task", "Записати задачу проєкту одним реченням", true)] },
    { title: "До співбесіди", items: [item("int-pitch", "За хвилину розповісти про свій проєкт"), item("int-questions", "Записати два питання про команду")],
      answers: [{q: "Як перевірити, що автоматизація працює?", a: "Я беру звичайний запит, повтор того самого запиту й запит без обов’язкового поля. Для кожного звіряю фактичний результат із очікуваним."}] },
    { title: "Матеріали для відгуку", items: [item("li-letter", "Адаптувати перший абзац листа під вакансію")],
      templates: [{label: "Запитання рекрутерці", text: "Вітаю! Мені цікава ваша вакансія. Підкажіть, будь ласка, яку задачу команда хотіла б доручити новій людині в перший місяць?"}] }
  ];
  return {catalogueVersion: demoCatalogueVersion, jobs, prep};
}

let demoState;
function saveDemoState(state) {
  try { localStorage.setItem(demoStore, JSON.stringify(state)); } catch {}
}

function readDemoState() {
  let state;
  try { state = JSON.parse(localStorage.getItem(demoStore)); } catch {}
  if (!Array.isArray(state?.jobs) || !Array.isArray(state.prep)) return demoState || newDemo();
  if (state.catalogueVersion === demoCatalogueVersion) return state;

  // Refresh listing text while keeping each visitor's dates, applications and checklist.
  const fresh = newDemo();
  const savedById = new Map(state.jobs.map(job => [job.n, job]));
  const personal = ["stage", "result", "applied", "updated", "next", "history", "notes", "added", "posted", "firstSeen", "screening"];
  for (const job of fresh.jobs) {
    const saved = savedById.get(job.n);
    if (!saved) continue;
    for (const key of personal) {
      if (Object.hasOwn(saved, key)) job[key] = saved[key];
      else if (key === "screening") delete job.screening;
    }
    savedById.delete(job.n);
  }
  const merged = {...state, catalogueVersion: demoCatalogueVersion, jobs: [...fresh.jobs, ...savedById.values()]};
  saveDemoState(merged);
  return merged;
}

function demoPlan() {
  const picks = [1,2,3].map(n => ({ n, why: demoState.jobs.find(j => j.n === n).task }));
  const slots = [...new Set([...picks.map(p => p.n), ...demoState.jobs.filter(j => j.applied).map(j => j.n)])];
  while (slots.length < 15) slots.push(null);
  return {picks, goal: { date: demoDate(7), target: slots.length, slots }};
}

function renderDemo() {
  const course = {
    title: "Системний дизайн",
    links: [{label: "Про приватний курс", url: "./architecture/"}]
  };
  render(demoState.jobs, [], [...demoState.prep, course], demoPlan());
}
function load() {
  demoState = readDemoState();
  renderDemo();
}

function send(path, payload, focus = null) {
  demoState = readDemoState();
  const items = demoState.prep.flatMap(s => s.items || []);
  if (path === "completion") {
    const text = payload.text.trim();
    let item = items.find(item => item.text.toLowerCase() === text.toLowerCase() && (!item.done || item.doneOn === todayISO));
    if (!item) {
      let section = demoState.prep.find(s => s.title === "Позапланові справи");
      if (!section) { section = {title: "Позапланові справи", items: []}; demoState.prep.push(section); }
      item = { id: "extra-" + crypto.randomUUID(), text };
      section.items.push(item);
    }
    Object.assign(item, { done: true, doneOn: todayISO });
  } else if (path.startsWith("prep/")) {
    const item = items.find(item => item.id === path.slice(5));
    if (!item) return false;
    Object.assign(item, {done: payload.done, doneOn: payload.done ? todayISO : ""});
  } else {
    const job = demoState.jobs.find(j => j.n === Number(path.slice(4)));
    if (!job) return false;
    const changes = {};
    for (const field of ["stage","result","applied","next"]) {
      if (field in payload && job[field] !== payload[field]) {
        changes[field] = {from:job[field], to:payload[field]};
        job[field] = payload[field];
      }
    }
    if (payload.screening) {
      changes.screeningTime = {from: job.screening?.local || "", to:payload.screening.local};
      job.screening = payload.screening;
    }
    if (job.stage === "у черзі") delete job.screening;
    if (Object.keys(changes).length) {
      job.updated = todayISO;
      job.history.push({at:new Date().toISOString(), changes});
    }
  }
  saveDemoState(demoState);
  ui.focus = focus;
  renderDemo();
  return true;
}

function demoAssignment(job) {
  return el("section", {}, el("h3", {text: "Перша задача"}), el("p", {text: job.task}),
    el("details", {}, el("summary", {text: "Що вважатимуть готовим і як пройде відбір"}),
      el("p", {text: job.deliverable}), el("p", {text: job.interview})));
}

function demoDescription(job) {
  const button = el("button", { class:"pill", type:"button", text:"Опис вакансії" });
  button.onclick = () => {
    const close = el("button", {class:"pill", type:"button", autofocus:"", text:"Закрити"});
    const dialog = el("dialog", {class:"screening-dialog demo-description", "aria-label":job.company + " · " + job.role},
      el("header", {}, el("small", {text:"Демовакансія · " + job.company}), close), el("h2", {text:job.role}), el("p", {text:job.about}),
      el("h3", {text:"Перша задача"}), el("p", {text:job.task}),
      el("h3", {text:"Як перевірять результат"}), el("p", {text:job.deliverable}),
      el("h3", {text:"На співбесіді"}), el("p", {text:job.interview}),
      el("h3", {text:"Що знадобиться"}), el("p", {text:job.requirement}),
      el("h3", {text:"Умови"}), el("p", {text:job.terms + " " + job.pay + " на місяць. " + job.benefits}));
    close.onclick = () => dialog.close();
    dialog.onclose = () => { dialog.remove(); if (button.isConnected) button.focus(); };
    document.body.append(dialog);
    dialog.showModal();
  };
  return button;
}
