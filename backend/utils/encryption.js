const CryptoJS = require('crypto-js');
require('dotenv').config();

// Ensure there's a strong fallback for demo purposes
const SECRET_KEY = process.env.ENCRYPTION_KEY || 'vaultkey_aes_ultra_secret_key_2026';

const encrypt = (text) => {
    return CryptoJS.AES.encrypt(text, SECRET_KEY).toString();
};

const decrypt = (cipherText) => {
    const bytes = CryptoJS.AES.decrypt(cipherText, SECRET_KEY);
    return bytes.toString(CryptoJS.enc.Utf8);
};

module.exports = { encrypt, decrypt };
