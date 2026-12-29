const count = document.getElementById('count');
const message = document.getElementById('message');
const appStatus = document.getElementById('app-status');
const dbStatus = document.getElementById('db-status');
const version = document.getElementById('version');

//adds a visit and shows the new count
async function addVisit() {
    try {
        const response = await fetch('/api/visits', { method: 'POST' });
        if (!response.ok) {
            throw new Error('Visit was not saved');
        }
        const data = await response.json();
        count.textContent = Number(data.count).toLocaleString('en-US');
        message.textContent = 'Each refresh adds one visit.';
    } catch (err) {
        count.textContent = '-';
        message.textContent = 'The visit was not saved. Check the database and refresh.';
    }
}

function setStatus(element, text, color) {
    element.textContent = text;
    element.className = color;
}

//shows if the app is alive and its version
async function showAppStatus() {
    try {
        const response = await fetch('/healthz');
        if (!response.ok) {
            throw new Error('Application is not healthy');
        }
        const data = await response.json();
        setStatus(appStatus, 'healthy', 'green');
        version.textContent = data.version;
    } catch (err) {
        setStatus(appStatus, 'not available', 'red');
    }
}

//shows if the database is connected
async function showDbStatus() {
    try {
        const response = await fetch('/ready');
        if (response.ok) {
            setStatus(dbStatus, 'connected', 'green');
        } else {
            setStatus(dbStatus, 'not connected', 'red');
        }
    } catch (err) {
        setStatus(dbStatus, 'unknown', 'gray');
    }
}

document.getElementById('refresh').addEventListener('click', () => location.reload());

addVisit();
showAppStatus();
showDbStatus();
