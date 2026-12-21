(() => {
  const init = () => {
    const loginForm = document.getElementById("tdoc-login-form");
    if (loginForm) {
      loginForm.addEventListener("submit", (event) => {
        event.preventDefault();
        window.location.href = "/NEW-DESIGN/internal/";
      });
    }

    document.querySelectorAll(".tdoc-fw-version-source").forEach((source) => {
      const versions = (source.dataset.fwVersions || "").split(",").map((value) => value.trim()).filter(Boolean);
      if (!versions.length || document.querySelector(".tdoc-fw-version-control")) return;

      const control = document.createElement("section");
      control.className = "tdoc-fw-version-control";
      const current = document.createElement("span");
      current.className = "tdoc-fw-current";
      current.textContent = "Версия FW: " + versions[0];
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
        if (selected) current.textContent = "Версия FW: " + selected.value;
      });
      actions.append(cancel, apply);
      form.append(heading, hint, options, actions);
      dialog.append(form);
      document.body.append(dialog);
      trigger.addEventListener("click", () => dialog.showModal());
      control.append(current, trigger);
      const article = document.querySelector(".center article") || document.querySelector("article") || document.querySelector(".center");
      if (article) article.prepend(control);
    });
  };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init, { once: true });
  else init();
})();
