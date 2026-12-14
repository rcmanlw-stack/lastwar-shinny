const KEY = "lw_cfg", I18N = {
  "zh-Hant": {
    title: "Last War 閃亮戰區", clock: "遊戲日: {d} (當地 {t} 換日)", search: "🔍 搜戰區...", settings: "⚙️ 設定",
    yst: "昨天", today: "今天", tmr: "明天", tagToday: "✨今日", tagTmr: "⏳明日", tagYst: "⏮昨日",
    modeCopy: "📋 複製打勾", modeEdit: "🎨 點選設輪替日", sumTitle: "📋 目標戰區總表 (Day {c}・共 {n} 區)",
    noData: "Day {c} ({d}) 尚無名單", mapTitle: "🗺️ 賽季大地圖 #{i}", center: "👑 掘金城",
    modalTitle: "賽季與輪替設定（遊戲每日 UTC+0 02:00 換日）", anchor: "基準日 (Day 0)",
    mapsLabel: "賽季大地圖（每行 8 區，依序：左上 中上 右上 左中 右中 左下 中下 右下）", save: "儲存", close: "關閉"
  },
  "zh-Hans": {
    title: "Last War 闪亮战区", clock: "游戏日: {d} (当地 {t} 换日)", search: "🔍 搜战区...", settings: "⚙️ 设置",
    yst: "昨天", today: "今天", tmr: "明天", tagToday: "✨今天", tagTmr: "⏳明天", tagYst: "⏮昨天",
    modeCopy: "📋 复制打勾", modeEdit: "🎨 点选设轮替日", sumTitle: "📋 目标战区总表 (Day {c}・共 {n} 区)",
    noData: "Day {c} ({d}) 暂无名单", mapTitle: "🗺️ 赛季大地图 #{i}", center: "👑 掘金城",
    modalTitle: "赛季与轮替设置（游戏每日 UTC+0 02:00 换日）", anchor: "基准日 (Day 0)",
    mapsLabel: "赛季大地图（每行 8 区，依序：左上 中上 右上 左中 右中 左下 中下 右下）", save: "保存", close: "关闭"
  },
  en: {
    title: "Last War Shiny Zones", clock: "Game Day: {d} (Reset {t})", search: "🔍 Zone #...", settings: "⚙️ Setup",
    yst: "Yesterday", today: "Today", tmr: "Tomorrow", tagToday: "✨Today", tagTmr: "⏳Tmrw", tagYst: "⏮Yest",
    modeCopy: "📋 Copy & Check", modeEdit: "🎨 Tap to Set Day", sumTitle: "📋 Target Zones (Day {c}・{n} total)",
    noData: "No data for Day {c} ({d})", mapTitle: "🗺️ Season Map #{i}", center: "👑 Golden Palace",
    modalTitle: "Season & Rotation Setup (Reset 02:00 UTC)", anchor: "Anchor Date (Day 0)",
    mapsLabel: "Season Maps (8 zones/line: TL TC TR ML MR BL BC BR)", save: "Save", close: "Close"
  },
  ja: {
    title: "Last War 輝き任務戦区", clock: "ゲーム日: {d} (現地 {t} 更新)", search: "🔍 戦区検索...", settings: "⚙️ 設定",
    yst: "昨日", today: "今日", tmr: "明日", tagToday: "✨今日", tagTmr: "⏳明日", tagYst: "⏮昨日",
    modeCopy: "📋 コピー＆済", modeEdit: "🎨 タップで曜日設定", sumTitle: "📋 対象戦区一覧 (Day {c}・計 {n} 戦区)",
    noData: "Day {c} ({d}) のデータなし", mapTitle: "🗺️ シーズンマップ #{i}", center: "👑 ゴールデンパレス",
    modalTitle: "シーズン＆ローテーション設定 (UTC 02:00 更新)", anchor: "基準日 (Day 0)",
    mapsLabel: "シーズンマップ (1行8戦区: 左上 中上 右上 左中 右中 左下 中下 右下)", save: "保存", close: "閉じる"
  }
};

const detectLang = () => {
  const saved = localStorage.getItem("lw_lang");
  if (saved && I18N[saved]) return saved;
  const nav = (navigator.language || "en").toLowerCase();
  if (nav.startsWith("zh")) return (nav.includes("cn") || nav.includes("hans") || nav.includes("sg")) ? "zh-Hans" : "zh-Hant";
  if (nav.startsWith("ja")) return "ja";
  return "en";
};

// 自動偵測電腦時區，換算遊戲換日時間 (UTC 02:00) 在當地的「HH:MM」
const getLocalResetStr = () => {
  const d = new Date(Date.UTC(2026, 0, 1, 2, 0));
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
};

let lang = detectLang(), offset = 0, zoneToMap = {}, editDayMode = false;
const t = (k, vars = {}) => (I18N[lang]?.[k] || I18N.en[k]).replace(/\{(\w+)\}/g, (_, m) => vars[m] ?? "");

const DEF = {
  anchor: "2026-12-14",
  d0: "937-941 948-951 962-964 974-976 987-989 997-999 1007-1010 1018 1019 1027 1028 1037 1038 1045 1046 1055",
  d1: "942-943 952-957 965-969 977-981 990-993 1000-1002 1011-1017 1020-1026 1029-1032 1039-1042 1047-1050 1056-1058",
  d2: "933-936 944-947 958-961 970-973 982-986 994-996 1003-1006 1033-1036 1043 1044 1051-1054 1059 1060",
maps: `
    966 937 1041 1017 987 1022 1010 946
    959 1013 976 1023 997 1039 1058 943
    971 948 1032 988 938 1006 960 1007
    939 1050 1052 999 1049 955 983 985
    961 940 963 978 980 968 1021 952
    1024 950 1037 934 1054 1040 941 1036
    1020 1030 989 1034 982 954 951 958
    949 1046 965 986 995 998 1012 1005
    1048 993 962 974 1009 1004 967 1044
    991 1057 972 964 977 953 1027 1042
    1043 1035 1045 1055 1031 1025 996 975
    1008 1015 956 990 1029 1059 992 1033
    945 1003 1018 1060 1002 979 1038 973
    957 970 947 1047 1056 944 969 994
    935 1011 1000 942 1014 1051 981 936
    1053 1016 1026 984 1001 1019 933 1028`};
let cfg = JSON.parse(localStorage.getItem(KEY)) || DEF;

// 全球統一以 UTC 02:00（UTC-2 的 00:00）為換日點，不受各國時區偏移影響
const getDayStr = (off = 0) => new Date(Date.now() - 2 * 36e5 + off * 864e5).toISOString().slice(0, 10);
const rawNums = str => (str || "").split(/[\s,]+/).map(Number).filter(Boolean);
const parseRange = str => [...new Set((str || "").split(/[\s,]+/).flatMap(t => {
  const [a, b] = t.split("-").map(Number);
  return b >= a ? Array.from({ length: b - a + 1 }, (_, i) => a + i) : (a ? [a] : []);
}))].sort((a, b) => a - b);

function getDayData(off) {
  const dateStr = getDayStr(off);
  const cycle = ((Math.round((new Date(dateStr) - new Date(cfg.anchor)) / 864e5) % 3) + 3) % 3;
  return { dateStr, cycle, set: new Set(parseRange(cfg[`d${cycle}`])) };
}

function applyLang() {
  document.title = t("title");
  document.getElementById("lang-sel").value = lang;
  document.querySelectorAll("[data-i18n]").forEach(el => el.textContent = t(el.dataset.i18n));
  document.querySelectorAll("[data-i18n-ph]").forEach(el => el.placeholder = t(el.dataset.i18nPh));
  const modeBtn = document.getElementById("mode-btn");
  modeBtn.textContent = t(editDayMode ? "modeEdit" : "modeCopy");
  modeBtn.classList.toggle("edit-on", editDayMode);
}

function render() {
  applyLang();
  document.getElementById("clock").textContent = t("clock", { d: getDayStr(0), t: getLocalResetStr() });
  document.querySelectorAll(".tabs button").forEach(btn => {
    const off = +btn.dataset.off;
    btn.classList.toggle("active", off === offset);
    btn.querySelector("small").textContent = getDayStr(off).slice(5);
  });

  const activeDay = getDayData(offset), ystData = getDayData(-1), todayData = getDayData(0), tmrData = getDayData(1);
  const doneKey = `lw_done_${todayData.dateStr}`, done = new Set(JSON.parse(localStorage.getItem(doneKey) || "[]"));

  const maps = cfg.maps.split("\n").map(rawNums).filter(m => m.length);
  zoneToMap = {};
  maps.forEach((m, idx) => m.forEach(z => zoneToMap[z] = idx));

  const allZones = [...activeDay.set];
  document.getElementById("summary").innerHTML = allZones.length
    ? `<div class="group"><h4>${t("sumTitle", { c: activeDay.cycle, n: allZones.length })}</h4><div class="grid">
        ${allZones.map(z => {
          const mIdx = zoneToMap[z] ?? -1;
          return `<button class="${done.has(z) ? "done" : ""} ${mIdx >= 0 ? "has-map" : ""}" onclick="jumpOrPick(${z}, ${mIdx}, '${doneKey}')">${z}</button>`;
        }).join("")}
       </div></div>`
    : `<div class="group">${t("noData", { c: activeDay.cycle, d: activeDay.dateStr })}</div>`;

  document.getElementById("maps-list").innerHTML = maps.map((m, idx) => {
    const cells = [];
    for (let i = 0; i < 8; i++) {
      if (i === 4) cells.push(`<div class="map-center">${t("center")}</div>`);
      const z = m[i];
      if (!z) { cells.push(`<div class="map-center">-</div>`); continue; }
      let colorCls = "", icon = "";
      if (todayData.set.has(z))    { colorCls = "c-today"; icon = "✨"; }
      else if (tmrData.set.has(z)) { colorCls = "c-tmr";   icon = "⏳"; }
      else if (ystData.set.has(z)) { colorCls = "c-yst";   icon = "⏮"; }
      cells.push(`<button id="z-${z}" class="map-cell ${colorCls} ${!editDayMode && done.has(z) ? "done" : ""}" onclick="onCellClick(${z},'${doneKey}')">${icon}${z}</button>`);
    }
    return `<div id="map-${idx}" class="group"><h4>${t("mapTitle", { i: idx + 1 })}</h4><div class="map-grid">${cells.join("")}</div></div>`;
  }).join("");
}

window.setLang = l => { lang = l; localStorage.setItem("lw_lang", l); render(); };
window.toggleMode = () => { editDayMode = !editDayMode; render(); };

window.onCellClick = (z, k) => {
  if (!editDayMode) return pick(z, k);
  const [cToday, cTmr, cYst] = [0, 1, -1].map(o => getDayData(o).cycle);
  const sets = [0, 1, 2].map(c => new Set(parseRange(cfg[`d${c}`])));
  let next = sets[cToday].has(z) ? cTmr : (sets[cTmr].has(z) ? cYst : (sets[cYst].has(z) ? -1 : cToday));
  sets.forEach(s => s.delete(z));
  if (next >= 0) sets[next].add(z);
  [0, 1, 2].forEach(c => cfg[`d${c}`] = [...sets[c]].sort((a, b) => a - b).join(" "));
  localStorage.setItem(KEY, JSON.stringify(cfg));
  render();
};

function scrollToMap(z, mapIdx) {
  const c = document.getElementById("maps-list"), m = document.getElementById(`map-${mapIdx}`), cell = document.getElementById(`z-${z}`);
  if (c && m) c.scrollTo({ top: m.offsetTop - c.offsetTop, behavior: "smooth" });
  [m, cell].forEach(el => { el?.classList.remove("flash"); void el?.offsetWidth; el?.classList.add("flash"); });
}

window.findZone = (val, copy = false) => {
  const z = Number(val.trim()), idx = zoneToMap[z];
  if (idx !== undefined) { scrollToMap(z, idx); if (copy) navigator.clipboard?.writeText(z); }
};

window.jumpOrPick = (z, idx, k) => { navigator.clipboard?.writeText(z); idx >= 0 ? scrollToMap(z, idx) : pick(z, k); };

window.pick = (z, k) => {
  navigator.clipboard?.writeText(z);
  const s = new Set(JSON.parse(localStorage.getItem(k) || "[]"));
  s.has(z) ? s.delete(z) : s.add(z);
  localStorage.setItem(k, JSON.stringify([...s]));
  render();
};

window.toggleEdit = () => {
  const m = document.getElementById("modal");
  if (!m.open) ["anchor", "d0", "d1", "d2", "maps"].forEach(id => document.getElementById(id).value = cfg[id]);
  m.open ? m.close() : m.showModal();
};

window.save = () => {
  ["anchor", "d0", "d1", "d2", "maps"].forEach(id => cfg[id] = document.getElementById(id).value);
  localStorage.setItem(KEY, JSON.stringify(cfg));
  toggleEdit(); render();
};

document.querySelectorAll(".tabs button").forEach(b => b.onclick = () => { offset = +b.dataset.off; render(); });
render();
