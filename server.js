const express = require('express');
const Database = require('better-sqlite3');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const db = new Database('ais_data.db');

function isValidPosition(lat, lon, speed) {
    return (
        lat >= -90 && lat <= 90 &&
        lon >= -180 && lon <= 180 &&
        speed >= 0 && speed <= 50
    );
}

function parseTimestamp(ts) {
    const clean = ts.replace(' UTC', '');
    const [datePart, timePart] = clean.split(' ');
    const [day, month, year] = datePart.split('-');
    return new Date(`${year}-${month}-${day}T${timePart}Z`);
}

app.get('/api/ships', (req, res) => {
    const ships = db.prepare(`
        SELECT mmsi, lat, lon, speed, course, heading, status, timestamp
        FROM vessels
        WHERE id IN (
            SELECT MAX(id) FROM vessels GROUP BY mmsi
        )
    `).all();
    const clean = ships.filter(s => isValidPosition(s.lat, s.lon, s.speed));
    res.json(clean);
});

app.get('/api/ships/:mmsi/history', (req, res) => {
    const history = db.prepare(`
        SELECT * FROM vessels 
        WHERE mmsi = ? 
        ORDER BY timestamp ASC
    `).all(req.params.mmsi);
    const clean = history.filter(s => isValidPosition(s.lat, s.lon, s.speed));
    res.json(clean);
});

app.get('/api/alerts', (req, res) => {
    const ships = db.prepare(`
        SELECT mmsi, MAX(timestamp) as last_seen, lat, lon
        FROM vessels
        GROUP BY mmsi
    `).all();

    const latest = db.prepare(`
        SELECT MAX(timestamp) as max_time FROM vessels
    `).get();

    const latestTime = parseTimestamp(latest.max_time);

    const alerts = ships.filter(ship => {
        if (!isValidPosition(ship.lat, ship.lon, 0)) return false;
        const lastSeen = parseTimestamp(ship.last_seen);
        const diffMin = (latestTime - lastSeen) / 1000 / 60;
        return diffMin > 10;
    }).map(ship => {
        const diffMin = Math.round((latestTime - parseTimestamp(ship.last_seen)) / 1000 / 60);
        return {
            mmsi: ship.mmsi,
            last_seen: ship.last_seen,
            lat: ship.lat,
            lon: ship.lon,
            signal_gap_minutes: diffMin,
            alert: 'Dark Vessel - Signal Lost'
        };
    });

    res.json(alerts);
});
// ship trail - all positions
app.get('/api/ships/:mmsi/trail', (req, res) => {
    const trail = db.prepare(`
        SELECT lat, lon, timestamp, speed
        FROM vessels
        WHERE mmsi = ?
        AND lat >= -90 AND lat <= 90
        AND lon >= -180 AND lon <= 180
        ORDER BY timestamp ASC
    `).all(req.params.mmsi);
    res.json(trail);
});
app.listen(4000, () => {
    console.log('Server running on http://localhost:4000');
});