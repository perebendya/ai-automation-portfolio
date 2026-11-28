'use strict';

const reading = document.getElementById('reading');
const syllabus = document.getElementById('syllabus');
const menuButton = document.getElementById('menu-toggle');
const storageKey = 'tochka-demo-architecture-course.v1';
const finalTest = {id: 'final-test', title: 'Фінальний тест'};
const groupNames = new Map([
  ['architecture', 'Задача та вимоги'],
  ['boundaries', 'Компоненти, дані й взаємодія'],
  ['reliability', 'Збої, випуск і навантаження'],
  ['ai-boundary', 'ШІ та захист рішення']
]);
let lessons = [];
let examQuestions = [];
let current;
let state = readProgress();
let completedLessons = new Set(state.done);
let checklistReady = false;
let savingCompletion = false;
let refreshAfterSave = false;
let progressVersion = 0;
let storageFailed = false;

function readProgress() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || '{}');
    if (saved && typeof saved === 'object') return {
      last: typeof saved.last === 'string' ? saved.last : '',
      done: Array.isArray(saved.done) ? saved.done.filter(id => typeof id === 'string') : [],
      answers: saved.answers && typeof saved.answers === 'object' && !Array.isArray(saved.answers) ? saved.answers : {}
    };
  } catch { /* Browser storage may be unavailable. */ }
  return { last: '', done: [], answers: {} };
}
function saveProgress(edit) {
  const next = storageFailed ? state : readProgress();
  edit(next);
  state = next;
  try { localStorage.setItem(storageKey, JSON.stringify(next)); }
  catch {
    if (!storageFailed) {
      const warning = element('p', 'storage-warning', 'Браузер вимкнув збереження. Прогрес доступний до закриття сторінки.');
      document.querySelector('.sidebar').append(warning);
    }
    storageFailed = true;
  }
}
function element(tag, css, text) {
  const node = document.createElement(tag);
  if (css) node.className = css;
  if (text !== undefined) node.textContent = text;
  return node;
}
function button(text, css) {
  const b = element('button', css, text);
  b.type = 'button';
  return b;
}
function lessonLink(text, css, lesson) {
  const a = element('a', css, text);
  a.href = '#' + lesson.id;
  return a;
}
function setMenu(open) {
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.textContent = open ? 'Сховати уроки' : 'Показати уроки';
  syllabus.classList.toggle('open', open);
}
menuButton.addEventListener('click', () => setMenu(menuButton.getAttribute('aria-expanded') === 'false'));
function lessonNumber(index) { return String(index + 1).padStart(2, '0'); }
function navigation() {
  syllabus.replaceChildren();
  lessons.forEach((lesson, index) => {
    if (groupNames.has(lesson.id)) syllabus.append(element('p', 'nav-group', groupNames.get(lesson.id)));
    const done = completedLessons.has(lesson.id);
    const a = lessonLink('', 'lesson-link' + (done ? ' done' : ''), lesson);
    const num = element('span', 'lesson-num', done ? '✓' : lessonNumber(index));
    num.setAttribute('aria-hidden', 'true');
    a.setAttribute('aria-label', 'Урок ' + (index + 1) + '. ' + lesson.title + (done ? '. Пройдено' : ''));
    if (current.id === lesson.id) a.setAttribute('aria-current', 'page');
    a.append(num, element('span', '', lesson.title));
    syllabus.append(a);
  });
  const examLink = lessonLink(finalTest.title, 'lesson-link exam-link', finalTest);
  if (current === finalTest) examLink.setAttribute('aria-current', 'page');
  syllabus.append(examLink);
  const count = lessons.filter(lesson => completedLessons.has(lesson.id)).length;
  const progress = document.getElementById('progress');
  progress.max = lessons.length;
  progress.value = count;
  document.getElementById('progress-text').textContent = count + ' / ' + lessons.length;
}
function makeTable(model) {
  const table = element('table', 'data-example');
  table.createCaption().textContent = model.caption;
  const header = table.createTHead().insertRow();
  model.columns.forEach(label => {
    const cell = element('th', '', label);
    cell.scope = 'col';
    header.append(cell);
  });
  const body = table.createTBody();
  model.rows.forEach(values => {
    const row = body.insertRow();
    values.forEach(value => { row.insertCell().textContent = value; });
  });
  return table;
}

function makeMap(model) {
  const figure = element('figure', 'map');
  const steps = element('ol');
  model.steps.forEach(step => steps.append(element('li', '', step)));
  figure.append(element('p', 'map-title', model.title), steps, element('figcaption', '', model.caption));
  return figure;
}

const labs = {
  architecture: {
    title:'Що побачить людина в чаті?',
    intro:'Повідомлення вже збережено. Сервіс сповіщень тимчасово недоступний. Зміни момент, коли чат підтверджує надсилання.',
    choices:[
      ['Після доставки пуша','Людина все ще чекає','Навіть збережене повідомлення виглядає ненадісланим. Повторний клік може стати другою спробою надіслати той самий текст.'],
      ['Після збереження','Повідомлення видно в чаті','Чат може одразу підтвердити збереження. Для пуша потрібні окремий облік доставки та відновлення після збою.']
    ]
  },
  requirements: {
    title:'Як інтервал впливає на ліміт?',
    intro:'Уявне джерело дозволяє 120 запитів на добу. Бот працює цілодобово й витрачає один запит за перевірку.',
    choices:[
      ['Кожні 5 хв','288 запитів за добу','24 × 60 ÷ 5 = 288. Добовий ліміт вичерпається приблизно за 10 годин без урахування повторів.'],
      ['Кожні 15 хв','96 запитів за добу','24 × 60 ÷ 15 = 96. Є запас у 24 запити, але нове оголошення може чекати майже 15 хвилин ще до обробки.'],
      ['Щогодини','24 запити за добу','Запас великий. Для ранкової добірки це може бути прийнятно, для обіцянки надіслати за п’ять хвилин — ні.']
    ]
  },
  release: {
    title:'Що може змінити нагадувач?',
    intro:'Нагадувач має прочитати час зустрічі. Через помилку він також пробує пересунути її на годину. Обери, які права календар надає нагадувачу.',
    choices:[
      ['Читати й редагувати','Зустріч зсунулася на годину','Календар дозволяє запис. Помилка в нагадувачі змінила розклад усіх учасниць зустрічі. Вразливість тут — зайве право редагування.'],
      ['Лише читати','Зустріч лишилася на місці','Календар відхилив зміну часу. Нагадувач усе ще може прочитати розклад і підготувати лист. Так працює принцип найменших привілеїв.']
    ]
  },
  scale: {
    title:'Скільки коштуватимуть 20 робочих днів збору?',
    intro:'30 рекрутерок мають по 100 профілів у списку. Серед них 600 різних. Одне читання профілю коштує 1 цент. Обери, як часто платити за оновлення.',
    choices:[
      ['Окремо для кожної','600 доларів за 20 днів','30 списків × 100 профілів × 20 днів = 60 000 читань. Перетини списків оплачуються повторно.'],
      ['Спільно щоранку','120 доларів за 20 днів','600 профілів × 20 днів = 12 000 читань. Із бюджету у 150 доларів залишиться 30. Зміни після збору будуть видимі наступного робочого ранку.'],
      ['Спільно двічі на день','240 доларів за 20 днів','600 профілів × 2 оновлення × 20 днів = 24 000 читань. Друге оновлення скоротить очікування, але перевищить бюджет на 90 доларів.']
    ]
  },
  'ai-boundary': {
    title:'Скільки коштує одне рішення?',
    intro:'Умовна ціна аналізу одного коментаря — 0,02 долара. Є 1 000 коментарів, просте правило впевнено обробляє 700 з них.',
    choices:[
      ['Усі через модель','20 доларів за запуск','1 000 × 0,02. Усі приклади проходять один шлях. Якість перевіряється на заздалегідь розібраній вибірці.'],
      ['Через модель лише складні','6 доларів за запуск','300 × 0,02. Економія становить 14 доларів. Потрібно окремо перевіряти, чи правило справді відбирає прості випадки без критичних помилок.']
    ]
  }
};
function experiment(lab) {
  const box = element('section','lab'), switches = element('div','switches'), output = element('div','lab-result');
  output.setAttribute('aria-live','polite');
  const buttons = lab.choices.map(([name]) => button(name));
  function select(i) {
    buttons.forEach((b, k) => b.setAttribute('aria-pressed',String(k === i)));
    output.replaceChildren(element('strong','',lab.choices[i][1]), element('p','',lab.choices[i][2]));
  }
  buttons.forEach((b,i) => b.addEventListener('click',() => select(i)));
  switches.append(...buttons);
  select(0);
  box.append(element('p','group-title','Зміни умову'),element('h2','',lab.title),element('p','',lab.intro),switches,output);
  return box;
}
function disclosure(label, explanation) {
  const details = element('details', 'case-disclosure');
  details.append(element('summary', '', label), element('p', '', explanation));
  return details;
}

function decisionCase(study) {
  const section = element('section', 'case-study');
  section.id = 'decision-case';
  section.tabIndex = -1;
  const title = element('h2', '', study.title);
  title.id = 'case-title';
  section.setAttribute('aria-labelledby', title.id);
  section.append(element('p', 'group-title', 'Розбір рішення'), title,
    element('p', 'case-setup', study.setup), element('p', 'case-prompt', study.prompt));

  const comparison = element('div', 'case-options');
  study.options.forEach(option => comparison.append(disclosure(option.label, option.reason)));
  section.append(comparison);

  const change = element('div', 'case-change');
  change.append(element('h3', '', 'Умова змінилася'), element('p', '', study.twist.condition));
  const reasoning = disclosure('Звірити міркування', study.twist.consequence);
  if (study.debrief) reasoning.append(element('p', 'case-debrief', study.debrief));
  change.append(reasoning);
  section.append(change);
  return section;
}

function examAttempt(progress = state) {
  return progress.answers[finalTest.id] || {};
}

function hasExamAnswer(question, answers) {
  const choice = answers?.[question.id];
  return Number.isInteger(choice) && Boolean(question.options[choice]);
}

function examComplete(attempt) {
  return attempt.submitted === true && examQuestions.every(q => hasExamAnswer(q, attempt.choices));
}

function examResults(answers) {
  const results = element('section', 'quiz exam-results');
  const missed = examQuestions.filter(q => answers[q.id] !== q.correct);
  results.append(element('h2', '', 'Твій результат — ' + (examQuestions.length - missed.length) + ' із ' + examQuestions.length));
  results.append(element('p', 'quiz-note', missed.length
    ? 'Помилки розгорнуто. Біля кожної є пояснення та посилання на відповідний урок.'
    : 'Усі рішення правильні. Можеш відкрити пояснення до будь-якого запитання.'));
  examQuestions.forEach((q, i) => {
    const selected = answers[q.id];
    const right = selected === q.correct;
    const review = element('details', 'case-disclosure exam-review');
    review.open = !right;
    review.append(element('summary', '', (i + 1) + '. ' + q.title + (right ? ' · правильно' : ' · помилка')),
      element('p', '', q.question),
      element('p', '', 'Твоя відповідь — ' + q.options[selected].text),
      element('p', 'reason', q.options[selected].feedback));
    if (!right) {
      review.append(element('p', '', 'Правильна відповідь — ' + q.options[q.correct].text),
        element('p', 'reason', q.options[q.correct].feedback));
      const link = lessonLink('Повторити урок «' + q.lesson.title + '»', '', q.lesson);
      review.append(link);
    }
    results.append(review);
  });
  const again = button('Пройти ще раз', 'secondary');
  again.addEventListener('click', () => {
    saveProgress(s => { delete s.answers[finalTest.id]; });
    showFinalTest(true);
  });
  results.append(again);
  return results;
}

function examQuestion(attempt) {
  // A submitted attempt from a shorter exam resumes at the first unanswered question.
  const position = attempt.submitted ? examQuestions.findIndex(q => !hasExamAnswer(q, attempt.choices)) : attempt.index;
  const index = Number.isInteger(position) && examQuestions[position] ? position : 0;
  const q = examQuestions[index];
  const form = element('form', 'quiz exam-paper');
  form.noValidate = true;
  const validation = element('p', 'feedback');
  validation.setAttribute('role', 'status');
  const group = element('fieldset');
  const legend = element('legend', '', q.title);
  const counter = element('p', 'group-title', 'Запитання ' + (index + 1) + ' із ' + examQuestions.length);
  const scenario = element('p', 'exam-scenario', q.question);
  scenario.id = 'exam-scenario';
  group.setAttribute('aria-describedby', scenario.id);
  group.append(legend, scenario);
  const options = element('div', 'choices');
  q.options.forEach((option, k) => {
    const label = element('label', 'choice');
    const radio = element('input');
    radio.type = 'radio';
    radio.name = 'exam-answer';
    radio.value = String(k);
    radio.required = true;
    radio.checked = attempt.choices?.[q.id] === k;
    radio.addEventListener('change', () => {
      validation.textContent = '';
      saveProgress(s => {
        const latest = examAttempt(s);
        if (examComplete(latest)) return;
        s.answers[finalTest.id] = {index, choices: {...latest.choices, [q.id]: k}};
      });
    });
    label.append(radio, element('span', '', option.text));
    options.append(label);
  });
  group.append(options, validation);
  function advance(position, submitted = false) {
    saveProgress(s => {
      const latest = examAttempt(s);
      if (examComplete(latest)) return;
      const next = {choices: latest.choices, index: position};
      if (submitted) {
        const missing = examQuestions.findIndex(question => !hasExamAnswer(question, next.choices));
        if (missing < 0) next.submitted = true;
        else next.index = missing;
      }
      s.answers[finalTest.id] = next;
    });
    showFinalTest(true);
  }
  const controls = element('div', 'exam-controls');
  if (index > 0) {
    const previous = button('Назад', 'secondary');
    previous.addEventListener('click', () => advance(index - 1));
    controls.append(previous);
  }
  const last = index === examQuestions.length - 1;
  const next = button(last ? 'Перевірити відповіді' : 'Далі', 'next');
  next.type = 'submit';
  form.addEventListener('submit', event => {
    event.preventDefault();
    if (!form.querySelector('input:checked')) {
      validation.textContent = 'Обери одну відповідь, щоб продовжити.';
      options.querySelector('input').focus();
      return;
    }
    advance(last ? index : index + 1, last);
  });
  controls.append(next);
  form.append(counter, group, controls);
  return form;
}

function showFinalTest(focus = false) {
  const attempt = examAttempt();
  const submitted = examComplete(attempt);
  const page = element('div', 'exam-page'), intro = element('header', 'exam-heading');
  intro.append(element('h1', '', finalTest.title));
  if (!submitted) {
    intro.append(element('p', '', 'Ти проєктуєш «Добірку» для рекрутерки Марти, а у фіналі захищаєш рішення для звіту зі Slack. Обери одне рішення в кожній ситуації. Кожна правильна відповідь дає один бал. Пояснення відкриються наприкінці.'));
    if (attempt.submitted) {
      const previous = examQuestions.filter(q => hasExamAnswer(q, attempt.choices));
      const score = previous.filter(q => attempt.choices[q.id] === q.correct).length;
      intro.append(element('p', 'quiz-note', 'Попередній результат — ' + score + ' із ' + previous.length + '. Відповіді збережено. Продовжуй з нових задач.'));
    }
  }
  page.append(intro, submitted ? examResults(attempt.choices) : examQuestion(attempt));
  reading.replaceChildren(page);
  if (focus) {
    const heading = page.querySelector('legend, .exam-results h2');
    heading.tabIndex = -1;
    heading.focus({preventScroll: true});
    page.scrollIntoView({block: 'start'});
  }
}

function syncQuestion(question, i, choices, feedback) {
  const selected = state.answers[current.id]?.[i];
  choices.forEach((b, k) => {
    b.setAttribute('aria-pressed',String(selected === k));
    b.classList.toggle('right', selected === k && k === question.correct);
  });
  const option = question.options[selected];
  feedback.classList.toggle('right',selected === question.correct);
  feedback.textContent = option ? (selected === question.correct ? 'Влучно. ' : 'Розбір. ') + option.feedback.replace(/^Так\.\s*/, '') : '';
}
function quiz(lesson) {
  const box = element('section','quiz');
  box.append(element('p','group-title','Самоперевірка'),element('h2','','Яке рішення обереш?'),
             element('p','quiz-note','Обери відповідь, щоб побачити наслідок. Можна перевірити кожен варіант.'));
  lesson.quiz.forEach((q,i) => {
    const group = element('div','question'), heading = element('h3','',q.question), options = element('div','choices'), feedback = element('p','feedback');
    heading.id = 'question-' + i;
    group.setAttribute('role','group'); group.setAttribute('aria-labelledby',heading.id);
    feedback.setAttribute('role','status');
    const choices = q.options.map((option,k) => {
      const b = button('','choice'), dot = element('span','indicator');
      dot.setAttribute('aria-hidden','true'); b.append(dot,element('span','',option.text));
      b.addEventListener('click',() => {
        saveProgress(s => {
          const answers = Array.isArray(s.answers[lesson.id]) ? [...s.answers[lesson.id]] : [];
          answers[i] = k; s.answers[lesson.id] = answers;
        });
        syncQuestion(q,i,choices,feedback);
      });
      return b;
    });
    options.append(...choices); syncQuestion(q,i,choices,feedback);
    group.append(heading,options,feedback); box.append(group);
  });
  return box;
}
const draftPrefix = 'tochka-demo-architecture-workshop.';
const sessionDrafts = new Map();
function draftEditor(lesson) {
  const box = element('div', 'draft-editor');
  const label = element('label', '', 'Твоя відповідь');
  const input = element('textarea');
  const note = element('small', 'draft-note', 'Чернетка зберігається в цьому браузері.');
  const key = draftPrefix + lesson.id;
  label.htmlFor = input.id = 'workshop-draft';
  input.setAttribute('aria-describedby', 'draft-note');
  note.id = 'draft-note';
  input.rows = lesson.id === 'decision' ? 6 : 3;
  input.placeholder = lesson.workshop.prompt;
  input.value = sessionDrafts.get(key) || '';
  try {
    if (!sessionDrafts.has(key)) input.value = localStorage.getItem(key) || '';
  } catch { note.textContent = 'Чернетка доступна, поки відкрита ця вкладка.'; }
  input.addEventListener('input', () => {
    sessionDrafts.set(key, input.value);
    try {
      if (input.value) localStorage.setItem(key, input.value);
      else localStorage.removeItem(key);
      sessionDrafts.delete(key);
    } catch { note.textContent = 'Чернетка доступна, поки відкрита ця вкладка.'; }
  });
  box.append(label, input, note);
  return box;
}

function animationNote(animation) {
  const note = element('div', 'animation-note');
  const link = element('a', '', animation.title);
  link.href = animation.url;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  note.append(element('small', '', 'Анімація · Designed to Scale'), link, element('p', '', animation.guide));
  return note;
}

function workshop(lesson, index) {
  const data = lesson.workshop;
  const section = element('section', 'workshop');
  section.id = 'workshop';
  section.tabIndex = -1;
  const heading = element('h2', '', data.title);
  heading.id = 'workshop-title';
  section.setAttribute('aria-labelledby', heading.id);
  section.append(element('p', 'group-title', 'Практикум · щотижневий звіт'), heading,
    element('p', '', data.context), element('p', '', data.principle));

  const figure = element('figure', 'work-figure');
  const template = document.getElementById('figure-' + lesson.id);
  figure.append(template.content.cloneNode(true), element('figcaption', '', data.caption));
  section.append(figure);
  if (data.animation) section.append(animationNote(data.animation));
  section.append(element('h3', '', 'Спробуй самостійно'), element('p', '', data.task), draftEditor(lesson));

  const review = element('details', 'case-disclosure');
  review.append(element('summary', '', 'Звірити з прикладом відповіді'));
  data.solution.forEach(paragraph => review.append(element('p', '', paragraph)));
  const criteria = element('ul', 'work-checks');
  data.checks.forEach(criterion => criteria.append(element('li', '', criterion)));
  review.append(element('h3', '', 'Перевір себе'), criteria);
  section.append(review, sources(lesson.sources.filter(source => source.guide), 'Читання до вправи'));
  if (index + 1 < lessons.length) {
    const next = element('a', 'work-next', 'Наступна вправа →');
    next.href = '#' + lessons[index + 1].id + '/workshop';
    section.append(next);
  } else {
    section.append(lessonLink('Перейти до фінального тесту →', 'work-next', finalTest));
  }
  return section;
}

function sources(references, title) {
  const details = element('details','refs'), list = element('ul','reference-links');
  details.append(element('summary','',title));
  references.forEach(s => {
    const li = element('li'), a = element('a','',s.title);
    a.href = s.url; a.target = '_blank'; a.rel = 'noopener noreferrer';
    li.append(a,element('small','',s.lang));
    if (s.guide) li.append(element('p', 'reading-guide', s.guide));
    list.append(li);
  });
  details.append(list); return details;
}
function syncCompletion(b) {
  const done = completedLessons.has(current.id);
  b.disabled = !checklistReady || savingCompletion;
  b.setAttribute('aria-pressed', String(done));
  b.textContent = done ? '✓ Урок пройдено' : 'Позначити пройденим';
}
function showCompletion() {
  if (!current) return;
  navigation();
  const complete = reading.querySelector('.complete');
  if (complete) syncCompletion(complete);
  const summary = document.getElementById('course-summary');
  if (summary) summary.hidden = !lessons.every(l => completedLessons.has(l.id));
}
async function syncChecklist(change) {
  if (savingCompletion) {
    if (!change) refreshAfterSave = true;
    return;
  }
  const version = ++progressVersion;
  if (change) {
    savingCompletion = true;
    showCompletion();
  }
  try {
    const done = change ? await courseChecklist.set(change.lesson, change.done) : await courseChecklist.read();
    if (version !== progressVersion) return;
    completedLessons = new Set(done);
    checklistReady = true;
    document.getElementById('checklist-error').hidden = true;
    if (change) {
      document.getElementById('notice').textContent = 'У підготовці пройдено ' + done.length + ' із ' + lessons.length + ' уроків.';
    }
  } catch {
    if (version !== progressVersion) return;
    checklistReady = false;
    document.getElementById('checklist-error').hidden = false;
    document.getElementById('notice').textContent = 'Перевір з’єднання з трекером і повтори спробу.';
  } finally {
    if (version === progressVersion) {
      savingCompletion = false;
      showCompletion();
      if (refreshAfterSave) {
        refreshAfterSave = false;
        syncChecklist();
      }
    }
  }
}
document.getElementById('retry-checklist').addEventListener('click', () => syncChecklist());
window.addEventListener('pageshow', () => syncChecklist());
function rememberCourseLocation() {
  if (current && !document.hidden) saveProgress(s => { s.last = location.hash.slice(1); });
}
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) {
    rememberCourseLocation();
    syncChecklist();
  }
});
function footer(lesson, index) {
  const foot = element('footer','lesson-foot'), move = element('div','move');
  const b = button('','complete'); syncCompletion(b);
  b.addEventListener('click', () => syncChecklist({lesson: lesson.id, done: !completedLessons.has(lesson.id)}));
  if (index > 0) move.append(lessonLink('Попередній урок','secondary',lessons[index-1]));
  if (index < lessons.length - 1) move.append(lessonLink('Наступний урок','next',lessons[index+1]));
  else move.append(lessonLink('Фінальний тест','next',finalTest));
  foot.append(b,move);
  return foot;
}
function showLesson(focus = false) {
  const fragment = location.hash.slice(1) || state.last;
  const id = fragment.split('/')[0];
  current = id === finalTest.id ? finalTest : lessons.find(l => l.id === id) || lessons[0];
  const openPractice = fragment === current.id + '/practice' && Boolean(labs[current.id]);
  const openWorkshop = fragment === current.id + '/workshop' && Boolean(current.workshop);
  const route = openPractice || openWorkshop ? fragment : current.id;
  if (location.hash !== '#' + route) history.replaceState(null, '', '#' + route);
  rememberCourseLocation();
  const index = lessons.indexOf(current);
  document.title = current.title + ' · Системний дизайн';
  navigation(); setMenu(false);
  if (current === finalTest) {
    showFinalTest(focus);
    return;
  }
  const hero = element('header','hero'), intro = element('div');
  intro.append(element('p','meta','Урок ' + lessonNumber(index) + ' / ' + String(lessons.length).padStart(2,'0')),
    element('h1','',current.title),element('p','goal',current.goal));
  if (current.workshop) {
    const jump = element('a', 'case-jump', 'До практикуму зі звітом');
    jump.href = '#' + current.id + '/workshop';
    jump.addEventListener('click', event => {
      if (location.hash !== jump.hash) return;
      event.preventDefault();
      const section = document.getElementById('workshop');
      section.focus({preventScroll:true});
      section.scrollIntoView({block:'start'});
    });
    intro.append(jump);
  }
  if (current.caseStudy) {
    const jump = button('Перейти до розбору', 'case-jump');
    jump.addEventListener('click', () => {
      const section = document.getElementById('decision-case');
      section.focus({preventScroll: true});
      section.scrollIntoView({block: 'start'});
    });
    intro.append(jump);
  }
  hero.append(intro,makeMap(current.example));
  const body = element('div','study');
  current.sections.forEach(section => {
    const block = element('section','lesson-section');
    block.append(element('h2','',section.title));
    section.text.split(/\n\s*\n/).forEach(p => block.append(element('p','',p)));
    if (section.table) block.append(makeTable(section.table), element('p', '', section.afterTable));
    if (section.example) block.append(makeMap(section.example));
    if (section.animation) block.append(animationNote(section.animation));
    if (section.reading) block.append(sources([section.reading], 'Читання англійською'));
    body.append(block);
    if (section.practice && labs[current.id]) body.append(experiment(labs[current.id]));
  });
  if (current.workshop) body.append(workshop(current, index));
  if (current.caseStudy) body.append(decisionCase(current.caseStudy));
  body.append(quiz(current),sources(current.sources.filter(source => !source.guide), 'Джерела уроку'),footer(current,index));
  const summary = element('p','course-summary','Курс пройдено. Усі уроки й розбори доступні для повторення.');
  summary.id = 'course-summary'; summary.hidden = !lessons.every(l => completedLessons.has(l.id));
  body.append(summary);
  reading.replaceChildren(hero,body);
  if (openWorkshop) {
    const section = body.querySelector('.workshop');
    section.focus({preventScroll:true});
    section.scrollIntoView({block:'start'});
  } else if (openPractice) {
    const lab = body.querySelector('.lab');
    lab.tabIndex = -1;
    lab.setAttribute('aria-label', labs[current.id].title);
    lab.focus({preventScroll:true});
    lab.scrollIntoView({block:'center'});
  } else if (focus) { reading.focus({preventScroll:true}); window.scrollTo(0,0); }
}
window.addEventListener('hashchange',() => { if (lessons.length) showLesson(true); });
window.addEventListener('storage', e => {
  if (current && (e.key === draftPrefix + current.id || e.key === null)) {
    const draft = document.getElementById('workshop-draft');
    if (draft && !sessionDrafts.has(draftPrefix + current.id)) draft.value = e.newValue || '';
  }
  if (e.key === courseChecklist.changeKey || e.key === null) syncChecklist();
  if ((e.key !== storageKey && e.key !== null) || !current) return;
  const previousExam = examAttempt();
  state = readProgress(); navigation();
  if (current === finalTest) {
    if (JSON.stringify(previousExam) !== JSON.stringify(examAttempt())) showFinalTest();
    return;
  }
  const complete = reading.querySelector('.complete');
  if (complete) syncCompletion(complete);
  reading.querySelectorAll('.question').forEach((group,i) => {
    syncQuestion(current.quiz[i],i,[...group.querySelectorAll('.choice')],group.querySelector('.feedback'));
  });
  document.getElementById('course-summary').hidden = !lessons.every(l => completedLessons.has(l.id));
});
async function start() {
  try {
    const response = await fetch('./lessons.json');
    if (!response.ok) throw new Error('Курс недоступний');
    lessons = await response.json();
    if (!lessons.length) throw new Error('Порожня програма');
    // Keep the original question IDs and positions for saved answers and unfinished attempts.
    examQuestions = lessons.map(lesson => ({...lesson.finalQuestion, id: lesson.id, lesson}))
      .concat(lessons.flatMap(lesson => (lesson.additionalFinalQuestions || []).map(q => ({...q, lesson}))));
    showLesson();
  } catch {
    reading.replaceChildren(element('h1','','Не вдалося відкрити курс'),element('p','','Перевір з’єднання з інтернетом і онови сторінку.'));
  }
}
start();
document.querySelector('.skip').addEventListener('click', e => {
  e.preventDefault(); reading.focus(); reading.scrollIntoView({block:'start'});
});
syllabus.addEventListener('click', e => {
  const link = e.target.closest('a[aria-current="page"]');
  if (link && link.hash === location.hash) { e.preventDefault(); setMenu(false); reading.focus({preventScroll:true}); window.scrollTo(0,0); }
});
