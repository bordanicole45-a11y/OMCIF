const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const app = express();
const PORT = process.env.PORT || 4000;
const DB_PATH = path.join(__dirname, 'data', 'db.json');

app.use(cors());
app.use(express.json());

// In-memory session store for hackathon demo
const sessions = new Map();

function readDb() {
  const raw = fs.readFileSync(DB_PATH, 'utf-8');
  return JSON.parse(raw);
}

function writeDb(data) {
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf-8');
}

function sanitizeMember(member) {
  const { password, ...safe } = member;
  const totalValue = safe.investments.reduce((sum, inv) => sum + inv.currentValue, 0);
  const totalCostBasis = safe.investments.reduce((sum, inv) => sum + inv.costBasis, 0);
  const capitalGrowth = totalValue - totalCostBasis;
  const capitalGrowthPct = totalCostBasis > 0 ? (capitalGrowth / totalCostBasis) * 100 : 0;

  const sectorMap = {};
  for (const inv of safe.investments) {
    sectorMap[inv.sector] = (sectorMap[inv.sector] || 0) + inv.currentValue;
  }
  const allocation = Object.entries(sectorMap).map(([sector, value]) => ({
    sector,
    value,
    percentage: totalValue > 0 ? Number(((value / totalValue) * 100).toFixed(1)) : 0,
  }));

  return {
    ...safe,
    summary: {
      totalValue,
      totalCostBasis,
      capitalGrowth,
      capitalGrowthPct: Number(capitalGrowthPct.toFixed(2)),
      distributionsYTD: safe.distributionsYTD,
      allocation,
    },
  };
}

function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Missing or invalid authorization token.' });
  }
  const token = authHeader.slice(7);
  const memberId = sessions.get(token);
  if (!memberId) {
    return res.status(401).json({ error: 'Session expired or invalid. Please log in again.' });
  }
  req.memberId = memberId;
  next();
}

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'OMCIF Member Portfolio API' });
});

app.post('/api/login', (req, res) => {
  const { username, password } = req.body || {};
  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password are required.' });
  }

  const db = readDb();
  const member = db.members.find(
    (m) => m.username.toLowerCase() === username.trim().toLowerCase() && m.password === password
  );

  if (!member) {
    return res.status(401).json({ error: 'Invalid member login credentials.' });
  }

  const token = crypto.randomBytes(24).toString('hex');
  sessions.set(token, member.id);

  res.json({
    token,
    member: sanitizeMember(member),
  });
});

app.post('/api/logout', authMiddleware, (req, res) => {
  const token = req.headers.authorization.slice(7);
  sessions.delete(token);
  res.json({ ok: true });
});

app.get('/api/portfolio', authMiddleware, (req, res) => {
  const db = readDb();
  const member = db.members.find((m) => m.id === req.memberId);
  if (!member) {
    return res.status(404).json({ error: 'Member not found.' });
  }
  res.json({ member: sanitizeMember(member) });
});

app.post('/api/investments', authMiddleware, (req, res) => {
  const { name, sector, tier, ticker, amount, liquidity, details } = req.body || {};
  const numericAmount = Number(amount);

  if (!name || !sector || !numericAmount || numericAmount <= 0) {
    return res.status(400).json({ error: 'Valid investment name, sector, and positive amount are required.' });
  }

  const db = readDb();
  const member = db.members.find((m) => m.id === req.memberId);
  if (!member) {
    return res.status(404).json({ error: 'Member not found.' });
  }

  const newInvestment = {
    id: `INV-${Date.now().toString().slice(-4)}`,
    name: name.trim(),
    sector: sector.trim(),
    tier: (tier || 'Tier 1 - Liquid Public Holdings').trim(),
    ticker: (ticker || `OMIF-${sector.slice(0, 2).toUpperCase()}`).trim(),
    units: Number((numericAmount / 100).toFixed(2)),
    costBasis: numericAmount,
    currentValue: numericAmount,
    portfolioIncome: 0,
    liquidity: liquidity || 'Quarterly Window',
    status: 'Active',
    details: details || 'Member-allocated contribution into OMCIF multi-sector pool.',
  };

  member.investments.push(newInvestment);
  member.totalContributed += numericAmount;

  // Update latest month in performance history
  if (member.performanceHistory.length > 0) {
    const last = member.performanceHistory[member.performanceHistory.length - 1];
    last.value += numericAmount;
  }

  writeDb(db);
  res.status(201).json({ investment: newInvestment, member: sanitizeMember(member) });
});

app.patch('/api/investments/:id', authMiddleware, (req, res) => {
  const { addAmount } = req.body || {};
  const numericAdd = Number(addAmount);
  if (!numericAdd || numericAdd <= 0) {
    return res.status(400).json({ error: 'Positive contribution amount is required.' });
  }

  const db = readDb();
  const member = db.members.find((m) => m.id === req.memberId);
  if (!member) {
    return res.status(404).json({ error: 'Member not found.' });
  }

  const inv = member.investments.find((i) => i.id === req.params.id);
  if (!inv) {
    return res.status(404).json({ error: 'Investment not found in your portfolio.' });
  }

  inv.costBasis += numericAdd;
  inv.currentValue += numericAdd;
  inv.units = Number((inv.units + numericAdd / 100).toFixed(2));
  member.totalContributed += numericAdd;

  if (member.performanceHistory.length > 0) {
    const last = member.performanceHistory[member.performanceHistory.length - 1];
    last.value += numericAdd;
  }

  writeDb(db);
  res.json({ investment: inv, member: sanitizeMember(member) });
});

app.listen(PORT, () => {
  console.log(`OMCIF API server running at http://localhost:${PORT}`);
});
