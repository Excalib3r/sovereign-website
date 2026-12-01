/* Sovereign · properties shown on the website map (max 10).
   The live site reads these from the Google Sheet "Sovereign · Website Properties" once its CSV link is set in
   assets/config.js (propertiesCsv). This file is the built-in copy, used if the Sheet can't be reached.
   Fields: code, name, area, address, type (Commercial | Residential | Plot / land | Redevelopment), deal,
   facts [up to 4], price, lat, lng, pin (Google Maps link), photo (assets/… file), desc. */
/* Cleared on 1 Dec 2026 at the owner's request: no properties are shown until new ones are added. */
window.SOV_PROPERTIES = [];
