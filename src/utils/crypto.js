import CryptoJS from 'crypto-js';

const SECRET_KEY = process.env.EXPO_PUBLIC_SECRET_KEY; // "8f9c2d1e0a4b7f6e5d3c2b1a9f8e7d6c"
const SECRET_IV  = "1234567890123456";                  // Matches IV typed on website

export function decryptPayload(ciphertext) {
  try {
    if (!ciphertext || !SECRET_KEY) return null;

    // 1. Parse 32-char key and 16-char IV as UTF-8
    const key = CryptoJS.enc.Utf8.parse(SECRET_KEY);
    const iv  = CryptoJS.enc.Utf8.parse(SECRET_IV);

    // 2. Decrypt AES-256-CBC
    const bytes = CryptoJS.AES.decrypt(ciphertext.trim(), key, {
      iv: iv,
      mode: CryptoJS.mode.CBC,
      padding: CryptoJS.pad.Pkcs7,
    });

    const decryptedText = bytes.toString(CryptoJS.enc.Utf8);

    if (!decryptedText) {
      console.error("Decryption failed. Check key/IV mismatch.");
      return null;
    }

    // Normalize Windows line breaks (\r\n) to Unix (\n)
    return decryptedText.replace(/\r\n/g, '\n');
  } catch (error) {
    console.error("Decryption error:", error);
    return null;
  }
}