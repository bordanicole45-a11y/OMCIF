const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const app = express();
const PORT = process.env.PORT || 4000;
const DB_PATH = path.join(__dirname, 'data', 'db.json');

app.use(cors());
app.use(express.json({ limit: '10mb' }));

// In-memory session store for hackathon demo
const sessions = new Map();


function loginMembers() {
  const { members } = readDb();
  if (process.env.NODE_ENV !== 'production') {
    const legacy = path.join(__dirname, "data", "legacy-member.local.json");
    if (fs.existsSync(legacy)) members.push(JSON.parse(fs.readFileSync(legacy,"utf8")));
    const file = path.join(__dirname,'data','preview-member.local.json');
    if (fs.existsSync(file)) members.push(JSON.parse(fs.readFileSync(file,'utf8')));
    const committee = path.join(__dirname, 'data', 'committee-member.local.json');
    if (fs.existsSync(committee)) {
      const {username, fullName, salt, hash} = JSON.parse(fs.readFileSync(committee, 'utf8'));
      members.push({id:'LOCAL-COMMITTEE', username, fullName, salt, hash, role:'Committee Member'});
    }
  }
  return members;
}

function readDb() {
  const raw = fs.readFileSync(DB_PATH, 'utf-8');
  return JSON.parse(raw);
}

function writeDb(data) {
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf-8');
}

const adminId = 'MEM-0001';
const reviewPath = path.join(__dirname, 'data', 'demo-reviews.json');
const reviews = fs.existsSync(reviewPath) ? JSON.parse(fs.readFileSync(reviewPath,'utf8')) : {};
function reviewState(id) {
  if (id === 'LOCAL-COMMITTEE' && process.env.NODE_ENV !== 'production') return 'approved';
  return reviews[id]?.status || 'required';
}

function sanitizeMember(member) {
  const isAdmin = member.id === adminId;
  if (!isAdmin && reviewState(member.id) !== 'approved') {
    const {id, fullName} = member;
    return {id, fullName, verificationOnly:true, review:reviewState(id)};
  }
  if (!isAdmin) {
    const {investments, deductions, performanceHistory, distributionsYTD, riskProfile} =
      readDb().members.find(m => m.id === adminId);
    member = {id:member.id, fullName:member.fullName, role:member.id === 'LOCAL-COMMITTEE' ? 'Committee Member' : 'Member', sharedPreview:true,
      investments, deductions, performanceHistory, distributionsYTD, riskProfile};
  }
  member = {...member, isAdmin, review:isAdmin ? null : 'approved'};
  const { password, ...safe } = member;

  const grossValue = safe.investments.reduce((sum, inv) => sum + inv.currentValue, 0);
  const deductionsTotal = (safe.deductions || []).reduce((sum, item) => sum + item.amount, 0);
  const totalValue = grossValue - deductionsTotal;
  const totalCostBasis = safe.investments.reduce((sum, inv) => sum + inv.costBasis, 0) - deductionsTotal;
  const capitalGrowth = totalValue - totalCostBasis;
  const capitalGrowthPct = totalCostBasis > 0 ? (capitalGrowth / totalCostBasis) * 100 : 0;

  const sectorMap = {};
  for (const inv of safe.investments) {
    sectorMap[inv.sector] = (sectorMap[inv.sector] || 0) + inv.currentValue;
  }
  const allocation = Object.entries(sectorMap).map(([sector, value]) => ({
    sector,
    value,
    percentage: grossValue > 0 ? Number(((value / grossValue) * 100).toFixed(1)) : 0,
  }));

  return {
    ...safe,
    summary: {
      grossValue,
      deductionsTotal,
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
  if (memberId !== adminId && !['/api/portfolio', '/api/logout', '/api/reviews'].includes(req.route.path)) {
    return res.status(403).json({ error: 'Verification only.' });
  }
  req.memberId = memberId;
  next();
}

app.get('/api/reviews', authMiddleware, (req,res) => {
  if (req.memberId !== adminId) return res.sendStatus(403);
  const items = loginMembers().filter(m => reviewState(m.id) === 'pending')
    .map(({id,fullName}) => ({id,fullName, request:reviews[id].request, document:reviews[id].document, sample:reviews[id].sample}));
  res.json(items);
});

app.post('/api/reviews', authMiddleware, (req,res) => {
  const admin = req.memberId === adminId;
  const {id, status, request} = req.body || {};
  if (admin) {
    if (!['approved','rejected'].includes(status) || !loginMembers().some(m => m.id === id && id !== adminId)) return res.sendStatus(400);
    if (reviewState(id) !== 'pending' || reviews[id].request !== request) return res.sendStatus(409);
  } else {
    if (id !== req.memberId || status !== 'pending') return res.sendStatus(403);
    if (!['required','rejected'].includes(reviewState(id))) return res.sendStatus(409);
  }
  let document;
  if (!admin) {
    const doc = req.body.document;
    if (!doc || typeof doc.name !== 'string' || typeof doc.type !== 'string' || typeof doc.dataUrl !== 'string' || !doc.dataUrl.startsWith('data:') || doc.dataUrl.length > 8_000_000) {
      return res.status(400).json({ error: 'Please upload a valid document (up to 5 MB).' });
    }
    document = { name: doc.name.slice(0, 200), type: doc.type.slice(0, 100), dataUrl: doc.dataUrl };
  }
  const entry = {status, request:crypto.randomUUID(), ...(!admin && {document})};
  fs.writeFileSync(reviewPath + '.tmp', JSON.stringify({...reviews,[id]:entry}));
  fs.renameSync(reviewPath + '.tmp', reviewPath);
  reviews[id] = entry;
  res.json({status});
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'OMCIF Member Portfolio API' });
});

app.post('/api/login', (req, res) => {
  const { username, password } = req.body || {};
  if (typeof username !== 'string' || typeof password !== 'string' || !username || !password) {
    return res.status(400).json({ error: 'Username and password are required.' });
  }

  const member = loginMembers().find(
    (m) => m.username.toLowerCase() === username.trim().toLowerCase() &&
      (m.hash ? crypto.timingSafeEqual(crypto.scryptSync(password, m.salt, 64), Buffer.from(m.hash, 'hex')) : m.password === password)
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
  const member = loginMembers().find((m) => m.id === req.memberId);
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
