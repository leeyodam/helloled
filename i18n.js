(function () {
  var localeDirs = {
    ko: "ko",
    en: "en",
    ja: "ja",
    zh: "zh",
    zh_Hant: "zh-hant",
    es: "es",
    es_419: "es-419",
    pt: "pt",
    fr: "fr",
    de: "de",
    id: "id"
  };

  function hasLocale(lang) {
    return Object.prototype.hasOwnProperty.call(localeDirs, lang);
  }

  function pageLangFromPath() {
    var parts = location.pathname.replace(/\/+$/, "").split("/").filter(Boolean);
    var head = (parts[0] || "").toLowerCase();
    if (head === "en") return "en";
    if (head === "ja") return "ja";
    if (head === "zh") return "zh";
    if (head === "zh-hant") return "zh_Hant";
    if (head === "es") return "es";
    if (head === "es-419") return "es_419";
    if (head === "pt") return "pt";
    if (head === "fr") return "fr";
    if (head === "de") return "de";
    if (head === "id") return "id";
    if (head === "ko") return "ko";
    return "ko";
  }

  function isBareRoot() {
    var path = location.pathname.replace(/\/index\.html$/i, "").replace(/\/+$/, "");
    return path === "";
  }

  function isPrivacyPath() {
    return /(?:^|\/)privacy\.html$/i.test(location.pathname);
  }

  function isBot() {
    return /bot|crawler|spider|crawling|slurp|facebookexternalhit|embedly|quora link preview|whatsapp|telegrambot|discordbot|linkedinbot|pinterest|vkshare|w3c_validator/i.test(navigator.userAgent || "");
  }

  function matchLang(tag) {
    var raw = String(tag || "").toLowerCase().replace(/_/g, "-");
    if (!raw) return "";
    if (raw === "zh-hant" || raw.indexOf("zh-hant") === 0 || raw === "zh-tw" || raw === "zh-hk" || raw === "zh-mo") return "zh_Hant";
    if (raw.indexOf("zh") === 0) return "zh";
    if (raw === "es-es" || raw === "es") return "es";
    if (raw === "es-419" || raw.indexOf("es-") === 0) return "es_419";
    if (raw.indexOf("pt") === 0) return "pt";
    if (raw === "in" || raw.indexOf("id") === 0) return "id";
    var primary = raw.split("-")[0];
    if (primary === "in") return "id";
    return hasLocale(primary) ? primary : "";
  }

  function storedLang() {
    try { return localStorage.getItem("helloled-lang") || ""; } catch (e) { return ""; }
  }

  function preferredLang() {
    var saved = storedLang();
    if (hasLocale(saved)) return saved;
    var list = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || ""];
    for (var i = 0; i < list.length; i++) {
      var hit = matchLang(list[i]);
      if (hit) return hit;
    }
    return "ko";
  }

  function homePath(lang) {
    var dir = localeDirs[lang];
    return dir ? "/" + dir + "/" : "/";
  }

  function privacyPath(lang) {
    var dir = localeDirs[lang];
    return dir ? "/" + dir + "/privacy.html" : "/privacy.html";
  }

  function localePath(lang) {
    return isPrivacyPath() ? privacyPath(lang) : homePath(lang);
  }

  function syncLangChrome(lang) {
    var select = document.getElementById("lang");
    if (!select) return;
    select.value = lang;
    var label = select.parentElement && select.parentElement.querySelector(".lang-switch-label");
    var selected = select.options[select.selectedIndex];
    if (label && selected) {
      label.textContent = selected.textContent;
      var probe = document.createElement("span");
      var cs = getComputedStyle(label);
      probe.textContent = selected.textContent;
      probe.style.cssText = "position:fixed;left:-9999px;top:0;white-space:nowrap;visibility:hidden;font:" + cs.fontWeight + " " + cs.fontSize + " " + cs.fontFamily;
      document.body.appendChild(probe);
      var scs = getComputedStyle(select);
      var width = probe.getBoundingClientRect().width
        + parseFloat(scs.paddingLeft)
        + parseFloat(scs.paddingRight)
        + parseFloat(scs.borderLeftWidth)
        + parseFloat(scs.borderRightWidth);
      probe.remove();
      select.style.width = Math.ceil(width) + "px";
    }
  }

  var params = new URLSearchParams(location.search);
  var fromQuery = params.get("lang");
  if (fromQuery === "zh-hant") fromQuery = "zh_Hant";
  if (fromQuery === "es-419") fromQuery = "es_419";
  if (fromQuery && hasLocale(fromQuery) && fromQuery !== pageLangFromPath()) {
    location.replace(localePath(fromQuery) + location.hash);
    return;
  }

  if (isBareRoot() && !isBot()) {
    var next = preferredLang();
    if (next && next !== "ko") {
      location.replace(homePath(next) + location.hash);
      return;
    }
  }

  var current = document.documentElement.getAttribute("data-page-lang") || pageLangFromPath();
  if (!hasLocale(current)) current = "ko";
  syncLangChrome(current);
  try { localStorage.setItem("helloled-lang", current); } catch (e) {}
  document.querySelectorAll("[data-privacy-link]").forEach(function (link) {
    link.href = privacyPath(current);
  });
  document.querySelectorAll("[data-home-link]").forEach(function (link) {
    link.href = homePath(current);
  });

  var select = document.getElementById("lang");
  if (select) {
    select.addEventListener("change", function () {
      var chosen = select.value;
      if (!hasLocale(chosen)) return;
      try { localStorage.setItem("helloled-lang", chosen); } catch (e) {}
      location.assign(localePath(chosen) + location.hash);
    });
  }
})();
