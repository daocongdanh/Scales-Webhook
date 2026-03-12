# Webhook service

Gửi dữ liệu cân + ảnh lên endpoint (POST `multipart/form-data`).

- **scaleWebhook.js**: `sendScaleReading(webhookUrl, scaleDataStr, imagePath)` — gọi webhook, trả về `{ sent, ok, status?, body?, error? }`.
- Chỉ sửa logic gửi webhook (URL, body, header, retry…) trong folder này.
