/* Connect owner events and map interactions to the account API. */
(function () {
  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  let generation = 0;
  async function refresh() {
    const current = ++generation;
    try {
      const base = window.W6_OWNER_API || 'https://water6-owner.onrender.com';
      const response = await fetch(base + '/api/events', { headers: { Accept: 'application/json' } });
      if (!response.ok) return;
      const data = await response.json();
      if (current !== generation || !Array.isArray(data.events)) return;
      for (let i = EVENTS.length - 1; i >= 0; i--) if (EVENTS[i]._ownerPublished) EVENTS.splice(i, 1);
      for (const event of data.events) {
        const store = STORES.find(s => String(s.id) === String(event.storeId));
        if (!store || !/^\d{4}-\d{2}-\d{2}$/.test(event.date)) continue;
        const [year, month, day] = event.date.split('-').map(Number);
        if (!months[month - 1]) continue;
        EVENTS.push({
          id: event.id, day: String(day).padStart(2, '0'), month: months[month - 1], year,
          title: event.title, desc: event.details || '', details: '', loc: store.address || store.name,
          city: store.city, country: store.country, type: 'Owner event', time: event.time || '',
          website: event.website || '', lat: store.lat, lng: store.lng, _ownerPublished: true
        });
      }
      if (typeof renderEvents === 'function') renderEvents();
      if (typeof updateEventMarkers === 'function') updateEventMarkers();
    } catch (error) {
      console.warn('Owner events could not be loaded:', error.message);
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', refresh);
  else refresh();
  window.addEventListener('w6-role-ready', refresh);
  window.addEventListener('w6-stores-ready', refresh);
  document.addEventListener('click', event => {
    const target = event.target.closest?.('.modal-actions a, .modal-actions [data-act]');
    const card = target?.closest('.shop-detail');
    if (!card || !window.w6Track) return;
    let action = '';
    if (target.dataset.act === 'directions') action = 'directions';
    else if (target.getAttribute('href')?.startsWith('tel:')) action = 'phone';
    else if (target.tagName === 'A' && target.textContent.trim() === 'Website') action = 'website';
    if (action) window.w6Track(card.dataset.storeId, action);
  }, true);
})();
