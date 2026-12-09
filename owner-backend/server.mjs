import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 8787;
const ADMIN_KEY = process.env.ADMIN_KEY || 'mysecret123';

app.use(cors());
app.use(express.json());

// Serve the owner portal files
app.use('/owner', express.static(path.join(__dirname, 'public/owner')));

// Simple in-memory storage (resets when the server restarts)
let claims = [];
let stores = {};

// Health check
app.get('/api/health', (req, res) => {
  res.json({ ok: true });
});

// Owner registers / claims a store
app.post('/api/claim', (req, res) => {
  const { storeId, name, email, phone } = req.body;
  if (!storeId || !name) {
    return res.status(400).json({ error: 'storeId and name required' });
  }

  const existing = claims.find(c => c.storeId === storeId);
  if (existing) {
    return res.status(400).json({ error: 'This store is already claimed or pending' });
  }

  const claim = {
    id: Date.now().toString(),
    storeId,
    name,
    email: email || '',
    phone: phone || '',
    status: 'pending',
    createdAt: new Date().toISOString()
  };

  claims.push(claim);
  res.json({ success: true, claim });
});

// Admin: list pending claims
app.get('/api/admin/claims', (req, res) => {
  const key = req.headers['x-admin-key'] || req.query.key;
  if (key !== ADMIN_KEY) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  res.json(claims.filter(c => c.status === 'pending'));
});

// Admin: approve a claim
app.post('/api/admin/approve', (req, res) => {
  const key = req.headers['x-admin-key'] || req.query.key;
  if (key !== ADMIN_KEY) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const { claimId } = req.body;
  const claim = claims.find(c => c.id === claimId);
  if (!claim) {
    return res.status(404).json({ error: 'Claim not found' });
  }

  claim.status = 'approved';
  stores[claim.storeId] = claim;
  res.json({ success: true });
});

// Get store info (for owners after approval)
app.get('/api/store/:storeId', (req, res) => {
  const store = stores[req.params.storeId];
  if (!store) {
    return res.status(404).json({ error: 'Store not found or not approved' });
  }
  res.json(store);
});

// Fallback
app.get('/', (req, res) => {
  res.send('Water6 Owner Backend is running');
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
