const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const fs = require('fs-extra');
const moment = require('moment');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 5000;
const DB_FILE = path.join(__dirname, 'attendance.json');

app.use(cors());
app.use(bodyParser.json({ limit: '10mb' }));

// Serve static files from the React app
app.use(express.static(path.join(__dirname, 'client/build')));

// Initial DB Setup
if (!fs.existsSync(DB_FILE)) {
    fs.writeJsonSync(DB_FILE, []);
}

// API Routes
app.post('/api/attendance', async (req, res) => {
    const { employeeId, name, type, photo, location } = req.body;
    
    if (!name || !type || !photo) {
        return res.status(400).json({ error: 'Incomplete data' });
    }

    const newRecord = {
        id: Date.now(),
        employeeId,
        name,
        type, // 'in' or 'out'
        timestamp: moment().format('YYYY-MM-DD HH:mm:ss'), // Server-side time (No Cheating!)
        photo,
        location
    };

    try {
        const records = await fs.readJson(DB_FILE);
        records.unshift(newRecord); // Add new record at the top
        await fs.writeJson(DB_FILE, records);
        res.json({ success: true, record: newRecord });
    } catch (err) {
        res.status(500).json({ error: 'Failed to save record' });
    }
});

// Get Latest Logs
app.get('/api/attendance', async (req, res) => {
    try {
        const records = await fs.readJson(DB_FILE);
        res.json(records);
    } catch (err) {
        res.json([]);
    }
});

// The "catchall" handler: for any request that doesn't
// match one above, send back React's index.html file.
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname + '/client/build/index.html'));
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
