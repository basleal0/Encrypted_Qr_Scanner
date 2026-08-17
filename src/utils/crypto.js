import CryptoJS from 'crypto-js';

// Retrieve secret key from environment variables
const SECRET_KEY = process.env.EXPO_PUBLIC_SECRET_KEY;

if (!SECRET_KEY) {
  console.warn('⚠️ Warning: EXPO_PUBLIC_SECRET_KEY is not defined in your .env file!');
}

/**
 * Decrypts AES ciphertext back into original data.
 */
export const decryptPayload = (ciphertext) => {
  if (!SECRET_KEY) return null;
  
  try {
    const bytes = CryptoJS.AES.decrypt(ciphertext, SECRET_KEY);
    const decryptedText = bytes.toString(CryptoJS.enc.Utf8);
    if (!decryptedText) return null;
    
    try {
      return JSON.parse(decryptedText);
    } catch {
      return decryptedText;
    }
  } catch (error) {
    console.error('Decryption error:', error);
    return null;
  }
};