/* ==========================================================
   STORE SETTINGS — edit values here.
   Items marked TODO are placeholders you must confirm.
   ========================================================== */
window.STORE = {
  name: "Studio 26",
  domain: "studio26.lt",
  logo: "assets/img/brand/logo-header.png", // horizontal lockup (mark + STUDIO 26). "" = text logo
  email: "hello@studio26.lt",        // TODO: real email
  phone: "+370 600 00000",           // TODO: real phone
  instagram: "https://instagram.com/", // TODO: real profile URL
  currency: "EUR",
  locale: "en-IE",                   // number format: €12.50

  // Handmade items: time before dispatch
  leadTime: "Made to order — ships in 5–7 business days", // TODO: confirm

  /* Delivery zones. The customer picks a country at checkout; the zone
     containing that country sets the fee. Add/remove countries freely. */
  shipping: {
    method: "Courier delivery",
    zones: [
      {
        id: "LT",
        label: "Lithuania",
        countries: ["Lithuania"],
        fee: 4.99,                   // TODO: real fee (EUR)
        freeFrom: null,              // e.g. 60 → free from €60. null = never free
        eta: "1–3 business days"     // TODO: confirm
      },
      {
        id: "EU",
        label: "European Union",
        countries: ["Austria", "Belgium", "Bulgaria", "Croatia", "Cyprus", "Czechia", "Denmark", "Estonia", "Finland", "France", "Germany", "Greece", "Hungary", "Ireland", "Italy", "Latvia", "Luxembourg", "Malta", "Netherlands", "Poland", "Portugal", "Romania", "Slovakia", "Slovenia", "Spain", "Sweden"],
        fee: 14.99,                  // TODO: real fee (EUR)
        freeFrom: null,
        eta: "3–8 business days"     // TODO: confirm
      }
    ]
  }
};
