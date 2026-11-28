// All examples are fictional. Each browser keeps its own copy of the tracker.
const demoStore = "tochka-demo-v1-state";

function demoDate(offset) {
  const date = new Date(today);
  date.setDate(date.getDate() + offset);
  return [date.getFullYear(), pad(date.getMonth() + 1), pad(date.getDate())].join("-");
}

function newDemo() {
  const listings = [
    ["Листя Lab", "AI Automation Specialist", "Зібрати в n8n ранкове зведення замовлень для квіткових студій.", "Сервіс приймання замовлень для флористів.", "Досвід із вебхуками та перевіркою дублів.", 3, 3, "$1500–2000", "у черзі", "", "Підготувати приклад автоматизації звіту"],
    ["Тиха Хвиля", "AI Product Builder", "Створити помічника, який знаходить потрібний фрагмент аудіолекції.", "Бібліотека аудіокурсів для дорослих.", "Уміння порівняти результати двох способів пошуку.", 3, 2, "$1600–2200", "у черзі", "", "Додати приклад пошуку до портфоліо"],
    ["Коло Орбіт", "Integration Specialist", "Синхронізувати залишки книжок між складом та онлайн-крамницею.", "Платформа для незалежних книгарень.", "Робота з REST API та повторними запитами.", 3, 2, "$1400–1900", "у черзі", "", "Описати інтеграцію через API"],
    ["Мідна Лінія", "Product Operations Coordinator", "Узгодити календар релізів застосунку з підтримкою та дизайном.", "Застосунок для планування міських подорожей.", "Координація роботи трьох команд.", 1, 2, "$1100–1500", "у черзі", "", "Відкласти до наступного тижня"],
    ["Садометр", "Junior Data Analyst", "Побудувати звіт про сезонний попит на насіння у різних регіонах.", "Сервіс обліку для мережі садових центрів.", "SQL, групування даних та базові візуалізації.", 2, 2, "$1000–1400", "у черзі", "", "Уточнити формат роботи"],
    ["Бюро Папороті", "Workflow Designer", "Автоматизувати шлях заявки від форми до підтвердження у пошті.", "Система бронювання творчих просторів.", "Уміння тестувати інтеграції на прикладах.", 3, 3, "$1400–1800", "подано", "активна", "Перевірити відповідь у п’ятницю"],
    ["Срібна Слива", "AI Operations Specialist", "Знаходити повторювані запитання у зверненнях підтримки.", "Платформа для адміністраторів онлайн-шкіл.", "Побудова внутрішніх інструментів для підтримки.", 3, 3, "$1500–1900", "скринінг", "активна", "Підготувати питання про команду"],
    ["Атлас Барв", "Product Analyst", "Дослідити, де клієнти залишають процес бронювання.", "Каталог майстерень із записом на заняття.", "Аналіз подій і воронок продукту.", 2, 2, "$1300–1800", "технічний", "активна", "Показати власний звіт"],
    ["Ранкове Коло", "AI Tools Builder", "Зробити пошук у каталозі спорядження за описом мандрівки.", "Застосунок для прокату туристичного спорядження.", "Створення невеликих прототипів.", 3, 2, "$1600–2100", "фінал", "активна", "Обговорити умови оферу"],
    ["Крапля Світла", "Automation Engineer", "Автоматизувати повідомлення про готовність замовлення.", "Сервіс для майстерень освітлення.", "Налаштування автоматизацій і журналу помилок.", 3, 3, "$1500–2000", "фінал", "офер", "Перечитати умови пропозиції"],
    ["Стежка Форм", "Operations Analyst", "Підготувати огляд завантаження майстерень за тиждень.", "Мережа студій із власним сервісом бронювання.", "Побудова звітів за допомогою SQL.", 2, 2, "$1200–1600", "технічний", "відмова", "Занотувати фідбек"],
    ["Мох і Місто", "Junior CRM Specialist", "Перенести заявки до CRM та прибрати дублікати контактів.", "Сервіс підписки на кімнатні рослини.", "Робота з CRM і перевірками даних.", 2, 3, "$1000–1350", "у черзі", "закрита", "Закрито набір на роль"],
    ["Глиняний Дзвін", "Automation Builder", "Нагадувати про випал за розкладом печі.", "Сервіс бронювання печей для керамісток.", "Планування задач і перевірка повторних бронювань.", 3, 3, "$1500–1950", "у черзі", "", "Підготувати приклад обробки двох одночасних заявок"],
    ["Північна Полиця", "Data Operations Specialist", "Сигналізувати, якщо залишки на вітрині застаріли.", "Каталог невеликих книжкових складів.", "Перевірки якості даних і базовий SQL.", 2, 2, "$1300–1650", "у черзі", "", "Запитати про частоту оновлення залишків"],
    ["Вільний Кадр", "AI Workflow Specialist", "Розподіляти матеріали за етапами кіномонтажу.", "Спільний простір для невеликих кінокоманд.", "Автоматизації на вебхуках та ознайомлення з API.", 3, 2, "$1450–1800", "технічний", "активна", "Показати обробку повторної події на технічній зустрічі"],
    ["Вітрова Пошта", "Junior Product Analyst", "Знайти етап, на якому губляться заявки кур’єрів.", "Локальний сервіс велодоставки.", "Читання воронок і формулювання гіпотез.", 2, 2, "$1000–1450", "скринінг", "відмова", "Зберегти запитання зі скринінгу"]
  ];
  const jobs = listings.map(([company, role, task, about, requirement, fit, entry, pay, stage, result, next], i) => {
    const applied = stage === "у черзі" ? "" : demoDate(i === 5 ? 0 : -(i + 2));
    const updated = i === 5 || i < 3 ? todayISO : demoDate(-1);
    const remote = i % 3 !== 2;
    const terms = remote ? "Віддалено або гібрид у Києві." : "Гібрид у Києві, два дні в офісі.";
    const priority = i === 3 ? "C" : entry === 3 || i === 1 ? "A" : "B";
    const history = applied ? [{ at: applied + "T09:30:00+02:00", changes: { stage: { from: "у черзі", to: "подано" }, result: { from: "", to: "активна" } } }] : [];
    if (applied && stage !== "подано") history.push({ at: updated + "T10:00:00+02:00", changes: { stage: { from: "подано", to: stage } } });
    if (result && result !== "активна") history.push({ at: updated + "T11:00:00+02:00", changes: { result: { from: applied ? "активна" : "", to: result } } });
    return { n: i + 1, company, role, task, about, requirement, terms, priority, remote, stage, result, applied, updated, history, next,
      track: fit === 3 ? "AI" : "запасний", kind: i === 3 ? "менеджерська" : "технічна", focus: fit === 3,
      posted: demoDate(-i - 3), added: demoDate(applied ? -i - 2 : -1), firstSeen: demoDate(-i - 3),
      pay, payNote: "Приклад місячної вилки для цієї демовакансії.", fit: requirement,
      blocker: i === 1 ? "Потрібно показати прототип пошуку." : !remote ? "Потрібно бувати в офісі двічі на тиждень." : "",
      benefits: "Оплачувана відпустка й бюджет на навчання.", scores: { fit, entry, pay: i === 4 || i === 11 ? 1 : 2, growth: fit > 2 ? 3 : 2, solid: 2, benefits: 2, size: 1 },
      notes: i === 7 ? ["На технічній зустрічі попросять пояснити, як перевіряла дані перед побудовою звіту."] : [],
      ...(i === 6 ? { screening: { local: demoDate(1) + "T14:30", minutes: 30 } } : {})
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
  return {jobs, prep};
}

let demoState;
function readDemoState() {
  try {
    const state = JSON.parse(localStorage.getItem(demoStore));
    if (Array.isArray(state?.jobs) && Array.isArray(state.prep)) return state;
  } catch {}
  return demoState || newDemo();
}

function demoPlan() {
  const picks = [1,2,3].map(n => ({ n, why: demoState.jobs.find(j => j.n === n).task }));
  const slots = [...new Set([...picks.map(p => p.n), ...demoState.jobs.filter(j => j.applied).map(j => j.n)])];
  while (slots.length < 15) slots.push(null);
  return {picks, goal: { date: demoDate(7), target: slots.length, slots }};
}

function renderDemo() {
  const done = courseChecklist.dates();
  const course = {
    title: "Системний дизайн",
    note: "Десять уроків із практикою та фінальним тестом. У саду курс відкривається натисканням на березу, а черв’ячок веде до вправи про права доступу.",
    items: courseChecklist.lessons.map(([id, title]) => ({
      id: "course-" + id, courseLesson: id, text: title, done: !!done[id], doneOn: done[id] || ""
    })),
    links: [{label:"Відкрити курс",url:"./architecture/"}, {label:"Врятувати корінці",url:"./architecture/#release/practice"}]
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
  } else if (path.startsWith("prep/course-")) {
    courseChecklist.set(path.slice("prep/course-".length), payload.done);
  } else if (path.startsWith("prep/course-")) {
    courseChecklist.set(path.slice("prep/course-".length), payload.done);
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
  try { localStorage.setItem(demoStore, JSON.stringify(demoState)); } catch {}
  ui.focus = focus;
  renderDemo();
  return true;
}

function demoDescription(job) {
  const button = el("button", { class:"pill", type:"button", text:"Опис вакансії" });
  button.onclick = () => {
    const close = el("button", {class:"pill", type:"button", autofocus:"", text:"Закрити"});
    const dialog = el("dialog", {class:"screening-dialog demo-description", "aria-label":job.role},
      el("small", {text:"Демовакансія · " + job.company}), el("h2", {text:job.role}), el("p", {text:job.about}),
      el("h3", {text:"Завдання"}), el("p", {text:job.task}),
      el("h3", {text:"Що знадобиться"}), el("p", {text:job.requirement}),
      el("h3", {text:"Умови"}), el("p", {text:job.terms + " " + job.pay + " на місяць. " + job.benefits}), close);
    close.onclick = () => dialog.close();
    dialog.onclose = () => { dialog.remove(); if (button.isConnected) button.focus(); };
    document.body.append(dialog);
    dialog.showModal();
  };
  return button;
}
