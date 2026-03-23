const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const VaultEntry = require('../models/VaultEntry');
const { encrypt, decrypt } = require('../utils/encryption');

const JWT_SECRET = process.env.JWT_SECRET || 'vaultkey_jwt_secret';

// Middleware for auth verification
const verifyToken = (req, res, next) => {
    const token = req.header('x-auth-token');
    if (!token) return res.status(401).json({ msg: 'No token, authorization denied' });
    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        req.user = decoded.user;
        next();
    } catch (err) {
        res.status(401).json({ msg: 'Token is not valid' });
    }
};

// @route GET api/vault
// @desc Get all vault entries for logged in user (decrypted)
router.get('/', verifyToken, async (req, res) => {
    try {
        const entries = await VaultEntry.find({ user: req.user.id }).sort({ date: -1 });
        // DECRYPT PASSWORDS BEFORE SENDING TO FRONTEND
        const decryptedEntries = entries.map(entry => {
            let descryptedPassword = '';
            try {
                descryptedPassword = decrypt(entry.password);
            } catch(e) {
                descryptedPassword = 'ERROR_DECRYPTING';
            }
            return {
                _id: entry._id,
                website: entry.website,
                username: entry.username,
                password: descryptedPassword,
                date: entry.date
            };
        });
        res.json(decryptedEntries);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route POST api/vault
// @desc Add new vault entry
router.post('/', verifyToken, async (req, res) => {
    const { website, username, password } = req.body;
    try {
        // ENCRYPT PASSWORD BEFORE SAVING TO DB
        const encryptedPassword = encrypt(password);
        
        const newEntry = new VaultEntry({
            user: req.user.id,
            website,
            username,
            password: encryptedPassword
        });
        const entry = await newEntry.save();
        res.json({
            _id: entry._id,
            website: entry.website,
            username: entry.username,
            password: password, // return the original unencrypted for immediate UI use
            date: entry.date
        });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route DELETE api/vault/:id
// @desc Delete an entry
router.delete('/:id', verifyToken, async (req, res) => {
    try {
        let entry = await VaultEntry.findById(req.params.id);
        if (!entry) return res.status(404).json({ msg: 'Entry not found' });
        
        if (entry.user.toString() !== req.user.id) {
            return res.status(401).json({ msg: 'Not authorized' });
        }
        
        await VaultEntry.findByIdAndDelete(req.params.id);
        res.json({ msg: 'Entry removed' });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

module.exports = router;
