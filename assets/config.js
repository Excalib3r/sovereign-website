/* Sovereign site settings — one place for the whole site.
   whatsapp:        the office WhatsApp number, digits only.
   sheetUrl:        the Google Apps Script web-app address (…/exec) that saves enquiries to the Google Sheet. Empty = WhatsApp only.
   propertiesCsv:   "Publish to web" CSV link of the "Listings" tab of "Sovereign · Website Listings & Testimonials". Empty = use assets/properties.js.
   testimonialsCsv: "Publish to web" CSV link of the "Testimonials" tab of the same Sheet. Empty = no testimonials shown. */
window.SOV_CONFIG = {
  whatsapp: '918369625575',
  sheetUrl: 'https://script.google.com/macros/s/AKfycbyjM1vOyKrHbgvKpotHNUSWUXdJCY3z9kHybbyujxPDbZV8lao2d41j4UlsHzVa1g7AjA/exec',
  propertiesCsv: 'https://docs.google.com/spreadsheets/d/e/2PACX-1vQbiau8pxRP3WjAiqlu4-m_i34KU3rhOVy0HFgwCKKHf5ZG8wq4mI61iy936WxUrH8hd7aCHALLsOGr/pub?gid=1607442742&single=true&output=csv',
  testimonialsCsv: 'https://docs.google.com/spreadsheets/d/e/2PACX-1vQbiau8pxRP3WjAiqlu4-m_i34KU3rhOVy0HFgwCKKHf5ZG8wq4mI61iy936WxUrH8hd7aCHALLsOGr/pub?gid=1374795253&single=true&output=csv'
};
