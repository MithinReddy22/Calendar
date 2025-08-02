
const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');

const app = express();
const PORT = 3001; 

app.use(cors()); 
app.use(express.json({ limit: '10mb' })); 

const db = new sqlite3.Database('./CalendarSchedule.db', (err) => {
    if (err) {
        console.error("Error opening database", err.message);
    } else {
        console.log("Successfully connected to the database.");

        db.run(`
            CREATE TABLE IF NOT EXISTS Schedules (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                class_name TEXT NOT NULL,
                subject_name TEXT NOT NULL,
                year INTEGER NOT NULL,
                chapters_data TEXT,
                schedule_events TEXT,
                last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                UNIQUE(class_name, subject_name, year)
            )
        `, (err) => {
            if (err) {
                console.error("Error creating table", err.message);
            } else {
                console.log("Schedules table is ready.");
            }
        });
    }
});

app.get('/api/schedule', (req, res) => {
    const { class: className, subject: subjectName, year } = req.query;

    if (!className || !subjectName || !year) {
        return res.status(400).json({ error: 'Missing required query parameters: class, subject, year' });
    }

    const sql = `SELECT chapters_data, schedule_events FROM Schedules WHERE class_name = ? AND subject_name = ? AND year = ?`;

    db.get(sql, [className, subjectName, year], (err, row) => {
        if (err) {
            console.error("Database query error:", err.message);
            return res.status(500).json({ error: 'Failed to query database' });
        }
        if (row) {
            res.json({
                chapters: JSON.parse(row.chapters_data),
                schedule: JSON.parse(row.schedule_events)
            });
        } else {
            res.status(404).json({ message: 'Schedule not found' });
        }
    });
});

app.post('/api/schedule', (req, res) => {
    const { className, subjectName, year, chapters, schedule } = req.body;

    if (!className || !subjectName || !year || !chapters || !schedule) {
        return res.status(400).json({ error: 'Missing required fields in request body' });
    }

    const chaptersJson = JSON.stringify(chapters);
    const scheduleJson = JSON.stringify(schedule);

    const sql = `
        INSERT INTO Schedules (class_name, subject_name, year, chapters_data, schedule_events, last_updated)
        VALUES (?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
        ON CONFLICT(class_name, subject_name, year) DO UPDATE SET
            chapters_data = excluded.chapters_data,
            schedule_events = excluded.schedule_events,
            last_updated = CURRENT_TIMESTAMP
    `;

    db.run(sql, [className, subjectName, year, chaptersJson, scheduleJson], function(err) {
        if (err) {
            console.error("Database insert/update error:", err.message);
            return res.status(500).json({ error: 'Failed to save schedule to database' });
        }

        console.log(`Successfully saved schedule for ${className} - ${subjectName} (${year}). Rows affected: ${this.changes}`);
        res.status(200).json({ message: 'Schedule saved successfully!' });
    });
});

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
=======
const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');

const app = express();
const PORT = 3001; 

app.use(cors()); 
app.use(express.json({ limit: '10mb' })); 

const db = new sqlite3.Database('./CalendarSchedule.db', (err) => {
    if (err) {
        console.error("Error opening database", err.message);
    } else {
        console.log("Successfully connected to the database.");

        db.run(`
            CREATE TABLE IF NOT EXISTS Schedules (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                class_name TEXT NOT NULL,
                subject_name TEXT NOT NULL,
                year INTEGER NOT NULL,
                chapters_data TEXT,
                schedule_events TEXT,
                last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                UNIQUE(class_name, subject_name, year)
            )
        `, (err) => {
            if (err) {
                console.error("Error creating table", err.message);
            } else {
                console.log("Schedules table is ready.");
            }
        });
    }
});

app.get('/api/schedule', (req, res) => {
    const { class: className, subject: subjectName, year } = req.query;

    if (!className || !subjectName || !year) {
        return res.status(400).json({ error: 'Missing required query parameters: class, subject, year' });
    }

    const sql = `SELECT chapters_data, schedule_events FROM Schedules WHERE class_name = ? AND subject_name = ? AND year = ?`;

    db.get(sql, [className, subjectName, year], (err, row) => {
        if (err) {
            console.error("Database query error:", err.message);
            return res.status(500).json({ error: 'Failed to query database' });
        }
        if (row) {
            res.json({
                chapters: JSON.parse(row.chapters_data),
                schedule: JSON.parse(row.schedule_events)
            });
        } else {
            res.status(404).json({ message: 'Schedule not found' });
        }
    });
});

app.post('/api/schedule', (req, res) => {
    const { className, subjectName, year, chapters, schedule } = req.body;

    if (!className || !subjectName || !year || !chapters || !schedule) {
        return res.status(400).json({ error: 'Missing required fields in request body' });
    }

    const chaptersJson = JSON.stringify(chapters);
    const scheduleJson = JSON.stringify(schedule);

    const sql = `
        INSERT INTO Schedules (class_name, subject_name, year, chapters_data, schedule_events, last_updated)
        VALUES (?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
        ON CONFLICT(class_name, subject_name, year) DO UPDATE SET
            chapters_data = excluded.chapters_data,
            schedule_events = excluded.schedule_events,
            last_updated = CURRENT_TIMESTAMP
    `;

    db.run(sql, [className, subjectName, year, chaptersJson, scheduleJson], function(err) {
        if (err) {
            console.error("Database insert/update error:", err.message);
            return res.status(500).json({ error: 'Failed to save schedule to database' });
        }

        console.log(`Successfully saved schedule for ${className} - ${subjectName} (${year}). Rows affected: ${this.changes}`);
        res.status(200).json({ message: 'Schedule saved successfully!' });
    });
});

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
>>>>>>> 198fc58a7a898dce924027139d18ea8f6bcebf82
});