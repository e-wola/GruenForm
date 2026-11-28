// Verified client data + switches. Everything not listed here is NOT known and must not be invented.
export const CONFIG = {
  name: 'GrünForm Garten- und Landschaftsbau GmbH',
  short: 'GrünForm',
  street: 'Landsberger Str. 35',
  zip: '82110',
  city: 'Germering',
  region: 'Bayern',
  country: 'DE',
  phoneDisplay: '0160 81634092',
  phoneTel: '+4916081634092',
  whatsapp: '4916081634092', // wa.me number; client must confirm WhatsApp is active on this mobile number
  email: null,               // NOT supplied -> never shown, never invented
  // Placeholder domain until the client supplies the real one. Canonical, sitemap, OG and schema use it.
  siteUrl: 'https://www.gruenform-galabau.de',
  staging: true,             // true => robots.txt disallows everything. Set false at go-live.
  basePath: '',              // e.g. 'gruenform' for sub-folder hosting
  formEndpoint: null,        // '/api/contact.php' once api/config.php is set up
  // Orientation ranges for the calculator. NOT client prices (no price list supplied). Client must approve.
  pricesConfirmedByClient: false,
  prices: [
    { id: 'terrasse-beton', group: 'Terrasse & Wege', label: 'Terrasse mit Betonstein', unit: 'm²', low: 90, high: 150, removal: [18, 35] },
    { id: 'terrasse-natur', group: 'Terrasse & Wege', label: 'Terrasse mit Naturstein oder Granit', unit: 'm²', low: 140, high: 260, removal: [18, 35] },
    { id: 'terrasse-platten', group: 'Terrasse & Wege', label: 'Terrasse mit Feinsteinzeug-Platten', unit: 'm²', low: 130, high: 230, removal: [18, 35] },
    { id: 'einfahrt', group: 'Terrasse & Wege', label: 'Einfahrt oder Zuwegung (Pflaster)', unit: 'm²', low: 80, high: 150, removal: [18, 35] },
    { id: 'zaun-holz', group: 'Zaun & Sichtschutz', label: 'Holzzaun', unit: 'lfm', low: 90, high: 170 },
    { id: 'zaun-metall', group: 'Zaun & Sichtschutz', label: 'Metall-/Doppelstabmattenzaun', unit: 'lfm', low: 110, high: 220 },
    { id: 'sichtschutz', group: 'Zaun & Sichtschutz', label: 'Sichtschutzwand (Holz oder WPC)', unit: 'lfm', low: 130, high: 280 },
    { id: 'rollrasen', group: 'Rasen & Pflanzen', label: 'Rasen anlegen mit Rollrasen', unit: 'm²', low: 14, high: 26 },
    { id: 'rasensaat', group: 'Rasen & Pflanzen', label: 'Rasen anlegen per Saat', unit: 'm²', low: 7, high: 14 },
    { id: 'beet', group: 'Rasen & Pflanzen', label: 'Staudenbeet oder Pflanzfläche', unit: 'm²', low: 60, high: 140 },
    { id: 'bewaesserung', group: 'Rasen & Pflanzen', label: 'Automatische Bewässerung (Rasenfläche)', unit: 'm²', low: 12, high: 28 },
    { id: 'neugestaltung', group: 'Gartengestaltung', label: 'Komplette Gartenneugestaltung', unit: 'm²', low: 70, high: 180 },
    { id: 'pflege', group: 'Gartenpflege', label: 'Gartenpflege nach Aufwand', unit: 'Std.', low: 45, high: 65 },
  ],
  // Towns for the area page and the PLZ check. Client must confirm the real service area.
  towns: ['Germering', 'Gräfelfing', 'Planegg', 'Krailling', 'Gauting', 'Neuried', 'Puchheim', 'Olching', 'Gilching', 'Fürstenfeldbruck', 'München-Pasing', 'München-Aubing', 'München-Laim'],
  plzCore: ['82110', '82166', '82152', '82131', '82061', '82178', '82140', '82205', '82256', '81241', '81243', '81245', '81247', '81249', '80686', '80687', '80689'],
};
