/* RATE CARD used by the portal (invoice builder, documents, client "Services" tab).
   Effective 10.12.2026, valid until 31 December 2026. To change prices later, edit ONLY this file.
   It loads after config.js and replaces the rates in it, so your keys and payment details are never touched. */
(function () {
  var C = window.PORTAL_CONFIG; if (!C) return;
  C.RATE_CARD = { effective: '10.12.2026', validUntil: '2026-12-31' };
  C.OFFER_DISCOUNT = 0.02;
  C.SERVICES = [
    { name: "Logo Design", cat: "Design Services", price: 200 },
    { name: "Business Card Design", cat: "Design Services", price: 200 },
    { name: "Brochure Design", cat: "Design Services", price: 300 },
    { name: "Business Banner Design", cat: "Design Services", price: 450 },
    { name: "Website Design", cat: "Design Services", price: 1000 },
    { name: "Website Development", cat: "E-commerce Development Services", price: 25000 },
    { name: "Point-of-Sale Development", cat: "E-commerce Development Services", price: 15000 },
    { name: "PC App Development", cat: "E-commerce Development Services", price: 10000 },
    { name: "Social Media Management", cat: "Marketing Services", price: 2000 },
    { name: "SEO Services", cat: "Marketing Services", price: 500 },
    { name: "Content Creation", cat: "Marketing Services", price: 1000 },
    { name: "Google Business Profile Setup", cat: "Marketing Services", price: 500 },
    { name: "Personal Blog / Portfolio Website", cat: "Website Development", price: 5000 },
    { name: "Frontend Website", cat: "Website Development", price: 10000 },
    { name: "Responsive 3D Frontend", cat: "Website Development", price: 15000 },
    { name: "Full Stack Website + Hosting", cat: "Website Development", price: 25000 }
  ];
})();
