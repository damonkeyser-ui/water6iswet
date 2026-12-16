(function () {
  const base = window.W6_OWNER_API || 'https://water6-owner.onrender.com';
  const token = localStorage.getItem('w6_auth_token') || localStorage.getItem('w6_owner_token');
  const status = document.getElementById('claim-status'), list = document.getElementById('claims');
  async function request(path, body) {
    const response = await fetch(base + path, {
      method: body ? 'POST' : 'GET',
      headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
      body: body ? JSON.stringify(body) : undefined
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || 'Could not load claims.');
    return data;
  }
  async function load() {
    try {
      const data = await request('/api/admin/claims');
      list.replaceChildren();
      status.textContent = data.length ? 'Review each request before granting access.' : 'No pending claims.';
      data.forEach(claim => {
        const row = document.createElement('div'); row.className = 'list-row';
        const info = document.createElement('div'), title = document.createElement('strong'), detail = document.createElement('div');
        title.textContent = (claim.listingName || 'Listing') + ' #' + claim.storeId;
        detail.className = 'meta'; detail.textContent = [claim.listingAddress, claim.name, claim.email, claim.phone].filter(Boolean).join(' · ');
        info.append(title, detail); row.append(info);
        for (const action of ['approve', 'reject']) {
          const button = document.createElement('button'); button.type = 'button'; button.className = 'btn ghost';
          button.textContent = action === 'approve' ? 'Approve' : 'Reject';
          button.addEventListener('click', async () => {
            if (!confirm(action + ' this claim?')) return;
            button.disabled = true;
            try { await request('/api/admin/' + action, { claimId: claim.id }); await load(); }
            catch (error) { status.textContent = error.message; button.disabled = false; }
          });
          row.append(button);
        }
        list.append(row);
      });
    } catch (error) {
      status.textContent = 'Master sign-in required, or the service is unavailable. ' + error.message;
      const link = document.createElement('a'); link.href = 'index.html'; link.textContent = 'Sign in'; list.replaceChildren(link);
    }
  }
  if (!token) { status.textContent = 'Sign in as master to review claims.'; const link = document.createElement('a'); link.href = 'index.html'; link.textContent = 'Sign in'; list.append(link); }
  else load();
})();
