const path = require('path');
const fs = require('fs');

const MIME_BY_EXT = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.gif': 'image/gif',
  '.bmp': 'image/bmp',
  '.webp': 'image/webp',
};

function getMimeType(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  return MIME_BY_EXT[ext] || 'application/octet-stream';
}

/**
 * Gửi dữ liệu cân + ảnh lên webhook (POST multipart/form-data).
 * @param {string} webhookUrl - URL endpoint
 * @param {string} scaleDataStr - Nội dung scale_data (thường là JSON string)
 * @param {string} [imagePath] - Đường dẫn file ảnh (optional)
 * @returns {Promise<{ sent: boolean, ok?: boolean, status?: number, body?: object, error?: string }>}
 */
async function sendScaleReading(webhookUrl, scaleDataStr, imagePath) {
  const url = (webhookUrl || '').trim();
  if (!url) return { sent: false };

  const formData = new FormData();
  formData.append('scale_data', scaleDataStr);

  if (imagePath && fs.existsSync(imagePath)) {
    const buf = fs.readFileSync(imagePath);
    const mime = getMimeType(imagePath);
    const blob = new Blob([buf], { type: mime });
    formData.append('scale_image', blob, path.basename(imagePath));
  }

  try {
    const res = await fetch(url, { method: 'POST', body: formData });
    const text = await res.text();
    let body;
    try {
      body = JSON.parse(text);
    } catch (_) {
      body = { raw: text };
    }
    return { sent: true, ok: res.ok, status: res.status, body };
  } catch (err) {
    return { sent: true, ok: false, error: err.message };
  }
}

module.exports = {
  getMimeType,
  sendScaleReading,
};
