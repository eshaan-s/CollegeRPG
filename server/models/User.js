const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const UserSchema = new mongoose.Schema({
    id_legacy: { type: String, required: true, unique: true }, // For seeding from mock data
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true, select: false },
    role: { type: String, enum: ['student', 'teacher'], required: true },
    avatarUrl: { type: String, default: 'https://picsum.photos/seed/default/100/100' },
    
    // Student-specific fields
    academicXp: { type: Number, default: 0 },
    culturalXp: { type: Number, default: 0 },
    courses: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Course' }],
    clubs: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Club' }],
    enrolledActivities: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Activity' }],
    friends: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    incomingFriendRequests: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    outgoingFriendRequests: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],

    // Teacher-specific fields
    coursesTaught: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Course' }]
});

// Encrypt password using bcrypt
UserSchema.pre('save', async function (next) {
    if (!this.isModified('password')) {
        next();
    }
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
});

// Match user entered password to hashed password in database
UserSchema.methods.matchPassword = async function (enteredPassword) {
    return await bcrypt.compare(enteredPassword, this.password);
};


module.exports = mongoose.model('User', UserSchema);
