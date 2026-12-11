// Рыночные индексы (обновляются вручную еженедельно).
// SCFI — sse.net.cn (пятница); Drewry WCI — drewry.co.uk (четверг); BDI — balticexchange.com (ежедневно).
window.MARKET = {
  updated: "11.12.2026",
  indices: [
    {
      name: "SCFI",
      full: "Shanghai Containerized Freight Index",
      value: "3715.63",
      unit: "пункты",
      change: "+109.19 (+3.03%)",
      shortChange: "+3.03%",
      down: false,
      date: "11.12.2026"
    },
    {
      name: "Drewry WCI",
      full: "World Container Index",
      value: "$4 358",
      unit: "USD / 40ft",
      change: "+1% к пред. неделе",
      shortChange: "+1%",
      down: false,
      date: "10.12.2026"
    },
    {
      name: "BDI",
      full: "Baltic Exchange Dry Index",
      value: "3 273",
      unit: "пункты",
      change: "+1.36%",
      shortChange: "+1.36%",
      down: false,
      date: "11.12.2026"
    }
  ]
};
