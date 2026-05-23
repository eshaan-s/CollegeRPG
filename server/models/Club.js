const mongoose = require('mongoose');

const ClubSchema = new mongoose.Schema({
    id_legacy: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    description: { type: String, required: true },
    logoUrl: { type: String },
    members: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
});

module.exports = mongoose.model('Club', ClubSchema);
