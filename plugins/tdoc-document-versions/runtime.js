(() => {
  function init() {
    document.querySelectorAll(".tdoc-document-version-source").forEach((source) => {
      if (source.dataset.initialized === "true") return
      source.dataset.initialized = "true"

      let versions
      try {
        versions = JSON.parse(source.dataset.versions || "[]")
      } catch (error) {
        console.error("[tdoc-document-versions] Invalid version metadata", error)
        return
      }
      if (!Array.isArray(versions) || versions.length < 2) return

      const control = document.createElement("label")
      control.className = "tdoc-version-control"
      const caption = document.createElement("span")
      caption.textContent = source.dataset.versionKind === "fw" ? "Версия FW" : "Редакция документа"

      const select = document.createElement("select")
      select.setAttribute("aria-label", caption.textContent)
      const currentPath = window.location.pathname.replace(/\\/+$/, "") || "/"
      let matchedCurrentPage = false
      versions.forEach((version) => {
        const option = document.createElement("option")
        option.value = version.url
        option.textContent = version.label
        const optionPath = new URL(version.url, window.location.origin).pathname.replace(/\\/+$/, "") || "/"
        option.selected = optionPath === currentPath
        if (option.selected) matchedCurrentPage = true
        select.append(option)
      })
      if (!matchedCurrentPage) {
        const currentOption = versions.find((version) => version.current)
        if (currentOption) select.value = currentOption.url
      }
      select.addEventListener("change", () => {
        if (select.value) window.location.assign(select.value)
      })

      control.append(caption, select)
      const head = source.closest(".tdoc-document-head")
      const meta = head && head.querySelector(".tdoc-document-meta")
      if (meta) {
        meta.insertAdjacentElement("afterend", control)
      } else {
        const title = document.querySelector("h1.article-title, .article-title, article h1")
        if (title) title.insertAdjacentElement("afterend", control)
        else {
          const article = document.querySelector("article")
          if (article) article.prepend(control)
        }
      }
    })
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true })
  } else {
    init()
  }
  document.addEventListener("nav", init)
  document.addEventListener("render", init)
})()
