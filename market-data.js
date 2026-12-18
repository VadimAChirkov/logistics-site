// Рыночные индексы (обновляются вручную еженедельно).
// SCFI — sse.net.cn (пятница); Drewry WCI — drewry.co.uk (четверг); BDI — balticexchange.com (ежедневно).
window.MARKET = {
  updated: "18.12.2026",
  indices: [
    {
      name: "SCFI",
      full: "Shanghai Containerized Freight Index",
      value: "3812.91",
      unit: "пункты",
      change: "+97.28 (+2.62%)",
      shortChange: "+2.62%",
      down: false,
      date: "18.12.2026"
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
      value: "3 172",
      unit: "пункты",
      change: "-2.31%",
      shortChange: "-2.31%",
      down: true,
      date: "18.12.2026"
    }
  ]
};
