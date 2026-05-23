const mongoose = require('mongoose');

const ActivitySchema = new mongoose.Schema({
    id_legacy: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    description: { type: String },
    date: { type: Date, required: true },
    location: { type: String },
    club: { type: mongoose.Schema.Types.ObjectId, ref: 'Club', required: true },
    posterUrl: { type: String },
    enrolledStudents: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    maxCapacity: { type: Number },
    registrationQuestion: { type: String },
});

module.exports = mongoose.model('Activity', ActivitySchema);
