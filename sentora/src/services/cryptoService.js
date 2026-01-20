const crypto = require('crypto');
const config = require('../config/env');

function encryptContent(plaintextBuffer, key = config.encryptionKey) {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', Buffer.from(key), iv);
  const encrypted = Buffer.concat([cipher.update(plaintextBuffer), cipher.final()]);
  const tag = cipher.getAuthTag();
  return Buffer.concat([iv, tag, encrypted]);
}

function decryptContent(payloadBuffer, key = config.encryptionKey) {
  const iv = payloadBuffer.subarray(0, 12);
  const tag = payloadBuffer.subarray(12, 28);
  const ciphertext = payloadBuffer.subarray(28);
  const decipher = crypto.createDecipheriv('aes-256-gcm', Buffer.from(key), iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(ciphertext), decipher.final()]);
}

module.exports = { encryptContent, decryptContent };


