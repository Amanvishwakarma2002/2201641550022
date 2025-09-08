import express from 'express';
import { customAlphabet } from 'nanoid';
import db from '../db.js';
import { isValidUrl, isValidShortcode } from '../utils/validate.js';
import geoip from 'geoip-lite';

const router = express.Router();
const nanoid = customAlphabet('ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789', 6);

// Helper: generate expiry timestamp
const getExpiry = (minutes) => new Date(Date.now() + (minutes * 60000)).toISOString();

// ----------------------
// CREATE SHORT URL
// ----------------------
router.post('/', (req, res, next) => {
  try {
    const { url, validity, shortcode } = req.body;

    // Input validation
    if (!url || !isValidUrl(url)) {
      return res.status(400).json({ error: 'Invalid URL' });
    }
    if (validity && (typeof validity !== 'number' || validity <= 0)) {
      return res.status(400).json({ error: 'Invalid validity' });
    }
    if (shortcode && !isValidShortcode(shortcode)) {
      return res.status(400).json({ error: 'Invalid shortcode format' });
    }

    // Determine final shortcode
    let code = shortcode || nanoid();

    // Check uniqueness
    const exists = db.prepare('SELECT 1 FROM shorturls WHERE shortcode = ?').get(code);
    if (exists) return res.status(409).json({ error: 'Shortcode already in use' });

    // Default validity 30 min
    const expiry = getExpiry(validity || 30);

    // Insert into DB
    db.prepare(`
      INSERT INTO shorturls (shortcode, url, createdAt, expiry)
      VALUES (?, ?, ?, ?)
    `).run(code, url, new Date().toISOString(), expiry);

    res.status(201).json({
      shortLink: `http://localhost:3000/${code}`,
      expiry
    });

  } catch (err) {
    next(err);
  }
});

// ----------------------
// REDIRECT
// ----------------------
router.get('/:shortcode', (req, res, next) => {
  try {
    const { shortcode } = req.params;
    const row = db.prepare('SELECT * FROM shorturls WHERE shortcode = ?').get(shortcode);

    if (!row) return res.status(404).json({ error: 'Shortcode not found' });

    if (new Date() > new Date(row.expiry)) return res.status(410).json({ error: 'Link expired' });

    // Log click
    const clicks = JSON.parse(row.clicks || '[]');
    const ip = req.ip || req.headers['x-forwarded-for'] || req.connection.remoteAddress;
    const geo = geoip.lookup(ip) || {};
    clicks.push({
      timestamp: new Date().toISOString(),
      referrer: req.get('Referrer') || null,
      location: { country: geo.country || null, city: geo.city || null },
      source: ip
    });

    db.prepare('UPDATE shorturls SET totalClicks = totalClicks + 1, clicks = ? WHERE shortcode = ?')
      .run(JSON.stringify(clicks), shortcode);

    res.redirect(row.url);

  } catch (err) {
    next(err);
  }
});

// ----------------------
// STATS
// ----------------------
router.get('/stats/:shortcode', (req, res, next) => {
  try {
    const { shortcode } = req.params;
    const row = db.prepare('SELECT * FROM shorturls WHERE shortcode = ?').get(shortcode);

    if (!row) return res.status(404).json({ error: 'Shortcode not found' });

    res.json({
      shortcode: row.shortcode,
      url: row.url,
      createdAt: row.createdAt,
      expiry: row.expiry,
      totalClicks: row.totalClicks,
      clicks: JSON.parse(row.clicks || '[]')
    });

  } catch (err) {
    next(err);
  }
});

export default router;
