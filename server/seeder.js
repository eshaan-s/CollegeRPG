const bcrypt = require('bcryptjs');
const db = require('./config/db');
const { studentsData, teachersData, coursesData, assignmentsData, clubsData, activitiesData } = require('./_mockData');

const destroyData = async (client) => {
    // init.sql already handles dropping, so we just run it again to get a clean slate.
    // In a real app, you might have separate drop/create scripts.
    const fs = require('fs');
    const path = require('path');
    const initSql = fs.readFileSync(path.join(__dirname, 'db', 'init.sql'), 'utf8');
    await client.query(initSql);
    console.log('Tables dropped and recreated.');
};

const importData = async (client) => {
    try {
        await client.query('BEGIN');

        console.log('Seeding users...');
        const allUsersData = [...studentsData, ...teachersData];
        const userMap = new Map(); // Maps legacy_id to new DB id
        for (const userData of allUsersData) {
            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash(userData.password, salt);
            const res = await client.query(
                `INSERT INTO users (id_legacy, name, email, password, role, avatarUrl) 
                 VALUES ($1, $2, $3, $4, $5, $6) RETURNING id`,
                [userData.id_legacy, userData.name, userData.email, hashedPassword, userData.role, userData.avatarUrl]
            );
            userMap.set(userData.id_legacy, res.rows[0].id);
        }

        console.log('Seeding courses...');
        const courseMap = new Map();
        for (const courseData of coursesData) {
            const instructorId = userMap.get(courseData.instructor_legacy);
            const res = await client.query(
                'INSERT INTO courses (id_legacy, title, courseCode, instructor_id, color) VALUES ($1, $2, $3, $4, $5) RETURNING id',
                [courseData.id_legacy, courseData.title, courseData.courseCode, instructorId, courseData.color]
            );
            courseMap.set(courseData.id_legacy, res.rows[0].id);
            // Enroll students
            for (const studentIdLegacy of courseData.studentIds) {
                const studentId = userMap.get(studentIdLegacy);
                await client.query('INSERT INTO course_enrollments (user_id, course_id) VALUES ($1, $2)', [studentId, res.rows[0].id]);
            }
        }
        
        console.log('Seeding assignments...');
        const assignmentMap = new Map();
        for (const assignmentData of assignmentsData) {
            const courseId = courseMap.get(assignmentData.course_legacy);
            const res = await client.query(
                'INSERT INTO assignments (id_legacy, title, course_id, dueDate, xp) VALUES ($1, $2, $3, $4, $5) RETURNING id',
                [assignmentData.id_legacy, assignmentData.title, courseId, assignmentData.dueDate, assignmentData.xp]
            );
            assignmentMap.set(assignmentData.id_legacy, res.rows[0].id);
        }

        console.log('Seeding submissions for Jane Doe...');
        const janeDoeId = userMap.get('s1');
        await client.query(
            `INSERT INTO submissions (assignment_id, student_id, isSubmitted, submittedFile_url, submittedFile_filename, grade, feedback, submittedAt)
             VALUES ($1, $2, true, $3, $4, $5, $6, NOW())`,
            [assignmentMap.get('a1'), janeDoeId, 'mock_url', 'binary_worksheet_mock.txt', 'A-', "Great work!"]
        );
         await client.query(
            `INSERT INTO submissions (assignment_id, student_id, isSubmitted, submittedFile_url, submittedFile_filename, grade, feedback, submittedAt)
             VALUES ($1, $2, true, $3, $4, $5, $6, NOW())`,
            [assignmentMap.get('a6'), janeDoeId, 'mock_url', 'study_guide_notes_mock.txt', 'Pass', "Good notes."]
        );

        console.log('Seeding clubs and activities...');
        const clubMap = new Map();
        for(const clubData of clubsData) {
            const res = await client.query('INSERT INTO clubs (id_legacy, name, description, logoUrl) VALUES ($1, $2, $3, $4) RETURNING id',
                [clubData.id_legacy, clubData.name, clubData.description, clubData.logoUrl]
            );
            clubMap.set(clubData.id_legacy, res.rows[0].id);
        }

        for(const activityData of activitiesData) {
             const clubId = clubMap.get(activityData.clubId);
             await client.query(
                `INSERT INTO activities (id_legacy, name, description, date, location, club_id, posterUrl, maxCapacity, registrationQuestion)
                 VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
                 [activityData.id_legacy, activityData.name, activityData.description, activityData.date, activityData.location, clubId, activityData.posterUrl, activityData.maxCapacity, activityData.registrationQuestion]
             );
        }

        console.log('Seeding memberships, friendships and enrollments...');
        for(const studentData of studentsData) {
            const studentId = userMap.get(studentData.id_legacy);
            for(const clubIdLegacy of studentData.clubIds) {
                await client.query('INSERT INTO club_memberships (user_id, club_id) VALUES ($1, $2)', [studentId, clubMap.get(clubIdLegacy)]);
            }
             for(const activityIdLegacy of studentData.enrolledActivityIds) {
                 const {rows: actRows} = await client.query('SELECT id FROM activities WHERE id_legacy = $1', [activityIdLegacy]);
                 if(actRows[0]) {
                    await client.query('INSERT INTO activity_enrollments (user_id, activity_id) VALUES ($1, $2)', [studentId, actRows[0].id]);
                 }
            }
            for(const friendIdLegacy of studentData.friendIds) {
                const friendId = userMap.get(friendIdLegacy);
                const [user1, user2] = [studentId, friendId].sort((a,b) => a - b);
                await client.query('INSERT INTO friends (user_id_1, user_id_2) VALUES ($1, $2)', [user1, user2]);
            }
            for(const reqIdLegacy of studentData.incomingFriendRequestIds) {
                await client.query('INSERT INTO friend_requests (from_user_id, to_user_id) VALUES ($1, $2)', [userMap.get(reqIdLegacy), studentId]);
            }
            for(const reqIdLegacy of studentData.outgoingFriendRequestIds) {
                await client.query('INSERT INTO friend_requests (from_user_id, to_user_id) VALUES ($1, $2)', [studentId, userMap.get(reqIdLegacy)]);
            }
        }

        await client.query('COMMIT');
        console.log('Database seeding complete!');
    } catch (error) {
        await client.query('ROLLBACK');
        console.error('Error during seeding, transaction rolled back.');
        console.error(error);
        process.exit(1);
    }
};

const run = async () => {
    const client = await db.pool.connect();
    try {
        await destroyData(client); // Always start fresh
        if (process.argv[2] !== '-d') {
            await importData(client);
        } else {
             console.log('Data destroyed. Not importing new data.');
        }
    } finally {
        client.release();
        db.pool.end();
    }
};

run();
