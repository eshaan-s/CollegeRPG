const mongoose = require('mongoose');

const CourseSchema = new mongoose.Schema({
    id_legacy: { type: String, required: true, unique: true }, // For seeding from mock data
    title: { type: String, required: true },
    courseCode: { type: String, required: true },
    instructor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    students: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    color: { type: String, required: true }
});

module.exports = mongoose.model('Course', CourseSchema);
