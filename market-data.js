// Рыночные индексы (обновляются вручную еженедельно).
// SCFI — sse.net.cn (пятница); Drewry WCI — drewry.co.uk (четверг); BDI — balticexchange.com (ежедневно).
window.MARKET = {
  updated: "25.12.2026",
  indices: [
    {
      name: "SCFI",
      full: "Shanghai Containerized Freight Index",
      value: "3881.20",
      unit: "пункты",
      change: "+68.29 (+1.79%)",
      shortChange: "+1.79%",
      down: false,
      date: "25.12.2026"
    },
    {
      name: "Drewry WCI",
      full: "World Container Index",
      value: "$4 609",
      unit: "USD / 40ft",
      change: "+6% к пред. неделе",
      shortChange: "+6%",
      down: false,
      date: "17.12.2026"
    },
    {
      name: "BDI",
      full: "Baltic Exchange Dry Index",
      value: "3 248",
      unit: "пункты",
      change: "+2.40%",
      shortChange: "+2.40%",
      down: false,
      date: "25.12.2026"
    }
  ]
};
