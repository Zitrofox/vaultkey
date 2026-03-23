const mongoose = require('mongoose');

const VaultEntrySchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'users'
    },
    website: {
        type: String,
        required: true
    },
    username: {
        type: String,
        required: true
    },
    password: { // We will ensure this is AES encrypted string
        type: String,
        required: true
    },
    date: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('vaultEntry', VaultEntrySchema);
