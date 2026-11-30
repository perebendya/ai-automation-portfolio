// Translate display text only. The catalogue, saved progress and state keys stay stable.
const demoIsEnglish = () => document.documentElement.lang === "en";
const demoEnglishCopy = { __proto__: null, ...demoPreparationEnglish, ...demoVacanciesEnglish, ...demoUiEnglish };
const demoEnglish = text => demoEnglishCopy[text] ?? text;
const demoText = value => typeof value === "string" && demoIsEnglish() ? demoEnglish(value) : value;
const capitalize = text => text.charAt(0).toUpperCase() + text.slice(1);

function demoMessage(uk, en, ...values) {
  return (demoIsEnglish() ? en : uk).replace(/\{(\d+)\}/g, (_, i) => values[i]);
}

function demoDateFormat(options) {
  const uk = new Intl.DateTimeFormat("uk-UA", options);
  const en = new Intl.DateTimeFormat("en-GB", options);
  return date => (demoIsEnglish() ? en : uk).format(date);
}

function demoLink(path) {
  const url = new URL(path, location.href);
  url.searchParams.set("lang", document.documentElement.lang);
  return url.href;
}

function demoNext(text) {
  if (!demoIsEnglish()) return text;
  const translated = demoEnglish(text);
  if (translated !== text) return translated;
  // Applying strips the pre-application part. Old browser state may contain only the follow-up.
  return demoFollowUpsEnglish.get(text) ?? text;
}

const demoFollowUp = /(?:^|[;,]\s*)((?:на (?:скринінгу|співбесіді|першій розмові)|після (?:подачі|відгуку)|at (?:the )?(?:screening|interview|first call)|after (?:applying|submitting)),?\s+.+)$/iu;
const demoFollowUpsEnglish = new Map(Object.entries(demoVacanciesEnglish).flatMap(([uk, en]) => {
  const ukStep = uk.match(demoFollowUp)?.[1], enStep = en.match(demoFollowUp)?.[1];
  return ukStep && enStep ? [[ukStep, enStep]] : [];
}));
