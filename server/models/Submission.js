const mongoose = require('mongoose');

const SubmissionSchema = new mongoose.Schema({
    assignment: { type: mongoose.Schema.Types.ObjectId, ref: 'Assignment', required: true },
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    isSubmitted: { type: Boolean, default: false },
    submittedFile: {
        url: String,
        filename: String
    },
    grade: String,
    feedback: String,
    submittedAt: { type: Date }
});

// Ensure a student can only submit an assignment once
SubmissionSchema.index({ assignment: 1, student: 1 }, { unique: true });

module.exports = mongoose.model('Submission', SubmissionSchema);
