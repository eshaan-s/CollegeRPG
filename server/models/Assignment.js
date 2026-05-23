const mongoose = require('mongoose');

const AssignmentSchema = new mongoose.Schema({
    id_legacy: { type: String, required: true, unique: true }, // For seeding from mock data
    title: { type: String, required: true },
    course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
    dueDate: { type: Date, required: true },
    xp: { type: Number, required: true, default: 100 }
});

module.exports = mongoose.model('Assignment', AssignmentSchema);
