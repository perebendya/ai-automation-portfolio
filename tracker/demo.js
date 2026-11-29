// Fictional application data. Progress is stored only in the visitor's browser.
const demoStore = "tochka-demo-v1-state";
const demoCatalogueVersion = 3;
let demoState;

function demoDate(offset) {
  const date = new Date(today);
  date.setDate(date.getDate() + offset);
  return [date.getFullYear(), ...[date.getMonth() + 1, date.getDate()].map(n => String(n).padStart(2, "0"))].join("-");
}

function buildDemoJob(listing) {
  const {n, company, stage, result, scores, postedDaysAgo, appliedDaysAgo, firstSeenDaysAgo, updatedDaysAgo,
    stageTrail, screeningDaysFromToday, screeningTime, screeningMinutes, postingClosedDaysAgo, ...details} = listing;
  const posted = demoDate(-postedDaysAgo);
  const applied = appliedDaysAgo == null ? "" : demoDate(-appliedDaysAgo);
  const added = applied || demoDate(-Math.min(1, postedDaysAgo));
  const updated = updatedDaysAgo == null ? (added === todayISO || n < 4 ? todayISO : demoDate(-1)) : demoDate(-updatedDaysAgo);
  const history = [];
  const event = (day, changes) => history.push({at: day + "T10:00:00Z", changes});
  if (applied) {
    event(applied, {stage: {from: "у черзі", to: "подано"}, result: {from: "", to: "активна"}, applied: {from: "", to: applied}});
    let previous = "подано";
    for (const step of stageTrail || []) {
      event(demoDate(-step.daysAgo), {stage: {from: previous, to: step.stage}});
      previous = step.stage;
    }
    if (stage !== previous) event(updated, {stage: {from: previous, to: stage}});
  }
  if (result && result !== "активна") event(updated, {result: {from: applied ? "активна" : "", to: result}});
  return {track: scores.fit === 3 ? "AI" : "запасний", focus: scores.fit === 3,
    payNote: "Місячна вилка у вигаданому оголошенні.", notes: [],
    ...demoCompanies[company], ...details, n, company, stage, result, scores, applied, added, updated, posted, history,
    firstSeen: demoDate(-(firstSeenDaysAgo ?? postedDaysAgo)),
    ...(screeningDaysFromToday != null && {screening: {local: demoDate(screeningDaysFromToday) + "T" + screeningTime, minutes: screeningMinutes}}),
    ...(postingClosedDaysAgo != null && {postingClosedOn: demoDate(-postingClosedDaysAgo)})
  };
}

function newDemo() {
  return {catalogueVersion: demoCatalogueVersion, jobs: demoVacancies.map(buildDemoJob), prep: demoPreparation(),
    goal: {date: demoDate(7), target: 25, slots: []}};
}

function saveDemoState(state) {
  demoState = state;
  try { localStorage.setItem(demoStore, JSON.stringify(state)); } catch { /* In-memory progress remains available. */ }
}

function readDemoState() {
  let state;
  try { state = JSON.parse(localStorage.getItem(demoStore)); } catch {}
  if (!Array.isArray(state?.jobs) || !Array.isArray(state.prep)) return demoState || newDemo();
  if (state.catalogueVersion === demoCatalogueVersion) return state;
  const fresh = newDemo();
  const savedJobs = new Map(state.jobs.map(job => [job.n, job]));
  for (const job of fresh.jobs) {
    const saved = savedJobs.get(job.n);
    if (!saved) continue;
    // Existing application dates, notes, meetings and visitor edits survive catalogue updates.
    for (const key of ["stage","result","applied","updated","added","posted","firstSeen","next","history","screening"]) {
      if (Object.hasOwn(saved, key)) job[key] = saved[key];
    }
    if (!saved.screening && saved.stage !== "скринінг") delete job.screening;
    job.notes = [...new Set([...(saved.notes || []), ...job.notes])];
    savedJobs.delete(job.n);
  }
  fresh.jobs.push(...savedJobs.values());
  const byId = new Map(fresh.prep.flatMap(s => (s.items || []).map(item => [item.id, item])));
  for (const section of state.prep) {
    const retained = [];
    for (const saved of section.items || []) {
      const item = byId.get(saved.id);
      if (!item) { retained.push(saved); continue; }
      item.done = saved.done;
      if (saved.done && saved.doneOn) item.doneOn = saved.doneOn;
      else delete item.doneOn;
    }
    if (!retained.length) continue;
    const match = fresh.prep.find(s => s.title === section.title);
    if (match) (match.items ||= []).push(...retained);
    else fresh.prep.push({...section, items: retained});
  }
  return fresh;
}

function demoPlan() {
  const goal = demoState.goal;
  const picks = demoState.jobs.filter(job => job.recommendation &&
    (job.applied || (job.stage === "у черзі" && !job.result && queuePlan(job).rank === 1)))
    .map(job => ({n: job.n, why: job.recommendation}));
  const submitted = demoState.jobs.filter(job => job.applied && job.applied <= goal.date)
    .sort((a, b) => a.applied.localeCompare(b.applied) || a.n - b.n).map(job => job.n);
  const waiting = picks.filter(p => !submitted.includes(p.n)).slice(0, Math.max(0, goal.target - submitted.length));
  const visible = new Set([...submitted, ...waiting.map(p => p.n)]);
  const slots = Array.from({length: goal.target}, (_, i) => visible.has(goal.slots[i]) ? goal.slots[i] : null);
  function place(n, index) { if (index >= 0 && !slots.includes(n)) slots[index] = n; }
  for (const {n} of picks) if (visible.has(n)) place(n, slots.indexOf(null));
  for (const n of submitted) place(n, slots.lastIndexOf(null));
  goal.slots = slots;
  return {picks, goal};
}

function renderDemo() {
  const tree = demoPlan();
  saveDemoState(demoState);
  const course = {title: "Системний дизайн", links: [{label: "Про приватний курс", url: "./architecture/"}]};
  render(demoState.jobs, [], [...demoState.prep, course], tree);
}
function load() {
  if (typeof demoPreparation !== "function") {
    // A cached pre-v3 page did not request the new preparation catalogue.
    const url = new URL(location.href);
    if (!url.searchParams.has("demoVersion")) {
      url.searchParams.set("demoVersion", String(demoCatalogueVersion));
      location.replace(url);
    } else {
      document.getElementById("app").textContent = "Не вдалося завантажити матеріали демо. Онови сторінку.";
    }
    return;
  }
  demoState = readDemoState();
  renderDemo();
}

function completeDemoTask(items, text) {
  const normalize = s => s.trim().replace(/\s+/g, " ").toLowerCase();
  const matches = items.filter(item => normalize(item.text) === normalize(text));
  let item = matches.find(i => i.doneOn === todayISO) || matches.find(i => !i.done && (!i.startOn || i.startOn <= todayISO));
  if (!item) {
    let section = demoState.prep.find(s => s.title === "Позапланові справи");
    if (!section) { section = {title: "Позапланові справи", items: []}; demoState.prep.push(section); }
    item = {id: "extra-" + crypto.randomUUID(), text, endOn: todayISO};
    section.items.push(item);
  }
  Object.assign(item, {done: true, doneOn: todayISO});
}

function send(path, payload, focus = null, onError = null) {
  demoState = readDemoState();
  const items = demoState.prep.flatMap(s => s.items || []);
  if (path === "/api/day-completions") {
    completeDemoTask(items, payload.text.trim());
  } else if (path.startsWith("/api/prep/")) {
    const item = items.find(item => item.id === path.split("/").pop());
    if (!item) return false;
    if (item.done !== payload.done) {
      item.done = payload.done;
      if (item.done) item.doneOn = todayISO;
      else delete item.doneOn;
    }
  } else {
    const job = demoState.jobs.find(j => j.n === Number(path.split("/").pop()));
    if (!job) return false;
    const stale = Object.entries(payload.ifCurrent || {}).some(([k,v]) => (job[k] ?? "") !== v)
      || (Object.hasOwn(payload, "ifScreening") && JSON.stringify(job.screening || null) !== JSON.stringify(payload.ifScreening));
    if (stale) {
      const message = "Картку змінили в іншій вкладці. Перевір наступний крок і спробуй ще раз.";
      if (onError) onError(message, true); else alert(message);
      renderDemo();
      return false;
    }
    const changes = {};
    for (const field of ["stage","result","applied","next","updated"]) {
      if (field in payload && job[field] !== payload[field]) {
        changes[field] = {from: job[field] || "", to: payload[field]};
        job[field] = payload[field];
      }
    }
    if (payload.screening && JSON.stringify(job.screening) !== JSON.stringify(payload.screening)) {
      const label = s => s ? s.local.replace("T", " ") + " · " + s.minutes + " хв" : "";
      changes.screeningTime = {from: label(job.screening), to: label(payload.screening)};
      job.screening = payload.screening;
    }
    if (job.stage === "у черзі") delete job.screening;
    if (Object.keys(changes).length) {
      job.updated = todayISO;
      job.history.push({at: new Date().toISOString(), changes});
    }
  }
  ui.focus = focus;
  renderDemo();
  return true;
}

function demoContact(job) {
  if (!job.inbound) return null;
  return el("section", {}, el("h3", {text: "Перше звернення · " + job.inbound.channel}), el("p", {text: job.inbound.message}));
}

function demoInterviewPrep(job) {
  const prep = demoState.prep.find(s => s.jobN === job.n);
  if (!prep) return null;
  return el("details", {}, el("summary", {text: "Підготовка до розмови"}),
    ...prep.items.map(item => checklistBox(item, "card-" + job.n)), ...(prep.answers || []).map(answer =>
      el("details", {}, el("summary", {text: answer.q}), el("p", {text: answer.a}))));
}
function demoAssignment(job) {
  return el("section", {}, el("h3", {text: "Перша задача"}), el("p", {text: job.task}),
    el("details", {}, el("summary", {text: "Що вважатимуть готовим і як пройде відбір"}),
      el("p", {text: job.deliverable}), el("p", {text: job.interview})));
}

function demoDescription(job, compact = false) {
  const button = el("button", { class:compact ? "posting-action" : "pill", type:"button", text:compact ? "Оголошення" : "Опис вакансії" });
  button.onclick = () => {
    const close = el("button", {class:"pill", type:"button", autofocus:"", text:"Закрити"});
    const dialog = el("dialog", {class:"screening-dialog demo-description", "aria-label":job.company + " · " + job.role},
      el("header", {}, el("small", {text:"Демовакансія · " + job.company}), close), el("h2", {text:job.role}), el("p", {text:job.about}),
      el("h3", {text:"Перша задача"}), el("p", {text:job.task}),
      el("h3", {text:"Як перевірять результат"}), el("p", {text:job.deliverable}),
      el("h3", {text:"На співбесіді"}), el("p", {text:job.interview}),
      el("h3", {text:"Що знадобиться"}), el("p", {text:job.requirement}),
      el("h3", {text:"Умови"}), el("p", {text:[job.terms, job.pay ? job.pay + " на місяць." : "Розмір оплати уточнюють.", job.benefits].filter(Boolean).join(" ")}));
    close.onclick = () => dialog.close();
    dialog.onclose = () => { dialog.remove(); if (button.isConnected) button.focus(); };
    document.body.append(dialog);
    dialog.showModal();
  };
  return button;
}
