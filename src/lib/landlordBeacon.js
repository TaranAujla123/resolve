/* Landlord lead capture -> Make scenario "Resolve Landlord Leads" (14 Dec 2026).
   Separate from leadBeacon.js on purpose: landlord forms carry data-no-beacon so
   the seller auto-text never reaches a landlord. Fire-and-forget, form-encoded
   (the Make webhook learned these field names), never blocks the Formspree send.
   Same logic is inlined in public/landlord-guide/index.html: change both. */
var LANDLORD_HOOK = 'https://hook.us2.make.com/dob3chrlry6l5cazhfafb86yrfhkwl0l';

export function sendLandlordLead(form, sourcePage) {
  try {
    var fd = new FormData(form);
    var q = new URLSearchParams(window.location.search);
    var unit = (fd.get('unit_coming_free') || '').toString();
    if (unit === 'Yes, now') unit = 'Vacant now';
    var p = new URLSearchParams();
    p.append('first_name', (fd.get('name') || '').toString().trim());
    p.append('email', (fd.get('email') || '').toString().trim());
    p.append('phone', (fd.get('phone') || '').toString().trim());
    p.append('unit_coming_free', unit);
    var area = (fd.get('area') || '').toString().trim();
    var units = (fd.get('units') || '').toString().trim();
    if (units) area = (area + ' (units owned: ' + units + ')').trim();
    p.append('area', area);
    p.append('magnet', 'Landlord Lease-Up File');
    p.append('source_page', sourcePage);
    p.append('utm_source', q.get('utm_source') || '');
    p.append('utm_medium', q.get('utm_medium') || '');
    p.append('utm_campaign', q.get('utm_campaign') || '');
    p.append('utm_content', q.get('utm_content') || '');
    if (navigator.sendBeacon) {
      navigator.sendBeacon(LANDLORD_HOOK, p);
    } else {
      fetch(LANDLORD_HOOK, { method: 'POST', mode: 'no-cors', body: p }).catch(function () {});
    }
  } catch (err) { /* never let capture break a submission */ }
}
