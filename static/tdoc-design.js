(() => {
  const SITE = "https://semsig13-tech.github.io/NEW-DESIGN";
  const init = () => {
    const loginForm = document.getElementById("tdoc-login-form");
    if (loginForm && !loginForm.dataset.tdocBound) {
      loginForm.dataset.tdocBound = "true";
      loginForm.addEventListener("submit", (event) => {
        event.preventDefault();
        window.location.assign(SITE + "/internal/");
      });
    }

    document.querySelectorAll(".tdoc-fw-version-source").forEach((source) => {
      if (document.querySelector(".tdoc-fw-version-control")) return;
      const versions = (source.dataset.fwVersions || "").split(",").map((value) => value.trim()).filter(Boolean);
      if (!versions.length) return;

      const control = document.createElement("div");
      control.className = "tdoc-fw-version-control";
      const current = document.createElement("span");
      current.className = "tdoc-fw-current";
      current.textContent = "FW " + versions[0];

      const trigger = document.createElement("button");
      trigger.type = "button";
      trigger.className = "tdoc-fw-version-trigger";
      trigger.textContent = versions.length > 1 ? "Выбрать версию" : "Версия документа";
      trigger.setAttribute("aria-haspopup", "dialog");

      const dialog = document.createElement("dialog");
      dialog.className = "tdoc-fw-dialog";
      const form = document.createElement("form");
      form.method = "dialog";
      const heading = document.createElement("h2");
      heading.textContent = "Выбор версии FW";
      const hint = document.createElement("p");
      hint.textContent = "Доступные версии указаны в YAML документа.";
      const options = document.createElement("div");
      options.className = "tdoc-fw-options";
      versions.forEach((version, index) => {
        const label = document.createElement("label");
        const radio = document.createElement("input");
        radio.type = "radio";
        radio.name = "fw-version";
        radio.value = version;
        radio.checked = index === 0;
        const text = document.createElement("span");
        text.textContent = version;
        label.append(radio, text);
        options.append(label);
      });

      const actions = document.createElement("div");
      actions.className = "tdoc-fw-dialog-actions";
      const cancel = document.createElement("button");
      cancel.type = "button";
      cancel.className = "tdoc-fw-cancel";
      cancel.textContent = "Отмена";
      cancel.addEventListener("click", () => dialog.close());
      const apply = document.createElement("button");
      apply.type = "submit";
      apply.className = "tdoc-fw-apply";
      apply.textContent = "Выбрать";
      form.addEventListener("submit", () => {
        const selected = form.querySelector('input[name="fw-version"]:checked');
        if (selected) current.textContent = "FW " + selected.value;
      });

      actions.append(cancel, apply);
      form.append(heading, hint, options, actions);
      dialog.append(form);
      document.body.append(dialog);
      trigger.addEventListener("click", () => dialog.showModal());
      control.append(current, trigger);

      const title = document.querySelector("h1.article-title, .article-title, article h1");
      if (title && title.parentElement) {
        const row = document.createElement("div");
        row.className = "tdoc-title-version-row";
        title.parentElement.insertBefore(row, title);
        row.append(title, control);
      } else {
        const article = document.querySelector(".center article") || document.querySelector("article") || document.querySelector(".center");
        if (article) article.prepend(control);
      }
    });
  };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init, { once: true });
  else init();
})();
