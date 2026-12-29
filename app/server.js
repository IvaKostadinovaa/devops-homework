const path = require('path');
const express = require('express');
const { initDb, addVisit, checkDb } = require('./db');
const { version } = require('./package.json');
const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.static(path.join(__dirname, 'public')));

app.post('/api/visits', async (req, res) => {
    try {
        const count = await addVisit();
        res.json({ count });
    } catch (err) {
        console.error('Could not save the visit:', err.message);
        res.status(503).json({ error: 'Database is not available' });
    }
});

//checks if the app is alive
app.get('/healthz', (req, res) => {
    res.json({ status: 'ok', version });
});

//checks if the app can reach the database
app.get('/ready', async (req, res) => {
    try {
        await checkDb();
        res.json({ status: 'ready' });
    } catch (err) {
        res.status(503).json({ status: 'not ready' });
    }
});

app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server is running on port ${PORT}`);
});

initDb();
