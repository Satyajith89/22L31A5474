const Url = require('../models/url.model');
const { nanoid } = require('nanoid');
const geoip = require('geoip-lite');

exports.createShortUrlController = async (req, res) => {
  const { url, validity, shortcode } = req.body;

  if (!url) {
    return res.status(400).json({ error: 'Original URL is required.' });
  }

  try {
    let finalShortcode = shortcode;
    const validityDuration = parseInt(validity, 10) || 30;
    const expiresAt = new Date(Date.now() + validityDuration * 60 * 1000);

    if (finalShortcode) {
      const existing = await Url.findOne({ shortcode: finalShortcode });
      if (existing) {
        return res.status(409).json({ error: 'Shortcode is already in use.' });
      }
    } else {
      finalShortcode = nanoid(7);
      let existing = await Url.findOne({ shortcode: finalShortcode });
      while (existing) {
        finalShortcode = nanoid(7);
        existing = await Url.findOne({ shortcode: finalShortcode });
      }
    }

    const newUrl = new Url({
      originalUrl: url,
      shortcode: finalShortcode,
      expiresAt: expiresAt,
    });

    await newUrl.save();

    const shortLink = `${process.env.BASE_URL}/${finalShortcode}`;

    res.status(201).json({
      shortLink: shortLink,
      expiry: expiresAt.toISOString(),
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error while creating short URL.' });
  }
};

exports.redirectController = async (req, res) => {
  try {
    const { shortcode } = req.params;
    const urlEntry = await Url.findOne({ shortcode: shortcode });

    if (!urlEntry) {
      return res.status(404).json({ error: 'Short URL not found.' });
    }

    if (new Date() > urlEntry.expiresAt) {
      return res.status(410).json({ error: 'This short link has expired.' }); 
    }
    const ip = req.headers['x-forwarded-for'] || req.socket.remoteAddress;
    const geo = geoip.lookup(ip);

    urlEntry.clicks.push({
      ipAddress: ip,
      referrer: req.headers.referer || 'Direct',
      location: geo ? { country: geo.country, city: geo.city } : { country: 'Unknown', city: 'Unknown' },
    });
    await urlEntry.save();

    return res.redirect(urlEntry.originalUrl);

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error during redirection.' });
  }
};

exports.getStatsController = async (req, res) => {
  try {
    const { shortcode } = req.params;
    const urlEntry = await Url.findOne({ shortcode: shortcode });

    if (!urlEntry) {
      return res.status(404).json({ error: 'Statistics for this shortcode not found.' });
    }

    res.status(200).json(urlEntry);

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error while fetching statistics.' });
  }
};


exports.getAllUrlsController = async (req, res) => {
    try {
        const urls = await Url.find({}).sort({ createdAt: -1 });
        res.status(200).json(urls);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Server error while fetching all URLs.' });
    }
};