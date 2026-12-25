const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

function isPlaceholder(val) {
  const s = String(val || '').trim();
  if (!s) return true;
  const lower = s.toLowerCase();
  return ['placeholder', 'your_', 'your-', 'changeme', '<', '>'].some((m) => lower.includes(m));
}

function resolveCloudinaryConfig(env = process.env) {
  const rawUrl = String(env.CLOUDINARY_URL || '').trim();
  if (rawUrl && !isPlaceholder(rawUrl)) {
    try {
      const parsed = new URL(rawUrl);
      if (parsed.protocol === 'cloudinary:' && parsed.hostname && parsed.username && parsed.password) {
        return {
          cloudName: parsed.hostname,
          apiKey: decodeURIComponent(parsed.username),
          apiSecret: decodeURIComponent(parsed.password),
        };
      }
    } catch {
      // ignore invalid URL and check individual vars
    }
  }

  const cloudName = String(env.CLOUDINARY_CLOUD_NAME || '').trim();
  const apiKey = String(env.CLOUDINARY_API_KEY || '').trim();
  const apiSecret = String(env.CLOUDINARY_API_SECRET || '').trim();

  if (!isPlaceholder(cloudName) && !isPlaceholder(apiKey) && !isPlaceholder(apiSecret)) {
    return { cloudName, apiKey, apiSecret };
  }

  return null;
}

function signCloudinaryParams(params, apiSecret) {
  const serialized = Object.keys(params)
    .sort()
    .map((key) => `${key}=${params[key]}`)
    .join('&');
  return crypto.createHash('sha1').update(`${serialized}${apiSecret}`).digest('hex');
}

async function uploadToCloudinary(file, config, folder = 'pixtale') {
  const timestamp = Math.floor(Date.now() / 1000);
  const signature = signCloudinaryParams({ folder, timestamp }, config.apiSecret);

  const buffer = await fs.promises.readFile(file.path);
  const blob = new Blob([buffer], { type: file.mimetype || 'application/octet-stream' });

  const form = new FormData();
  form.append('file', blob, file.originalname || path.basename(file.path));
  form.append('api_key', config.apiKey);
  form.append('timestamp', String(timestamp));
  form.append('folder', folder);
  form.append('signature', signature);

  const endpoint = `https://api.cloudinary.com/v1_1/${encodeURIComponent(config.cloudName)}/image/upload`;
  const response = await fetch(endpoint, { method: 'POST', body: form });

  if (!response.ok) {
    const errText = await response.text().catch(() => 'Cloudinary upload failed');
    throw new Error(`Cloudinary upload error (${response.status}): ${errText}`);
  }

  const payload = await response.json();
  await fs.promises.unlink(file.path).catch(() => {});

  return {
    url: payload.secure_url || payload.url,
    provider: 'cloudinary',
    filename: payload.public_id || file.filename,
    mimetype: file.mimetype,
    size: file.size,
  };
}

/**
 * Menyelesaikan penyimpanan file hasil upload Multer:
 * - Jika kredensial Cloudinary valid di environment -> unggah ke Cloudinary & hapus file temp lokal.
 * - Jika tidak -> gunakan file lokal di `/files/<filename>`.
 */
async function resolveUploadedMedia(file, { folder = 'pixtale', env = process.env } = {}) {
  if (!file) return null;

  const cloudConfig = resolveCloudinaryConfig(env);
  if (cloudConfig && file.path) {
    return uploadToCloudinary(file, cloudConfig, folder);
  }

  return {
    url: `/files/${file.filename}`,
    provider: 'local',
    filename: file.filename,
    mimetype: file.mimetype,
    size: file.size,
  };
}

module.exports = {
  resolveCloudinaryConfig,
  signCloudinaryParams,
  resolveUploadedMedia,
};
