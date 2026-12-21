(() => {
  const init = () => {
    const contourButtons = Array.from(document.querySelectorAll("[data-contour-switch]"));
    const profileName = document.getElementById("tdoc-profile-name");
    const contourLabel = document.getElementById("tdoc-contour-label");
    const search = document.getElementById("tdoc-search");
    const cards = Array.from(document.querySelectorAll(".tdoc-card"));
    const versionSelect = document.getElementById("tdoc-version-select");

    const profiles = {
      external: "Инженер-наладчик",
      internal: "Инженер разработки и модернизации",
    };

    const setContour = (contour) => {
      contourButtons.forEach((button) => {
        const active = button.dataset.contourSwitch === contour;
        button.classList.toggle("is-active", active);
        button.setAttribute("aria-pressed", String(active));
      });
      if (profileName) profileName.textContent = profiles[contour];
      if (contourLabel) contourLabel.textContent = contour === "internal" ? "Внутренний контур" : "Внешний контур";
      cards.forEach((card) => {
        const allowed = (card.dataset.contours || "both").split(/\s+/).includes(contour);
        card.dataset.contourHidden = String(!allowed);
        card.hidden = !allowed;
      });
      if (search) search.dispatchEvent(new Event("input"));
    };

    contourButtons.forEach((button) => {
      button.addEventListener("click", () => setContour(button.dataset.contourSwitch));
    });

    if (search) {
      search.addEventListener("input", () => {
        const query = search.value.trim().toLocaleLowerCase("ru");
        cards.forEach((card) => {
          const contourHidden = card.dataset.contourHidden === "true";
          const matches = !query || card.textContent.toLocaleLowerCase("ru").includes(query);
          card.hidden = contourHidden || !matches;
        });
      });
      search.addEventListener("keydown", (event) => {
        if (event.key !== "Enter") return;
        const first = cards.find((card) => !card.hidden);
        if (first) window.location.href = first.href;
      });
    }

    if (versionSelect) {
      versionSelect.addEventListener("change", () => {
        if (versionSelect.value) window.location.href = versionSelect.value;
      });
    }

    setContour("external");
  };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init, { once: true });
  else init();
})();
