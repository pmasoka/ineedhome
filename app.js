/* ================= app.js ================= */
(function () {
  "use strict";

  const $ = (id) => document.getElementById(id);
  const Store = {
    get(k, d) {
      try {
        const v = JSON.parse(localStorage.getItem(k));
        return v === null || v === undefined ? d : v;
      } catch (e) { return d; }
    }, 
    set(k, v) {
      try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {}
    }
  };

  
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[c]));
  const fmt = (n) => Number(n || 0).toLocaleString("fr-FR") + " FCFA";
  const nowISO = () => new Date().toISOString();

  function toast(msg) {
    const bar = $("notificationBar");
    if (!bar) return;
    bar.textContent = msg;
    bar.classList.add("show");
    clearTimeout(bar._t);
    bar._t = setTimeout(() => bar.classList.remove("show"), 2600);
  }

  function openModal(id) { const m = $(id); if (m) m.classList.add("open"); }
  function closeModal(id) { const m = $(id); if (m) m.classList.remove("open"); }

  /* ================= DATA ================= */
  const CM_REGIONS = {
    "Centre": ["Yaoundé I","Yaoundé II","Yaoundé III","Yaoundé IV","Yaoundé V","Yaoundé VI","Yaoundé VII","Haute-Sanaga","Lekié","Mbam-et-Inoubou","Mbam-et-Kim","Mefou-et-Akono","Mefou-et-Afamba","Mfoundi","Nyong-et-Kéllé","Nyong-et-Mfoumou","Nyong-et-So'o"],
    "Littoral": ["Douala I","Douala II","Douala III","Douala IV","Douala V","Douala VI","Moungo","Nkam","Sanaga-Maritime","Wouri"],
    "Ouest": ["Bamboutos","Hauts-Plateaux","Koung-Khi","Menoua","Mifi","Ndé","Noun"],
    "Nord-Ouest": ["Boyo","Bui","Donga-Mantung","Menchum","Mezam","Momo","Ngo-Ketunjia"],
    "Sud-Ouest": ["Fako","Koupé-Manengouba","Lebialem","Manyu","Meme","Ndian"],
    "Sud": ["Dja-et-Lobo","Mvila","Océan","Vallée-du-Ntem"],
    "Est": ["Boumba-et-Ngoko","Haut-Nyong","Kadey","Lom-et-Djérem"],
    "Adamaoua": ["Djérem","Faro-et-Déo","Mayo-Banyo","Mbéré","Vina"],
    "Nord": ["Bénoué","Faro","Mayo-Louti","Mayo-Rey"],
    "Extrême-Nord": ["Diamaré","Logone-et-Chari","Mayo-Danay","Mayo-Kani","Mayo-Sava","Mayo-Tsanaga"]
  };

  const COUNTRIES = {
    CM: { name: "Cameroon", regions: CM_REGIONS },
    NG: { name: "Nigeria", regions: { "Lagos": ["Ikeja","Lekki","Surulere","Alimosho"], "FCT Abuja": ["Abuja Municipal","Bwari","Gwagwalada","Kuje"], "Rivers": ["Port Harcourt","Obio-Akpor","Eleme"], "Kano": ["Kano Municipal","Fagge","Dala"] } },
    GH: { name: "Ghana", regions: { "Greater Accra": ["Accra Metropolis","Tema","Ga East","Ga West"], "Ashanti": ["Kumasi Metropolis","Obuasi","Ejisu"], "Western": ["Sekondi-Takoradi","Tarkwa"] } },
    KE: { name: "Kenya", regions: { "Nairobi": ["Westlands","Kasarani","Embakasi","Langata"], "Mombasa": ["Mvita","Nyali","Likoni"], "Kisumu": ["Kisumu Central","Kisumu East"] } },
    FR: { name: "France", regions: { "Île-de-France": ["Paris","Saint-Denis","Boulogne-Billancourt","Versailles"], "Auvergne-Rhône-Alpes": ["Lyon","Grenoble","Saint-Étienne"], "Provence-Alpes-Côte d'Azur": ["Marseille","Nice","Toulon"] } },
    DE: { name: "Germany", regions: { "Berlin": ["Mitte","Charlottenburg","Neukölln"], "Bayern": ["München","Nürnberg","Augsburg"], "Nordrhein-Westfalen": ["Köln","Düsseldorf","Dortmund"] } },
    ES: { name: "Spain", regions: { "Madrid": ["Madrid Centro","Carabanchel","Tetúan"], "Cataluña": ["Barcelona","Girona","Tarragona"], "Andalucía": ["Sevilla","Málaga","Granada"] } },
    IT: { name: "Italy", regions: { "Lazio": ["Roma","Latina","Frosinone"], "Lombardia": ["Milano","Bergamo","Brescia"], "Campania": ["Napoli","Salerno","Caserta"] } },
    PT: { name: "Portugal", regions: { "Lisboa": ["Lisboa","Sintra","Cascais"], "Porto": ["Porto","Matosinhos","Vila Nova de Gaia"] } },
    SA: { name: "Saudi Arabia", regions: { "Riyadh": ["Riyadh","Al Kharj","Diriyah"], "Makkah": ["Jeddah","Makkah","Taif"] } },
    AE: { name: "United Arab Emirates", regions: { "Dubai": ["Deira","Bur Dubai","Jumeirah"], "Abu Dhabi": ["Abu Dhabi City","Al Ain"], "Sharjah": ["Sharjah City","Khor Fakkan"] } },
    CN: { name: "China", regions: { "Beijing": ["Dongcheng","Xicheng","Chaoyang","Haidian"], "Shanghai": ["Huangpu","Pudong","Xuhui"], "Guangdong": ["Guangzhou","Shenzhen","Dongguan"] } },
    RU: { name: "Russia", regions: { "Moscow": ["Central","North","South","West"], "Saint Petersburg": ["Central","Petrogradsky","Vasileostrovsky"] } },
    NL: { name: "Netherlands", regions: { "Noord-Holland": ["Amsterdam","Haarlem","Alkmaar"], "Zuid-Holland": ["Rotterdam","Den Haag","Leiden"] } },
    US: { name: "United States", regions: { "California": ["Los Angeles","San Francisco","San Diego"], "New York": ["New York City","Buffalo","Albany"], "Texas": ["Houston","Dallas","Austin"] } },
    GB: { name: "United Kingdom", regions: { "England": ["London","Manchester","Birmingham"], "Scotland": ["Edinburgh","Glasgow"], "Wales": ["Cardiff","Swansea"] } },
    SN: { name: "Senegal", regions: { "Dakar": ["Dakar","Pikine","Guédiawaye"], "Thiès": ["Thiès","Mbour"] } },
    CI: { name: "Côte d'Ivoire", regions: { "Abidjan": ["Cocody","Yopougon","Plateau"], "Yamoussoukro": ["Yamoussoukro"], "Bouaké": ["Bouaké"] } }
  };

  const CENTERS = {
    CM:[4.05,9.75], NG:[9.08,8.68], GH:[5.6,-0.19], KE:[-1.29,36.82], FR:[46.6,1.9],
    DE:[51.16,10.45], ES:[40.4,-3.7], IT:[41.9,12.5], PT:[39.4,-8.2], SA:[24.7,46.7],
    AE:[24.45,54.38], CN:[35.86,104.2], RU:[55.75,37.62], NL:[52.13,5.29],
    US:[37.09,-95.71], GB:[51.5,-0.12], SN:[14.72,-17.47], CI:[7.54,-5.55]
  };

  const DEFAULT_ADMIN = {
    commissionPercent: 10, infoUnlockFee: 350,
    adminOrange: "+237697310223", adminMTN: "+237677200149",
    adminBank: "10002-0001-2345-6789", adminWhatsApp: "+237697310223",
    visaEnabled: "yes", visaMerchant: "INAH-VISA-001",
    mcEnabled: "yes", mcMerchant: "INAH-MC-001",
    adminProfileVisibility: "all", adminProfileCountries: ""
  };
  const DEFAULT_FEES = {
    feePhotoSpace: 500, feeTechMeet: 800, feeHouseView: 350,
    feeTransportCalc: 500, feeTransportMeet: 1500, feeReferralReward: 500
  };

  const getAdminSettings = () => Object.assign({}, DEFAULT_ADMIN, Store.get("adminSettings", {}));
  const getFees = () => Object.assign({}, DEFAULT_FEES, Store.get("fees", {}));
  const getSession = () => Store.get("session", { user: null, isAdmin: false });
  const getUsers = () => Store.get("users", []);
  const getHouses = () => Store.get("houses", []);
  const getTech = () => Store.get("technicianRequests", []);
  const getDrivers = () => Store.get("driverRequests", []);
  const getTxns = () => Store.get("transactions", []);
  const getNotifs = () => Store.get("notifications", []);

  function saveUsers(u) { Store.set("users", u); }
  function saveHouses(h) { Store.set("houses", h); if (window.refreshHouseProfileMap) window.refreshHouseProfileMap(); }

  const state = {
    homeCountry: "CM", homeRegion: null, homeSubregion: null,
    postingsType: "all", postingType: "house",
    searchMap: null, searchLayer: null, finderMap: null,
    postPhotos: [], photoCapacity: 100, camStream: null, camFacing: "environment",
    postMap: null, postMarker: null, postLatLng: null,
    otp: null, otpTimer: null,
    payment: null, pendingTxn: null, lastTxn: null,
    chatId: null, dirTarget: null, dirRoute: null, dirMode: "car",
    roadMap: null, lastRoute: null,
    adminTab: "users",
    applicantPhoto: Store.get("applicantProfilePhoto", "") || ""
  };

  /* ================= I18N ================= */
  const I18N = {
    en: { appTitle: "I NEED A HOME", appSubtitle: "JE VEUX UNE MAISON", notifications: "Notifications" },
    fr: { appTitle: "JE VEUX UNE MAISON", appSubtitle: "I NEED A HOME", notifications: "Notifications" }
  };
  function changeLanguage(lang) {
    Store.set("lang", lang);
    document.documentElement.lang = lang;
    const dict = I18N[lang] || I18N.en;
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const k = el.getAttribute("data-i18n");
      if (dict[k]) el.textContent = dict[k];
    });
    if ($("langSwitcher")) $("langSwitcher").value = lang;
    if ($("settingsLang")) $("settingsLang").value = lang;
  }

  /* ================= CLOCK / WEATHER ================= */
  function initClock() {
    const tick = () => {
      const el = $("liveClock");
      if (!el) return;
      const lang = Store.get("lang", "en");
      el.textContent = new Date().toLocaleString(lang === "fr" ? "fr-FR" : "en-GB", {
        weekday: "short", day: "2-digit", month: "short",
        hour: "2-digit", minute: "2-digit", second: "2-digit"
      });
    };
    tick();
    setInterval(tick, 1000);
  }

  async function loadWeather() {
    const el = $("weatherContent");
    if (!el) return;
    const [lat, lon] = CENTERS.CM;
    try {
      const r = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code,wind_speed_10m`);
      const d = await r.json();
      const c = d.current || {};
      const code = Number(c.weather_code || 0);
      const icon = code === 0 ? "☀️" : code < 4 ? "🌤️" : code < 50 ? "☁️" : code < 70 ? "🌧️" : "⛈️";
      el.textContent = `${icon} Yaoundé • ${Math.round(c.temperature_2m ?? 0)}°C • 💨 ${Math.round(c.wind_speed_10m ?? 0)} km/h`;
    } catch (e) {
      el.textContent = "🌤️ Weather unavailable";
    }
  }

  /* ================= LOCATION SELECTS ================= */
  function fillCountrySelect(sel, opts) {
    if (!sel) return;
    opts = opts || {};
    const prev = sel.value;
    sel.innerHTML = "";
    if (opts.all) {
      const o = document.createElement("option"); o.value = ""; o.textContent = opts.all; sel.appendChild(o);
    } else if (opts.placeholder) {
      const o = document.createElement("option"); o.value = ""; o.textContent = opts.placeholder; sel.appendChild(o);
    }
    Object.keys(COUNTRIES).forEach((code) => {
      const o = document.createElement("option");
      o.value = code; o.textContent = COUNTRIES[code].name;
      sel.appendChild(o);
    });
    if (prev && COUNTRIES[prev]) sel.value = prev;
    else if (!opts.all && !opts.placeholder) sel.value = "CM";
  }

  function setRegionOptions(regionSel, code, allLabel) {
    if (!regionSel) return;
    const prev = regionSel.value;
    regionSel.innerHTML = "";
    if (allLabel) {
      const o = document.createElement("option"); o.value = ""; o.textContent = allLabel; regionSel.appendChild(o);
    }
    const c = COUNTRIES[code];
    if (c) {
      Object.keys(c.regions).forEach((r) => {
        const o = document.createElement("option"); o.value = r; o.textContent = r; regionSel.appendChild(o);
      });
    }
    if (prev && [...regionSel.options].some((o) => o.value === prev)) regionSel.value = prev;
  }

  function setSubregionOptions(subSel, code, region, allLabel) {
    if (!subSel) return;
    const prev = subSel.value;
    subSel.innerHTML = "";
    if (allLabel) {
      const o = document.createElement("option"); o.value = ""; o.textContent = allLabel; subSel.appendChild(o);
    }
    const c = COUNTRIES[code];
    const subs = (c && c.regions[region]) || [];
    subs.forEach((s) => {
      const o = document.createElement("option"); o.value = s; o.textContent = s; subSel.appendChild(o);
    });
    if (prev && [...subSel.options].some((o) => o.value === prev)) subSel.value = prev;
  }

  function bindLocation(countrySel, regionSel, subSel, opts) {
    if (!countrySel) return;
    opts = opts || {};
    fillCountrySelect(countrySel, { all: opts.countryAll, placeholder: opts.countryPlaceholder });
    const refreshRegions = () => {
      setRegionOptions(regionSel, countrySel.value, opts.regionAll);
      setSubregionOptions(subSel, countrySel.value, regionSel ? regionSel.value : "", opts.subAll);
      if (opts.onChange) opts.onChange();
    };
    countrySel.addEventListener("change", refreshRegions);
    if (regionSel) regionSel.addEventListener("change", () => {
      setSubregionOptions(subSel, countrySel.value, regionSel.value, opts.subAll);
      if (opts.onChange) opts.onChange();
    });
    refreshRegions();
  }

  function countryName(code) {
    return (COUNTRIES[code] && COUNTRIES[code].name) || code || "";
  }

  /* ================= SESSION UI ================= */
  function updateSessionUI() {
    const s = getSession();
    const admin = !!s.isAdmin;
    const user = s.user;

    const userBadge = $("userBadge");
    if (userBadge) userBadge.textContent = admin ? "ADMIN" : (user && user.name ? user.name : "GUEST");
    if ($("adminBadge")) $("adminBadge").style.display = admin ? "inline-block" : "none";
    if ($("adminProfileThumb")) {
      $("adminProfileThumb").style.display = admin && user && user.photo ? "block" : "none";
      if (admin && user && user.photo) $("adminProfileThumb").src = user.photo;
    }
    if ($("menuAdminBtn")) $("menuAdminBtn").style.display = admin ? "block" : "none";
    if ($("adminNavBtn")) $("adminNavBtn").style.display = admin ? "flex" : "none";
    if ($("adminNotifComposer")) $("adminNotifComposer").style.display = admin ? "block" : "none";
    if ($("adminMsgPanel")) $("adminMsgPanel").style.display = admin ? "block" : "none";
    if ($("adminSettings")) $("adminSettings").style.display = admin ? "block" : "none";
    if ($("adminLocked")) $("adminLocked").style.display = admin ? "none" : "block";

    const feeInputs = ["feePhotoSpace","feeTechMeet","feeHouseView","feeTransportCalc","feeTransportMeet","feeReferralReward","saveFeeBtn"];
    feeInputs.forEach((id) => { const el = $(id); if (el) el.disabled = !admin; });
    if ($("feeLockNote")) $("feeLockNote").textContent = admin ? "" : "(Admin only)";

    const bar = $("adminProfileBar");
    if (bar) {
      const cfg = getAdminSettings();
      let show = admin;
      if (!admin && cfg.adminProfileVisibility === "all") show = true;
      if (!admin && cfg.adminProfileVisibility === "selected" && user && user.country) {
        const list = (cfg.adminProfileCountries || "").split(",").map((x) => x.trim().toUpperCase());
        show = list.includes(String(user.country).toUpperCase());
      }
      bar.classList.toggle("hidden", !show);
    }

    if ($("settingsProfilePhoto") && user && user.photo) $("settingsProfilePhoto").src = user.photo;
    if ($("removeProfilePhotoBtn")) $("removeProfilePhotoBtn").classList.toggle("hidden", !(user && user.photo));

    // applicant photo preview
    if ($("applicantProfilePhoto")) {
      if (state.applicantPhoto) {
        $("applicantProfilePhoto").src = state.applicantPhoto;
        $("removeApplicantProfilePhotoBtn").classList.remove("hidden");
      }
    }
  }

  /* ================= NOTIFICATIONS ================= */
  function addNotif(text) {
    const list = getNotifs();
    list.unshift({ id: uid(), text, ts: nowISO(), read: false });
    Store.set("notifications", list.slice(0, 100));
    renderNotifs();
  }

  function renderNotifs() {
    const list = getNotifs();
    const unread = list.filter((n) => !n.read).length;
    const cnt = $("notifCount");
    if (cnt) {
      cnt.textContent = unread;
      cnt.style.display = unread ? "inline-block" : "none";
    }
    const html = list.slice(0, 15).map((n) => `
      <div class="notif-item ${n.read ? "" : "unread"}">
        <span style="flex:1">${esc(n.text)}</span>
        <button class="n-del" onclick="deleteNotif('${n.id}')">🗑</button>
      </div>`).join("") || '<p class="muted small">No notifications</p>';
    if ($("notifList")) $("notifList").innerHTML = html;
    if ($("fullNotifList")) $("fullNotifList").innerHTML = list.map((n) => `
      <div class="notif-item ${n.read ? "" : "unread"}">
        <span style="flex:1">${esc(n.text)}<br><small class="muted">${new Date(n.ts).toLocaleString()}</small></span>
        <button class="n-del" onclick="deleteNotif('${n.id}')">🗑</button>
      </div>`).join("") || '<p class="muted small">No notifications</p>';
  }

  function deleteNotif(id) {
    Store.set("notifications", getNotifs().filter((n) => n.id !== id));
    renderNotifs();
  }

  function toggleNotifPanel() {
    const p = $("notifPanel");
    if (p) p.classList.toggle("open");
  }

  function markNotifsRead() {
    Store.set("notifications", getNotifs().map((n) => Object.assign(n, { read: true })));
    renderNotifs();
  }

  function adminBroadcast() {
    const t = ($("adminNotifText") && $("adminNotifText").value || "").trim();
    if (!t) return toast("Type a message first");
    addNotif("📢 " + t);
    $("adminNotifText").value = "";
    toast("Broadcast sent");
  }

  function adminSendToUser() {
    const t = ($("adminMsgText") && $("adminMsgText").value || "").trim();
    if (!t) return toast("Type a message first");
    addNotif("👑 Admin: " + t);
    $("adminMsgText").value = "";
    toast("Message sent");
  }

  /* ================= NAVIGATION ================= */
  function navigateTo(id) {
    document.querySelectorAll(".page").forEach((p) => p.classList.toggle("active", p.id === id));
    document.querySelectorAll(".bottom-nav .nav-btn").forEach((b) => b.classList.toggle("active", b.dataset.page === id));
    window.scrollTo({ top: 0, behavior: "smooth" });

    if (id === "page-postings") applyPostingsFilters();
    if (id === "page-search") { if (!state.searchMap) initSearchMap(); renderSearchMap(); }
    if (id === "page-favorites") renderFavorites();
    if (id === "page-chat") renderChat();
    if (id === "page-notifications") renderNotifs();
    if (id === "page-settings") loadSettingsToUI();
    if (id === "page-admin") refreshAdmin();
    if (id === "page-transport") renderTransport();
    if (id === "page-referral") renderReferral();
    if (id === "page-photo") selectPostingType(state.postingType || "house");
  }

  function toggleMenu(force) {
    const d = $("menuDrawer"), o = $("menuOverlay");
    if (!d || !o) return;
    const open = typeof force === "boolean" ? force : !d.classList.contains("open");
    d.classList.toggle("open", open);
    o.classList.toggle("open", open);
  }

  function menuGo(id) { toggleMenu(false); navigateTo(id); }
  function goBack() { history.back(); }
  function goForward() { history.forward(); }

  function logout() {
    Store.set("session", { user: null, isAdmin: false });
    updateSessionUI();
    toast("Logged out");
    navigateTo("page-home");
  }

  function exitApp() {
    try { window.close(); } catch (e) {}
    toast("You can close this tab");
  }

  /* ================= HOME ================= */
  function renderHome() {
    renderCountryTabs();
    renderRegionGrid();
  }

  function renderCountryTabs() {
    const el = $("countryTabs");
    if (!el) return;
    const codes = ["CM", "NG", "GH", "KE", "FR", "DE", "ES", "IT", "PT", "AE", "SA", "CN", "RU", "NL", "US", "GB", "SN", "CI"];
    el.innerHTML = codes.map((c) => `<button class="country-tab ${c === state.homeCountry ? "active" : ""}" onclick="setHomeCountry('${c}')">${esc(COUNTRIES[c] ? COUNTRIES[c].name : c)}</button>`).join("");
    if ($("homeSearchCountry")) $("homeSearchCountry").value = countryName(state.homeCountry);
  }

  function renderRegionGrid() {
    const el = $("regionGrid");
    if (!el) return;
    const c = COUNTRIES[state.homeCountry];
    el.innerHTML = c ? Object.keys(c.regions).map((r) => `<div class="region-card ${r === state.homeRegion ? "active" : ""}" onclick="selectHomeRegion('${esc(r)}')">${esc(r)}</div>`).join("") : "";
    if (state.homeRegion) showSubregions(state.homeRegion);
  }

  function setHomeCountry(code) {
    state.homeCountry = code;
    state.homeRegion = null;
    state.homeSubregion = null;
    if ($("subregionPanel")) $("subregionPanel").classList.add("hidden");
    if ($("streetPanel")) $("streetPanel").classList.add("hidden");
    if ($("houseResults")) $("houseResults").classList.add("hidden");
    renderHome();
  }

  function selectHomeRegion(region) {
    state.homeRegion = region;
    state.homeSubregion = null;
    renderRegionGrid();
    showSubregions(region);
  }

  function showSubregions(region) {
    const panel = $("subregionPanel");
    if (!panel) return;
    panel.classList.remove("hidden");
    if ($("currentRegionName")) $("currentRegionName").textContent = region;
    const c = COUNTRIES[state.homeCountry];
    const subs = (c && c.regions[region]) || [];
    $("subregionList").innerHTML = subs.map((s) => `<span class="chip ${s === state.homeSubregion ? "active" : ""}" onclick="selectHomeSubregion('${esc(s)}')">${esc(s)}</span>`).join("");
  }

  function selectHomeSubregion(sub) {
    state.homeSubregion = sub;
    showSubregions(state.homeRegion);
    const houses = getHouses().filter((h) => h.country === state.homeCountry && h.region === state.homeRegion && h.subregion === sub);
    showHouseResults(houses, `Houses in ${sub}`);
    const streets = [...new Set(houses.map((h) => h.street).filter(Boolean))];
    if (streets.length && $("streetPanel")) {
      $("streetPanel").classList.remove("hidden");
      $("streetList").innerHTML = streets.map((s) => `<span class="chip" onclick="filterByStreet('${esc(s)}')">${esc(s)}</span>`).join("");
    } else if ($("streetPanel")) {
      $("streetPanel").classList.add("hidden");
    }
  }

  function filterByStreet(street) {
    const houses = getHouses().filter((h) => h.country === state.homeCountry && h.region === state.homeRegion && h.subregion === state.homeSubregion && h.street === street);
    showHouseResults(houses, `Houses on ${street}`);
  }

  function showHouseResults(houses, title) {
    if (!houses.length) {
      if ($("houseResults")) $("houseResults").classList.add("hidden");
      toast("No houses found");
      return;
    }
    const panel = $("houseResults");
    if (panel) panel.classList.remove("hidden");
    const list = $("houseList");
    if (list) list.innerHTML = houses.map(houseCard).join("");
    if ($("searchCountInfo")) $("searchCountInfo").textContent = `${title || "Results"}: ${houses.length} house(s)`;
  }

  function posterPhoto(item) {
    return item.posterProfilePhoto || "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='80' height='80'%3E%3Crect width='80' height='80' fill='%231e293b'/%3E%3Ctext x='40' y='48' font-size='32' text-anchor='middle' fill='%2364748b'%3E👤%3C/text%3E%3C/svg%3E";
  }

  function houseCard(h) {
    const fav = (Store.get("favorites", []) || []).includes(h.id);
    return `<div class="house-card">
      <div class="house-card-head">
        <img class="avatar" src="${posterPhoto(h)}" alt="poster">
        <div style="min-width:0">
          <strong>${esc(h.title || "House")}</strong>
          <div class="muted small">${esc(h.houseType || "")} • ${esc(h.rooms || "")} room(s)</div>
        </div>
      </div>
      <div class="rent">${fmt(h.rent)} / month</div>
      <div class="muted small">${esc([h.subregion, h.region, countryName(h.country)].filter(Boolean).join(" • "))}</div>
      <div class="muted small">${esc(h.street || "")}</div>
      <div class="house-actions">
        <button class="btn-secondary btn-small" onclick="requestDirections(houseById('${h.id}'))">🧭 Directions</button>
        <button class="btn-primary btn-small" onclick="unlockContact('${h.id}')">🔒 Contact</button>
        <button class="btn-secondary btn-small" onclick="toggleFavorite('${h.id}')">${fav ? "⭐" : "☆"}</button>
      </div>
    </div>`;
  }

  function houseById(id) { return getHouses().find((h) => h.id === id) || null; }

  function toggleFavorite(id) {
    const favs = Store.get("favorites", []);
    const i = favs.indexOf(id);
    if (i >= 0) favs.splice(i, 1); else favs.push(id);
    Store.set("favorites", favs);
    renderFavorites();
    toast(i >= 0 ? "Removed from favorites" : "Added to favorites");
  }

  function renderFavorites() {
    const el = $("favoritesList");
    if (!el) return;
    const favs = Store.get("favorites", []);
    const items = getHouses().filter((h) => favs.includes(h.id));
    el.innerHTML = items.length ? items.map(postingCard).join("") : '<p class="muted small">No favorites yet</p>';
  }

  /* ================= COUNTRY COMBO ================= */
  function renderComboList(filter) {
    const list = $("countryComboList");
    if (!list) return;
    const q = (filter || "").toLowerCase();
    const items = Object.keys(COUNTRIES).filter((c) => {
      const n = COUNTRIES[c].name.toLowerCase();
      return !q || n.includes(q) || c.toLowerCase().includes(q);
    });
    list.innerHTML = items.map((c) => `<div class="combo-item" onclick="chooseHomeCountry('${c}')">${esc(COUNTRIES[c].name)} <small class="muted">${c}</small></div>`).join("");
    list.classList.toggle("open", items.length > 0);
  }

  function chooseHomeCountry(code) {
    state.homeCountry = code;
    if ($("homeSearchCountry")) $("homeSearchCountry").value = countryName(code);
    if ($("countryComboList")) $("countryComboList").classList.remove("open");
    renderHome();
  }

  function onCountryComboFocus() { renderComboList($("homeSearchCountry").value); }
  function onCountryComboInput() { renderComboList($("homeSearchCountry").value); }
  function onCountryComboKey(e) {
    const list = $("countryComboList");
    if (e.key === "Enter") {
      const first = list && list.querySelector(".combo-item");
      if (first) first.click();
    } else if (e.key === "Escape") {
      if (list) list.classList.remove("open");
    }
  }

  function homeQuickSearch() {
    const q = ($("homeSearchCountry").value || "").trim().toLowerCase();
    let code = state.homeCountry;
    Object.keys(COUNTRIES).forEach((c) => {
      if (COUNTRIES[c].name.toLowerCase() === q || c.toLowerCase() === q) code = c;
    });
    const region = ($("homeSearchRegion").value || "").trim().toLowerCase();
    const area = ($("homeSearchArea").value || "").trim().toLowerCase();
    const houses = getHouses().filter((h) => {
      if (h.country !== code) return false;
      if (region && !(h.region || "").toLowerCase().includes(region)) return false;
      if (area && !(`${h.street || ""} ${h.subregion || ""}`.toLowerCase().includes(area))) return false;
      return true;
    });
    showHouseResults(houses, "Search results");
  }

  /* ================= HOUSE FINDER ================= */
  async function findMatchingHouses() {
    const type = $("finderType").value;
    const rooms = Number($("finderRooms").value || 0);
    const min = Number($("finderBudgetMin").value || 0);
    const max = Number($("finderBudgetMax").value || 0);
    const area = ($("finderArea").value || "").trim().toLowerCase();
    const desc = ($("finderDescription").value || "").trim().toLowerCase();

    const houses = getHouses().filter((h) => {
      if (type !== "any" && h.houseType !== type) return false;
      if (rooms && Number(h.rooms || 0) < rooms) return false;
      if (min && Number(h.rent || 0) < min) return false;
      if (max && Number(h.rent || 0) > max) return false;
      if (area && !(`${h.street || ""} ${h.subregion || ""} ${h.region || ""}`.toLowerCase().includes(area))) return false;
      if (desc) {
        const words = desc.split(/\s+/).filter((w) => w.length > 3);
        const hay = `${h.title || ""} ${h.description || ""}`.toLowerCase();
        if (words.length && !words.some((w) => hay.includes(w))) return false;
      }
      return true;
    });

    const res = $("finderResults");
    if (res) res.innerHTML = houses.length ? houses.map(houseCard).join("") : '<p class="muted small">No matching houses found</p>';
    renderFinderMap(houses);
  }

  function renderFinderMap(houses) {
    const el = $("finderMap");
    if (!el || typeof L === "undefined") return;
    el.style.display = "block";
    if (!state.finderMap) {
      state.finderMap = L.map("finderMap").setView(CENTERS.CM, 6);
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", { attribution: "© OpenStreetMap" }).addTo(state.finderMap);
    }
    if (state.finderLayer) state.finderMap.removeLayer(state.finderLayer);
    state.finderLayer = L.layerGroup().addTo(state.finderMap);
    const pts = [];
    houses.forEach((h) => {
      if (!h.lat || !h.lng) return;
      const m = L.marker([h.lat, h.lng]).addTo(state.finderLayer)
        .bindPopup(`<strong>${esc(h.title || "House")}</strong><br>${fmt(h.rent)} / month`);
      pts.push([h.lat, h.lng]);
    });
    if (pts.length) state.finderMap.fitBounds(L.latLngBounds(pts).pad(0.2));
  }

  /* ================= POSTINGS ================= */
  function collectPostings() {
    const houses = getHouses().map((h) => Object.assign({ kind: "house" }, h));
    const tech = getTech().map((t) => Object.assign({ kind: "technician" }, t));
    const drivers = getDrivers().map((d) => Object.assign({ kind: "driver" }, d));
    return [...houses, ...tech, ...drivers].sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
  }

  function postingCard(item) {
    const kind = item.kind || "house";
    const pill = kind === "house" ? "🏠 House" : kind === "technician" ? "🔧 Technician" : "🚚 Driver";
    const money = kind === "house" ? `${fmt(item.rent)} / month` : `Budget: ${fmt(item.budget)}`;
    const loc = [item.subregion, item.region, countryName(item.country)].filter(Boolean).join(" • ");
    return `<div class="posting-card">
      <div class="posting-head">
        <img class="avatar" src="${posterPhoto(item)}" alt="poster">
        <div style="min-width:0">
          <strong>${esc(item.title || pill)}</strong>
          <div class="muted small">${esc(loc)}</div>
        </div>
      </div>
      <span class="type-pill">${pill}</span>
      <div class="rent">${money}</div>
      <div class="muted small">${esc((item.description || item.items || item.notes || "").slice(0, 110))}</div>
      <div class="posting-actions">
        <button class="btn-secondary btn-small" onclick="requestDirections(postingById('${item.id}'))">🧭 Directions</button>
        <button class="btn-primary btn-small" onclick="unlockContact('${item.id}')">🔒 Contact</button>
        <button class="btn-secondary btn-small" onclick="toggleFavorite('${item.id}')">${(Store.get("favorites", []) || []).includes(item.id) ? "⭐" : "☆"}</button>
      </div>
    </div>`;
  }

  function postingById(id) { return collectPostings().find((p) => p.id === id) || null; }

  function setPostingsType(type) {
    state.postingsType = type;
    document.querySelectorAll(".filter-chip").forEach((c) => c.classList.toggle("active", c.dataset.type === type));
    applyPostingsFilters();
  }

  function onPostingsCountryChange() {
    const c = $("postingsCountry").value;
    setRegionOptions($("postingsRegion"), c, "All Regions");
    setSubregionOptions($("postingsSubregion"), c, $("postingsRegion").value, "All Sub-regions");
    applyPostingsFilters();
  }

  function applyPostingsFilters() {
    const q = ($("postingsSearch") && $("postingsSearch").value || "").trim().toLowerCase();
    const country = $("postingsCountry") ? $("postingsCountry").value : "";
    const region = $("postingsRegion") ? $("postingsRegion").value : "";
    const sub = $("postingsSubregion") ? $("postingsSubregion").value : "";
    let items = collectPostings();

    if (state.postingsType !== "all") items = items.filter((i) => i.kind === state.postingsType);
    if (country) items = items.filter((i) => i.country === country);
    if (region) items = items.filter((i) => i.region === region);
    if (sub) items = items.filter((i) => i.subregion === sub);
    if (q) {
      items = items.filter((i) => `${i.title || ""} ${i.description || ""} ${i.street || ""} ${i.subregion || ""} ${i.region || ""}`.toLowerCase().includes(q));
    }

    if ($("postingsCountInfo")) $("postingsCountInfo").textContent = `${items.length} posting(s)`;
    if ($("postingsList")) $("postingsList").innerHTML = items.length ? items.map(postingCard).join("") : '<p class="muted small">No postings found</p>';
  }

  /* ================= SEARCH + MAPS ================= */
  function initSearchMap() {
    if (typeof L === "undefined") return;
    state.searchMap = L.map("searchMap").setView(CENTERS.CM, 7);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", { attribution: "© OpenStreetMap" }).addTo(state.searchMap);
    state.searchLayer = L.layerGroup().addTo(state.searchMap);
  }

  function renderSearchMap(houses) {
    if (!state.searchMap) initSearchMap();
    if (!state.searchMap) return;
    if (state.searchLayer) state.searchMap.removeLayer(state.searchLayer);
    state.searchLayer = L.layerGroup().addTo(state.searchMap);
    const list = houses || getHouses();
    const pts = [];
    list.forEach((h) => {
      if (!h.lat || !h.lng) return;
      const icon = L.divIcon({
        className: "house-amount-marker",
        html: `<div style="background:#0c4a6e;color:#fff;font-size:11px;padding:2px 6px;border-radius:10px;white-space:nowrap;box-shadow:0 1px 4px rgba(0,0,0,.4);">${Number(h.rent || 0).toLocaleString()} FCFA</div>`,
        iconSize: [70, 24], iconAnchor: [35, 24]
      });
      const m = L.marker([h.lat, h.lng], { icon }).addTo(state.searchLayer)
        .bindPopup(`<strong>${esc(h.title || "House")}</strong><br>${fmt(h.rent)} / month`);
      pts.push([h.lat, h.lng]);
    });
    if (pts.length) state.searchMap.fitBounds(L.latLngBounds(pts).pad(0.2));
  }

  async function searchOnMap() {
    const q = ($("mapSearchInput").value || "").trim();
    if (!q) return;
    const p = await geocode(q);
    if (!p) return toast("Location not found");
    if (!state.searchMap) initSearchMap();
    state.searchMap.setView([p.lat, p.lon], 13);
    renderSearchMap(getHouses().filter((h) => h.lat && h.lng));
    toast("Map moved");
  }

  function performSearch() {
    const c = $("searchCountry") ? $("searchCountry").value : "";
    const r = $("searchRegion") ? $("searchRegion").value : "";
    const s = $("searchSubregion") ? $("searchSubregion").value : "";
    const street = ($("searchStreet") && $("searchStreet").value || "").trim().toLowerCase();
    const items = getHouses().filter((h) => {
      if (c && h.country !== c) return false;
      if (r && h.region !== r) return false;
      if (s && h.subregion !== s) return false;
      if (street && !(h.street || "").toLowerCase().includes(street)) return false;
      return true;
    });
    if ($("searchResults")) $("searchResults").innerHTML = items.length ? items.map(houseCard).join("") : '<p class="muted small">No houses found</p>';
    renderSearchMap(items);
  }

  /* ================= GEOCODING / ROUTING ================= */
  async function geocode(q) {
    if (!q) return null;
    try {
      const r = await fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(q)}`, {
        headers: { "Accept": "application/json" }
      });
      const d = await r.json();
      if (d && d[0]) return { lat: parseFloat(d[0].lat), lon: parseFloat(d[0].lon), display: d[0].display_name };
    } catch (e) {}
    return null;
  }

  async function osrmRoute(from, to) {
    const url = `https://router.project-osrm.org/route/v1/driving/${from.lon},${from.lat};${to.lon},${to.lat}?overview=full&geometries=geojson&steps=true`;
    const r = await fetch(url);
    const d = await r.json();
    if (!d.routes || !d.routes[0]) throw new Error("no route");
    return d.routes[0];
  }

  /* ================= POSTING CREATION ================= */
  function selectPostingType(type) {
    state.postingType = type;
    document.querySelectorAll(".posting-type-card").forEach((c) => c.classList.toggle("active", c.dataset.type === type));
    ["housePostingForm", "technicianPostingForm", "driverPostingForm"].forEach((id) => {
      const el = $(id); if (el) el.classList.add("hidden");
    });
    const map = { house: "housePostingForm", technician: "technicianPostingForm", driver: "driverPostingForm" };
    const form = $(map[type]);
    if (form) form.classList.remove("hidden");
  }

  async function startCamera() {
    try {
      state.camStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: state.camFacing }, audio: false
      });
      const v = $("cameraFeed");
      if (v) { v.srcObject = state.camStream; v.play(); }
    } catch (e) {
      toast("Camera not available");
    }
  }

  function flipCamera() {
    state.camFacing = state.camFacing === "environment" ? "user" : "environment";
    stopCamera();
    startCamera();
  }

  function stopCamera() {
    if (state.camStream) {
      state.camStream.getTracks().forEach((t) => t.stop());
      state.camStream = null;
    }
    const v = $("cameraFeed");
    if (v) v.srcObject = null;
  }

  function capturePhoto() {
    const v = $("cameraFeed"), c = $("cameraCanvas");
    if (!v || !c || !v.videoWidth) return toast("Start camera first");
    c.width = v.videoWidth; c.height = v.videoHeight;
    c.getContext("2d").drawImage(v, 0, 0);
    const data = c.toDataURL("image/jpeg", 0.8);
    addPostPhoto(data);
  }

  function addPostPhoto(data) {
    if (state.postPhotos.length >= state.photoCapacity) {
      toast("Photo limit reached — purchase extra space");
      if ($("extraSpaceBtn")) $("extraSpaceBtn").classList.remove("hidden");
      return;
    }
    state.postPhotos.push(data);
    renderPhotoPreview();
  }

  function renderPhotoPreview() {
    const grid = $("photoPreviewGrid");
    if (grid) {
      grid.innerHTML = state.postPhotos.map((src, i) =>
        `<div style="position:relative"><img src="${src}" alt="photo">
          <button class="btn-danger btn-small" style="position:absolute;top:3px;right:3px;padding:2px 6px" onclick="removePostPhoto(${i})">✕</button>
        </div>`).join("");
    }
    const left = Math.max(0, state.photoCapacity - state.postPhotos.length);
    if ($("photoCountInfo")) $("photoCountInfo").textContent = `${state.postPhotos.length} / ${state.photoCapacity} — ${left} left`;
    if ($("extraSpaceBtn")) $("extraSpaceBtn").classList.toggle("hidden", left > 0);
  }

  function removePostPhoto(i) {
    state.postPhotos.splice(i, 1);
    renderPhotoPreview();
  }

  function uploadPhotos() {
    const input = $("photoFileInput");
    if (!input || !input.files) return;
    [...input.files].forEach((f) => {
      const reader = new FileReader();
      reader.onload = (e) => addPostPhoto(e.target.result);
      reader.readAsDataURL(f);
    });
    input.value = "";
  }

  function purchaseExtraSpace() {
    const fees = getFees();
    openPaywall("Extra photo space", fees.feePhotoSpace, Math.round(fees.feePhotoSpace * getAdminSettings().commissionPercent / 100), () => {
      state.photoCapacity += 50;
      renderPhotoPreview();
      toast("Extra space added (+50 photos)");
    });
  }

  function currentPosterPhoto() {
    const s = getSession();
    return state.applicantPhoto || (s.user && s.user.photo) || "";
  }

  function initPostMap() {
    const box = $("postMapContainer");
    if (!box || typeof L === "undefined") return;
    if (!state.postMap) {
      state.postMap = L.map("postMapContainer").setView(CENTERS.CM, 6);
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", { attribution: "© OpenStreetMap" }).addTo(state.postMap);
      state.postMap.on("click", (e) => {
        state.postLatLng = { lat: e.latlng.lat, lng: e.latlng.lng };
        if (state.postMarker) state.postMap.removeLayer(state.postMarker);
        state.postMarker = L.marker(e.latlng).addTo(state.postMap);
      });
    }
    setTimeout(() => state.postMap.invalidateSize(), 200);
  }

  async function submitHousePost() {
    const title = ($("postTitle").value || "").trim();
    const rent = Number($("postRent").value || 0);
    const country = $("postCountry").value, region = $("postRegion").value, subregion = $("postSubregion").value;
    if (!title) return toast("Enter a house title");
    if (!rent) return toast("Enter the monthly rent");
    if (!country || !region || !subregion) return toast("Select country, region and sub-region");

    let lat = state.postLatLng && state.postLatLng.lat;
    let lng = state.postLatLng && state.postLatLng.lng;
    if (!lat || !lng) {
      const q = `${($("postStreet").value || "")}, ${subregion}, ${region}, ${countryName(country)}`;
      const p = await geocode(q);
      if (p) { lat = p.lat; lng = p.lon; }
      else { [lat, lng] = CENTERS[country] || CENTERS.CM; }
    }

    const leaseSel = $("postLease").value;
    const lease = leaseSel === "custom" ? Number($("postCustomLease").value || 12) : Number(leaseSel || 12);

    const house = {
      id: uid(), kind: "house",
      title, description: ($("postDescription").value || "").trim(),
      houseType: $("postType").value, rooms: Number($("postRooms").value || 1),
      rent, commission: Number($("postCommission").value || 0), leaseMonths: lease,
      country, region, subregion, street: ($("postStreet").value || "").trim(),
      lat, lng,
      photos: state.postPhotos.slice(0, 6),
      posterProfilePhoto: currentPosterPhoto(),
      posterName: (getSession().user && getSession().user.name) || "Applicant",
      posterPhone: (getSession().user && getSession().user.phone) || "",
      createdAt: nowISO()
    };
    const list = getHouses(); list.unshift(house); saveHouses(list);
    state.postPhotos = []; renderPhotoPreview();
    state.postLatLng = null;
    if (state.postMarker && state.postMap) { state.postMap.removeLayer(state.postMarker); state.postMarker = null; }
    addNotif(`🏠 New house posted: ${title}`);
    toast("House posted");
    navigateTo("page-postings");
  }

  function submitTechnicianPost() {
    const title = ($("techTitle").value || "").trim();
    const country = $("techCountry").value, region = $("techRegion").value, subregion = $("techSubregion").value;
    if (!title) return toast("Enter a title");
    if (!country || !region || !subregion) return toast("Select location");
    const item = {
      id: uid(), kind: "technician",
      type: $("techType").value, title,
      description: ($("techDescription").value || "").trim(),
      urgency: $("techUrgency").value, budget: Number($("techBudget").value || 0),
      country, region, subregion, street: ($("techStreet").value || "").trim(),
      date: $("techDate").value || "", phone: ($("techPhone").value || "").trim(),
      posterProfilePhoto: currentPosterPhoto(),
      posterName: (getSession().user && getSession().user.name) || "Applicant",
      createdAt: nowISO()
    };
    const list = getTech(); list.unshift(item); Store.set("technicianRequests", list);
    addNotif(`🔧 Technician request: ${title}`);
    toast("Technician request posted");
    navigateTo("page-postings");
  }

  function submitDriverPost() {
    const title = ($("driverTitle").value || "").trim();
    const country = $("driverCountry").value, region = $("driverRegion").value, subregion = $("driverSubregion").value;
    if (!title) return toast("Enter a title");
    if (!country || !region || !subregion) return toast("Select location");
    const item = {
      id: uid(), kind: "driver",
      title,
      from: ($("driverFrom").value || "").trim(), to: ($("driverTo").value || "").trim(),
      distance: Number($("driverDistance").value || 0), date: $("driverDate").value || "",
      vehicle: $("driverVehicle").value, items: ($("driverItems").value || "").trim(),
      budget: Number($("driverBudget").value || 0),
      country, region, subregion, street: ($("driverStreet").value || "").trim(),
      notes: ($("driverNotes").value || "").trim(), phone: ($("driverPhone").value || "").trim(),
      posterProfilePhoto: currentPosterPhoto(),
      posterName: (getSession().user && getSession().user.name) || "Applicant",
      createdAt: nowISO()
    };
    const list = getDrivers(); list.unshift(item); Store.set("driverRequests", list);
    addNotif(`🚚 Driver request: ${title}`);
    toast("Driver request posted");
    navigateTo("page-postings");
  }

  /* ================= PAYMENT ================= */
  function updatePayOptionHint() {
    const method = document.querySelector('input[name="payMethod"]:checked');
    const m = method ? method.value : "orange";
    const s = getAdminSettings();
    const map = { orange: s.adminOrange, mtn: s.adminMTN, bank: s.adminBank, visa: "Visa •••• 4242", mastercard: "Mastercard •••• 5555" };
    if ($("recipientNumber")) $("recipientNumber").textContent = map[m] || s.adminOrange;
    if ($("bankPicker")) $("bankPicker").classList.toggle("hidden", m !== "bank");
    if ($("cardForm")) $("cardForm").classList.toggle("hidden", !(m === "visa" || m === "mastercard"));
    if (m === "bank" && $("bankSelect") && !$("bankSelect").options.length) initBankSelect();
  }

  function initBankSelect() {
    const banks = ["Afriland First Bank", "BICEC", "UBA Cameroon", "Ecobank", "Standard Chartered", "Société Générale", "Access Bank", "Orange Bank"];
    const sel = $("bankSelect");
    if (!sel) return;
    sel.innerHTML = '<option value="">— Choose a bank —</option>' + banks.map((b) => `<option>${b}</option>`).join("");
  }

  function updateBankDetails() {
    const b = $("bankSelect") ? $("bankSelect").value : "";
    if ($("bankInfo")) $("bankInfo").textContent = b ? `${b} • Account: 10002-0001-2345-6789 • Swift: INAHCMCX` : "";
  }

  function formatCardNumber(el) {
    const digits = el.value.replace(/\D/g, "").slice(0, 16);
    el.value = digits.replace(/(.{4})/g, "$1 ").trim();
  }
  function formatExpiry(el) {
    const d = el.value.replace(/\D/g, "").slice(0, 4);
    el.value = d.length > 2 ? d.slice(0, 2) + "/" + d.slice(2) : d;
  }

  function validateSenderReceiver() {
    const s = $("senderAccount").value.trim(), r = $("receiverAccount").value.trim();
    const out = $("srValidation");
    if (!out) return;
    if (!s || !r) { out.className = "sr-validation"; out.textContent = "Fill both sender and receiver accounts"; return; }
    if (s.length < 4 || r.length < 4) { out.className = "sr-validation bad"; out.textContent = "Account numbers look too short"; return; }
    out.className = "sr-validation ok"; out.textContent = "✓ Sender & receiver accounts OK";
  }

  function validatePayAccount() {
    const v = $("payAccountNumber").value.trim();
    const out = $("accountValidation");
    if (!out) return;
    if (!v) { out.className = "account-validation"; out.textContent = ""; return; }
    if (v.length < 4) { out.className = "account-validation bad"; out.textContent = "Transaction code too short"; return; }
    out.className = "account-validation ok"; out.textContent = "✓ Transaction code OK";
  }

  function updateLiveSummary() {
    const base = Number($("payAmountInput") ? $("payAmountInput").value : 0) || 0;
    const rate = Number(getAdminSettings().commissionPercent || 10);
    const commission = Math.round(base * rate / 100);
    const total = base + commission;
    if ($("payAmount")) $("payAmount").textContent = fmt(base);
    if ($("payCommission")) $("payCommission").textContent = fmt(commission);
    if ($("payAdmin")) $("payAdmin").textContent = fmt(commission);
    if ($("payTotal")) $("payTotal").textContent = fmt(total);
    if ($("liveSummary")) $("liveSummary").textContent = `Total to pay: ${fmt(total)} (commission ${rate}% = ${fmt(commission)})`;
  }

  function setPayment(purpose, amount, onSuccess) {
    const rate = Number(getAdminSettings().commissionPercent || 10);
    const commission = Math.round(amount * rate / 100);
    state.payment = { purpose, amount, commission, onSuccess };
    if ($("payPurpose")) $("payPurpose").textContent = purpose;
    if ($("payAmountInput")) $("payAmountInput").value = amount;
    updateLiveSummary();
    updatePayOptionHint();
    navigateTo("page-payment");
  }

  function openPaywall(msg, amount, commission, onPaid) {
    if ($("paywallMsg")) $("paywallMsg").textContent = msg || "Unlock this information";
    if ($("paywallAmount")) $("paywallAmount").textContent = fmt(amount);
    if ($("paywallCommission")) $("paywallCommission").textContent = fmt(commission);
    state.paywall = { amount, commission, onPaid };
    openModal("imagePaywallModal");
  }

  function goToPaywallPayment() {
    closeModal("imagePaywallModal");
    const pw = state.paywall || { amount: getFees().feeHouseView, onPaid: null };
    setPayment("Information unlock", pw.amount, pw.onPaid);
  }

  function unlockContact(id) {
    const item = postingById(id) || houseById(id);
    if (!item) return toast("Posting not found");
    const unlocked = Store.get("unlocked", []);
    if (unlocked.includes(id)) {
      return toast("Contact: " + (item.posterPhone || item.phone || "see admin"));
    }
    const fees = getFees();
    const amount = fees.feeHouseView;
    openPaywall(`Unlock contact for “${item.title || "posting"}”`, amount, Math.round(amount * getAdminSettings().commissionPercent / 100), () => {
      const u = Store.get("unlocked", []); u.push(id); Store.set("unlocked", u);
      toast("Contact unlocked: " + (item.posterPhone || item.phone || "see admin"));
      addNotif(`🔓 Contact unlocked for ${item.title || "posting"}`);
    });
  }

  function processPayment() {
    const base = Number($("payAmountInput").value || 0);
    if (!base) return toast("Enter an amount");
    const account = $("payAccountNumber").value.trim();
    const sender = $("senderAccount").value.trim();
    const receiver = $("receiverAccount").value.trim();
    if (account.length < 4) return toast("Enter a valid transaction code");
    if (sender.length < 4 || receiver.length < 4) return toast("Fill sender and receiver accounts");

    const methodEl = document.querySelector('input[name="payMethod"]:checked');
    const method = methodEl ? methodEl.value : "orange";
    const rate = Number(getAdminSettings().commissionPercent || 10);
    const commission = Math.round(base * rate / 100);
    const total = base + commission;
    const recipient = $("recipientNumber") ? $("recipientNumber").textContent : "";
    const purpose = state.payment ? state.payment.purpose : "Payment";

    state.pendingTxn = { base, commission, total, method, recipient, purpose, account, sender, receiver };

    if ($("confirmTxnIntro")) $("confirmTxnIntro").textContent = "You are about to do this transaction:";
    if ($("confirmTxnBody")) {
      $("confirmTxnBody").innerHTML = `
        <div class="summary-row"><span>Purpose</span><strong>${esc(purpose)}</strong></div>
        <div class="summary-row"><span>Method</span><strong>${esc(method.toUpperCase())}</strong></div>
        <div class="summary-row"><span>Recipient</span><strong>${esc(recipient)}</strong></div>
        <div class="summary-row"><span>Amount</span><strong>${fmt(base)}</strong></div>
        <div class="summary-row"><span>Commission (${rate}%)</span><strong>${fmt(commission)}</strong></div>
        <div class="summary-row total"><span>Total</span><strong>${fmt(total)}</strong></div>`;
    }
    openModal("confirmTxnModal");
  }

  function confirmTransaction() {
    const p = state.pendingTxn;
    if (!p) return;
    closeModal("confirmTxnModal");
    const txn = {
      id: uid(), ts: nowISO(),
      purpose: p.purpose, amount: p.base, commission: p.commission, total: p.total,
      method: p.method, recipient: p.recipient, account: p.account,
      user: (getSession().user && getSession().user.email) || "guest",
      status: "completed"
    };
    const list = getTxns(); list.unshift(txn); Store.set("transactions", list);
    state.lastTxn = txn;

    if ($("receiptSection")) $("receiptSection").classList.remove("hidden");
    if ($("receiptDetails")) $("receiptDetails").innerHTML = receiptHTML(txn, false);
    if ($("receiptBody")) $("receiptBody").innerHTML = receiptHTML(txn, true);
    if ($("smsPreview")) {
      $("smsPreview").classList.remove("hidden");
      if ($("smsText")) $("smsText").textContent = `Payment of ${fmt(txn.total)} to ${txn.recipient} (${txn.method.toUpperCase()}) — Ref ${txn.id}. Commission: ${fmt(txn.commission)}.`;
    }
    if ($("transferStatus")) $("transferStatus").textContent = "✅ Transfer completed successfully";
    addNotif(`💳 Payment of ${fmt(txn.total)} successful`);
    toast("Payment successful");

    if (state.payment && typeof state.payment.onSuccess === "function") {
      try { state.payment.onSuccess(txn); } catch (e) {}
    }
    state.pendingTxn = null;
  }

  function receiptHTML(txn, withQr) {
    let qr = "";
    if (withQr && window.qrcode) {
      try {
        const q = window.qrcode(0, "M");
        q.addData(JSON.stringify({ id: txn.id, total: txn.total }));
        q.make();
        qr = `<div class="qr">${q.createImgTag(4, 8)}</div>`;
      } catch (e) {}
    }
    return `
      <h2 style="text-align:center;margin:0 0 4px">I NEED A HOME</h2>
      <p style="text-align:center;margin:0 0 12px" class="muted small">Payment Receipt — by BAME OLIVIER K.</p>
      <div class="summary-row"><span>Reference</span><strong>${esc(txn.id)}</strong></div>
      <div class="summary-row"><span>Date</span><strong>${new Date(txn.ts).toLocaleString()}</strong></div>
      <div class="summary-row"><span>Purpose</span><strong>${esc(txn.purpose)}</strong></div>
      <div class="summary-row"><span>Method</span><strong>${esc(String(txn.method).toUpperCase())}</strong></div>
      <div class="summary-row"><span>Recipient</span><strong>${esc(txn.recipient)}</strong></div>
      <div class="summary-row"><span>Amount</span><strong>${fmt(txn.amount)}</strong></div>
      <div class="summary-row"><span>Commission</span><strong>${fmt(txn.commission)}</strong></div>
      <div class="summary-row total"><span>Total Paid</span><strong>${fmt(txn.total)}</strong></div>
      <div class="summary-row"><span>Status</span><strong>${esc(txn.status)}</strong></div>
      ${qr}`;
  }

  function openReceiptModal() {
    if (!state.lastTxn) return toast("No receipt yet");
    if ($("receiptBody")) $("receiptBody").innerHTML = receiptHTML(state.lastTxn, true);
    openModal("receiptModal");
  }
  function closeReceiptModal() { closeModal("receiptModal"); }

  function downloadReceiptPDF() {
    if (!state.lastTxn) return toast("No receipt yet");
    const area = $("printArea");
    if (area) area.innerHTML = receiptHTML(state.lastTxn, true);
    window.print();
  }

  function saveReceipt() {
    if (!state.lastTxn) return toast("No receipt yet");
    const html = `<!doctype html><html><head><meta charset="utf-8"><title>Receipt</title></head><body>${receiptHTML(state.lastTxn, false)}</body></html>`;
    const blob = new Blob([html], { type: "text/html" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `receipt-${state.lastTxn.id}.html`;
    a.click();
    toast("Receipt saved");
  }

  function sendReceiptToEmail() {
    if (!state.lastTxn) return toast("No receipt yet");
    const t = state.lastTxn;
    const body = `Payment receipt ${t.id}%0A${t.purpose}%0ATotal: ${t.total} FCFA`;
    location.href = `mailto:?subject=Payment Receipt ${t.id}&body=${body}`;
  }

  function shareReceipt(platform) {
    if (!state.lastTxn) return toast("No receipt yet");
    const t = state.lastTxn;
    const text = `Payment ${t.id} — ${fmt(t.total)} via ${t.method}`;
    const url = location.href;
    const enc = encodeURIComponent;
    const links = {
      whatsapp: `https://wa.me/?text=${enc(text + " " + url)}`,
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${enc(url)}&quote=${enc(text)}`,
      x: `https://twitter.com/intent/tweet?text=${enc(text)}&url=${enc(url)}`,
      telegram: `https://t.me/share/url?url=${enc(url)}&text=${enc(text)}`,
      linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${enc(url)}`,
      email: `mailto:?subject=Receipt ${t.id}&body=${enc(text)}`
    };
    if (links[platform]) window.open(links[platform], "_blank");
  }

  function confirmSendSMS() {
    if (!state.lastTxn) return;
    toast("SMS sent to " + (state.lastTxn.recipient || "admin"));
    addNotif("📱 SMS receipt sent");
  }

  /* ================= MEETING ================= */
  function bookMeeting(kind, id) {
    const fees = getFees();
    const fee = kind === "transport" ? fees.feeTransportMeet : fees.feeTechMeet;
    const item = postingById(id) || houseById(id);
    if ($("meetingMsg")) $("meetingMsg").textContent = `Book a meeting for “${item ? (item.title || "service") : "service"}”.`;
    if ($("meetingFee")) $("meetingFee").textContent = fmt(fee);
    if ($("meetingRecipient")) $("meetingRecipient").textContent = getAdminSettings().adminOrange;
    if ($("meetingAmount")) $("meetingAmount").value = fee;
    state.meeting = { fee, kind, id };
    openModal("meetingModal");
  }

  function validateMeetingAccount() {
    const v = $("meetingAccount").value.trim();
    const out = $("meetingValidation");
    if (!out) return;
    if (!v) { out.className = "account-validation"; out.textContent = ""; return; }
    out.className = v.length >= 4 ? "account-validation ok" : "account-validation bad";
    out.textContent = v.length >= 4 ? "✓ Code OK" : "Code too short";
  }

  function confirmMeetingPayment() {
    const code = $("meetingAccount").value.trim();
    const amount = Number($("meetingAmount").value || 0);
    if (code.length < 4) return toast("Enter a valid transaction code");
    if (!amount) return toast("Enter the amount");
    const txn = {
      id: uid(), ts: nowISO(), purpose: "Meeting booking",
      amount, commission: Math.round(amount * getAdminSettings().commissionPercent / 100),
      total: amount, method: "orange", recipient: getAdminSettings().adminOrange,
      account: code, user: (getSession().user && getSession().user.email) || "guest", status: "completed"
    };
    txn.total = txn.amount + txn.commission;
    const list = getTxns(); list.unshift(txn); Store.set("transactions", list);
    state.lastTxn = txn;
    if ($("receiptBody")) $("receiptBody").innerHTML = receiptHTML(txn, true);
    closeModal("meetingModal");
    toast("Meeting booked — payment successful");
    addNotif("📅 Meeting booked");
    if ($("bookingStatus")) $("bookingStatus").textContent = "✅ Meeting booked";
  }

  /* ================= CHAT ================= */
  function getChats() { return Store.get("chats", []); }
  function saveChats(c) { Store.set("chats", c); }

  function chatIdForUser() {
    const s = getSession();
    return "admin:" + ((s.user && s.user.email) || "guest");
  }

  function ensureChat(id, label) {
    const chats = getChats();
    if (!chats.find((c) => c.id === id)) {
      chats.push({ id, label: label || "Admin", messages: [] });
      saveChats(chats);
    }
    return id;
  }

  function renderChat() {
    const s = getSession();
    const side = $("chatSidebar");
    if (!side) return;
    if (s.isAdmin) {
      const chats = getChats();
      side.innerHTML = chats.length ? chats.map((c) =>
        `<button onclick="openChat('${c.id}')">${esc(c.label || c.id)}</button>`).join("") : '<p class="muted small">No conversations</p>';
    } else {
      side.innerHTML = `<button onclick="openChat('${chatIdForUser()}')">👑 Admin</button>`;
      if (state.chatId) openChat(state.chatId);
    }
  }

  function openChat(id) {
    state.chatId = ensureChat(id, id.startsWith("admin:") ? "Admin" : id);
    const chats = getChats();
    const c = chats.find((x) => x.id === id);
    if ($("chatHeader")) $("chatHeader").textContent = c ? (c.label || id) : id;
    renderChatMessages();
  }

  function renderChatMessages() {
    const box = $("chatMessages");
    if (!box) return;
    const c = getChats().find((x) => x.id === state.chatId);
    const s = getSession();
    if (!c) { box.innerHTML = ""; return; }
    box.innerHTML = c.messages.map((m) => {
      const mine = (s.isAdmin && m.from === "admin") || (!s.isAdmin && m.from === "user");
      return `<div class="msg ${mine ? "me" : ""}">
        ${m.text ? esc(m.text) : ""}
        ${m.photo ? `<img src="${m.photo}" alt="photo">` : ""}
      </div>`;
    }).join("");
    box.scrollTop = box.scrollHeight;
  }

  function sendChatMessage() {
    const input = $("chatInput");
    if (!input) return;
    const text = input.value.trim();
    if (!text || !state.chatId) return;
    const chats = getChats();
    const c = chats.find((x) => x.id === state.chatId);
    if (!c) return;
    const from = getSession().isAdmin ? "admin" : "user";
    c.messages.push({ from, text, ts: nowISO() });
    // Auto-reply demo for admin chat
    if (!getSession().isAdmin && from === "user" && c.id.startsWith("admin:")) {
      setTimeout(() => {
        const cs = getChats(); const cc = cs.find((x) => x.id === state.chatId);
        if (cc) { cc.messages.push({ from: "admin", text: "Admin received your message. We will reply shortly.", ts: nowISO() }); saveChats(cs); renderChatMessages(); }
      }, 600);
    }
    saveChats(chats);
    input.value = "";
    renderChatMessages();
  }

  function attachChatPhoto() {
    if (!state.chatId) return toast("Open a conversation first");
    const inp = document.createElement("input");
    inp.type = "file"; inp.accept = "image/*";
    inp.onchange = () => {
      const f = inp.files[0];
      if (!f) return;
      const r = new FileReader();
      r.onload = (e) => {
        const chats = getChats();
        const c = chats.find((x) => x.id === state.chatId);
        if (!c) return;
        c.messages.push({ from: getSession().isAdmin ? "admin" : "user", photo: e.target.result, ts: nowISO() });
        saveChats(chats);
        renderChatMessages();
      };
      r.readAsDataURL(f);
    };
    inp.click();
  }

  function startChatVoice() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return toast("Voice input not supported");
    const rec = new SR();
    rec.lang = "en-US";
    rec.onresult = (e) => {
      const t = e.results[0][0].transcript;
      if ($("chatInput")) $("chatInput").value = t;
    };
    rec.start();
    toast("Listening…");
  }

  function openChatWithAdmin() {
    navigateTo("page-chat");
    openChat(chatIdForUser());
  }

  /* ================= REFERRAL ================= */
  function referralCode() {
    const u = getSession().user;
    if (!u) return "INAH-GUEST";
    return "INAH-" + String(u.id || u.email || "USER").slice(0, 6).toUpperCase();
  }

  function copyReferralCode() {
    const code = referralCode();
    if (navigator.clipboard) navigator.clipboard.writeText(code);
    toast("Referral code copied");
  }

  function renderReferral() {
    const u = getSession().user;
    if ($("myReferralCode")) $("myReferralCode").textContent = referralCode();
    const refs = Store.get("referrals", []);
    const mine = refs.filter((r) => u && (r.referrerEmail === u.email || r.referrerPhone === u.phone));
    if ($("myReferralsList")) {
      $("myReferralsList").innerHTML = mine.length ? mine.map((r) =>
        `<div class="summary-row"><span>${esc(r.name)}</span><strong>${new Date(r.ts).toLocaleDateString()}</strong></div>`).join("")
        : '<p class="muted small">No referrals yet</p>';
    }
    const fee = getFees().feeReferralReward;
    if ($("referralRewards")) {
      $("referralRewards").innerHTML = `<div class="summary-row"><span>Referrals</span><strong>${mine.length}</strong></div>
        <div class="summary-row total"><span>Total reward</span><strong>${fmt(mine.length * fee)}</strong></div>`;
    }
  }

  /* ================= SETTINGS ================= */
  function loadSettingsToUI() {
    const s = getAdminSettings();
    const setVal = (id, v) => { const el = $(id); if (el) el.value = v; };
    setVal("commissionPercent", s.commissionPercent);
    setVal("infoUnlockFee", s.infoUnlockFee);
    setVal("adminOrange", s.adminOrange);
    setVal("adminMTN", s.adminMTN);
    setVal("adminBank", s.adminBank);
    setVal("adminWhatsApp", s.adminWhatsApp);
    setVal("visaEnabled", s.visaEnabled);
    setVal("visaMerchant", s.visaMerchant);
    setVal("mcEnabled", s.mcEnabled);
    setVal("mcMerchant", s.mcMerchant);
    setVal("adminProfileVisibility", s.adminProfileVisibility);
    setVal("adminProfileCountries", s.adminProfileCountries);

    const f = getFees();
    setVal("feePhotoSpace", f.feePhotoSpace);
    setVal("feeTechMeet", f.feeTechMeet);
    setVal("feeHouseView", f.feeHouseView);
    setVal("feeTransportCalc", f.feeTransportCalc);
    setVal("feeTransportMeet", f.feeTransportMeet);
    setVal("feeReferralReward", f.feeReferralReward);

    if ($("adminWhatsAppDisplay")) $("adminWhatsAppDisplay").textContent = s.adminWhatsApp;

    const u = getSession().user;
    if (u && u.photo && $("settingsProfilePhoto")) $("settingsProfilePhoto").src = u.photo;
    if ($("removeProfilePhotoBtn")) $("removeProfilePhotoBtn").classList.toggle("hidden", !(u && u.photo));

    if ($("reqAdminAssist")) {
      $("reqAdminAssist").checked = !!(u && u.adminAssist);
      if ($("adminAssistStatus")) $("adminAssistStatus").textContent = (u && u.adminAssist) ? "Admin assistance requested" : "";
    }
  }

  function uploadProfilePhoto(input) {
    const f = input.files && input.files[0];
    if (!f) return;
    const r = new FileReader();
    r.onload = (e) => {
      const s = getSession();
      if (!s.user) return toast("Login first");
      s.user.photo = e.target.result;
      Store.set("session", s);
      const users = getUsers().map((u) => u.email === s.user.email ? Object.assign(u, { photo: e.target.result }) : u);
      saveUsers(users);
      if ($("settingsProfilePhoto")) $("settingsProfilePhoto").src = e.target.result;
      if ($("removeProfilePhotoBtn")) $("removeProfilePhotoBtn").classList.remove("hidden");
      updateSessionUI();
      toast("Profile photo updated");
    };
    r.readAsDataURL(f);
  }

  function removeProfilePhoto() {
    const s = getSession();
    if (!s.user) return;
    delete s.user.photo;
    Store.set("session", s);
    const users = getUsers().map((u) => u.email === s.user.email ? Object.assign(u, { photo: "" }) : u);
    saveUsers(users);
    if ($("settingsProfilePhoto")) $("settingsProfilePhoto").src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='80' height='80'%3E%3Crect width='80' height='80' fill='%231e293b'/%3E%3Ctext x='40' y='48' font-size='32' text-anchor='middle' fill='%2364748b'%3E👤%3C/text%3E%3C/svg%3E";
    if ($("removeProfilePhotoBtn")) $("removeProfilePhotoBtn").classList.add("hidden");
    updateSessionUI();
    toast("Profile photo removed");
  }

  function toggleAdminAssistance() {
    const s = getSession();
    if (!s.user) return toast("Login first");
    const on = $("reqAdminAssist").checked;
    s.user.adminAssist = on;
    Store.set("session", s);
    const users = getUsers().map((u) => u.email === s.user.email ? Object.assign(u, { adminAssist: on }) : u);
    saveUsers(users);
    if ($("adminAssistStatus")) $("adminAssistStatus").textContent = on ? "Admin assistance requested" : "";
    toast(on ? "Admin assistance requested" : "Admin assistance cancelled");
  }

  function saveNotifPrefs() {
    const prefs = {
      house: $("prefHouse") && $("prefHouse").checked,
      tech: $("prefTech") && $("prefTech").checked,
      transport: $("prefTransport") && $("prefTransport").checked,
      country: $("prefCountry") ? $("prefCountry").value : "",
      region: $("prefRegion") ? $("prefRegion").value : "",
      subregion: $("prefSubregion") ? $("prefSubregion").value : ""
    };
    Store.set("notifPrefs", prefs);
    toast("Preferences saved");
  }

  function saveAdminSettings() {
    if (!getSession().isAdmin) return toast("Admin only");
    const g = (id) => $(id) ? $(id).value : "";
    const s = {
      commissionPercent: Number(g("commissionPercent") || 10),
      infoUnlockFee: Number(g("infoUnlockFee") || 350),
      adminOrange: g("adminOrange"), adminMTN: g("adminMTN"), adminBank: g("adminBank"),
      adminWhatsApp: g("adminWhatsApp"),
      visaEnabled: g("visaEnabled"), visaMerchant: g("visaMerchant"),
      mcEnabled: g("mcEnabled"), mcMerchant: g("mcMerchant"),
      adminProfileVisibility: g("adminProfileVisibility"),
      adminProfileCountries: g("adminProfileCountries")
    };
    Store.set("adminSettings", s);
    if ($("adminWhatsAppDisplay")) $("adminWhatsAppDisplay").textContent = s.adminWhatsApp;
    updatePayOptionHint();
    updateSessionUI();
    toast("Admin settings saved");
  }

  function saveFeeSettings() {
    if (!getSession().isAdmin) return toast("Admin only");
    const g = (id) => Number(($(id) && $(id).value) || 0);
    const f = {
      feePhotoSpace: g("feePhotoSpace"), feeTechMeet: g("feeTechMeet"),
      feeHouseView: g("feeHouseView"), feeTransportCalc: g("feeTransportCalc"),
      feeTransportMeet: g("feeTransportMeet"), feeReferralReward: g("feeReferralReward")
    };
    Store.set("fees", f);
    toast("Fees saved");
  }

  /* ================= LOGIN / REGISTER ================= */
  function showLoginModal() {
    fillCountrySelect($("loginCountry"), { placeholder: "— Choose country —" });
    if ($("otpSection")) $("otpSection").classList.add("hidden");
    if ($("loginError")) $("loginError").classList.add("hidden");
    if ($("adminError")) $("adminError").classList.add("hidden");
    openModal("loginModal");
  }

  function showRegisterModal() {
    fillCountrySelect($("regCountry"), { placeholder: "— Select —" });
    if ($("regRegion")) $("regRegion").innerHTML = '<option value="">— Select country first —</option>';
    openModal("registerModal");
  }

  function onLoginCountryChange() {
    const c = $("loginCountry").value;
    if ($("loginCountryInfo")) {
      $("loginCountryInfo").textContent = c ? `${countryName(c)} • code ${c}` : "";
    }
  }

  function onRegisterCountryChange() {
    const c = $("regCountry").value;
    setRegionOptions($("regRegion"), c, null);
  }

  function startOtpTimer() {
    clearInterval(state.otpTimer);
    const el = $("otpTimer");
    state.otpTimer = setInterval(() => {
      if (!state.otp) { clearInterval(state.otpTimer); return; }
      const left = Math.max(0, state.otp.expires - Date.now());
      const m = Math.floor(left / 60000), s = Math.floor((left % 60000) / 1000);
      if (el) el.textContent = left > 0 ? `Code expires in ${m}:${String(s).padStart(2, "0")}` : "Code expired";
      if (left <= 0) clearInterval(state.otpTimer);
    }, 1000);
  }

  function requestOTP() {
    const email = ($("loginEmail").value || "").trim();
    const err = $("loginError");
    if (err) err.classList.add("hidden");
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      if (err) { err.textContent = "Enter a valid email"; err.classList.remove("hidden"); }
      return;
    }
    if ($("loginAsAdmin") && $("loginAsAdmin").checked) {
      const s = { user: { id: "admin", name: "BAME OLIVIER K.", email, role: "admin" }, isAdmin: true };
      Store.set("session", s);
      closeModal("loginModal");
      updateSessionUI();
      toast("Administrator logged in");
      return;
    }
    const code = String(Math.floor(10000 + Math.random() * 90000));
    state.otp = { code, email, expires: Date.now() + 25 * 60 * 1000 };
    if ($("otpSection")) $("otpSection").classList.remove("hidden");
    if ($("otpInput")) $("otpInput").value = "";
    if (err) { err.textContent = "Demo OTP: " + code; err.classList.remove("hidden"); }
    startOtpTimer();
    toast("OTP sent (demo code shown)");
  }

  function verifyOTP() {
    const err = $("loginError");
    const code = ($("otpInput").value || "").trim();
    if (!state.otp) return;
    if (Date.now() > state.otp.expires) {
      if (err) { err.textContent = "Code expired — request a new one"; err.classList.remove("hidden"); }
      return;
    }
    if (code !== state.otp.code) {
      if (err) { err.textContent = "Invalid code"; err.classList.remove("hidden"); }
      return;
    }
    const email = state.otp.email;
    let users = getUsers();
    let user = users.find((u) => u.email === email);
    if (!user) {
      user = { id: uid(), name: email.split("@")[0], email, role: "searcher", country: $("loginCountry").value || "CM", photo: "", createdAt: nowISO() };
      users.push(user); saveUsers(users);
    }
    Store.set("session", { user, isAdmin: false });
    state.otp = null;
    clearInterval(state.otpTimer);
    closeModal("loginModal");
    updateSessionUI();
    toast("Logged in");
  }

  function doRegister() {
    const name = ($("regName").value || "").trim();
    const email = ($("regEmail").value || "").trim();
    const phone = ($("regPhone").value || "").trim();
    const country = $("regCountry").value;
    const region = $("regRegion").value;
    if (!country) return toast("Select your country");
    if (!name) return toast("Enter your full name");
    if (!/^\S+@\S+\.\S+$/.test(email)) return toast("Enter a valid email");

    const users = getUsers();
    if (users.some((u) => u.email === email)) return toast("This email is already registered");

    const user = {
      id: uid(), name, email, phone, role: $("regRole").value,
      country, region, street: ($("regStreet").value || "").trim(),
      photo: "", createdAt: nowISO()
    };
    users.push(user); saveUsers(users);

    if ($("regReferred") && $("regReferred").checked) {
      const refs = Store.get("referrals", []);
      refs.push({
        id: uid(), name, email,
        referrerEmail: ($("regReferrerEmail").value || "").trim(),
        referrerPhone: ($("regReferrerPhone").value || "").trim(),
        ts: nowISO()
      });
      Store.set("referrals", refs);
    }

    Store.set("session", { user, isAdmin: false });
    closeModal("registerModal");
    if ($("welcomeText")) $("welcomeText").textContent = `Welcome, ${name}! Your account is ready.`;
    openModal("welcomeModal");
    updateSessionUI();
    addNotif(`👋 Welcome ${name}!`);
  }

  /* ================= TRANSPORT ================= */
  function renderTransport() {
    const offers = Store.get("driverOffers", []);
    const drivers = getDrivers();

    if ($("driverOffersList")) {
      $("driverOffersList").innerHTML = offers.length ? offers.map((o) => {
        const req = drivers.find((d) => d.id === o.requestId);
        if (!req) return "";
        return `<div class="row" style="display:flex;justify-content:space-between;gap:8px;padding:8px;border:1px solid var(--border);border-radius:10px;margin-bottom:7px">
          <div><strong>${esc(req.title)}</strong><br><small class="muted">${esc(req.from)} → ${esc(req.to)}</small></div>
          <div style="text-align:right"><small class="muted">${req.distance || 0} km</small><br>
          <button class="btn-secondary btn-small" onclick="calculateDistanceFor('${esc(req.from)}','${esc(req.to)}')">📏 Distance/ETA</button></div>
        </div>`;
      }).join("") : '<p class="muted small">No accepted offers yet</p>';
    }

    if ($("transportNeedList")) {
      $("transportNeedList").innerHTML = drivers.length ? drivers.map((d) =>
        `<div style="display:flex;justify-content:space-between;gap:8px;padding:8px;border:1px solid var(--border);border-radius:10px;margin-bottom:7px">
          <div><strong>${esc(d.title)}</strong><br><small class="muted">${esc(d.from)} → ${esc(d.to)} • ${esc(d.vehicle)}</small><br>
          <small class="muted">Budget: ${fmt(d.budget)}</small></div>
          <button class="btn-primary btn-small" onclick="acceptDriverRequest('${d.id}')">✅ Accept</button>
        </div>`).join("") : '<p class="muted small">No driver requests yet</p>';
    }
  }

  function acceptDriverRequest(id) {
    const offers = Store.get("driverOffers", []);
    if (!offers.find((o) => o.requestId === id)) {
      offers.push({ requestId: id, ts: nowISO() });
      Store.set("driverOffers", offers);
    }
    const req = getDrivers().find((d) => d.id === id);
    if (req) {
      if ($("transportBooking")) $("transportBooking").classList.remove("hidden");
      if ($("bookingContact")) $("bookingContact").textContent = "Contact: " + (req.phone || "see admin") + " — " + (req.title || "");
      if ($("bookingStatus")) $("bookingStatus").textContent = "Offer accepted. You can now calculate distance and fuel.";
      toast("Offer accepted");
    }
    renderTransport();
  }

  function geolocateOperator() {
    if (!navigator.geolocation) return toast("Geolocation not supported");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        if ($("transportFrom")) $("transportFrom").value = `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`;
        state.operatorPos = { lat: latitude, lon: longitude };
        toast("Location captured");
      },
      () => toast("Unable to get location")
    );
  }

  async function calculateDistanceFor(from, to) {
    if ($("transportFrom")) $("transportFrom").value = from || "";
    if ($("transportDest")) $("transportDest").value = to || "";
    return calculateDistance();
  }

  async function calculateDistance() {
    const fromQ = ($("transportFrom").value || "").trim();
    const toQ = ($("transportDest").value || "").trim();
    if (!fromQ || !toQ) return toast("Enter both locations");

    let from = state.operatorPos;
    if (fromQ.includes(",") && /^\s*-?\d+(\.\d+)?\s*,\s*-?\d+(\.\d+)?\s*$/.test(fromQ)) {
      const [a, b] = fromQ.split(",").map(Number);
      from = { lat: a, lon: b };
    } else if (!from) {
      from = await geocode(fromQ);
    }
    const to = await geocode(toQ);
    if (!from || !to) return toast("Could not locate one of the addresses");

    try {
      const route = await osrmRoute(from, to);
      const km = route.distance / 1000;
      const min = Math.round(route.duration / 60);
      state.lastRoute = { km, min, route, from, to };
      if ($("distanceResult")) $("distanceResult").textContent = `📏 Distance: ${km.toFixed(1)} km • ⏱ ETA: ${min} min`;
      drawRoadMap(route, from, to);
    } catch (e) {
      toast("Routing failed");
    }
  }

  function drawRoadMap(route, from, to) {
    const el = $("roadMap");
    if (!el || typeof L === "undefined") return;
    el.style.display = "block";
    if (!state.roadMap) {
      state.roadMap = L.map("roadMap");
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", { attribution: "© OpenStreetMap" }).addTo(state.roadMap);
    }
    state.roadMap.eachLayer((l) => { if (l instanceof L.Polyline || l instanceof L.Marker) state.roadMap.removeLayer(l); });
    const coords = route.geometry.coordinates.map((c) => [c[1], c[0]]);
    const line = L.polyline(coords, { color: "#2fbf71", weight: 5 }).addTo(state.roadMap);
    L.marker([from.lat, from.lon]).addTo(state.roadMap);
    L.marker([to.lat, to.lon]).addTo(state.roadMap);
    state.roadMap.fitBounds(line.getBounds().pad(0.2));
    setTimeout(() => state.roadMap.invalidateSize(), 200);
  }

  function calculateFuel() {
    if (!state.lastRoute) return toast("Calculate distance first");
    const price = Number($("fuelPrice").value || 0);
    const cons = Number($("fuelConsumption").value || 8);
    if (!price) return toast("Enter fuel price per liter");
    const liters = state.lastRoute.km * cons / 100;
    const cost = liters * price;
    if ($("fuelResult")) $("fuelResult").textContent = `⛽ Fuel needed: ${liters.toFixed(2)} L • Cost: ${fmt(Math.round(cost))}`;
  }

  /* ================= DIRECTIONS ================= */
  function requestDirections(item) {
    if (!item) return toast("Nothing to navigate to");
    state.dirTarget = item;
    if ($("directionsPrompt")) $("directionsPrompt").classList.remove("hidden");
    if ($("directionsBody")) $("directionsBody").classList.add("hidden");
    openModal("directionsModal");
  }

  async function openDirections() {
    const item = state.dirTarget;
    if (!item) return;
    if ($("directionsPrompt")) $("directionsPrompt").classList.add("hidden");
    if ($("directionsBody")) $("directionsBody").classList.remove("hidden");

    let target = null;
    if (item.lat && item.lng) target = { lat: item.lat, lon: item.lng };
    else if (item.lat && item.lon) target = { lat: item.lat, lon: item.lon };
    else {
      const q = `${item.street || ""}, ${item.subregion || ""}, ${item.region || ""}, ${countryName(item.country)}`;
      target = await geocode(q);
    }
    if (!target) { if ($("directionsResult")) $("directionsResult").textContent = "Could not locate the destination."; return; }

    let from = state.operatorPos;
    if (!from) {
      const [lat, lon] = CENTERS.CM;
      from = { lat, lon };
    }
    try {
      const route = await osrmRoute(from, target);
      state.dirRoute = { route, target, from };
      drawDirectionsMap(route, from, target);
      chooseDirectionMode(state.dirMode || "car");
    } catch (e) {
      if ($("directionsResult")) $("directionsResult").textContent = "Routing failed.";
    }
  }

  function drawDirectionsMap(route, from, to) {
    const el = $("directionsMap");
    if (!el || typeof L === "undefined") return;
    if (!state.dirMap) {
      state.dirMap = L.map("directionsMap");
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", { attribution: "© OpenStreetMap" }).addTo(state.dirMap);
    }
    state.dirMap.eachLayer((l) => { if (l instanceof L.Polyline || l instanceof L.Marker) state.dirMap.removeLayer(l); });
    const coords = route.geometry.coordinates.map((c) => [c[1], c[0]]);
    const line = L.polyline(coords, { color: "#2f80ed", weight: 5 }).addTo(state.dirMap);
    L.marker([from.lat, from.lon]).addTo(state.dirMap);
    L.marker([to.lat, to.lon]).addTo(state.dirMap);
    state.dirMap.fitBounds(line.getBounds().pad(0.2));
    setTimeout(() => state.dirMap.invalidateSize(), 200);
  }

  function chooseDirectionMode(mode) {
    if (!state.dirRoute) return;
    state.dirMode = mode;
    document.querySelectorAll(".mode-btn").forEach((b) => b.classList.toggle("active", b.dataset.mode === mode));
    const km = state.dirRoute.route.distance / 1000;
    const baseMin = state.dirRoute.route.duration / 60;
    const factor = { foot: 12, car: 1, bus: 1.3, bicycle: 4 }[mode] || 1;
    const min = Math.round(baseMin * factor);
    const steps = (state.dirRoute.route.legs[0].steps || []).slice(0, 12).map((s, i) =>
      `${i + 1}. ${s.name || "Road"} — ${Math.round(s.distance)} m`).join("\n");
    state.dirText = `Mode: ${mode}\nDistance: ${km.toFixed(1)} km\nDuration: ~${min} min\n${steps}`;
    if ($("directionsResult")) $("directionsResult").textContent = state.dirText;
  }

  function speakDirections() {
    if (!state.dirText) return toast("No directions yet");
    if (!("speechSynthesis" in window)) return toast("Voice not supported");
    const u = new SpeechSynthesisUtterance(state.dirText);
    u.lang = "en-US";
    speechSynthesis.cancel();
    speechSynthesis.speak(u);
  }

  /* ================= ADMIN ================= */
  function refreshAdmin() {
    const users = getUsers(), houses = getHouses(), tech = getTech(), drivers = getDrivers(), txns = getTxns();
    const set = (id, v) => { const el = $(id); if (el) el.textContent = v; };
    set("statTotalUsers", users.length);
    set("statTotalHouses", houses.length);
    set("statTotalTech", tech.length);
    set("statTotalDriver", drivers.length);
    set("statTotalTxns", txns.length);
    set("statTotalRevenue", txns.reduce((a, t) => a + Number(t.commission || 0), 0).toLocaleString("fr-FR"));

    const s = getAdminSettings();
    if ($("adminWhatsAppDisplay")) $("adminWhatsAppDisplay").textContent = s.adminWhatsApp;

    if ($("adminMsgUser")) {
      $("adminMsgUser").innerHTML = users.map((u) => `<option value="${esc(u.email)}">${esc(u.name)} — ${esc(u.email)}</option>`).join("");
    }
    renderAdminTab();
  }

  function switchAdminTab(tab) {
    state.adminTab = tab;
    document.querySelectorAll(".admin-tab").forEach((b) => b.classList.toggle("active", b.dataset.tab === tab));
    renderAdminTab();
  }

  function adminRow(avatar, title, sub, deleteCall) {
    return `<div class="row">
      <div style="display:flex;gap:9px;align-items:center;min-width:0">
        ${avatar ? `<img class="avatar" src="${avatar}" alt="">` : ""}
        <div style="min-width:0"><strong>${esc(title)}</strong><br><small class="muted">${esc(sub)}</small></div>
      </div>
      <button class="btn-danger btn-small" onclick="${deleteCall}">🗑 Delete</button>
    </div>`;
  }

  function renderAdminTab() {
    const box = $("adminTabContent");
    if (!box) return;
    const tab = state.adminTab;

    if (tab === "users") {
      const users = getUsers();
      box.innerHTML = users.length ? users.map((u) =>
        adminRow(u.photo || "", u.name || "User", `${u.email || ""} • ${u.role || ""} • ${u.country || ""}`, `deleteAdminItem('user','${u.id}')`)).join("")
        : '<p class="muted small">No users</p>';
    } else if (tab === "houses") {
      const houses = getHouses();
      box.innerHTML = houses.length ? houses.map((h) =>
        adminRow(h.posterProfilePhoto || "", h.title || "House", `${fmt(h.rent)} • ${h.subregion || ""}, ${h.region || ""}`, `deleteAdminItem('house','${h.id}')`)).join("")
        : '<p class="muted small">No houses</p>';
    } else if (tab === "tech") {
      const list = getTech();
      box.innerHTML = list.length ? list.map((t) =>
        adminRow(t.posterProfilePhoto || "", t.title || "Technician", `${t.type || ""} • ${fmt(t.budget)}`, `deleteAdminItem('technician','${t.id}')`)).join("")
        : '<p class="muted small">No technician requests</p>';
    } else if (tab === "drivers") {
      const list = getDrivers();
      box.innerHTML = list.length ? list.map((d) =>
        adminRow(d.posterProfilePhoto || "", d.title || "Driver", `${d.from || ""} → ${d.to || ""} • ${fmt(d.budget)}`, `deleteAdminItem('driver','${d.id}')`)).join("")
        : '<p class="muted small">No driver requests</p>';
    } else if (tab === "txns") {
      const list = getTxns();
      box.innerHTML = list.length ? list.map((t) =>
        adminRow("", `${fmt(t.total)} — ${t.purpose}`, `${new Date(t.ts).toLocaleString()} • ${t.method} • ref ${t.id}`, `deleteAdminRecord('transactions','${t.id}')`)).join("")
        : '<p class="muted small">No transactions</p>';
    } else if (tab === "bookings") {
      const list = Store.get("bookings", []);
      box.innerHTML = list.length ? list.map((b) =>
        adminRow("", b.title || "Booking", `${b.name || ""} • ${new Date(b.ts).toLocaleString()}`, `deleteAdminRecord('bookings','${b.id}')`)).join("")
        : '<p class="muted small">No bookings</p>';
    } else if (tab === "referrals") {
      const list = Store.get("referrals", []);
      box.innerHTML = list.length ? list.map((r) =>
        adminRow("", r.name || "Referral", `${r.email || ""} • referrer: ${r.referrerEmail || r.referrerPhone || "—"}`, `deleteAdminRecord('referrals','${r.id}')`)).join("")
        : '<p class="muted small">No referrals</p>';
    } else if (tab === "control") {
      const s = getAdminSettings();
      box.innerHTML = `<div class="panel">
        <h3>🎛️ Control</h3>
        <div class="summary-row"><span>Commission</span><strong>${s.commissionPercent}%</strong></div>
        <div class="summary-row"><span>Info unlock</span><strong>${fmt(s.infoUnlockFee)}</strong></div>
        <div class="summary-row"><span>Admin WhatsApp</span><strong>${esc(s.adminWhatsApp)}</strong></div>
        <button class="btn-primary btn-small" onclick="navigateTo('page-settings')">Open Settings</button>
      </div>`;
    }
  }

  function deleteAdminRecord(key, id) {
    if (!confirm("Delete this item permanently?")) return;
    const list = Store.get(key, []).filter((x) => String(x.id) !== String(id));
    Store.set(key, list);
    refreshAdmin();
    toast("Deleted");
  }

  /* ================= INIT ================= */
  function init() {
    initClock();
    loadWeather();

    // location selects
    bindLocation($("postCountry"), $("postRegion"), $("postSubregion"), {});
    bindLocation($("techCountry"), $("techRegion"), $("techSubregion"), {});
    bindLocation($("driverCountry"), $("driverRegion"), $("driverSubregion"), {});

    bindLocation($("searchCountry"), $("searchRegion"), $("searchSubregion"), {
      countryAll: "All Countries", regionAll: "All Regions", subAll: "All Sub-regions",
      onChange: () => { if (state.searchMap) renderSearchMap(); }
    });
    bindLocation($("postingsCountry"), $("postingsRegion"), $("postingsSubregion"), {
      countryAll: "🌍 All Countries", regionAll: "All Regions", subAll: "All Sub-regions",
      onChange: () => applyPostingsFilters()
    });
    bindLocation($("prefCountry"), $("prefRegion"), $("prefSubregion"), {
      countryAll: "All", regionAll: "All", subAll: "All"
    });

    fillCountrySelect($("loginCountry"), { placeholder: "— Choose country —" });
    fillCountrySelect($("regCountry"), { placeholder: "— Select —" });

    // posting map checkbox
    const exact = $("postExactLocation");
    if (exact) {
      exact.addEventListener("change", () => {
        const box = $("postMapContainer");
        if (!box) return;
        box.classList.toggle("hidden", !exact.checked);
        if (exact.checked) initPostMap();
      });
    }

    // lease custom
    const lease = $("postLease");
    if (lease) {
      lease.addEventListener("change", () => {
        const c = $("postCustomLease");
        if (c) c.classList.toggle("hidden", lease.value !== "custom");
      });
    }

    // init bank select
    initBankSelect();

    // home
    renderHome();

    // postings
    applyPostingsFilters();

    // notifications
    renderNotifs();

    // session & settings
    updateSessionUI();
    loadSettingsToUI();
    updatePayOptionHint();
    updateLiveSummary();

    // photo preview initial
    renderPhotoPreview();

    // default posting type
    selectPostingType("house");

    // refresh map panel after load
    if (window.refreshHouseProfileMap) window.refreshHouseProfileMap();

    // language from storage
    const lang = Store.get("lang", "en");
    changeLanguage(lang);
  }

  document.addEventListener("DOMContentLoaded", init);

  /* ================= EXPORT TO WINDOW ================= */
  Object.assign(window, {
    goBack, goForward, changeLanguage,
    toggleNotifPanel, markNotifsRead, deleteNotif, adminBroadcast, adminSendToUser,
    toggleMenu, menuGo, logout, exitApp, navigateTo,
    onCountryComboInput, onCountryComboFocus, onCountryComboKey, chooseHomeCountry,
    homeQuickSearch, setHomeCountry, selectHomeRegion, selectHomeSubregion, filterByStreet,
    findMatchingHouses,
    applyPostingsFilters, setPostingsType, onPostingsCountryChange,
    searchOnMap, performSearch,
    updatePayOptionHint, updateBankDetails, formatCardNumber, formatExpiry,
    validateSenderReceiver, validatePayAccount, updateLiveSummary,
    processPayment, confirmTransaction,
    confirmSendSMS, openReceiptModal, closeReceiptModal, downloadReceiptPDF,
    saveReceipt, sendReceiptToEmail, shareReceipt,
    bookMeeting, validateMeetingAccount, confirmMeetingPayment,
    attachChatPhoto, startChatVoice, sendChatMessage, openChat, openChatWithAdmin,
    copyReferralCode,
    showLoginModal, showRegisterModal, uploadProfilePhoto, removeProfilePhoto,
    toggleAdminAssistance, saveNotifPrefs, saveAdminSettings, saveFeeSettings,
    selectPostingType, startCamera, flipCamera, capturePhoto, stopCamera,
    uploadPhotos, removePostPhoto, purchaseExtraSpace,
    submitHousePost, submitTechnicianPost, submitDriverPost,
    geolocateOperator, calculateDistance, calculateDistanceFor, calculateFuel,
    acceptDriverRequest,
    refreshAdmin, switchAdminTab, deleteAdminRecord,
    onLoginCountryChange, requestOTP, verifyOTP, onRegisterCountryChange, doRegister,
    goToPaywallPayment, openPaywall, unlockContact, toggleFavorite, requestDirections,
    openDirections, chooseDirectionMode, speakDirections,
    closeModal, houseById, postingById,
    uploadApplicantProfilePhoto: function (input) {
      const f = input.files && input.files[0];
      if (!f) return;
      const r = new FileReader();
      r.onload = (e) => {
        state.applicantPhoto = e.target.result;
        Store.set("applicantProfilePhoto", e.target.result);
        if ($("applicantProfilePhoto")) $("applicantProfilePhoto").src = e.target.result;
        if ($("removeApplicantProfilePhotoBtn")) $("removeApplicantProfilePhotoBtn").classList.remove("hidden");
      };
      r.readAsDataURL(f);
    },
    removeApplicantProfilePhoto: function () {
      state.applicantPhoto = "";
      Store.set("applicantProfilePhoto", "");
      if ($("applicantProfilePhoto")) $("applicantProfilePhoto").src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='80' height='80'%3E%3Crect width='80' height='80' fill='%231e293b'/%3E%3Ctext x='40' y='48' font-size='32' text-anchor='middle' fill='%2364748b'%3E👤%3C/text%3E%3C/svg%3E";
      if ($("removeApplicantProfilePhotoBtn")) $("removeApplicantProfilePhotoBtn").classList.add("hidden");
    }
  });
})();