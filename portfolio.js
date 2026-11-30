// Apply the selected language to the portfolio and its demos.
(() => {
  const languageRoot = document.querySelector("[data-portfolio-nav]") || document.documentElement;
  const requested = new URL(location.href).searchParams.get("lang");
  const choose = value => ["uk", "en"].includes(value) ? value : null;
  let saved;
  try { saved = localStorage.getItem("dariia-portfolio-language"); } catch {}
  const pageDefault = choose(languageRoot.dataset.defaultLang);
  let language = choose(requested) || pageDefault || choose(saved) || (navigator.language.startsWith("uk") ? "uk" : "en");
  const localizedImages = Array.from(languageRoot.querySelectorAll("img[data-uk-src]"), image => ({
    image, en: [image.getAttribute("src"), image.alt], uk: [image.dataset.ukSrc, image.dataset.ukAlt]
  }));
  const translations = Array.from(languageRoot.querySelectorAll("[data-uk]"), node => ({
    node, en: node.textContent, uk: node.dataset.uk
  }));
  const meta = document.querySelector('meta[name="description"]');
  const englishDescription = meta.content;
  const nav = document.querySelector(".portfolio-masthead nav");
  const toggle = document.getElementById("lang");

  const narrowScreen = window.matchMedia("(max-width: 640px)");
  function positionScreens() {
    for (const {image} of localizedImages) {
      const frame = image.parentElement;
      if (!frame.matches(".screen-scroll")) continue;
      // Start with the selected record in view, with the rest available by swiping.
      frame.scrollLeft = narrowScreen.matches ? (frame.scrollWidth - frame.clientWidth) * .55 : 0;
    }
  }
  narrowScreen.addEventListener("change", positionScreens);
  positionScreens();

  function render() {
    const uk = language === "uk";
    languageRoot.lang = language;
    for (const screen of localizedImages) {
      const [src, alt] = screen[language];
      if (screen.image.getAttribute("src") !== src) screen.image.src = src;
      screen.image.alt = alt;
      if (screen.image.parentElement.matches(".screen-scroll")) {
        screen.image.parentElement.setAttribute("aria-label", uk ? "Скріншот сценарію" : "Scenario screenshot");
      }
    }
    for (const entry of translations) entry.node.textContent = entry[language];
    languageRoot.querySelectorAll("[data-only]").forEach(node => { node.hidden = node.dataset.only !== language; });
    for (const link of languageRoot.querySelectorAll("a[data-site-link]")) {
      const url = new URL(link.href);
      url.searchParams.set("lang", language);
      link.href = url.href;
    }
    nav.setAttribute("aria-label", uk ? "Навігація портфоліо" : "Portfolio navigation");
    if (toggle) {
      meta.content = uk ? meta.dataset.ukDescription : englishDescription;
      toggle.lang = uk ? "en" : "uk";
      toggle.textContent = uk ? "English" : "Українською";
      toggle.setAttribute("aria-label", uk ? "Switch to English" : "Перейти на українську");
    }
  }

  toggle?.addEventListener("click", () => {
    language = language === "uk" ? "en" : "uk";
    const url = new URL(location.href);
    url.searchParams.set("lang", language);
    try { history.replaceState(history.state, "", url); } catch {}
    try { localStorage.setItem("dariia-portfolio-language", language); } catch {}
    render();
    document.dispatchEvent(new Event("portfolio-language"));
  });
  render();
})();

