const GROWTH_TYPES = [3, 4, 5, 6, 7, "unknown"];
const stageName = stage => capitalize(demoText(stage));
const stepLabel = count => demoIsEnglish() ? `${count} ${count === 1 ? "step" : "steps"}`
  : `${count} ${plural(count, "крок", "кроки", "кроків")}`;

function growthPlant(paths) {
  const top = paths.filter(path => path.job.applied).reduce((best, path) => !best || path.growth > best.growth ? path : best, null);
  const art = applicationPlant(top?.growth || 0, top?.job.result || "", 0);
  art.classList.add("growth-art");
  if (!top?.growth || top.growth === 1) art.setAttribute("viewBox", "37 74 106 63");
  return el("figure", { class: "growth" }, el("figcaption", {},
    el("span", { class: "stage-caption", text: "Найдальший крок" }),
    el("strong", { text: top?.completed.at(-1) || "Ще немає подач" })), art);
}

function milestoneKind(title) {
  const text = title.toLowerCase();
  if (/анкет|опитувальник/.test(text)) return "form";
  if (/тестове|практичне завдання|аналітичний тест/.test(text)) return "test";
  if (/фінал|співзасновник/.test(text)) return "фінал";
  if (/технічн|техлід/.test(text)) return "технічний";
  if (/скринінг|рекрутер|коротк[ае] (знайомство|співбесіда)/.test(text)) return "скринінг";
  if (/зустріч|дзвінок|співбесід|розмов/.test(text)) return "meeting";
  return "";
}

// Same ground line and drawing scale at every milestone, from a single seed to a flowering tree.
const bloomTones = ["#F2A791", "#F1C978", "#B7D8E8", "#F4B7C5", "#F4D9AA"];
function applicationPlant(level, result, variety) {
  const form = result === "офер" ? "bloom" : ["soil", "seed", "sprout", "sapling", "young", "leafy", "bud"][level] || "soil";
  const dry = result === "відмова";
  const art = svg("svg", { viewBox: "0 0 180 132", "aria-hidden": "true", focusable: "false",
    "data-form": form, class: dry ? "plant-art dry" : "plant-art" });
  const bed = svg("g", { transform: "translate(90 117)" });
  bed.append(svg("path", { d: "M-46 1Q-30-2-17-3Q-6-7 6-4Q28-6 46 1Q34 7 11 6Q-15 9-46 1Z", fill: "var(--plot-earth)" }),
    svg("path", { d: "M-33 0q12-4 22-3m23 0q11-1 19 2M-20 3l5 1m28-2 6-1", fill: "none", stroke: "var(--plot-furrow)", "stroke-linecap": "round" }));
  art.append(bed);
  if (form === "soil") return art;
  const tree = svg("g", { transform: variety % 2 ? "translate(180 0) scale(-1 1)" : "translate(0 0)" });
  art.append(tree);
  const path = (parent, d, fill) => parent.append(svg("path", { d, fill }));
  const stem = (d, width) => tree.append(svg("path", { d, fill: "none", stroke: "var(--shoot-wood)", "stroke-width": width, "stroke-linecap": "round" }));
  if (form === "seed") {
    path(tree, "M77 114C78 104 89 95 103 96C105 106 98 117 87 120Q79 121 77 114Z", dry ? "#A08A78" : "#E2AA67");
    path(tree, "M77 114Q91 116 103 96Q105 110 93 117Q81 124 77 114Z", dry ? "#736359" : "#B77248");
    tree.append(svg("path", { d: dry ? "M82 115l7-5-1-4 7-3" : "M82 114Q93 111 99 101", fill: "none", stroke: "#FFDFAC", "stroke-width": 1.7, "stroke-linecap": "round" }));
    return art;
  }

  function leaf(x, y, angle, scale, light, parent = tree) {
    const blade = svg("g", { transform: `translate(${x} ${y}) rotate(${angle + (dry ? 77 : 0)}) scale(${scale})` });
    path(blade, "M0 0C2-8 10-12 21-11C19-2 11 5 0 0Z", light ? "var(--shoot-light)" : "var(--shoot-leaf)");
    path(blade, "M1 0Q11-4 19-10Q9-1 1 0Z", "var(--shoot-vein)");
    parent.append(blade);
  }
  if (form === "sprout") {
    stem(dry ? "M90 117Q84 94 98 92Q104 91 105 98" : "M90 117Q84 101 92 87", 2.6);
    leaf(dry ? 98 : 90, dry ? 93 : 96, -114, 1.08, false);
    leaf(dry ? 103 : 91, dry ? 95 : 91, -12, 1.23, true);
    return art;
  }

  // All woody stages share this fork. Mature trees spread roughly twice as wide as the sapling.
  const broad = ["young", "leafy", "bud", "bloom"].includes(form);
  const scale = { sapling: .51, young: .62, leafy: .74, bud: .86, bloom: 1 }[form];
  const crown = svg("g", { transform: `translate(90 117) scale(${scale}) translate(-90 -117)` });
  tree.append(crown);
  function twig(d, width) {
    crown.append(svg("path", { d, fill: "none", stroke: "var(--shoot-wood)", "stroke-width": width, "stroke-linecap": "round" }));
  }
  if (form === "bloom") {
    path(crown, "M20 68Q9 56 21 46Q15 30 34 28Q36 13 54 18Q68 4 82 15Q96-1 111 12Q132 5 140 23Q161 19 161 38Q178 46 166 61Q172 74 154 79Q139 91 121 81Q102 91 86 80Q63 91 50 80Q29 86 20 68Z", "var(--shoot-shadow)");
    path(crown, "M26 51Q18 38 36 31Q40 17 57 22Q73 8 86 22Q105 5 119 18Q140 13 144 34Q160 34 158 47Q149 58 135 52Q126 64 106 56Q90 65 73 53Q58 63 46 54Q34 59 26 51Z", "var(--shoot-leaf)");
  }
  path(crown, "M78 118Q87 113 87 98C87 82 93 73 90 56Q88 42 93 31Q92 49 96 59C100 77 91 91 94 106Q94 114 102 117Q95 118 90 115Q85 118 78 118Z", "var(--shoot-wood)");
  twig("M91 94Q83 79 60 70Q48 64 41 51M62 71Q57 59 59 49M93 78Q108 75 121 61Q129 51 136 48M116 66Q120 54 117 47", 2.8);
  twig("M93 58Q85 48 73 41Q67 37 64 30M92 49Q101 42 105 30", 2);
  if (broad) {
    twig("M44 55Q34 52 28 43M43 54Q38 40 43 31M60 51Q49 42 51 35M124 58Q141 60 152 47M134 49Q145 41 146 33M73 40Q77 32 74 24M103 35Q115 32 120 22M93 36Q87 27 90 18", 1.7);
  }
  // Leaf poses follow their branch tips in the same coordinate space as the crown.
  const blades = [[43,55,-126,1.05],[57,62,-78,.82],[59,52,-49,.9],[70,75,55,.84],
    [119,59,-93,.92],[124,57,8,1.04],[110,72,40,.94],[74,42,-121,.83],[92,43,-70,.88],[103,36,-17,.82]];
  if (broad) blades.push([31,47,-150,.78],[42,40,-30,.92],[52,38,-86,.72],[73,29,-97,.72],
    [89,23,-65,.74],[117,27,-22,.82],[142,41,-52,.87],[146,53,11,.83],[139,60,64,.68]);
  for (const [i, pose] of blades.entries()) leaf(...pose, i % 3 !== 0, crown);
  if (form === "bud" || form === "bloom") {
    const tips = [[28,42],[43,29],[66,28],[75,23],[91,16],[106,29],[120,22],[146,31],[153,46]];
    for (const [i, [x, y]] of tips.entries()) {
      const head = svg("g", { transform: `translate(${x} ${y}) rotate(${dry ? 125 : (i % 3 - 1) * 18})` });
      crown.append(head);
      if (form === "bud") {
        path(head, "M0 2Q-7-1-5-9Q1-13 5-7Q7-1 0 2Z", dry ? "var(--shoot-light)" : bloomTones[variety]);
        path(head, "M0 3Q-4 1-5-3L0 0L5-4Q5 1 0 3Z", "var(--shoot-leaf)");
      } else {
        for (let a = 0; a < 360; a += 72) head.append(svg("ellipse", { cx: 0, cy: -4, rx: 3.5, ry: 4.7,
          transform: `rotate(${a})`, fill: i % 3 ? bloomTones[variety] : "#FFE5CA" }));
        head.append(svg("circle", { r: 2.1, fill: "#A95F38" }));
      }
    }
  }
  return art;
}

function applicationMilestones(job) {
  const activities = (job.hiringActivity || [])
    .filter(step => ["form", "test", "meeting"].includes(step.kind))
    .map(step => ({ title: step.title, date: step.date, done: step.state === "done",
      kind: milestoneKind(step.title) || step.kind, type: step.kind }));
  const reached = new Map();
  for (const event of job.history || []) {
    const stage = event.changes.stage;
    if (!stage) continue;
    if (stage.from === "у черзі" || stage.to === "у черзі") reached.clear();
    if (!reached.has(stage.from)) reached.set(stage.from, "");
    if (!reached.has(stage.to)) reached.set(stage.to, event.at.slice(0, 10));
  }
  const milestones = [];
  for (const [stage, field] of [["скринінг", "screening"], ["технічний", "technicalInterview"], ["фінал", "finalInterview"]]) {
    if (activities.some(step => step.kind === stage)) continue;
    if (job[field] || stage === job.stage || reached.has(stage)) {
      milestones.push({ title: capitalize(stage), kind: stage,
        date: job[field]?.local.slice(0, 10) || reached.get(stage), done: !job[field] || STAGES.indexOf(job.stage) > STAGES.indexOf(stage) });
    }
  }
  const steps = [...milestones, ...activities];
  const dated = steps.filter(step => step.date).sort((a, b) => a.date.localeCompare(b.date));
  let index = 0;
  return steps.map(step => step.date ? dated[index++] : step);
}

function applicationPath(job) {
  const routeKnown = job.selection?.status === "published" && !/загальний процес/i.test(job.selection.note || "");
  const disclosed = routeKnown ? job.selection.steps : [];
  const expected = disclosed
    .filter((title, index) => {
      const start = index === 0 && /^(?:відгук|подача|подан[оі]|надсилання резюме|перший контакт)(?:[\s:,.]|$)/iu.test(title);
      const end = index === disclosed.length - 1 && /^(?:офер|рішення)(?:[\s:,.]|$)/iu.test(title);
      return !start && !end;
    })
    .map(title => ({ title, kind: milestoneKind(title) }));
  const milestones = applicationMilestones(job);
  const remaining = [...expected];
  for (const step of milestones) {
    const title = step.title.toLocaleLowerCase("uk");
    let index = remaining.findIndex(planned => planned.title.toLocaleLowerCase("uk") === title);
    if (index === -1) {
      const candidates = remaining.filter(planned => planned.title.toLocaleLowerCase("uk").startsWith(title + " "));
      if (candidates.length === 1) index = remaining.indexOf(candidates[0]);
    }
    if (index === -1 && step.kind) {
      const candidates = remaining.filter(planned => planned.kind === step.kind);
      if (candidates.length === 1) index = remaining.indexOf(candidates[0]);
    }
    if (index >= 0) remaining.splice(index, 1);
  }

  const completed = job.applied ? [job.resumeSent === false ? "Перший контакт" : "Подано"] : [];
  for (const step of milestones) {
    if (!step.done) continue;
    const labels = { form: "Анкету надіслано", test: "Тестове надіслано" };
    const label = /^(анкета|тестове( завдання)?)$/i.test(step.title) ? labels[step.type] : undefined;
    completed.push(label || step.title);
  }
  const outcome = { "відмова": "Відмова", "закрита": "Вакансію знято", "офер": "Офер" }[job.result];
  if (job.result === "офер") completed.push(outcome);

  const total = routeKnown ? Math.max(3, 2 + milestones.length + remaining.length) : null;
  return { job, completed, outcome, total, type: routeKnown ? Math.min(7, total) : "unknown",
    growth: job.result === "офер" ? 7 : Math.min(6, completed.length) };
}

function showGardenGrowth() {
  if (document.querySelector(".job-drawer[open]")) return;
  document.querySelectorAll(".with-funnel .plant-plot[data-grew]").forEach(plot => {
    plot.removeAttribute("data-grew");
    plot.classList.add("new-growth");
  });
}

function growthPreview(count) {
  const sequence = el("span", { class: "growth-sequence", "aria-hidden": "true" });
  for (let step = 1; step <= count; step++) {
    const art = applicationPlant(step, step === count ? "офер" : "", count - 3);
    art.setAttribute("viewBox", "8 3 164 125");
    sequence.append(art);
  }
  return sequence;
}

function gardenPlot(path, skyTop, onOpen) {
  const { job, completed, total, growth, outcome } = path;
  const trail = outcome && job.result !== "офер" ? [...completed, outcome] : completed;
  const steps = el("span", { class: "plant-trail" });
  trail.forEach((name, i) => {
    if (i) steps.append(el("span", { class: "trail-arrow", "aria-hidden": "true", text: "→" }));
    steps.append(el(i === trail.length - 1 ? "strong" : "span", { text: name }));
  });
  const art = applicationPlant(growth, job.result, Math.abs(job.n) % bloomTones.length);
  art.setAttribute("viewBox", `0 ${skyTop} 180 ${132 - skyTop}`);
  let progress = total ? demoMessage("{0} із {1} кроків", "{0} of {1} steps", completed.length, total) : demoText("Флоу невідомий");
  if (job.result === "офер") progress = demoMessage("Зафіксовано {0}", "{0} recorded", stepLabel(completed.length));
  const plant = el("button", { type: "button", class: "plant-plot", "data-n": job.n, "data-result": job.result,
    "aria-label": `${demoText(job.company)}, ${demoText(job.role)}. ${trail.map(demoText).join(", ")}. ${progress}. ${demoText("Відкрити картку")}` },
    art, el("strong", { class: "plot-company", text: job.company }),
    el("span", { class: "plot-role", text: job.role }), steps,
    el("span", { class: "plot-date", text: progress }),
    el("time", { class: "plot-date", datetime: job.applied, text: demoMessage("Посаджено {0}", "Planted {0}", shortY(job.applied)) }));
  plant.dataset.growth = completed.length;
  const previous = document.querySelector(`.plant-plot[data-n="${job.n}"]`);
  if (previous && (previous.hasAttribute("data-grew") || (job.result !== "відмова" &&
      Number(previous.dataset.growth) < Number(plant.dataset.growth)))) plant.setAttribute("data-grew", "");
  plant.onclick = () => onOpen(job, plant);
  return el("li", {}, plant);
}

function applicationGarden(paths, onOpen) {
  const garden = el("section", { class: "rail", "aria-labelledby": "application-garden-title" },
    el("header", {}, el("h3", { id: "application-garden-title", text: "Мій сад відгуків" })));
  const applied = paths.filter(({ job }) => job.applied)
    .sort((a, b) => a.job.applied.localeCompare(b.job.applied) || a.job.n - b.job.n);
  const byType = new Map(GROWTH_TYPES.map(type => [String(type), paths.filter(path => path.type === type)]));
  const beds = el("div", { class: "garden-beds", id: "application-plants" });
  const filter = el("select", { "aria-controls": beds.id },
    el("option", { value: "", text: "Усі флоу" }));
  for (const [type, group] of byType) {
    if (!group.length) continue;
    const label = type === "unknown" ? "Флоу невідомий"
      : stepLabel(type === "7" && group.some(path => path.total > 7) ? "7+" : Number(type));
    filter.append(el("option", { value: type, text: label }));
  }
  filter.value = byType.get(ui.gardenType)?.length ? ui.gardenType : "";
  const routeFilter = el("label", { class: "garden-route-filter" },
    el("span", { text: "Флоу відбору" }), el("span", { class: "select-control" }, filter));

  const routes = el("ul", { class: "growth-routes", "aria-label": "Від подачі до оферу" },
    ...GROWTH_TYPES.filter(type => typeof type === "number").map(type =>
      el("li", { class: "growth-route" }, el("span", { text: stepLabel(type) }), growthPreview(type))));
  const guide = el("details", { class: "growth-guide", ...(ui.gardenGuideOpen ? { open: "" } : {}) },
    el("summary", { text: "Як ростуть рослини" }), routes);
  guide.ontoggle = () => { if (guide.isConnected) ui.gardenGuideOpen = guide.open; };

  const toggle = el("button", { type: "button", class: "garden-toggle", "aria-controls": beds.id });
  function setExpanded() {
    toggle.setAttribute("aria-expanded", String(ui.gardenExpanded));
    toggle.textContent = demoText(ui.gardenExpanded ? "Згорнути рослини" : "Показати рослини");
  }
  toggle.onclick = () => { ui.gardenExpanded = !ui.gardenExpanded; setExpanded(); };
  filter.onchange = () => {
    ui.gardenType = filter.value;
    ui.gardenExpanded = true;
    setExpanded();
    updateBeds();
    showGardenGrowth();
  };

  function updateBeds() {
    const type = filter.value;
    const visible = type ? applied.filter(path => String(path.type) === type) : applied;
    const tallest = Math.max(0, ...visible.map(path => path.growth));
    const skyTop = tallest <= 1 ? 70 : tallest === 2 ? 42 : 0;
    const contents = [];
    for (let i = 0; i < visible.length; i += 4) {
      const plots = el("ul", { class: "garden-plots", "aria-label": "Подані відгуки" },
        ...visible.slice(i, i + 4).map(path => gardenPlot(path, skyTop, onOpen)));
      const edge = svg("svg", { class: "bed-edge", viewBox: "0 0 380 78", "aria-hidden": "true" });
      edge.append(svg("path", { d: "M0 81Q66 44 161 58T297 40Q341 20 388 28M48 84Q101 58 168 68T306 49Q349 31 388 37",
        fill: "none", stroke: "currentColor", "stroke-width": "1", opacity: ".6" }));
      gardenUse(edge, "grass", 300, 40, .31, -8, "sage");
      gardenUse(edge, "fern", 352, 29, .34, 14, "moss");
      contents.push(el("div", { class: "garden-bed" }, edge, plots));
    }
    const waiting = type ? byType.get(type).filter(({ job }) => !job.applied) : [];
    if (waiting.length) {
      const list = el("ul", { class: "growth-waiting-list" });
      for (const { job } of waiting) {
        const button = el("button", { type: "button", class: "garden-job-link", "data-n": job.n },
          el("strong", { text: job.company }), el("span", { text: job.role }),
          job.result === "закрита" && el("small", { text: "Вакансію знято" }));
        button.onclick = () => onOpen(job, button);
        list.append(el("li", {}, button));
      }
      const waitingList = el("details", { class: "growth-waiting", ...(!visible.length || ui.gardenWaitingOpen ? { open: "" } : {}) },
        el("summary", { text: demoMessage("Без відгуку ({0})", "Not applied ({0})", waiting.length) }), list);
      waitingList.ontoggle = () => { if (waitingList.isConnected) ui.gardenWaitingOpen = waitingList.open; };
      contents.push(waitingList);
    }
    beds.replaceChildren(...(contents.length ? contents : [
      el("p", { class: "garden-empty", text: type ? "Немає вакансій цього типу." : "Перша рослина зʼявиться після відгуку." })
    ]));
  }

  setExpanded();
  updateBeds();
  garden.append(el("div", { class: "garden-controls" }, routeFilter, guide), toggle, beds);
  return garden;
}
