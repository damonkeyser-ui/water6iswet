/* Connect the owner listing and event forms to the account API. */
(function () {
  const apiBase = (window.W6_OWNER_API || 'https://water6-owner.onrender.com').replace(/\/$/, '');
  const token = localStorage.getItem('w6_auth_token') || localStorage.getItem('w6_owner_token');
  const byId = id => document.getElementById(id);
  const claimForm = byId('claimForm'), eventForm = byId('eventForm');
  if (!token || !claimForm || !eventForm) return;
  async function request(path, method = 'GET', body) {
    const response = await fetch(apiBase + path, {
      method, headers: { Authorization: 'Bearer ' + token, Accept: 'application/json', 'Content-Type': 'application/json' },
      body: body ? JSON.stringify(body) : undefined
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || 'Account service unavailable. Please try again.');
    return data;
  }
  function message(id, value) { byId(id).textContent = value; }
  function row(container, title, detail, remove) {
    const item = document.createElement('div'); item.className = 'list-row';
    const copy = document.createElement('div'), heading = document.createElement('strong'), meta = document.createElement('div');
    heading.textContent = title; meta.className = 'meta'; meta.textContent = detail;
    copy.append(heading, meta); item.append(copy);
    if (remove) {
      const button = document.createElement('button'); button.type = 'button'; button.className = 'btn ghost'; button.textContent = 'Remove';
      button.addEventListener('click', remove); item.append(button);
    }
    container.append(item);
  }
  async function loadClaims() {
    const data = await request('/api/owner/claims'), box = byId('claimList');
    box.replaceChildren();
    (data.claims || []).forEach(claim => row(box, 'Listing #' + claim.storeId, claim.status));
  }
  async function loadEvents() {
    const data = await request('/api/owner/events'), box = byId('eventList');
    box.replaceChildren();
    if (!data.events?.length) { box.textContent = 'No upcoming published events.'; return; }
    data.events.sort((a, b) => a.date.localeCompare(b.date)).forEach(event => {
      row(box, event.title, event.date + ' · Listing #' + event.storeId, async () => {
        if (!confirm('Remove this event from the map?')) return;
        try {
          await request('/api/stores/' + encodeURIComponent(event.storeId) + '/events/' + event.id, 'DELETE');
          message('event-message', 'Event removed.'); await loadEvents();
        } catch (error) { message('event-message', error.message); }
      });
    });
  }
  async function loadListings() {
    const data = await request('/api/owner/listings'), box = byId('verifiedList');
    const listings = data.listings || [];
    box.replaceChildren();
    if (!listings.length) {
      box.textContent = 'No verified listings connected to this account yet.';
      return;
    }
    listings.forEach(listing => row(box, listing.name, '#' + listing.id + ' · ' + (listing.address || listing.city || '')));
    if (!window.L || typeof map === 'undefined' || !map) return;
    const points = [];
    for (const listing of listings) {
      if (!Number.isFinite(listing.lat) || !Number.isFinite(listing.lng)) continue;
      const point = [listing.lat, listing.lng]; points.push(point);
      const popup = document.createElement('span'); popup.textContent = listing.name;
      const type=String(listing.type||'').toLowerCase(),blob=[type,listing.name||'',...(listing.tags||[])].join(' ').toLowerCase();
      const color=/testing lab/.test(blob)?'#06b6d4':/processing facility/.test(blob)?'#4b5563':/grow facility|cultivation facility/.test(blob)?'#111827':/head.?shop/.test(blob)?'#dc2626':/private club|social club|cannabis club/.test(blob)?'#2563eb':/grow shop|seed ?bank|nursery/.test(blob)?'#9333ea':/cbd/.test(blob)?'#f59e0b':'#22c55e';
      const icon=L.divIcon({className:'store-dot',html:'<div class="store-dot-hit"><div class="store-dot-core" style="background:'+color+'"></div></div>',iconSize:[36,36],iconAnchor:[18,18],popupAnchor:[0,-12]});
      const marker = L.marker(point,{icon}).addTo(map).bindPopup(popup);
      marker.on('click', () => {
        const detail = byId('pinDetail'), title = document.createElement('h3'), address = document.createElement('p');
        title.textContent = listing.name; address.textContent = listing.address || listing.city || '';
        detail.replaceChildren(title, address);
      });
    }
    if (points.length === 1) map.setView(points[0], 14);
    else if (points.length) map.fitBounds(points, { padding: [20, 20] });
  }
  const claim = new URLSearchParams(location.search).get('claim');
  if (claim && /^[1-9]\d{0,8}$/.test(claim)) {
    claimForm.elements.storeId.value = claim;
    document.querySelector('[data-view="listing"]')?.click();
  }
  const now = new Date();
  eventForm.elements.date.min = [now.getFullYear(), String(now.getMonth() + 1).padStart(2, '0'), String(now.getDate()).padStart(2, '0')].join('-');
  claimForm.addEventListener('submit', async event => {
    event.preventDefault();
    const button = claimForm.querySelector('button[type=submit]'); button.disabled = true;
    try {
      const form = new FormData(claimForm);
      await request('/api/claim', 'POST', { storeId: form.get('storeId'), phone: form.get('phone') });
      claimForm.reset(); message('claim-message', 'Request sent for review.'); await loadClaims();
    } catch (error) { message('claim-message', error.message); }
    finally { button.disabled = false; }
  });
  eventForm.addEventListener('submit', async event => {
    event.preventDefault();
    const button = eventForm.querySelector('button[type=submit]'); button.disabled = true;
    try {
      const form = new FormData(eventForm), storeId = form.get('storeId');
      await request('/api/stores/' + encodeURIComponent(storeId) + '/events', 'POST', {
        title: form.get('title'), date: form.get('date'), time: form.get('time'),
        details: form.get('details'), website: form.get('website')
      });
      eventForm.reset(); message('event-message', 'Event published to the map.'); await loadEvents();
    } catch (error) { message('event-message', error.message); }
    finally { button.disabled = false; }
  });
  request('/api/auth/me').then(({ user }) => {
    if (user?.storeIds?.length === 1) eventForm.elements.storeId.value = user.storeIds[0];
    return Promise.all([
      loadClaims().catch(error => message('claim-message', error.message)),
      loadListings().catch(error => message('claim-message', error.message)),
      loadEvents().catch(error => message('event-message', error.message))
    ]);
  }).catch(error => { message('claim-message', error.message); message('event-message', error.message); });
})();
