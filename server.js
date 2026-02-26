require('dotenv').config();
const path = require('path');
const express = require('express');
const multer = require('multer');
const FormData = require('form-data');
const fetch = require('node-fetch');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;
const DISCORD_WEBHOOK = process.env.DISCORD_WEBHOOK_URL;

if (!DISCORD_WEBHOOK) {
  console.warn('DISCORD_WEBHOOK_URL is not set. Submissions will fail until you add it to .env');
}

const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const safe = Date.now() + '-' + (file.originalname || 'file').replace(/[^a-zA-Z0-9.-]/g, '_');
    cb(null, safe);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: function (req, file, cb) {
    const ok = /^image\/(jpeg|png|webp|gif)$/i.test(file.mimetype);
    if (ok) cb(null, true);
    else cb(new Error('Only images (PNG, JPG, WEBP, GIF) are allowed.'));
  }
});

app.use(express.static(__dirname));

app.post('/api/submit', function (req, res, next) {
  upload.fields([
    { name: 'fashion', maxCount: 5 },
    { name: 'arsenal', maxCount: 1 }
  ])(req, res, function (err) {
    if (err) {
      if (err.code === 'LIMIT_FILE_SIZE') return res.status(400).json({ error: 'File too large. Max 10 MB per image.' });
      if (err.message) return res.status(400).json({ error: err.message });
      return res.status(400).json({ error: 'Invalid upload.' });
    }
    next();
  });
}, async function (req, res) {
  const files = req.files || {};
  const fashionFiles = files.fashion || [];
  const arsenalFiles = files.arsenal || [];
  const body = req.body || {};

  const ign = (body.ign || '').trim();
  const discord = (body.discord || '').trim();
  const warframe = (body.warframe || '').trim();
  const story = (body.story || '').trim();

  const errors = [];
  if (!ign) errors.push('In-Game Name is required.');
  if (!discord) errors.push('Discord username is required.');
  if (!warframe) errors.push('Warframe is required.');
  if (fashionFiles.length === 0) errors.push('At least one fashion image is required.');
  if (arsenalFiles.length === 0) errors.push('Arsenal image is required.');

  if (errors.length > 0) {
    cleanup([...fashionFiles, ...arsenalFiles]);
    return res.status(400).json({ error: errors.join(' ') });
  }

  if (!DISCORD_WEBHOOK) {
    cleanup([...fashionFiles, ...arsenalFiles]);
    return res.status(500).json({ error: 'Discord webhook is not configured.' });
  }

  const embed = {
    title: '🎨 Fashion Frame Entry',
    color: 0x374151,
    description: 'The Obsidian Oath Legion',
    fields: [
      { name: 'In-Game Name', value: ign.substring(0, 1024), inline: true },
      { name: 'Discord', value: discord.substring(0, 1024), inline: true },
      { name: 'Warframe', value: warframe.substring(0, 1024), inline: false }
    ],
    footer: { text: 'The Obsidian Oath Legion • ' + new Date().toISOString().slice(0, 10) }
  };

  if (story) {
    embed.fields.push({ name: 'Story', value: story.substring(0, 1024), inline: false });
  }

  const allFiles = [...arsenalFiles, ...fashionFiles];
  const form = new FormData();

  const payload = {
    embeds: [embed]
  };

  for (let i = 0; i < allFiles.length; i++) {
    const f = allFiles[i];
    const name = f.originalname || f.filename || 'image' + i + '.png';
    form.append('file' + i, fs.createReadStream(f.path), { filename: name });
  }

  form.append('payload_json', JSON.stringify(payload));

  try {
    const response = await fetch(DISCORD_WEBHOOK, {
      method: 'POST',
      body: form,
      headers: form.getHeaders()
    });

    cleanup(allFiles);

    if (!response.ok) {
      const text = await response.text();
      console.error('Discord webhook error:', response.status, text);
      return res.status(500).json({ error: 'Failed to send submission to Discord. Try again later.' });
    }

    res.json({ success: true });
  } catch (err) {
    console.error('Submit error:', err);
    cleanup(allFiles);
    res.status(500).json({ error: 'Server error. Please try again.' });
  }
});

function cleanup(files) {
  files.forEach(function (f) {
    if (f && f.path && fs.existsSync(f.path)) {
      try { fs.unlinkSync(f.path); } catch (e) { /* ignore */ }
    }
  });
}

app.listen(PORT, function () {
  console.log('Fashion Frame event server running at http://localhost:' + PORT);
});
