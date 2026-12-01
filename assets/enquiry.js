/* Sovereign Real Estate Solutions — guided requirement form (shared engine)
   Used by every website direction and by the Google Apps Script form page.
   Mount:   SovereignEnquiry.mount(element, options)
   Prefill: SovereignEnquiry.prefill({category:'residential', intent:'buy', fields:{locality:'Worli'}})
   options: { whatsapp:'918369625575', sheetUrl:'', source:'website', sound:fn(type), onSubmit:fn(record)->Promise, theme:'dark'|'light' }
*/
(function () {
  'use strict';

  var OPT = {
    furnHome: ['Fully furnished', 'Semi-furnished', 'Unfurnished'],
    furnCom: ['Bare shell', 'Warm shell', 'Fully furnished'],
    loc: ['South Mumbai (Colaba to Malabar Hill)', 'Worli', 'Lower Parel', 'Prabhadevi', 'Dadar', 'Bandra', 'Khar / Santacruz', 'BKC', 'Andheri', 'Powai', 'Thane', 'Navi Mumbai'],
    carpetHome: ['Up to 500 sq ft', '500–800 sq ft', '800–1,200 sq ft', '1,200–1,800 sq ft', '1,800–2,500 sq ft', '2,500 sq ft +'],
    carpetCom: ['Up to 500 sq ft', '500–1,000 sq ft', '1,000–2,500 sq ft', '2,500–5,000 sq ft', '5,000–10,000 sq ft', '10,000 sq ft +'],
    buyHome: ['Up to ₹1 Cr', '₹1–2 Cr', '₹2–3 Cr', '₹3–5 Cr', '₹5–10 Cr', '₹10–20 Cr', '₹20 Cr +'],
    buyCom: ['Up to ₹2 Cr', '₹2–5 Cr', '₹5–10 Cr', '₹10–25 Cr', '₹25–50 Cr', '₹50 Cr +'],
    rentHome: ['Up to ₹50,000', '₹50,000–1 lakh', '₹1–2 lakh', '₹2–3 lakh', '₹3–5 lakh', '₹5 lakh +'],
    rentCom: ['Up to ₹1 lakh', '₹1–3 lakh', '₹3–5 lakh', '₹5–10 lakh', '₹10–25 lakh', '₹25 lakh +'],
    people: ['1–2', '3–4', '5–6', '7 +'],
    parkHome: ['Not required', '1', '2', '3', '4 +'],
    parkCom: ['Not required', '1–2', '3–5', '6–10', '10 +'],
    amenHome: ['Gym', 'Swimming pool', 'Clubhouse', 'Garden / open space', "Children's play area", '24×7 security', 'Power backup', 'Sea view'],
    when: ['Immediate', 'Within 1–3 months', 'Within 3–6 months', '6 months +', 'Flexible'],
    floorAny: ['Ground', 'Lower', 'Mid', 'Higher floor', 'No preference'],
    floorHas: ['Ground', 'Low (up to 5th)', 'Mid (6th–15th)', 'High (16th–30th)', 'Very high (31st +)'],
    power: ['Standard / as available', 'Up to 50 kW', '50–100 kW', '100–250 kW', '250 kW +'],
    noPref: ['No preference'],
    occupancy: ['Vacant', 'Self-occupied', 'Tenanted'],
    loan: ['No loan, free of mortgage', 'Loan running (bank NOC needed)', 'Loan being closed'],
    dues: ['No outstanding dues', 'Society maintenance due', 'Property tax due', 'Loan dues', 'Other dues'],
    title: ['Clear title, all documents in hand', 'Clear title, some documents being updated', 'Succession / inheritance in process', 'Joint ownership', 'Society share certificate pending', 'Other'],
    view: ['Sea view', 'City view', 'Garden / greenery', 'Racecourse view', 'East facing', 'West facing', 'North facing', 'South facing']
  };
  var OTHER_LOC = 'Other localities';
  var EXACT = 'Or type an exact figure';

  // ---------- schema, from "Cliental information" (+ options for every field) ----------
  var PATHS = {
    res_buy: {
      label: 'Residential · Purchase', title: 'Residential property requirement — purchase', deal: 'sale',
      intro: 'To help us identify suitable properties matching your requirements, kindly share the following details.',
      groups: [
        { name: 'The home', fields: [
          { id: 'locality', label: 'Preferred localities', type: 'multi', options: OPT.loc, other: OTHER_LOC },
          { id: 'config', label: 'Property configuration', type: 'multi', options: ['1 BHK', '2 BHK', '3 BHK', '4 BHK', '5 BHK', 'Penthouse'] },
          { id: 'carpet', label: 'Preferred RERA carpet area', type: 'single', options: OPT.carpetHome, other: EXACT },
          { id: 'budget', label: 'Budget', type: 'single', options: OPT.buyHome, other: EXACT },
          { id: 'family', label: 'Family size', type: 'single', options: OPT.people },
          { id: 'buildings', label: 'Preferred buildings / projects (if any)', type: 'single', options: OPT.noPref, other: 'Building or project names' }
        ] },
        { name: 'Preferences', fields: [
          { id: 'furnishing', label: 'Furnishing', type: 'single', options: OPT.furnHome },
          { id: 'parking', label: 'Parking requirement (cars)', type: 'single', options: OPT.parkHome },
          { id: 'amenities', label: 'Preferred amenities', type: 'multi', options: OPT.amenHome, other: 'Other amenities' },
          { id: 'floor', label: 'Floor preference', type: 'single', options: ['Low', 'Mid', 'Higher floor', 'No preference'] },
          { id: 'possession', label: 'Possession timeline', type: 'single', options: ['Immediate', 'Within 1–3 months', 'Within 3–6 months', 'Flexible'] },
          { id: 'purpose', label: 'Purpose', type: 'single', options: ['Self-use', 'Investment'] },
          { id: 'payment', label: 'Payment preference', type: 'single', options: ['Self-funded', 'Home loan'] },
          { id: 'additional', label: 'Additional requirements (if any)', type: 'area' }
        ] }
      ]
    },
    res_rent: {
      label: 'Residential · Rental', title: 'Residential property requirement — rental', deal: 'lease',
      intro: 'Kindly share the following details to help us find a suitable residential property.',
      groups: [
        { name: 'The home', fields: [
          { id: 'locality', label: 'Preferred localities', type: 'multi', options: OPT.loc, other: OTHER_LOC },
          { id: 'config', label: 'Property configuration', type: 'multi', options: ['1 BHK', '2 BHK', '3 BHK', '4 BHK', '5 BHK'] },
          { id: 'carpet', label: 'Required RERA carpet area', type: 'single', options: OPT.carpetHome, other: EXACT },
          { id: 'rent', label: 'Monthly rental budget', type: 'single', options: OPT.rentHome, other: EXACT },
          { id: 'occupants', label: 'Family size / number of occupants', type: 'single', options: OPT.people },
          { id: 'occupancy', label: 'Occupancy type', type: 'single', options: ['Family', 'Bachelor', 'Corporate'] },
          { id: 'building', label: 'Preferred building / society (if any)', type: 'single', options: OPT.noPref, other: 'Building or society names' }
        ] },
        { name: 'Preferences', fields: [
          { id: 'furnishing', label: 'Furnishing', type: 'single', options: OPT.furnHome },
          { id: 'parking', label: 'Parking requirement (cars)', type: 'single', options: OPT.parkHome },
          { id: 'amenities', label: 'Preferred amenities', type: 'multi', options: OPT.amenHome, other: 'Other amenities' },
          { id: 'possession', label: 'Possession requirement', type: 'single', options: ['Immediate', 'Future date'] },
          { id: 'moveIn', label: 'Preferred move-in date (if future)', type: 'date' },
          { id: 'tenure', label: 'Lease tenure', type: 'single', options: ['11 months', '2–3 years', 'Long-term'] },
          { id: 'pets', label: 'Pets', type: 'single', options: ['Yes', 'No'] },
          { id: 'food', label: 'Food preference', type: 'single', options: ['Vegetarian', 'Non-vegetarian'] },
          { id: 'extras', label: 'Additional requirements', type: 'multi', options: ['Staff room', 'Servant quarter', 'Balcony', 'Other'] },
          { id: 'additional', label: 'Additional preferences', type: 'area' }
        ] }
      ]
    },
    com_buy: {
      label: 'Commercial · Purchase', title: 'Commercial property requirement — purchase', deal: 'sale',
      intro: 'To identify suitable commercial investment or self-use opportunities, kindly share the following.',
      groups: [
        { name: 'The property', fields: [
          { id: 'locality', label: 'Preferred localities / micro-markets', type: 'multi', options: OPT.loc, other: OTHER_LOC },
          { id: 'ptype', label: 'Property type', type: 'multi', options: ['Office', 'Retail shop', 'Showroom', 'Commercial unit', 'Entire building', 'Commercial land'] },
          { id: 'carpet', label: 'Required RERA carpet area', type: 'single', options: OPT.carpetCom, other: EXACT },
          { id: 'budget', label: 'Budget / expected investment', type: 'single', options: OPT.buyCom, other: EXACT },
          { id: 'purpose', label: 'Purpose', type: 'single', options: ['Self-use', 'Investment', 'Rental income'] },
          { id: 'building', label: 'Preferred building / commercial complex', type: 'single', options: OPT.noPref, other: 'Building or complex names' }
        ] },
        { name: 'Specifications', fields: [
          { id: 'floor', label: 'Floor preference', type: 'single', options: ['Ground', 'Lower', 'Higher floor', 'No preference'] },
          { id: 'furnishing', label: 'Furnishing', type: 'single', options: OPT.furnCom },
          { id: 'parking', label: 'Parking requirement (cars)', type: 'single', options: OPT.parkCom },
          { id: 'frontage', label: 'Frontage requirement (if applicable)', type: 'single', options: ['Not required', 'Up to 15 ft', '15–30 ft', '30–50 ft', '50 ft +'] },
          { id: 'ceiling', label: 'Ceiling height / floor plate requirement', type: 'single', options: ['Standard', 'High ceiling (12 ft +)', 'Large floor plate (10,000 sq ft +)', 'High ceiling and large floor plate'] },
          { id: 'power', label: 'Power load requirement', type: 'single', options: OPT.power },
          { id: 'amenities', label: 'Amenities / facilities required', type: 'multi', options: ['Lifts', 'Dedicated entrance', 'DG backup', 'Fire compliance', 'Washrooms'] },
          { id: 'possession', label: 'Possession timeline', type: 'single', options: OPT.when },
          { id: 'payment', label: 'Payment structure', type: 'single', options: ['Outright', 'Staggered payment', 'Other'] },
          { id: 'additional', label: 'Additional requirements', type: 'area' }
        ] }
      ]
    },
    com_lease: {
      label: 'Commercial · Rent / lease', title: 'Commercial property requirement — rent / lease', deal: 'lease',
      intro: 'Kindly provide the following details to help us source suitable commercial premises.',
      groups: [
        { name: 'The premises', fields: [
          { id: 'locality', label: 'Preferred localities / micro-markets', type: 'multi', options: OPT.loc, other: OTHER_LOC },
          { id: 'ptype', label: 'Property type', type: 'multi', options: ['Office', 'Retail', 'Showroom', 'Warehouse', 'Industrial', 'Other'] },
          { id: 'carpet', label: 'Required RERA carpet area', type: 'single', options: OPT.carpetCom, other: EXACT },
          { id: 'rent', label: 'Monthly rental budget', type: 'single', options: OPT.rentCom, other: EXACT },
          { id: 'industry', label: 'Business / industry profile', type: 'single', options: ['IT / technology', 'Banking / finance', 'Consulting / professional services', 'Retail / F&B', 'Healthcare', 'Manufacturing / logistics', 'Media / creative', 'Other'] },
          { id: 'building', label: 'Preferred building / business park', type: 'single', options: OPT.noPref, other: 'Building or park names' },
          { id: 'seats', label: 'Number of employees / seating capacity', type: 'single', options: ['Up to 10', '10–25', '25–50', '50–100', '100–250', '250 +'] }
        ] },
        { name: 'Terms and specifications', fields: [
          { id: 'furnishing', label: 'Furnishing', type: 'single', options: OPT.furnCom },
          { id: 'floor', label: 'Floor preference', type: 'single', options: OPT.floorAny },
          { id: 'parking', label: 'Parking requirement (cars)', type: 'single', options: OPT.parkCom },
          { id: 'power', label: 'Power load requirement', type: 'single', options: OPT.power },
          { id: 'amenities', label: 'Amenities required', type: 'multi', options: ['Central AC', 'DG backup', 'Elevators', 'Reception', 'Pantry', 'Washrooms'] },
          { id: 'possession', label: 'Possession timeline', type: 'single', options: OPT.when },
          { id: 'tenure', label: 'Lease tenure', type: 'single', options: ['3 years', '5 years', '9 years', 'Other'] },
          { id: 'lockin', label: 'Lock-in period preference', type: 'single', options: ['None', '1 year', '2 years', '3 years', 'Negotiable'] },
          { id: 'deposit', label: 'Security deposit preference', type: 'single', options: ['3 months', '6 months', '9 months', '12 months', 'Negotiable'] },
          { id: 'fitout', label: 'Fit-out period / rent-free period required', type: 'single', options: ['Not required', '1 month', '2 months', '3 months', 'Negotiable'] },
          { id: 'gst', label: 'GST / maintenance', type: 'single', options: ['Inclusive', 'Exclusive', 'As applicable'] },
          { id: 'additional', label: 'Additional requirements', type: 'area' }
        ] }
      ]
    },
    res_sale: {
      label: 'Residential · For sale', title: 'Residential property available for sale', deal: 'sale', owner: true,
      intro: 'Kindly share the following details about your property.',
      groups: [
        { name: 'The property', fields: [
          { id: 'building', label: 'Building / project name', type: 'text' },
          { id: 'location', label: 'Location', type: 'single', options: OPT.loc, other: 'Other location' },
          { id: 'config', label: 'Flat configuration', type: 'single', options: ['1 BHK', '2 BHK', '3 BHK', '4 BHK', '5 BHK', 'Penthouse', 'Villa / bungalow'] },
          { id: 'carpet', label: 'RERA carpet area', type: 'single', options: OPT.carpetHome, other: EXACT },
          { id: 'floor', label: 'Floor', type: 'single', options: OPT.floorHas },
          { id: 'price', label: 'Asking price', type: 'single', options: OPT.buyHome, other: EXACT },
          { id: 'parking', label: 'Parking (cars)', type: 'single', options: ['None', '1', '2', '3', '4 +'] },
          { id: 'furnishing', label: 'Furnishing status', type: 'single', options: OPT.furnHome },
          { id: 'view', label: 'View / facing', type: 'multi', options: OPT.view }
        ] },
        { name: 'Status and terms', fields: [
          { id: 'occupancy', label: 'Current occupancy', type: 'single', options: OPT.occupancy },
          { id: 'possession', label: 'Possession availability', type: 'single', options: OPT.when },
          { id: 'loan', label: 'Loan / mortgage status', type: 'single', options: OPT.loan },
          { id: 'dues', label: 'Any outstanding dues', type: 'multi', options: OPT.dues },
          { id: 'title', label: 'Property ownership / title status', type: 'single', options: OPT.title },
          { id: 'additional', label: 'Anything else we should know', type: 'area' }
        ] }
      ],
      after: 'Please share photographs, the floor plan and property papers on WhatsApp after you submit.'
    },
    com_sale: {
      label: 'Commercial · For sale / lease out', title: 'Commercial property available for sale or lease', deal: 'offer', owner: true,
      intro: 'Kindly share the following details about your property.',
      groups: [
        { name: 'The property', fields: [
          { id: 'offer', label: 'Offered for', type: 'single', options: ['Outright sale', 'Lease', 'Either'] },
          { id: 'building', label: 'Building / complex name', type: 'text' },
          { id: 'location', label: 'Location', type: 'single', options: OPT.loc, other: 'Other location' },
          { id: 'ptype', label: 'Property type', type: 'single', options: ['Office', 'Retail shop', 'Showroom', 'Warehouse', 'Entire building', 'Other'] },
          { id: 'carpet', label: 'RERA carpet area', type: 'single', options: OPT.carpetCom, other: EXACT },
          { id: 'floor', label: 'Floor', type: 'single', options: OPT.floorHas },
          { id: 'price', label: 'Asking price / expected rent', type: 'single', options: ['Sale: up to ₹5 Cr', 'Sale: ₹5–25 Cr', 'Sale: ₹25 Cr +', 'Rent: up to ₹3 lakh / month', 'Rent: ₹3–10 lakh / month', 'Rent: ₹10 lakh + / month'], other: EXACT },
          { id: 'furnishing', label: 'Furnishing', type: 'single', options: OPT.furnCom }
        ] },
        { name: 'Status and terms', fields: [
          { id: 'occupancy', label: 'Current occupancy', type: 'single', options: OPT.occupancy },
          { id: 'parking', label: 'Parking (cars)', type: 'single', options: ['None', '1–2', '3–5', '6–10', '10 +'] },
          { id: 'possession', label: 'Possession availability', type: 'single', options: OPT.when },
          { id: 'loan', label: 'Loan / mortgage status', type: 'single', options: OPT.loan },
          { id: 'title', label: 'Ownership / title status', type: 'single', options: OPT.title },
          { id: 'additional', label: 'Anything else we should know', type: 'area' }
        ] }
      ],
      after: 'Please share photographs, the floor plan and property papers on WhatsApp after you submit.'
    },
    plot: {
      label: 'Plot / land', title: 'Plot or land enquiry', deal: 'sale',
      intro: 'Tell us about the land you are buying, selling or developing.',
      groups: [
        { name: 'The land', fields: [
          { id: 'role', label: 'I am a', type: 'single', options: ['Landowner', 'Developer', 'Investor'] },
          { id: 'deal', label: 'Looking for', type: 'single', options: ['Outright sale', 'Purchase', 'Joint venture / development'] },
          { id: 'location', label: 'Location', type: 'single', options: ['Mumbai city', 'Western suburbs', 'Eastern suburbs', 'Thane', 'Navi Mumbai', 'Raigad / Panvel', 'Palghar'], other: 'Exact location' },
          { id: 'area', label: 'Plot area', type: 'single', options: ['Up to 1,000 sq m', '1,000–4,000 sq m', '1–5 acres', '5–10 acres', '10 acres +'], other: EXACT },
          { id: 'zoning', label: 'Zoning', type: 'single', options: ['Residential', 'Commercial', 'Industrial', 'Mixed use', 'Agricultural / NA conversion pending', 'Not sure'] },
          { id: 'title', label: 'Title status', type: 'single', options: OPT.title },
          { id: 'budget', label: 'Expected price / budget', type: 'single', options: ['Up to ₹10 Cr', '₹10–50 Cr', '₹50–100 Cr', '₹100 Cr +', 'Not decided'], other: EXACT },
          { id: 'additional', label: 'Anything else we should know', type: 'area' }
        ] }
      ]
    },
    society: {
      label: 'Society redevelopment', title: 'Housing society redevelopment enquiry',
      intro: 'For committee members and residents considering redevelopment.',
      groups: [
        { name: 'The society', fields: [
          { id: 'society', label: 'Society name', type: 'text' },
          { id: 'location', label: 'Location', type: 'single', options: OPT.loc, other: 'Other location' },
          { id: 'members', label: 'Number of members / flats', type: 'single', options: ['Up to 20', '20–50', '50–100', '100–200', '200 +'] },
          { id: 'area', label: 'Plot area', type: 'single', options: ['Up to 1,000 sq m', '1,000–2,000 sq m', '2,000–4,000 sq m', '4,000 sq m +', 'Not sure'] },
          { id: 'age', label: 'Age of building', type: 'single', options: ['Under 20 years', '20–30 years', '30–40 years', '40 years +'] },
          { id: 'stage', label: 'Where you are', type: 'single', options: ['Just exploring', 'Committee formed', 'Feasibility done', 'Inviting developer offers'] },
          { id: 'role', label: 'Your role', type: 'single', options: ['Committee member', 'Resident / member', 'Other'] },
          { id: 'additional', label: 'Anything else we should know', type: 'area' }
        ] }
      ]
    }
  };

  // Binding brokerage terms (set by the client): 2% for purchase or sale, two months' rent for leasing.
  var TERMS = {
    sale: 'Brokerage of 2% of the total transaction value is payable to Sovereign Real Estate Solutions on any purchase or sale of a property introduced or arranged by Sovereign.',
    lease: 'Brokerage of two (2) months’ rent is payable to Sovereign Real Estate Solutions on any lease or rental of a property introduced or arranged by Sovereign.'
  };
  function termsFor(pathKey, answers) {
    var p = PATHS[pathKey]; if (!p || !p.deal) return [];
    if (p.deal === 'sale') return [TERMS.sale];
    if (p.deal === 'lease') return [TERMS.lease];
    var o = (answers || {}).offer;
    if (o === 'Outright sale') return [TERMS.sale];
    if (o === 'Lease') return [TERMS.lease];
    return [TERMS.sale, TERMS.lease];
  }

  var CATS = [
    { id: 'residential', label: 'Residential', hint: 'Homes to buy, rent or sell' },
    { id: 'commercial', label: 'Commercial', hint: 'Offices, retail, showrooms, warehouses' },
    { id: 'plot', label: 'Plot / land', hint: 'Land deals and joint development' },
    { id: 'society', label: 'Society redevelopment', hint: 'For housing-society committees' }
  ];
  var INTENTS = {
    residential: [{ id: 'buy', label: 'Buy', path: 'res_buy' }, { id: 'rent', label: 'Rent', path: 'res_rent' }, { id: 'sell', label: 'Sell my property', path: 'res_sale' }],
    commercial: [{ id: 'buy', label: 'Buy', path: 'com_buy' }, { id: 'rent', label: 'Rent / lease', path: 'com_lease' }, { id: 'sell', label: 'Sell / lease out my property', path: 'com_sale' }]
  };

  var STORE = 'sovereign-enquiry-v3';

  // ---------- helpers ----------
  function el(tag, attrs, kids) {
    var n = document.createElement(tag);
    if (attrs) for (var k in attrs) {
      if (k === 'text') n.textContent = attrs[k];
      else if (k === 'class') n.className = attrs[k];
      else if (k.indexOf('on') === 0) n.addEventListener(k.slice(2), attrs[k]);
      else if (attrs[k] !== false && attrs[k] != null) n.setAttribute(k, attrs[k] === true ? '' : attrs[k]);
    }
    (kids || []).forEach(function (c) { if (c != null) n.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return n;
  }
  function load() { try { return JSON.parse(localStorage.getItem(STORE)) || null; } catch (e) { return null; } }
  function save(s) { try { localStorage.setItem(STORE, JSON.stringify(s)); } catch (e) {} }
  function clear() { try { localStorage.removeItem(STORE); } catch (e) {} }
  function today() { var d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function val(v) { return Array.isArray(v) ? v.join(', ') : (v || ''); }
  function full(store, f) {
    var base = val(store[f.id]), o = (store[f.id + '__o'] || '').trim();
    if (f.type === 'single' && store[f.id] === 'No preference' && o) base = '';
    return base && o ? base + ' · ' + o : (base || o);
  }
  function findField(pathKey, id) {
    var p = PATHS[pathKey]; if (!p) return null;
    for (var i = 0; i < p.groups.length; i++) for (var j = 0; j < p.groups[i].fields.length; j++) if (p.groups[i].fields[j].id === id) return p.groups[i].fields[j];
    return null;
  }
  function applyFields(store, pathKey, fields) {
    for (var k in fields) {
      var id = k, f = findField(pathKey, id);
      if (!f && id === 'locality') { id = 'location'; f = findField(pathKey, id); }
      if (!f && id === 'location') { id = 'locality'; f = findField(pathKey, id); }
      if (!f) continue;
      applyOne(store, f, fields[k]);
    }
  }
  function applyOne(store, f, v) {
    var id = f.id;
    {
      if (f.type === 'multi') {
        var arr = Array.isArray(v) ? v : [v], hit = [], miss = [];
        arr.forEach(function (x) { var m = f.options.filter(function (o) { return o.toLowerCase().indexOf(String(x).toLowerCase()) === 0; })[0]; if (m) hit.push(m); else miss.push(x); });
        store[id] = hit; if (miss.length) store[id + '__o'] = miss.join(', ');
      } else if (f.type === 'single') {
        var m = f.options.filter(function (o) { return o.toLowerCase().indexOf(String(v).toLowerCase()) === 0; })[0];
        if (m) store[id] = m; else if (f.other) store[id + '__o'] = String(v);
      } else store[id] = String(v);
    }
  }
  function b64url(str) { return btoa(unescape(encodeURIComponent(str))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }

  var CSS = '' +
    '.sq{--sq-gap:18px;font:inherit;color:var(--sq-ink,inherit)}' +
    '.sq *{box-sizing:border-box;min-width:0}' +
    '.sq-prog{display:flex;gap:6px;margin:0 0 22px;padding:0;list-style:none}' +
    '.sq-prog li{flex:1;height:3px;background:var(--sq-line,rgba(200,162,98,.25));border-radius:2px;overflow:hidden;position:relative}' +
    '.sq-prog li.on::after{content:"";position:absolute;inset:0;background:var(--sq-accent,#C8A262);transform-origin:left;animation:sqgrow .5s ease both}' +
    '@keyframes sqgrow{from{transform:scaleX(0)}to{transform:scaleX(1)}}' +
    '.sq-step-label{font-size:12px;letter-spacing:.24em;text-transform:uppercase;color:var(--sq-accent,#C8A262);font-weight:600;margin:0 0 8px}' +
    '.sq-h{font-family:var(--sq-display,Cinzel,Georgia,serif);font-weight:500;font-size:clamp(24px,3vw,32px);line-height:1.15;margin:0 0 8px;letter-spacing:.02em}' +
    '.sq-intro{margin:0 0 22px;opacity:.85;font-size:15px}' +
    '.sq-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:var(--sq-gap)}' +
    '.sq-f{display:flex;flex-direction:column;gap:8px}.sq-f.wide{grid-column:1/-1}' +
    '.sq-l{font-size:13px;font-weight:600;letter-spacing:.06em}' +
    '.sq-l .req{color:var(--sq-accent,#C8A262)}' +
    '.sq input[type=text],.sq input[type=tel],.sq input[type=email],.sq input[type=date],.sq textarea{width:100%;font:inherit;font-size:16px;color:var(--sq-ink,inherit);background:var(--sq-field,rgba(255,255,255,.04));border:1px solid var(--sq-line,rgba(200,162,98,.35));border-radius:var(--sq-radius,6px);padding:12px 14px;min-height:48px}' +
    '.sq textarea{min-height:96px;resize:vertical}' +
    '.sq input:focus,.sq textarea:focus{outline:2px solid var(--sq-accent,#C8A262);outline-offset:1px}' +
    '.sq-chips{display:flex;flex-wrap:wrap;gap:8px}' +
    '.sq-chip{position:relative;display:inline-flex}' +
    '.sq-chip input{position:absolute;opacity:0;width:1px;height:1px;margin:0;pointer-events:none}' +
    '.sq-chip span{display:inline-flex;align-items:center;min-height:44px;padding:10px 16px;border:1px solid var(--sq-line,rgba(200,162,98,.35));border-radius:var(--sq-chip-radius,999px);font-size:14px;transition:background .2s,color .2s,border-color .2s;cursor:pointer}' +
    '.sq-chip input:checked+span{background:var(--sq-accent,#C8A262);color:var(--sq-accent-ink,#040E20);border-color:var(--sq-accent,#C8A262)}' +
    '.sq-chip input:focus-visible+span{outline:2px solid var(--sq-accent,#C8A262);outline-offset:2px}' +
    '.sq-cards{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}' +
    '.sq-card span{flex-direction:column;align-items:flex-start;gap:4px;width:100%;min-height:84px;border-radius:var(--sq-radius,8px);padding:16px 18px}' +
    '.sq-card{display:flex}.sq-card b{font-family:var(--sq-display,Cinzel,Georgia,serif);font-weight:500;font-size:18px;letter-spacing:.03em}.sq-card small{font-size:13px;opacity:.8}' +
    '.sq-sub{margin:22px 0 10px}' +
    '.sq-err{color:var(--sq-error,#ff9b8a);font-size:13px;min-height:0}' +
    '.sq-f.bad input,.sq-f.bad .sq-chip span{border-color:var(--sq-error,#ff9b8a)}' +
    '.sq-nav{display:flex;flex-wrap:wrap;justify-content:space-between;gap:12px;margin-top:26px}' +
    '.sq-btn{display:inline-flex;align-items:center;justify-content:center;gap:10px;min-height:48px;padding:12px 22px;font:inherit;font-size:13px;font-weight:600;letter-spacing:.18em;text-transform:uppercase;border-radius:var(--sq-btn-radius,999px);border:1px solid var(--sq-accent,#C8A262);background:transparent;color:var(--sq-ink,inherit);cursor:pointer;text-decoration:none}' +
    '.sq-btn.pri{background:var(--sq-accent,#C8A262);color:var(--sq-accent-ink,#040E20)}' +
    '.sq-btn:focus-visible{outline:2px solid var(--sq-accent,#C8A262);outline-offset:3px}' +
    '.sq-btn[aria-disabled=true]{opacity:.5;pointer-events:none}' +
    '.sq-review{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.3fr);gap:8px 18px;margin:0;font-size:15px}' +
    '.sq-review dt{opacity:.75}.sq-review dd{margin:0;overflow-wrap:anywhere}' +
    '.sq-review .grp{grid-column:1/-1;margin-top:14px;font-size:12px;letter-spacing:.24em;text-transform:uppercase;color:var(--sq-accent,#C8A262);font-weight:600}' +
    '.sq-note{font-size:14px;opacity:.85;margin:16px 0 0}' +
    '.sq .sq-other{margin-top:4px;min-height:44px}' +
    '.sq-terms{margin:24px 0 0;padding:18px 20px;border:1px solid var(--sq-accent,#C8A262);border-radius:var(--sq-radius,6px);background:var(--sq-field,rgba(255,255,255,.04))}' +
    '.sq-terms-h{margin:0 0 8px;font-size:12px;letter-spacing:.24em;text-transform:uppercase;font-weight:600;color:var(--sq-accent,#C8A262)}' +
    '.sq-terms-t{margin:0 0 8px;font-size:15px}' +
    '.sq-check{display:flex;gap:12px;align-items:flex-start;margin-top:12px;font-size:15px;font-weight:600;cursor:pointer;min-height:44px}' +
    '.sq-check input{width:22px;height:22px;margin:2px 0 0;flex:none;accent-color:var(--sq-accent,#C8A262)}' +
    '.sq-done{text-align:left}' +
    '.sq-pane{animation:sqin .45s ease both}@keyframes sqin{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}' +
    '@media(max-width:600px){.sq-grid,.sq-cards,.sq-review{grid-template-columns:minmax(0,1fr)}.sq-review dd{margin-bottom:6px}.sq-nav .sq-btn{flex:1 1 100%}}' +
    '@media(prefers-reduced-motion:reduce){.sq-pane,.sq-prog li.on::after{animation:none}}';

  var instances = [];

  function Form(root, opts) {
    this.root = root;
    this.o = opts || {};
    this.o.whatsapp = this.o.whatsapp || '918369625575';
    var d = load();
    this.s = d && d.v === 3 ? d : { v: 3, step: 0, client: {}, cat: '', intent: '', path: '', a: {} };
    if (this.s.step > 0 && this.s.step >= 5) this.s.step = 0;
    root.classList.add('sq');
    this.render();
  }
  Form.prototype.snd = function (t) { try { this.o.sound && this.o.sound(t); } catch (e) {} };
  Form.prototype.path = function () { return PATHS[this.s.path] || null; };
  Form.prototype.steps = function () {
    var p = this.path(), n = p ? p.groups.length : 2;
    var list = [{ k: 'you', label: 'About you' }, { k: 'need', label: 'Your requirement' }];
    for (var i = 0; i < n; i++) list.push({ k: 'g' + i, label: p ? p.groups[i].name : 'Details' });
    list.push({ k: 'review', label: 'Review and send' });
    return list;
  };
  Form.prototype.persist = function () { save(this.s); };
  Form.prototype.go = function (i) {
    this.s.step = i; this.persist(); this.render(); this.snd('next');
    var top = this.root.getBoundingClientRect().top;
    if (top < 0 || top > window.innerHeight * 0.6) { try { this.root.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) {} }
    var f = this.root.querySelector('input,textarea,button');
    if (f && i > 0) { try { f.focus({ preventScroll: true }); } catch (e) {} }
  };

  Form.prototype.render = function () {
    var self = this, s = this.s, steps = this.steps();
    if (s.step >= steps.length) s.step = steps.length - 1;
    var cur = steps[s.step];
    this.root.innerHTML = '';
    var prog = el('ol', { class: 'sq-prog', 'aria-label': 'Step ' + (s.step + 1) + ' of ' + steps.length });
    steps.forEach(function (st, i) { prog.appendChild(el('li', { class: i <= s.step ? 'on' : '', 'aria-current': i === s.step ? 'step' : false, title: st.label })); });
    this.root.appendChild(prog);
    var pane = el('div', { class: 'sq-pane' });
    pane.appendChild(el('p', { class: 'sq-step-label', text: 'Step ' + (s.step + 1) + ' of ' + steps.length + ' · ' + cur.label }));
    if (cur.k === 'you') this.stepYou(pane);
    else if (cur.k === 'need') this.stepNeed(pane);
    else if (cur.k === 'review') this.stepReview(pane);
    else this.stepGroup(pane, +cur.k.slice(1));
    this.root.appendChild(pane);
  };

  Form.prototype.field = function (f, store, required) {
    if ((f.type === 'multi' || f.type === 'single') && store[f.id] != null && store[f.id] !== '') {
      var cur = store[f.id];
      if (f.type === 'multi' && !Array.isArray(cur)) { var fx = {}; fx[f.id] = String(cur).split(/\s*,\s*/); delete store[f.id]; applyOne(store, f, fx[f.id]); }
      else if (f.type === 'single' && f.options.indexOf(cur) < 0) { delete store[f.id]; applyOne(store, f, cur); }
    }
    var self = this, id = 'sq-' + f.id, wrap = el('div', { class: 'sq-f' + (f.type === 'area' || f.type === 'multi' || f.type === 'single' ? ' wide' : ''), 'data-f': f.id });
    var lab = f.type === 'single' || f.type === 'multi'
      ? el('span', { class: 'sq-l', id: id + '-l' }, [f.label, required ? el('span', { class: 'req', text: ' *' }) : null])
      : el('label', { class: 'sq-l', for: id }, [f.label, required ? el('span', { class: 'req', text: ' *' }) : null]);
    wrap.appendChild(lab);
    if (f.type === 'single' || f.type === 'multi') {
      var box = el('div', { class: 'sq-chips', role: f.type === 'single' ? 'radiogroup' : 'group', 'aria-labelledby': id + '-l' });
      f.options.forEach(function (o, i) {
        var checked = f.type === 'multi' ? (store[f.id] || []).indexOf(o) > -1 : store[f.id] === o;
        var inp = el('input', { type: f.type === 'single' ? 'radio' : 'checkbox', name: id, id: id + '-' + i, value: o, checked: checked });
        inp.addEventListener('change', function () {
          if (f.type === 'single') store[f.id] = o;
          else { var arr = (store[f.id] || []).filter(function (x) { return x !== o; }); if (inp.checked) arr.push(o); store[f.id] = arr; }
          wrap.classList.remove('bad'); var er = wrap.querySelector('.sq-err'); if (er) er.textContent = ''; self.persist(); self.snd('tick');
        });
        inp.addEventListener('click', function () {
          if (f.type === 'single' && store[f.id] === o && inp.dataset.was === '1') { inp.checked = false; store[f.id] = ''; self.persist(); }
          inp.dataset.was = inp.checked ? '1' : '';
        });
        if (checked) inp.dataset.was = '1';
        box.appendChild(el('label', { class: 'sq-chip', for: id + '-' + i }, [inp, el('span', { text: o })]));
      });
      wrap.appendChild(box);
      if (f.other) {
        var ot = el('input', { type: 'text', id: id + '-o', class: 'sq-other', placeholder: f.other, 'aria-label': f.label + ': ' + f.other, autocomplete: 'off' });
        ot.value = store[f.id + '__o'] || '';
        ot.addEventListener('input', function () { store[f.id + '__o'] = ot.value; self.persist(); });
        wrap.appendChild(ot);
      }
    } else {
      var inp = f.type === 'area' ? el('textarea', { id: id, rows: 3 }) : el('input', { id: id, type: f.type === 'tel' ? 'tel' : f.type === 'email' ? 'email' : f.type === 'date' ? 'date' : 'text', autocomplete: f.ac || 'off', inputmode: f.type === 'tel' ? 'tel' : false, placeholder: f.ph || '' });
      inp.value = store[f.id] || '';
      inp.addEventListener('input', function () { store[f.id] = inp.value; wrap.classList.remove('bad'); var er = wrap.querySelector('.sq-err'); if (er) er.textContent = ''; self.persist(); });
      wrap.appendChild(inp);
    }
    wrap.appendChild(el('div', { class: 'sq-err', 'aria-live': 'polite' }));
    return wrap;
  };

  Form.prototype.nav = function (pane, nextLabel, onNext) {
    var self = this, row = el('div', { class: 'sq-nav' });
    if (this.s.step > 0) row.appendChild(el('button', { type: 'button', class: 'sq-btn', text: 'Back', onclick: function () { self.go(self.s.step - 1); } }));
    else row.appendChild(el('span'));
    if (nextLabel) row.appendChild(el('button', { type: 'button', class: 'sq-btn pri', text: nextLabel, onclick: onNext }));
    pane.appendChild(row);
  };

  Form.prototype.stepYou = function (pane) {
    var self = this, c = this.s.client, p = this.path();
    pane.appendChild(el('h3', { class: 'sq-h', text: 'Tell us who you are' }));
    pane.appendChild(el('p', { class: 'sq-intro', text: 'A partner will use these details to reach you. Nothing is shared outside Sovereign.' }));
    var g = el('div', { class: 'sq-grid' });
    g.appendChild(this.field({ id: 'name', label: 'Your name', type: 'text', ac: 'name' }, c, true));
    g.appendChild(this.field({ id: 'phone', label: 'Contact number', type: 'tel', ac: 'tel', ph: '+91' }, c, true));
    g.appendChild(this.field({ id: 'company', label: 'Company name (if any)', type: 'text', ac: 'organization' }, c, false));
    g.appendChild(this.field({ id: 'email', label: 'Email (optional)', type: 'email', ac: 'email' }, c, false));
    pane.appendChild(g);
    this.nav(pane, 'Continue', function () {
      var ok = true;
      if (!(c.name || '').trim()) ok = self.bad('name', 'Please add your name') && false;
      var digits = (c.phone || '').replace(/\D/g, '');
      if (digits.length < 10) ok = self.bad('phone', 'Please add a 10-digit mobile or landline number') && false;
      if (c.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c.email)) ok = self.bad('email', 'That email does not look right') && false;
      if (ok) self.go(1); else self.snd('error');
    });
  };

  Form.prototype.bad = function (id, msg) {
    var w = this.root.querySelector('[data-f="' + id + '"]');
    if (w) { w.classList.add('bad'); var e = w.querySelector('.sq-err'); if (e) e.textContent = msg; var i = w.querySelector('input,textarea'); if (i && !this._focused) { i.focus(); this._focused = true; setTimeout(function () { this._focused = false; }.bind(this), 0); } }
    return true;
  };

  Form.prototype.stepNeed = function (pane) {
    var self = this, s = this.s;
    pane.appendChild(el('h3', { class: 'sq-h', text: 'What can we help you with?' }));
    pane.appendChild(el('p', { class: 'sq-intro', text: 'Choose the kind of property, then what you would like to do.' }));
    var cats = el('div', { class: 'sq-cards', role: 'radiogroup', 'aria-label': 'Property category', 'data-f': 'cat' });
    CATS.forEach(function (c, i) {
      var inp = el('input', { type: 'radio', name: 'sq-cat', id: 'sq-cat-' + i, value: c.id, checked: s.cat === c.id });
      inp.addEventListener('change', function () {
        s.cat = c.id; s.intent = ''; s.path = (c.id === 'plot' || c.id === 'society') ? c.id : '';
        self.persist(); self.snd('tick'); self.render();
      });
      cats.appendChild(el('label', { class: 'sq-chip sq-card', for: 'sq-cat-' + i }, [inp, el('span', {}, [el('b', { text: c.label }), el('small', { text: c.hint })])]));
    });
    pane.appendChild(cats);
    if (INTENTS[s.cat]) {
      pane.appendChild(el('p', { class: 'sq-l sq-sub', id: 'sq-int-l', text: 'I want to' }));
      var box = el('div', { class: 'sq-chips', role: 'radiogroup', 'aria-labelledby': 'sq-int-l', 'data-f': 'intent' });
      INTENTS[s.cat].forEach(function (t, i) {
        var inp = el('input', { type: 'radio', name: 'sq-int', id: 'sq-int-' + i, value: t.id, checked: s.intent === t.id });
        inp.addEventListener('change', function () { s.intent = t.id; s.path = t.path; self.persist(); self.snd('tick'); });
        box.appendChild(el('label', { class: 'sq-chip', for: 'sq-int-' + i }, [inp, el('span', { text: t.label })]));
      });
      pane.appendChild(box);
    }
    pane.appendChild(el('div', { class: 'sq-err', 'aria-live': 'polite', id: 'sq-need-err' }));
    this.nav(pane, 'Continue', function () {
      var e = self.root.querySelector('#sq-need-err');
      if (!s.cat) { e.textContent = 'Please choose a property category.'; self.snd('error'); return; }
      if (!s.path) { e.textContent = 'Please choose what you would like to do.'; self.snd('error'); return; }
      if (!s.a[s.path]) s.a[s.path] = {};
      if (s.pending) { applyFields(s.a[s.path], s.path, s.pending); s.pending = null; }
      self.go(2);
    });
  };

  Form.prototype.stepGroup = function (pane, gi) {
    var self = this, p = this.path();
    if (!p) { this.s.step = 1; return this.render(); }
    var store = this.s.a[this.s.path] = this.s.a[this.s.path] || {};
    var g = p.groups[gi];
    pane.appendChild(el('h3', { class: 'sq-h', text: gi === 0 ? p.title : g.name }));
    if (gi === 0) pane.appendChild(el('p', { class: 'sq-intro', text: p.intro + ' Answer what you can; a partner will fill in the rest with you.' }));
    var grid = el('div', { class: 'sq-grid' });
    g.fields.forEach(function (f) { grid.appendChild(self.field(f, store, false)); });
    pane.appendChild(grid);
    this.nav(pane, gi === p.groups.length - 1 ? 'Review' : 'Continue', function () { self.go(self.s.step + 1); });
  };

  Form.prototype.record = function () {
    var s = this.s, p = this.path(), a = s.a[s.path] || {}, rows = [];
    p.groups.forEach(function (g) { g.fields.forEach(function (f) { var v = full(a, f); if (v) rows.push({ group: g.name, id: f.id, label: f.label, value: v }); }); });
    var terms = termsFor(s.path, a);
    if (terms.length && s.agree && s.agree[s.path]) rows.push({ group: 'Brokerage terms', id: 'terms', label: 'Brokerage terms accepted (binding)', value: terms.join(' ') + ' Accepted on ' + today() + '.' });
    return {
      date: today(), submittedAt: new Date().toISOString(), source: this.o.source || 'website',
      path: s.path, pathLabel: p.label, title: p.title,
      name: (s.client.name || '').trim(), phone: (s.client.phone || '').trim(), company: (s.client.company || '').trim(), email: (s.client.email || '').trim(),
      answers: rows
    };
  };

  Form.prototype.message = function (r) {
    var lines = ['*SOVEREIGN · ' + r.title.toUpperCase() + '*', '', '*Client details*', 'Name: ' + r.name];
    if (r.company) lines.push('Company: ' + r.company);
    lines.push('Contact number: ' + r.phone);
    if (r.email) lines.push('Email: ' + r.email);
    lines.push('Date: ' + r.date);
    var g = '';
    r.answers.forEach(function (x) { if (x.group !== g) { g = x.group; lines.push('', '*' + g + '*'); } lines.push(x.label + ': ' + x.value); });
    lines.push('', '(sent from the Sovereign website)');
    return lines.join('\n');
  };

  Form.prototype.stepReview = function (pane) {
    var self = this, p = this.path();
    if (!p) { this.s.step = 1; return this.render(); }
    var r = this.record();
    pane.appendChild(el('h3', { class: 'sq-h', text: 'Review your requirement' }));
    pane.appendChild(el('p', { class: 'sq-intro', text: p.label + '. Check the details, then send them to a Sovereign partner.' }));
    var dl = el('dl', { class: 'sq-review' });
    dl.appendChild(el('dt', { class: 'grp', text: 'Client details' }));
    [['Name', r.name], ['Company', r.company], ['Contact number', r.phone], ['Email', r.email], ['Date', r.date]].forEach(function (x) { if (x[1]) { dl.appendChild(el('dt', { text: x[0] })); dl.appendChild(el('dd', { text: x[1] })); } });
    var g = '';
    r.answers.forEach(function (x) { if (x.id === 'terms') return; if (x.group !== g) { g = x.group; dl.appendChild(el('dt', { class: 'grp', text: g })); } dl.appendChild(el('dt', { text: x.label })); dl.appendChild(el('dd', { text: x.value })); });
    if (!r.answers.length) dl.appendChild(el('dd', { text: 'No property details added yet. That is fine: a partner will take them on the call.' }));
    pane.appendChild(dl);

    var terms = termsFor(this.s.path, this.s.a[this.s.path]);
    this.s.agree = this.s.agree || {};
    var needAgree = terms.length > 0, agreed = function () { return !needAgree || !!self.s.agree[self.s.path]; };
    var tErr = el('p', { class: 'sq-err', 'aria-live': 'polite' });
    if (needAgree) {
      var tb = el('div', { class: 'sq-terms', role: 'group', 'aria-labelledby': 'sq-terms-h' });
      tb.appendChild(el('p', { class: 'sq-terms-h', id: 'sq-terms-h', text: 'Brokerage terms · binding' }));
      terms.forEach(function (t) { tb.appendChild(el('p', { class: 'sq-terms-t', text: t })); });
      var cb = el('input', { type: 'checkbox', id: 'sq-agree', checked: !!this.s.agree[this.s.path] });
      cb.addEventListener('change', function () { self.s.agree[self.s.path] = cb.checked; self.persist(); self.snd('tick'); self.render(); });
      tb.appendChild(el('label', { class: 'sq-check', for: 'sq-agree' }, [cb, el('span', { text: 'I have read and agree to these brokerage terms, which are binding on me.' })]));
      tb.appendChild(tErr);
      pane.appendChild(tb);
      r = this.record();
    }
    var gate = function (ev) { if (agreed()) return true; if (ev) ev.preventDefault(); tErr.textContent = 'Please accept the brokerage terms to continue.'; try { document.getElementById('sq-agree').focus(); } catch (e) {} self.snd('error'); return false; };
    var msg = this.message(r);
    var wa = 'https://wa.me/' + this.o.whatsapp + '?text=' + encodeURIComponent(msg);
    var row = el('div', { class: 'sq-nav' });
    row.appendChild(el('button', { type: 'button', class: 'sq-btn', text: 'Back', onclick: function () { self.go(self.s.step - 1); } }));
    var right = el('div', { class: 'sq-chips' });
    var status = el('p', { class: 'sq-note', 'aria-live': 'polite' });

    if (this.o.onSubmit) {
      var sub = el('button', { type: 'button', class: 'sq-btn pri', text: 'Submit requirement' });
      sub.addEventListener('click', function () {
        if (!gate()) return;
        sub.setAttribute('aria-disabled', 'true'); sub.textContent = 'Saving…';
        Promise.resolve(self.o.onSubmit(r)).then(function () { self.snd('done'); self.done(r, wa, true); })
          .catch(function () { sub.removeAttribute('aria-disabled'); sub.textContent = 'Try again'; status.textContent = 'That did not save. Check your connection and try again, or send it on WhatsApp.'; self.snd('error'); });
      });
      right.appendChild(sub);
      right.appendChild(el('a', { class: 'sq-btn', href: wa, target: '_blank', rel: 'noopener', text: 'Send on WhatsApp', onclick: function (ev) { if (gate(ev)) self.snd('done'); } }));
    } else {
      if (this.o.sheetUrl) {
        var save = el('a', { class: 'sq-btn pri', href: this.o.sheetUrl + '?d=' + b64url(JSON.stringify(r)), target: '_blank', rel: 'noopener', text: 'Submit requirement' });
        save.addEventListener('click', function (ev) { if (!gate(ev)) return; self.snd('done'); setTimeout(function () { self.done(r, wa, true); }, 300); });
        right.appendChild(save);
        right.appendChild(el('a', { class: 'sq-btn', href: wa, target: '_blank', rel: 'noopener', text: 'Send on WhatsApp', onclick: function (ev) { if (gate(ev)) self.snd('done'); } }));
      } else {
        right.appendChild(el('a', { class: 'sq-btn pri', href: wa, target: '_blank', rel: 'noopener', text: 'Send on WhatsApp', onclick: function (ev) { if (!gate(ev)) return; self.snd('done'); setTimeout(function () { self.done(r, wa, false); }, 300); } }));
      }
      var copy = el('button', { type: 'button', class: 'sq-btn', text: 'Copy details' });
      copy.addEventListener('click', function () {
        if (!gate()) return;
        try { navigator.clipboard.writeText(msg).then(function () { status.textContent = 'Copied. Paste it into WhatsApp or an email to sovereign.res@gmail.com.'; }, function () { status.textContent = 'Copy is blocked here. Select the details above and copy them.'; }); }
        catch (e) { status.textContent = 'Copy is blocked here. Select the details above and copy them.'; }
      });
      right.appendChild(copy);
    }
    row.appendChild(right);
    pane.appendChild(row);
    pane.appendChild(status);
    pane.appendChild(el('p', { class: 'sq-note', text: (p.after ? p.after + ' ' : '') + 'WhatsApp opens with your details ready; tap send. Office: +91 83696 25575 · sovereign.res@gmail.com' }));
  };

  Form.prototype.done = function (r, wa, saved) {
    var self = this;
    this.root.innerHTML = '';
    var pane = el('div', { class: 'sq-pane sq-done' });
    pane.appendChild(el('p', { class: 'sq-step-label', text: saved ? 'Requirement received' : 'Almost done' }));
    pane.appendChild(el('h3', { class: 'sq-h', text: 'Thank you, ' + (r.name.split(' ')[0] || 'and welcome') + '.' }));
    pane.appendChild(el('p', { class: 'sq-intro', text: saved
      ? 'Your requirement is with the Sovereign partners. One of us will call you on ' + r.phone + ', usually within one working day.'
      : 'Tap send in WhatsApp to deliver your requirement. If WhatsApp did not open, use the button below or call the office on +91 83696 25575.' }));
    var row = el('div', { class: 'sq-nav' });
    row.appendChild(el('a', { class: 'sq-btn' + (saved ? '' : ' pri'), href: wa, target: '_blank', rel: 'noopener', text: saved ? 'Also message us on WhatsApp' : 'Open WhatsApp again' }));
    row.appendChild(el('button', { type: 'button', class: 'sq-btn', text: 'Start a new requirement', onclick: function () { clear(); self.s = { v: 3, step: 0, client: {}, cat: '', intent: '', path: '', a: {} }; self.render(); } }));
    pane.appendChild(row);
    this.root.appendChild(pane);
    if (saved) { var keep = this.s.client; clear(); this.s = { v: 3, step: 0, client: keep, cat: '', intent: '', path: '', a: {} }; }
  };

  function injectCss() {
    if (document.getElementById('sq-css')) return;
    var st = document.createElement('style'); st.id = 'sq-css'; st.textContent = CSS;
    document.head.insertBefore(st, document.head.firstChild);
  }

  window.SovereignEnquiry = {
    paths: PATHS, categories: CATS,
    mount: function (root, opts) { injectCss(); var f = new Form(root, opts); instances.push(f); return f; },
    /* prefill({category:'commercial', intent:'rent', fields:{locality:'Lower Parel'}}) — jumps to the details step */
    prefill: function (p) {
      instances.forEach(function (f) {
        var s = f.s;
        if (p.category) {
          s.cat = p.category;
          if (p.category === 'plot' || p.category === 'society') { s.path = p.category; s.intent = ''; }
          else if (p.intent) { var t = (INTENTS[p.category] || []).filter(function (x) { return x.id === p.intent; })[0]; s.intent = t ? t.id : ''; s.path = t ? t.path : ''; }
          else { s.intent = ''; s.path = ''; }
        }
        if (p.fields) { if (s.path) { s.a[s.path] = s.a[s.path] || {}; applyFields(s.a[s.path], s.path, p.fields); } else s.pending = p.fields; }
        var hasClient = (s.client.name || '').trim() && (s.client.phone || '').replace(/\D/g, '').length >= 10;
        s.step = !hasClient ? 0 : (s.path ? 2 : 1);
        f.persist(); f.render();
      });
    }
  };
})();
