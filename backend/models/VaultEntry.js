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
    password: { 
        type: String,
        required: true
    },
    date: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('vaultEntry', VaultEntrySchema);
