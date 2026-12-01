/* Sovereign · properties shown on the website map (max 10).
   The live site reads these from the Google Sheet "Sovereign · Website Properties" once its CSV link is set in
   assets/config.js (propertiesCsv). This file is the built-in copy, used if the Sheet can't be reached.
   Fields: code, name, area, address, type (Commercial | Residential | Plot / land | Redevelopment), deal,
   facts [up to 4], price, lat, lng, pin (Google Maps link), photo (assets/… file), desc. */
window.SOV_PROPERTIES = [
  { code: 'P1', name: 'Plot near D.N. Nagar Metro', area: 'Andheri West', address: 'Andheri West · K/E Ward',
    type: 'Plot / land', deal: 'For sale', facts: ['Plot 2,007 sq m (2,400 sq yd)', '36.6 m road', 'Permissible height 62.72 m'],
    price: 'On request', lat: 19.1284797, lng: 72.8315157, pin: 'https://maps.app.goo.gl/t8fmXNiSCEqorGGZ9',
    photo: 'assets/development-plot.jpg', desc: 'A development plot a short walk from D.N. Nagar Metro station, on a 36.6 m wide road.' },
  { code: 'P2', name: 'Constructed tower, Lower Parel', area: 'Lower Parel', address: 'NM Joshi Marg and Senapati Bapat Marg',
    type: 'Commercial', deal: 'Outright sale', facts: ['Plot 6,003.80 sq m', 'Ground + 8 podiums + floors 9 to 40', 'Outright deal'],
    price: 'On request', lat: 19.003793, lng: 72.831166, pin: 'https://maps.app.goo.gl/vT9fHUmduwEi129GA',
    photo: 'assets/skyline-dusk.jpg', desc: 'An existing high-rise on a 6,003.80 sq m plot fronting NM Joshi Marg and Senapati Bapat Marg, offered as an outright deal.' },
  { code: 'P3', name: 'Plot opp. Juhu Vile Parle Gymkhana', area: 'Juhu', address: 'Phool Market, Juhu · K/W Ward',
    type: 'Plot / land', deal: 'For sale', facts: ['Plot 1,238.1 sq m', 'Net 1,080 sq m after road set-back', '12.2 m road'],
    price: 'On request', lat: 19.108697, lng: 72.826662, pin: 'https://maps.app.goo.gl/zU3NKFYbfvwjV5X88',
    photo: 'assets/development-plot.jpg', desc: 'A development plot at Phool Market, opposite the Juhu Vile Parle Gymkhana.' },
  { code: 'P4', name: 'Saraswati Road plot', area: 'Santacruz West', address: 'Santacruz West · H/W Ward',
    type: 'Redevelopment', deal: 'For sale', facts: ['Plot 710.70 sq m (850 sq yd)', '12 m road', 'Permissible height 57.13 m', 'Existing ground + 5 building'],
    price: 'On request', lat: 19.0819813, lng: 72.8332689, pin: 'https://maps.app.goo.gl/W3rNPqpdpMsD6K5Z8',
    photo: 'assets/redevelopment-before.jpg', desc: 'A plot on Saraswati Road in Santacruz West, just off Linking Road, with an existing ground-plus-five building.' },
  { code: 'P5', name: 'Highway land, Dahisar Check Naka', area: 'Dahisar Check Naka', address: 'Western Express Highway · Mira-Bhayandar',
    type: 'Plot / land', deal: 'For sale', facts: ['Plot 4,579 sq m', 'Western Express Highway frontage', 'Mira-Bhayandar Municipal Corporation'],
    price: 'On request', lat: 19.26486, lng: 72.87574, approx: true, pin: 'https://www.google.com/maps/search/?api=1&query=19.26486%2C72.87574',
    photo: 'assets/development-plot.jpg', desc: 'A large land parcel fronting the Western Express Highway at Dahisar Check Naka, the gateway between Mumbai and Mira-Bhayandar.' }
];
