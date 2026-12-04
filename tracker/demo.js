// Fictional application data. Progress is stored only in the visitor's browser.
const demoStore = "tochka-demo-v1-state";
const demoCatalogueVersion = 4;
const demoEditFields = ["stage", "result", "applied", "updated", "next"];
const demoResumeVariants = new Set(["automation", "builder", "data", "operations", "design"]);
const demoISODate = /^\d{4}-\d{2}-\d{2}$/;
const demoSelections = {
  1: ["Скринінг", "Технічна співбесіда"],
  6: ["Скринінг"],
  7: ["Скринінг", "Технічна співбесіда"],
  8: ["Скринінг", "Технічна співбесіда", "Фінальна співбесіда"],
  9: ["Анкета", "Скринінг", "Тестове", "Технічна співбесіда", "Фінальна співбесіда"],
  10: ["Скринінг", "Тестове", "Технічна співбесіда", "Фінальна співбесіда"],
  15: ["Скринінг", "Тестове", "Технічна співбесіда", "Фінальна співбесіда"],
};
let demoState;
let demoStorageFallback = false;

function demoDate(offset) {
  const date = new Date(today);
  date.setDate(date.getDate() + offset);
  return [date.getFullYear(), ...[date.getMonth() + 1, date.getDate()].map(n => String(n).padStart(2, "0"))].join("-");
}

function demoSeedActivity(job) {
  const start = Date.parse(job.applied + "T00:00:00Z");
  if (!Number.isFinite(start) || job.n !== 9) return undefined;
  const after = days => new Date(start + days * 864e5).toISOString().slice(0, 10);
  return [
    {id: "demo-form", kind: "form", title: "Анкета", state: "done", date: after(1)},
    {id: "demo-test", kind: "test", title: "Тестове", state: "done", date: after(4)},
  ].filter(item => item.date <= todayISO);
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
  const screening = screeningDaysFromToday == null ? null : {
    local: demoDate(screeningDaysFromToday) + "T" + screeningTime,
    minutes: screeningMinutes, eventId: `demo-${n}-screening`,
  };
  const selection = demoSelections[n] && {status: "published", steps: demoSelections[n]};
  const hiringActivity = demoSeedActivity({n, applied});
  return {track: scores.fit === 3 ? "AI" : "запасний", focus: scores.fit === 3,
    payNote: "Місячна вилка у вигаданому оголошенні.", notes: [],
    ...demoCompanies[company], ...details, n, company, stage, result, scores, applied, added, updated, posted, history,
    firstSeen: demoDate(-(firstSeenDaysAgo ?? postedDaysAgo)),
    recommendationReady: Boolean(details.coverLetter?.trim() && demoResumeVariants.has(details.resumeVariant)),
    ...(screening && {screening}),
    ...(selection && {selection}),
    ...(hiringActivity && {hiringActivity}),
    ...(postingClosedDaysAgo != null && {postingClosedOn: demoDate(-postingClosedDaysAgo)})
  };
}

function newDemo() {
  return {catalogueVersion: demoCatalogueVersion, jobs: demoVacancies.map(buildDemoJob), prep: demoPreparation(),
    goal: {date: demoDate((7 - today.getDay()) % 7), target: 25, slots: []}};
}

function saveDemoState(state, previous) {
  demoState = state;
  const current = JSON.stringify(state);
  if (current === previous || demoStorageFallback) return;
  try { localStorage.setItem(demoStore, current); } catch { demoStorageFallback = true; }
}

function readDemoState() {
  if (demoStorageFallback) return {state: demoState || newDemo(), previous: null};
  let previous, state;
  try {
    previous = localStorage.getItem(demoStore);
    state = JSON.parse(previous);
  } catch {}
  if (!Array.isArray(state?.jobs) || !Array.isArray(state.prep)) return {state: newDemo(), previous};
  if (state.catalogueVersion === demoCatalogueVersion) return {state, previous};
  const fresh = newDemo();
  const savedJobs = new Map(state.jobs.map(job => [job.n, job]));
  for (const job of fresh.jobs) {
    const saved = savedJobs.get(job.n);
    if (!saved) continue;
    // Existing application dates, notes, meetings and visitor edits survive catalogue updates.
    for (const key of ["stage", "result", "applied", "updated", "added", "posted", "firstSeen", "next", "history",
      "screening", "technicalInterview", "finalInterview", "resumeSent", "hiringActivity"]) {
      if (Object.hasOwn(saved, key)) job[key] = saved[key];
    }
    if (!Object.hasOwn(saved, "screening") && saved.stage !== "скринінг") delete job.screening;
    if (job.screening && !job.screening.eventId) job.screening.eventId = `demo-${job.n}-screening`;
    if (!Object.hasOwn(saved, "hiringActivity")) {
      const hiringActivity = demoSeedActivity(job);
      if (hiringActivity) job.hiringActivity = hiringActivity;
      else delete job.hiringActivity;
    }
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
  if (Array.isArray(state.goal?.slots) && demoISODate.test(state.goal.date)) fresh.goal = state.goal;
  return {state: fresh, previous};
}

function demoPlan(state) {
  const first = state.goal;
  const second = kyivDay.format(new Date()) > first.date;
  const secondDate = new Date(first.date + "T00:00:00Z");
  secondDate.setUTCDate(secondDate.getUTCDate() + 7);
  const date = second ? secondDate.toISOString().slice(0, 10) : first.date;
  const target = second ? first.target * 2 : first.target;
  const jobs = state.jobs.filter(job => !Object.hasOwn(job, "duplicateOf"));
  const applied = jobs.filter(job => job.applied && job.applied <= date)
    .sort((a, b) => a.applied.localeCompare(b.applied) || a.n - b.n);
  const submitted = new Set(applied.map(job => job.n));
  const ranked = jobs.filter(job => job.recommendation?.trim()).sort((a, b) =>
    Number(b.kind === "технічна") - Number(a.kind === "технічна") || a.n - b.n
  );
  const queue = jobs.filter(job => job.stage === "у черзі" && !job.result);
  const picks = applicationPicks(ranked.map(job => ({n: job.n, why: job.recommendation})), queue);
  const queued = picks.map(({job}) => job).slice(0, Math.max(0, target - submitted.size));
  const visible = new Set([...submitted, ...queued.map(job => job.n)]);
  const placed = new Set();
  const slots = Array.from({length: target}, (_, i) => {
    const n = first.slots[i];
    if (!visible.has(n) || placed.has(n)) return null;
    placed.add(n);
    return n;
  });
  const free = slots.flatMap((n, i) => n === null ? [i] : []);
  for (const {n} of queued) {
    if (free.length && !placed.has(n)) {
      slots[free.shift()] = n;
      placed.add(n);
    }
  }
  for (const {n} of applied) if (free.length && !placed.has(n)) slots[free.pop()] = n;
  first.slots = slots;
  return {picks: picks.map(({job, why}) => ({n: job.n, why})), goal: {date, target, slots}};
}

function renderDemo(state, previous, refresh = false) {
  const tree = demoPlan(state);
  saveDemoState(state, previous);
  const course = {title: "Системний дизайн", links: [{label: "Про приватний курс", url: "./architecture/"}]};
  const prep = [...state.prep, course];
  const current = JSON.stringify([state.jobs, prep, tree]);
  if (!refresh && current === ui.last) return;
  ui.last = current;
  render(state.jobs, [], prep, tree);
}

function withDemoState(action) {
  // Keep the read, mutation and commit together when different tabs write at the same time.
  return navigator.locks ? navigator.locks.request(demoStore, action) : action();
}

async function load(background = false, force = false) {
  if (typeof demoPreparation !== "function") {
    // A cached pre-v3 page did not request the new preparation catalogue.
    const url = new URL(location.href);
    if (!url.searchParams.has("demoVersion")) {
      url.searchParams.set("demoVersion", String(demoCatalogueVersion));
      location.replace(url);
    } else {
      document.getElementById("app").textContent = demoText("Не вдалося завантажити матеріали демо. Онови сторінку.");
    }
    return;
  }
  const canRefresh = () => force || (background ? treeCanRefresh() : !document.querySelector(".screening-dialog[open], .task-picker[open], .bird-picker[open]")
    && !document.activeElement?.closest("textarea, input:not([type=checkbox]):not([type=button]), select, [contenteditable=true]"));
  if (!canRefresh()) return;
  return withDemoState(() => {
    if (!canRefresh()) return;
    const {state, previous} = readDemoState();
    renderDemo(state, previous);
  });
}

function completeDemoTask(prep, items, payload, day) {
  if (typeof payload?.text !== "string") throw new Error("вкажи назву виконаної справи");
  const normalize = text => text.trim().replace(/\s+/g, " ");
  const text = normalize(payload.text);
  if (!text || [...text].length > 300) throw new Error("назва справи має містити від 1 до 300 символів");
  const name = text.toLowerCase();
  const matches = items.filter(item => [item.text, demoText(item.text)].some(value => normalize(value).toLowerCase() === name));
  if (matches.some(item => item.doneOn === day)) return;
  let item = matches.find(i => !i.done && (!i.startOn || i.startOn <= day));
  if (!item) {
    let section = prep.find(s => s.title === "Позапланові справи");
    if (!section) { section = {title: "Позапланові справи", items: []}; prep.push(section); }
    item = {id: "extra-" + crypto.randomUUID(), text, endOn: day};
    section.items.push(item);
  }
  Object.assign(item, {done: true, doneOn: day});
}

const demoKyivClock = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "Europe/Kyiv", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
});

function demoScreeningStart(local) {
  if (typeof local !== "string" || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(local)) {
    throw new Error("Вкажи дату та час у Києві.");
  }
  const wall = new Date(local + ":00Z");
  if (!Number.isFinite(+wall) || wall.toISOString().slice(0, 16) !== local || local.startsWith("0000")) {
    throw new Error("Перевір дату й час скринінгу.");
  }
  // Check the offsets on either side of the date to catch a repeated or skipped local hour.
  const localTime = ms => {
    const {year, month, day, hour, minute} = Object.fromEntries(demoKyivClock.formatToParts(ms).map(({type, value}) => [type, value]));
    return `${year.padStart(4, "0")}-${month}-${day}T${hour}:${minute}`;
  };
  const nearby = [-86400000, 86400000].map(delta => +wall + delta);
  const offsets = new Set(nearby.map(ms => Date.parse(localTime(ms) + ":00Z") - ms));
  const matching = [...offsets].filter(offset => localTime(+wall - offset) === local);
  if (matching.length !== 1) throw new Error("У Києві в цей час переводять годинник. Уточни годину зустрічі.");
  return new Date(+wall - matching[0]);
}

function demoScreeningSlot(slot) {
  if (!slot || typeof slot !== "object") throw new Error("Вкажи дату, час і тривалість зустрічі.");
  const {local, minutes} = slot;
  if (!Number.isInteger(minutes) || minutes < 5 || minutes > 240) throw new Error("Тривалість має бути від 5 до 240 хвилин.");
  demoScreeningStart(local);
  return {local, minutes};
}

function demoCalendarLink(job, slot = job.screening, title = "Скринінг") {
  if (!slot) return null;
  let start;
  try { start = demoScreeningStart(slot.local); } catch { return null; }
  const end = new Date(+start + slot.minutes * 60000);
  const stamp = date => date.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
  const escape = value => value.replaceAll("\\", "\\\\").replace(/\r\n|\r|\n/g, "\\n").replace(/[,;]/g, "\\$&");
  const encoder = new TextEncoder();
  const fold = line => {
    const chunks = [];
    let part = "", bytes = 0;
    for (const char of line) {
      const size = encoder.encode(char).length;
      if (bytes + size > 75) { chunks.push(part); part = " "; bytes = 1; }
      part += char;
      bytes += size;
    }
    return [...chunks, part].join("\r\n");
  };
  const summary = [demoText(title), demoText(job.company), demoText(job.role)].join(" · ");
  const uid = slot.eventId || `demo-${job.n}-screening`;
  const content = [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Tochka Rostu//Demo//EN", "BEGIN:VEVENT",
    `UID:${uid}@tochka-demo`, `DTSTAMP:${stamp(new Date())}`, `DTSTART:${stamp(start)}`, `DTEND:${stamp(end)}`,
    `SUMMARY:${escape(summary)}`, "END:VEVENT", "END:VCALENDAR", "",
  ].map(fold).join("\r\n");
  return el("a", {class: "pill", download: `tochka-${job.n}.ics`,
    href: "data:text/calendar;charset=utf-8," + encodeURIComponent(content), text: "Завантажити .ics"});
}

class DemoConflict extends Error {}

const demoRecord = value => !!value && typeof value === "object" && !Array.isArray(value);

function sameDemoRecord(a, b) {
  if (a === b) return true;
  return demoRecord(a) && demoRecord(b) && Object.keys(a).length === Object.keys(b).length
    && Object.entries(a).every(([key, value]) => Object.hasOwn(b, key) && sameDemoRecord(value, b[key]));
}

function editDemoJob(job, payload, at, day) {
  if (!demoRecord(payload)) throw new Error("потрібні дані картки");
  const {ifCurrent = {}, ifInterview = null, interview = null, ifScreening = null, screening = null, ...patch} = payload;
  const request = interview || (screening && {...screening, stage: "скринінг"});
  const fields = Object.entries(patch);
  const validFields = entries => entries.every(([key, value]) => demoEditFields.includes(key) && typeof value === "string");
  if ((!fields.length && !request) || !validFields(fields) || fields.some(([, value]) => [...value].length > 500)) {
    throw new Error(demoText("дозволені лише текстові поля: ") + demoEditFields.slice().sort().join(", "));
  }
  if (!demoRecord(ifCurrent) || !validFields(Object.entries(ifCurrent))) throw new Error("Некоректні попередні значення");
  if (!job) throw new Error("немає запису");
  if (Object.hasOwn(job, "duplicateOf")) throw new DemoConflict(demoMessage("Цю публікацію об’єднано з карткою №{0}.", "This posting was merged into card #{0}.", job.duplicateOf));
  const changes = Object.fromEntries(fields
    .filter(([key, value]) => (key !== "updated" || fields.length === 1) && (job[key] ?? "") !== value)
    .map(([key, value]) => [key, {from: job[key] ?? "", to: value}]));
  let field, oldMeeting, appointment;
  if (request) {
    if (!Object.hasOwn(INTERVIEWS, request.stage)) throw new Error("Обери етап співбесіди.");
    ({field} = INTERVIEWS[request.stage]);
    oldMeeting = job[field] || null;
    appointment = demoScreeningSlot(request);
  }
  const expectsMeeting = interview ? ifInterview : ifScreening;
  const currentMeeting = oldMeeting && !interview ? {local: oldMeeting.local, minutes: oldMeeting.minutes} : oldMeeting;
  if (Object.entries(ifCurrent).some(([key, value]) => (job[key] ?? "") !== value)
    || (appointment && !sameDemoRecord(currentMeeting, expectsMeeting))) {
    throw new DemoConflict("Картка вже змінилася. Перевір її поточний стан і повтори дію.");
  }
  if (appointment && !oldMeeting && (patch.stage ?? job.stage) !== request.stage) {
    throw new Error("Нову співбесіду можна запланувати для поточного етапу.");
  }
  const sameSlot = oldMeeting && appointment && oldMeeting.local === appointment.local && oldMeeting.minutes === appointment.minutes;
  if (!Object.keys(changes).length && (!appointment || sameSlot)) return;
  const {stage, result, applied, updated} = {...job, updated: day, ...patch};
  const results = ["", ...Object.keys(RESULT_KEY)];
  if (!STAGES.includes(stage)) throw new Error("Невідомий етап.");
  if (!results.includes(result)) throw new Error("Невідомий результат.");
  if (!demoISODate.test(updated)) throw new Error("updated має бути датою РРРР-ММ-ДД");
  if (stage === "у черзі" && (applied || !["", "закрита"].includes(result))) {
    throw new Error("поки у черзі, applied порожнє, а result порожній або «закрита»");
  }
  if (stage !== "у черзі" && (!demoISODate.test(applied) || !result)) {
    throw new Error("після подачі потрібні applied (РРРР-ММ-ДД) і result");
  }
  if (appointment && !sameSlot) {
    const label = slot => slot ? slot.local.replace("T", " ") + " · " + slot.minutes + " хв" : "";
    changes[`${field}Time`] = {from: label(oldMeeting), to: label(appointment)};
    job[field] = {...appointment, eventId: oldMeeting?.eventId || `demo-${job.n}-${field}`};
  }
  if (!job.applied && applied) job.resumeSent = true;
  if (!applied) delete job.resumeSent;
  Object.assign(job, patch, {updated});
  (job.history ||= []).push({at: at.toISOString(), changes});
}

function editDemoActivity(job, payload, day) {
  if (!job || Object.hasOwn(job, "duplicateOf")) throw new DemoConflict("Картку не знайдено.");
  const {activity, ifActivity = null} = payload || {};
  if (!demoRecord(activity) || !Object.keys(activity).every(key => ["id", "kind", "title", "state", "date", "meeting"].includes(key))) {
    throw new Error("Потрібні дані кроку відбору.");
  }
  const {id, kind, title, state, date, meeting} = activity;
  if (typeof id !== "string" || !/^[A-Za-z0-9_-]{1,64}$/.test(id)) throw new Error("Некоректний ідентифікатор кроку.");
  if (!Object.hasOwn(ACTIVITY_KINDS, kind) || !Object.hasOwn(ACTIVITY_STATES, state)) throw new Error("Обери тип і стан кроку.");
  if (typeof title !== "string" || !title.trim() || [...title.trim()].length > 180) {
    throw new Error("Назва кроку має містити від 1 до 180 символів.");
  }
  const midnight = new Date(date + "T00:00:00Z");
  if (typeof date !== "string" || (date && (!demoISODate.test(date) || !Number.isFinite(+midnight) || midnight.toISOString().slice(0, 10) !== date))
    || (!date && state !== "todo") || (state === "done" && date > day)) throw new Error("Перевір дату кроку.");
  const entries = job.hiringActivity || [];
  const index = entries.findIndex(item => item.id === id);
  const previous = entries[index] || null;
  const oldMeeting = previous?.meeting;
  const item = {id, kind, title: title.trim(), state, date};
  if (meeting) {
    if (kind !== "meeting" || state !== "scheduled") throw new Error("Перевір дані запланованої зустрічі.");
    const slot = demoScreeningSlot(meeting);
    if (slot.local.slice(0, 10) !== date) throw new Error("Дати кроку й зустрічі мають збігатися.");
    item.meeting = {...slot, eventId: oldMeeting?.eventId || `demo-${job.n}-${id}`};
  } else if (oldMeeting) {
    if (kind !== "meeting" || state === "todo" || (state === "scheduled" && date !== oldMeeting.local.slice(0, 10))) {
      throw new Error("Перевір дані запланованої зустрічі.");
    }
    item.meeting = oldMeeting;
  }
  if (sameDemoRecord(previous, item)) return;
  if (!sameDemoRecord(previous, ifActivity)) throw new DemoConflict("Крок уже змінився. Перевір його поточний стан і повтори дію.");
  if (index === -1) entries.push(item);
  else entries[index] = item;
  job.hiringActivity = entries;
  job.updated = day;
}

function addDemoDayTask(prep, payload, day) {
  const {id, text, topic} = payload || {};
  if (typeof text !== "string" || !text.trim() || [...text.trim()].length > 300) {
    throw new Error("Назва завдання має містити від 1 до 300 символів.");
  }
  if (typeof id !== "string" || !/^custom-[a-f0-9]{32}$/.test(id)) throw new Error("Некоректний ідентифікатор завдання.");
  if (!["existing", "new", "custom"].includes(topic?.mode)) throw new Error("Обери тему для завдання.");
  const customTitle = "Власні завдання";
  const title = topic.mode === "custom" ? customTitle : topic.title;
  const cleanText = text.trim();
  if (typeof title !== "string" || !title.trim() || [...title].length > 200) {
    throw new Error("Назва теми має містити від 1 до 200 символів.");
  }
  const sectionTitle = topic.mode === "new" ? title.trim() : title;
  const normalized = value => value.trim().toLocaleLowerCase("uk");
  if (topic.mode !== "custom" && [customTitle, demoEnglish(customTitle)].some(name => normalized(name) === normalized(sectionTitle))) {
    throw new Error("Обери «Власні завдання (без теми)» зі списку.");
  }
  const owner = prep.find(section => section.items?.some(item => item.id === id));
  if (owner) {
    if (owner.title === sectionTitle && owner.items.find(item => item.id === id).text === cleanText) return;
    throw new DemoConflict("Цей ідентифікатор уже належить іншому завданню.");
  }
  let section = prep.find(candidate => candidate.title === sectionTitle);
  if (topic.mode === "new" && prep.some(candidate => [candidate.title, demoEnglish(candidate.title)]
    .some(name => normalized(name) === normalized(sectionTitle)))) {
    throw new Error("Тема з такою назвою вже є. Обери її зі списку.");
  }
  if (!section) {
    if (topic.mode === "existing") throw new Error("Тему не знайдено. Обери іншу або створи нову.");
    section = {title: sectionTitle, items: []};
    prep.push(section);
  }
  (section.items ||= []).push({id, text: cleanText, done: false, startOn: day});
}

async function send(path, payload, focus = null, onError = null) {
  const error = await withDemoState(() => {
    try {
      const {state, previous} = readDemoState();
      const at = new Date(), day = kyivDay.format(at);
      if (path === "/api/day-completions" || path.startsWith("/api/prep/")) {
        const items = state.prep.flatMap(s => s.items || []);
        if (path === "/api/day-completions") {
          completeDemoTask(state.prep, items, payload, day);
        } else {
          const item = items.find(item => item.id === path.slice("/api/prep/".length));
          if (!item || typeof payload?.done !== "boolean") throw new Error("потрібен наявний пункт і done: true або false");
          if (item.done !== payload.done) {
            item.done = payload.done;
            if (item.done) item.doneOn = day;
            else delete item.doneOn;
          }
        }
      } else if (path === "/api/day-tasks") {
        addDemoDayTask(state.prep, payload, day);
      } else {
        const match = path.match(/^\/api\/jobs\/(\d+)(\/activity)?$/);
        if (!match) throw new Error("невідома дія");
        const job = state.jobs.find(job => job.n === Number(match[1]));
        if (match[2]) editDemoActivity(job, payload, day);
        else editDemoJob(job, payload, at, day);
      }
      ui.focus = focus;
      renderDemo(state, previous, true);
      return null;
    } catch (error) {
      return error;
    }
  });
  if (!error) return true;
  const stale = error instanceof DemoConflict;
  if (stale) await load(false, true);
  const message = demoText(error.message);
  if (onError) onError(message, stale);
  else alert(stale ? message : demoText("Не збережено: ") + message);
  return false;
}

function demoContact(job) {
  if (!job.inbound) return null;
  return el("section", {}, el("h3", {text: demoText("Перше звернення · ") + demoText(job.inbound.channel)}), el("p", {text: job.inbound.message}));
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
    const dialog = el("dialog", {class:"screening-dialog demo-description", "aria-label":demoText(job.company) + " · " + demoText(job.role)},
      el("header", {}, el("small", {text:demoText("Демовакансія · ") + demoText(job.company)}), close), el("h2", {text:job.role}), el("p", {text:job.about}),
      el("h3", {text:"Перша задача"}), el("p", {text:job.task}),
      el("h3", {text:"Як перевірять результат"}), el("p", {text:job.deliverable}),
      el("h3", {text:"На співбесіді"}), el("p", {text:job.interview}),
      el("h3", {text:"Що знадобиться"}), el("p", {text:job.requirement}),
      el("h3", {text:"Умови"}), el("p", {text:[demoText(job.terms), job.pay ? job.pay + demoText(" на місяць.") : demoText("Розмір оплати уточнюють."), demoText(job.benefits)].filter(Boolean).join(" ")}));
    close.onclick = () => dialog.close();
    dialog.onclose = () => { dialog.remove(); if (button.isConnected) button.focus(); };
    document.body.append(dialog);
    dialog.showModal();
  };
  return button;
}
