// Рыночные индексы (обновляются вручную еженедельно).
// SCFI — sse.net.cn (пятница); Drewry WCI — drewry.co.uk (четверг); BDI — balticexchange.com (ежедневно).
window.MARKET = {
  updated: "04.12.2026",
  indices: [
    {
      name: "SCFI",
      full: "Shanghai Containerized Freight Index",
      value: "3606.44",
      unit: "пункты",
      change: "+36.90 (+1.03%)",
      shortChange: "+1.03%",
      down: false,
      date: "04.12.2026"
    },
    {
      name: "Drewry WCI",
      full: "World Container Index",
      value: "$4 308",
      unit: "USD / 40ft",
      change: "+7% к пред. неделе",
      shortChange: "+7%",
      down: false,
      date: "03.12.2026"
    },
    {
      name: "BDI",
      full: "Baltic Exchange Dry Index",
      value: "3 229",
      unit: "пункты",
      change: "+2.83%",
      shortChange: "+2.83%",
      down: false,
      date: "03.12.2026"
    }
  ]
};
