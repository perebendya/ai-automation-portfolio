// All birds perch at (0, 0) and share the garden's flight and resting poses.
const gardenBirdOptions = (() => {
  const namespace = "http://www.w3.org/2000/svg";
  const options = Object.freeze([
    { id: "tit", name: "Синиця" },
    { id: "sparrow", name: "Горобець" },
    { id: "robin", name: "Вільшанка" },
    { id: "bullfinch", name: "Снігур" },
    { id: "hoopoe", name: "Одуд" },
    { id: "owl", name: "Сова" },
  ].map(option => Object.freeze(option)));

  const sprites = `
    <g id="garden-sparrow">
      <path class="bird-legs" d="M-4-6-3-1-7 0m4-1 4 1M2-6 3-1 0 0m3-1 4 1" fill="none" stroke="#635240" stroke-width="1.2" stroke-linecap="round"/>
      <g class="bird-tail">
        <path d="M-9-14-25-20Q-28-20-25-17l13 10 6-3Z" fill="#794d3c"/>
        <path d="m-23-17 12 7" fill="none" stroke="#ae7959" stroke-width="1.1" stroke-linecap="round"/>
      </g>
      <path d="M-15-12Q-9-19 3-18Q14-19 16-12Q14-5 5-4Q-5-2-15-12Z" fill="#d8bb93"/>
      <path d="M-15-12Q-10-19 0-18Q4-16 6-13Q1-10-6-10L-14-8Z" fill="#985b3e"/>
      <path d="M-12-12Q-7-13-4-16m-5 6 9-5" fill="none" stroke="#493c35" stroke-width="1.3" stroke-linecap="round"/>
      <path d="M-6-15Q-1-16 3-14" fill="none" stroke="#e1bf96" stroke-width="1.6" stroke-linecap="round"/>
      <g class="bird-head">
        <path d="M2-17Q2-23 8-25Q17-26 19-19L17-13Q13-9 8-11Z" fill="#985b3e"/>
        <path d="M6-23Q12-27 17-23L19-20Q15-21 9-21Z" fill="#8b8276"/>
        <path d="M5-18Q9-20 13-18L15-16Q11-12 7-13Z" fill="#f3ddbb"/>
        <path d="M15-20Q18-21 20-18L17-14Q16-11 13-10L12-14Q15-16 15-20Z" fill="#40362f"/>
        <path d="M18-20 24-17 18-16Z" fill="#5d534a"/>
        <circle cx="15.5" cy="-20.9" r="1.15" fill="#231f20"/><circle cx="15.8" cy="-21.2" r=".43" fill="#faf0d8"/>
      </g>
      <g class="bird-flight-wing">
        <path d="M2-10Q-5-8-12-17Q-23-33-20-34l7 6q-4-8-1-7l7 7q-3-6-1-6Q6-23 5-15Z" fill="#8b5a44"/>
        <path d="M-8-25Q-2-22 2-17m-16-11 8 9" fill="none" stroke="#e4c29c" stroke-width="1.35" stroke-linecap="round"/>
      </g>
    </g>

    <g id="garden-robin">
      <path class="bird-legs" d="M-4-6-3-1-6 0m3-1 3 1M2-6 3-1 0 0m3-1 4 1" fill="none" stroke="#694d43" stroke-width="1.15" stroke-linecap="round"/>
      <g class="bird-tail">
        <path d="M-9-13-24-23Q-27-24-25-21l13 13 7-2Z" fill="#796444"/>
        <path d="m-23-21 13 11" fill="none" stroke="#b29b65" stroke-width="1" stroke-linecap="round"/>
      </g>
      <path d="M-15-12Q-10-20 2-19Q12-21 16-12Q16-5 6-4Q-6-2-15-12Z" fill="#edd8b7"/>
      <path d="M-15-12Q-10-21 0-19L5-15Q0-11-11-9Z" fill="#8a7950"/>
      <path d="M-10-13Q-5-16 0-16m-12 5 9-2" fill="none" stroke="#b3a16a" stroke-width="1.25" stroke-linecap="round"/>
      <g class="bird-head">
        <path d="M2-17Q2-23 8-25Q15-26 18-20L19-15Q17-8 10-7Q3-9 2-17Z" fill="#9b8959"/>
        <path d="M9-22Q15-23 18-20L19-15Q17-8 10-7Q4-9 5-16Q6-20 9-22Z" fill="#cf632f"/>
        <path d="M8-12Q10-10 14-12" fill="none" stroke="#ef9350" stroke-width="1.2" stroke-linecap="round"/>
        <path d="M18-21 24-19 18-18Z" fill="#584a3d"/>
        <circle cx="14.1" cy="-21" r="1.2" fill="#35281e"/><circle cx="14.4" cy="-21.3" r=".46" fill="#fff1d3"/>
      </g>
      <g class="bird-flight-wing">
        <path d="M3-10Q-4-8-11-16Q-24-32-20-34l8 8q-5-9-2-8l8 8q-4-7-1-6Q6-22 5-15Z" fill="#88784e"/>
        <path d="M-13-26Q-8-18 1-15m-17-12 5 6" fill="none" stroke="#c6ac78" stroke-width="1.25" stroke-linecap="round"/>
      </g>
    </g>

    <g id="garden-bullfinch">
      <path class="bird-legs" d="M-4-6-3-1-7 0m4-1 3 1M3-6 4-1 1 0m3-1 4 1" fill="none" stroke="#50423f" stroke-width="1.25" stroke-linecap="round"/>
      <g class="bird-tail">
        <path d="M-8-13-25-23Q-28-24-26-20l15 13 6-3Z" fill="#303944"/>
        <path d="m-24-21 13 12" fill="none" stroke="#63727b" stroke-width="1.2" stroke-linecap="round"/>
      </g>
      <path d="M-15-13Q-11-21 0-21Q12-20 17-13Q18-6 7-4Q-6-2-15-13Z" fill="#d3665f"/>
      <path d="M-15-13Q-12-21-2-20Q1-19 5-16Q0-12-8-10L-15-9Z" fill="#73777c"/>
      <path d="M-14-12Q-10-12-7-15" fill="none" stroke="#ede5de" stroke-width="2.3" stroke-linecap="round"/>
      <path d="M-12-10Q-4-11 0-14" fill="none" stroke="#3e4853" stroke-width="2.1" stroke-linecap="round"/>
      <g class="bird-head">
        <path d="M1-20Q2-27 9-27Q17-28 19-21L18-16Q13-13 8-16Z" fill="#293542"/>
        <path d="M15-18Q17-21 19-21L24-18L20-15L17-16Z" fill="#4a5159"/>
        <circle cx="14.2" cy="-22.5" r="1.2" fill="#181c23"/><circle cx="14.5" cy="-22.9" r=".49" fill="#e8ddd7"/>
      </g>
      <g class="bird-flight-wing">
        <path d="M3-11Q-5-8-13-18Q-23-33-20-35l7 7q-5-9-1-8l8 8q-3-7-1-6Q7-23 5-15Z" fill="#424d58"/>
        <path d="M-12-25Q-6-24 1-18L3-15Q-3-17-9-20Z" fill="#d5d7d3"/>
      </g>
    </g>

    <g id="garden-hoopoe">
      <path class="bird-legs" d="M-4-6-3-1-7 0m4-1 3 1M3-7 4-1 0 0m4-1 4 1" fill="none" stroke="#624f42" stroke-width="1.25" stroke-linecap="round"/>
      <g class="bird-tail">
        <path d="M-10-13-28-17Q-30-16-28-14l16 8 7-4Z" fill="#373938"/>
        <path d="m-22-15 3 6 5 2-4-7Z" fill="#eee5cd"/>
      </g>
      <path d="M-17-12Q-12-20 4-19Q13-19 16-12Q13-6 5-5Q-6-3-17-12Z" fill="#d7945b"/>
      <path d="M-17-12Q-13-19-3-18Q2-18 6-15Q0-10-7-9L-17-9Z" fill="#3a3d3b"/>
      <path d="M-15-14Q-9-12-7-10m-3-6q6 0 8 3m-3-4q6 0 9 2" fill="none" stroke="#f4e8cd" stroke-width="1.55" stroke-linecap="round"/>
      <g class="bird-head">
        <path d="M5-23Q-6-25-12-31Q-13-34-10-33l9 5q-9-8-6-10 2-1 12 9-6-9-3-10 2-1 8 9-2-8 1-7 2 0 3 9l-2 6Z" fill="#d58a4e"/>
        <path d="M-11-32-8-31m1-6 3 3m6-4 2 3m7-1 .6 3" fill="none" stroke="#423b35" stroke-width="2.1" stroke-linecap="round"/>
        <path d="M4-17Q2-23 7-26Q12-29 17-23L18-19Q15-16 11-15Z" fill="#df9b64"/>
        <path d="M16-23Q27-23 31-18Q25-20 17-20Z" fill="#544940"/>
        <circle cx="13.7" cy="-23.3" r="1.2" fill="#322821"/><circle cx="14" cy="-23.6" r=".47" fill="#f7e6c8"/>
      </g>
      <g class="bird-flight-wing">
        <path d="M4-11Q-4-7-13-17Q-25-31-23-33q2-2 9 5-5-8-2-8 2-1 10 7-4-7-1-6Q6-24 6-15Z" fill="#3d413e"/>
        <path d="M-16-28Q-11-22-4-18l4 2Q-8-23-12-29Zm3-6q7 4 12 10l4 6Q-3-25-9-28Z" fill="#f2e8d0"/>
      </g>
    </g>

    <g id="garden-owl">
      <path class="bird-legs" d="M-7-4-6-1-10 0m4-1 4 1M3-5 4-1 1 0m3-1 4 1" fill="none" stroke="#5a4a3f" stroke-width="1.55" stroke-linecap="round"/>
      <g class="bird-tail">
        <path d="M-11-15-20-9Q-23-7-21-6l11 1 6-8Z" fill="#715748"/>
        <path d="m-17-9 5 2" fill="none" stroke="#ac8768" stroke-width="1.2"/>
      </g>
      <path d="M-14-19Q-13-26-4-26Q7-26 12-19Q16-12 9-6Q4-3-6-4Q-14-7-14-19Z" fill="#ad8766"/>
      <path d="M-13-19Q-12-24-8-21Q-4-18-6-12Q-8-7-12-8Q-15-11-13-19Z" fill="#856650"/>
      <path d="M-1-20Q8-22 12-15Q12-6 5-4Q-4-3-6-11Q-6-16-1-20Z" fill="#ded0ad"/>
      <path d="m-2-13 1 2m4-3 1 2m4-3 1 1m-10 5 1 2m4-1 1 2" fill="none" stroke="#a88669" stroke-width="1.15" stroke-linecap="round"/>
      <g class="bird-head">
        <path d="M-9-23Q-12-31-4-34Q5-37 13-31Q18-24 12-20Q3-16-4-20Z" fill="#9c765a"/>
        <path d="M-5-28Q-3-32 2-28Q5-33 11-30Q17-26 12-21Q7-18 3-21Q-5-19-7-24Z" fill="#e8d9b8"/>
        <path d="M2-24Q4-22 7-23L5-18Z" fill="#654f42"/>
        <circle cx="-.2" cy="-26.2" r="2.15" fill="#3b302a"/><circle cx="9.8" cy="-26.5" r="2.3" fill="#3b302a"/>
        <circle cx=".3" cy="-26.9" r=".65" fill="#f9eaaa"/><circle cx="10.3" cy="-27.2" r=".68" fill="#f9eaaa"/>
      </g>
      <g class="bird-flight-wing">
        <path d="M-1-10Q-8-5-15-14Q-25-25-25-30q0-3 7 2-3-6 0-7 4 0 10 6Q3-21 1-14Z" fill="#8e6e54"/>
        <path d="M-20-27Q-13-21-8-20m-9-10 7 7m-4 1 6 6" fill="none" stroke="#d3b88f" stroke-width="1.45" stroke-linecap="round"/>
      </g>
    </g>`;

  function install() {
    const definitions = document.getElementById("garden-tit")?.parentElement;
    if (!definitions) return;
    const source = new DOMParser().parseFromString(
      `<svg xmlns="${namespace}">${sprites}</svg>`, "image/svg+xml"
    ).documentElement;
    for (const bird of source.children) {
      if (!document.getElementById(bird.id)) definitions.append(document.importNode(bird, true));
    }
  }

  function preview(id) {
    const drawing = document.createElementNS(namespace, "svg");
    drawing.setAttribute("viewBox", id === "magpie" ? "-42 -42 78 47" : "-33 -42 69 47");
    drawing.setAttribute("aria-hidden", "true");
    drawing.setAttribute("focusable", "false");
    drawing.classList.add("garden-bird-preview");
    const source = document.getElementById("garden-" + id);
    if (source && (id === "magpie" || options.some(option => option.id === id))) {
      const bird = source.cloneNode(true);
      bird.removeAttribute("id");
      drawing.append(bird);
    }
    return drawing;
  }

  function birdMessageTarget(message, onPreviewChange, openNews, newsLabel) {
    const button = openNews ? document.createElement("button") : null;
    const padding = 4;
    let bounds, pointer, closeTimer, previewing = false;

    function setPreview(active) {
      clearTimeout(closeTimer);
      closeTimer = undefined;
      if (previewing === active) return;
      previewing = active;
      onPreviewChange(active);
    }

    function contains(rect, margin = 0) {
      return pointer && rect && pointer.x >= rect.left - margin && pointer.x <= rect.right + margin
        && pointer.y >= rect.top - margin && pointer.y <= rect.bottom + margin;
    }

    function updatePreview() {
      if (!bounds) return;
      const onMessage = !message.hidden && contains(message.getBoundingClientRect());
      if (contains(bounds, padding) || onMessage || button?.matches(":focus-visible") || message.matches(":focus-visible")) {
        setPreview(true);
      } else if (previewing && closeTimer === undefined) {
        // Give the pointer time to cross the gap between the bird and its message.
        closeTimer = setTimeout(() => setPreview(false), 180);
      }
    }

    window.addEventListener("pointermove", event => {
      if (event.pointerType === "touch") return;
      pointer = { x: event.clientX, y: event.clientY };
      updatePreview();
    }, { passive: true });
    function clearPointer() {
      pointer = null;
      updatePreview();
    }
    window.addEventListener("pointerout", event => {
      if (!event.relatedTarget) clearPointer();
    });
    window.addEventListener("blur", clearPointer);

    if (button) {
      button.type = "button";
      button.className = "garden-magpie-target";
      button.setAttribute("aria-label", newsLabel());
      button.setAttribute("aria-haspopup", "dialog");
      button.hidden = true;
      button.addEventListener("click", openNews);
      for (const node of [button, message]) {
        node.addEventListener("focus", updatePreview);
        node.addEventListener("blur", updatePreview);
      }
      document.body.append(button);
    }

    return {
      position(nextBounds) {
        bounds = nextBounds;
        if (button) button.hidden = !bounds;
        if (!bounds) {
          setPreview(false);
          return;
        }
        if (button) {
          button.style.left = (bounds.left - padding) + "px";
          button.style.top = (bounds.top - padding) + "px";
          button.style.width = (bounds.width + 2 * padding) + "px";
          button.style.height = (bounds.height + 2 * padding) + "px";
        }
        updatePreview();
      },
      get previewing() {
        return previewing;
      }
    };
  }

  return Object.freeze({ options, install, preview, birdMessageTarget });
})();
