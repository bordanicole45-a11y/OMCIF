import { gate, reviewService } from '../reviews.js';
import crypto from 'node:crypto';
import { promisify } from 'node:util';

const derive = promisify(crypto.scrypt);
const viewerId = 'committee-viewer';

const viewer = {id:viewerId, fullName:'Marie D'};
async function viewerProfile(db) {
  const profile = await gate(viewer, sanitizeMember(db.members[0]));
  return profile.sharedPreview ? {...profile, role:'Committee Member', isAdmin:false} : profile;
}

const sessions = globalThis.__omcifSessions || (globalThis.__omcifSessions = new Map());

function readDb() {
  const investment = (id, name, sector, ticker, costBasis, currentValue, portfolioIncome, details) => ({ id, name, sector, tier: 'Tier 1 - Liquid Public Holdings', ticker, units: Math.round(costBasis / 100), costBasis, currentValue, portfolioIncome, liquidity: 'T+2 Daily', status: 'Active', details });
  return { members: [
    { id: 'MEM-0001', username: 'admin', password: 'admin', fullName: 'Carmen Marie Deyarmond', role: 'Committee Chair', riskProfile: 'Multi-Sector Balanced', distributionsYTD: 2450, deductions: [
      { id: 'DED-001', name: 'NHSPCA', amount: 17272, organization: 'New Hampshire Society for the Prevention of Cruelty to Animals', details: 'Supports compassionate animal care, veterinary services, protection, adoption, and humane education.', url: 'https://nhspca.org/' },
      { id: 'DED-002', name: 'ENN Field Exchange', amount: 20533, organization: 'Emergency Nutrition Network', details: 'Supports Field Exchange and evidence-led nutrition work in emergencies and contexts with high malnutrition.', url: 'https://www.ennonline.net/' },
      { id: 'DED-003', name: 'NOFA-NH', amount: 59195, organization: 'Northeast Organic Farming Association of New Hampshire', details: 'Supports organic farming, seeds, gardening, farmer education, food access, and regenerative land care.', url: 'https://www.nofanh.org/' },
    ], performanceHistory: [{ month: 'Jul', value: 2720043 }, { month: 'Aug', value: 2720043 }, { month: 'Sep', value: 2720043 }, { month: 'Oct', value: 2720043 }, { month: 'Nov', value: 2720043 }, { month: 'Dec', value: 2623043 }], investments: [investment('INV-002', 'Taylor Homes', 'Real Estate', 'TAYLOR', 1070300, 1070300, 0, 'Illustrative residential homebuilding allocation. Official site: https://www.taylorhomes.com/'), investment('INV-004', 'Sustainable Agriculture & Food Systems', 'Agriculture', 'OMIF-AG', 677752, 677752, 0, 'Long-term agriculture and resilient food-system development allocation.'), investment('INV-005', 'Diversified Member Capital Reserve', 'Multi-Sector Reserve', 'OMIF-RSV', 971991, 971991, 2450, 'General OMCIF reserve supporting diversified member capital.') ] },
    { id: 'MEM-1001', username: 'amara.okafor', password: 'omcif2026!', fullName: 'Amara Okafor', role: 'Founding Member', riskProfile: 'Balanced Growth', distributionsYTD: 2180, performanceHistory: [{ month: 'Jul', value: 44200 }, { month: 'Aug', value: 45100 }, { month: 'Sep', value: 44800 }, { month: 'Oct', value: 46900 }, { month: 'Nov', value: 48450 }, { month: 'Dec', value: 49820 }], investments: [investment('INV-101', 'Global Equity Index Sleeve', 'Public Stocks', 'OMIF-EQ', 15000, 17200, 420, 'Diversified public equity exposure.'), investment('INV-102', 'Sovereign Bond Pool', 'Bonds', 'OMIF-FI', 10000, 10450, 510, 'Short-to-medium duration fixed income.') ] },
    { id: 'MEM-1002', username: 'david.chen', password: 'omcif2026!', fullName: 'David Chen', role: 'Committee Member', riskProfile: 'Growth & Infrastructure', distributionsYTD: 4120, performanceHistory: [{ month: 'Jul', value: 81500 }, { month: 'Aug', value: 83200 }, { month: 'Sep', value: 85100 }, { month: 'Oct', value: 87400 }, { month: 'Nov', value: 89900 }, { month: 'Dec', value: 92650 }], investments: [investment('INV-201', 'CleanGrid Solar & Storage', 'Infrastructure', 'OMIF-IN', 30000, 34800, 1650, 'Utility-scale solar and battery storage assets.'), investment('INV-202', 'Global Equity Index Sleeve', 'Public Stocks', 'OMIF-EQ', 24000, 27950, 690, 'Diversified global public equities.') ] },
    { id: 'MEM-1003', username: 'sofia.martinez', password: 'omcif2026!', fullName: 'Sofia Martinez', role: 'Member', riskProfile: 'Income & Preservation', distributionsYTD: 1490, performanceHistory: [{ month: 'Jul', value: 27900 }, { month: 'Aug', value: 28150 }, { month: 'Sep', value: 28400 }, { month: 'Oct', value: 28750 }, { month: 'Nov', value: 29100 }, { month: 'Dec', value: 29540 }], investments: [investment('INV-301', 'Sovereign Bond Pool', 'Bonds', 'OMIF-FI', 15000, 15640, 820, 'Core fixed-income sleeve.'), investment('INV-302', 'Commercial REIT', 'Real Estate', 'OMIF-RE', 8000, 8650, 490, 'Income-producing logistics property.') ] },
  ] };
}

function sanitizeMember(member) {
  const { password, ...safe } = member;
  const grossValue = safe.investments.reduce((sum, inv) => sum + inv.currentValue, 0);
  const deductionsTotal = (safe.deductions || []).reduce((sum, item) => sum + item.amount, 0);
  const totalValue = grossValue - deductionsTotal;
  const totalCostBasis = safe.investments.reduce((sum, inv) => sum + inv.costBasis, 0) - deductionsTotal;
  const capitalGrowth = totalValue - totalCostBasis;
  const sectorMap = {};
  safe.investments.forEach((inv) => { sectorMap[inv.sector] = (sectorMap[inv.sector] || 0) + inv.currentValue; });
  const allocation = Object.entries(sectorMap).map(([sector, value]) => ({
    sector, value, percentage: grossValue ? Number(((value / grossValue) * 100).toFixed(1)) : 0,
  }));
  return { ...safe, summary: { totalValue, grossValue, deductionsTotal, totalCostBasis, capitalGrowth, capitalGrowthPct: totalCostBasis ? Number(((capitalGrowth / totalCostBasis) * 100).toFixed(2)) : 0, distributionsYTD: safe.distributionsYTD, allocation } };
}

function getMember(req, db) {
  const token = (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
  const memberId = sessions.get(token);
  return memberId ? db.members.find((member) => member.id === memberId) : null;
}

export default async function handler(req, res) {
  const rawPath = req.query?.path;
  const route = Array.isArray(rawPath)
    ? rawPath.join('/')
    : String(rawPath || req.url || '').split('?')[0].replace(/^\/api\//, '').replace(/^\//, '');
  const db = readDb();
  res.setHeader('Content-Type', 'application/json');

  res.setHeader('Cache-Control','private, no-store');
  if (req.headers.host === 'admin.omcif.com' && route !== 'reviews') {
    return res.status(404).json({error:'Review service only.'});
  }
  const verifier = process.env.COMMITTEE_VIEWER_HASH || '';
  const bearer = (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
  const session = sessions.get(bearer);
  const reviewMembers = verifier ? [...db.members, viewer] : db.members;
  if (session?.id === viewerId) {
    if (req.method === 'POST' && route === 'logout') {
      sessions.delete(bearer);
      return res.status(200).json({ ok: true });
    }
    if (!verifier || session.expires <= Date.now()) {
      sessions.delete(bearer);
      return res.status(401).json({ error: 'Session expired.' });
    }
    if (route === 'reviews' && req.method === 'POST' && req.body?.status === 'pending') {
      return reviewService(req,res,reviewMembers,viewer);
    }
    if (req.method === 'GET' && route === 'portfolio') {
      return res.status(200).json({ member: await viewerProfile(db) });
    }
    return res.status(403).json({ error: 'Read-only access.' });
  }
  if (route === 'reviews') return reviewService(req,res,reviewMembers,getMember(req,db));
  if (req.method === 'POST' && route === 'login') {
    const { username, password } = req.body || {};
    if (String(username).trim().toLowerCase() === 'marie d' &&
        /^[a-f0-9]{32}:[a-f0-9]{128}$/.test(verifier) &&
        typeof password === 'string' && password.length <= 128) {
      const [salt, hash] = verifier.split(':');
      const digest = await derive(password, salt, 64);
      if (!crypto.timingSafeEqual(digest, Buffer.from(hash, 'hex'))) {
        return res.status(401).json({ error: 'Invalid member login credentials.' });
      }
      const token = crypto.randomBytes(32).toString('hex');
      sessions.set(token, { id: viewerId, expires: Date.now() + 3600000 });
      return res.status(200).json({ token, member: await viewerProfile(db) });
    }
    const member = db.members.find((item) => item.username.toLowerCase() === String(username || '').trim().toLowerCase() && item.password === password);
    if (!member) return res.status(401).json({ error: 'Invalid member login credentials.' });
    const token = crypto.randomBytes(24).toString('hex');
    sessions.set(token, member.id);
    return res.status(200).json({ token, member: await gate(sanitizeMember(member),sanitizeMember(db.members[0])) });
  }

  const member = getMember(req, db);
  if (!member) return res.status(401).json({ error: 'Session expired or invalid. Please log in again.' });
  if (req.method === 'GET' && route === 'portfolio') return res.status(200).json({ member: await gate(sanitizeMember(member),sanitizeMember(db.members[0])) });
  if (req.method === 'POST' && route === 'logout') {
    sessions.delete((req.headers.authorization || '').replace(/^Bearer\s+/i, ''));
    return res.status(200).json({ ok: true });
  }
  return res.status(404).json({ error: 'API route not found.' });
}
