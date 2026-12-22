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
  };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init, { once: true });
  else init();
})();
