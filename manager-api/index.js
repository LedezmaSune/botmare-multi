require('dotenv').config({ path: '../.env' });
const express = require('express');
const { exec } = require('child_process');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 9000;
const MASTER_API_KEY = process.env.MASTER_API_KEY;

/**
 * SECURITY MIDDLEWARE
 * Protege todas las rutas bajo /api. Sin la Master Key, el servidor devuelve 401.
 */
const authenticate = (req, res, next) => {
    const apiKey = req.headers['x-api-key'];
    if (!apiKey || apiKey !== MASTER_API_KEY) {
        console.warn(`[SECURITY] Intento de acceso no autorizado desde: ${req.ip}`);
        return res.status(401).json({ success: false, error: 'Unauthorized: Invalid API Key' });
    }
    next();
};

/**
 * INPUT SANITIZATION
 * Previene inyección de comandos al limpiar caracteres especiales de los nombres de bots y URLs.
 */
const sanitize = (str) => {
    if (!str) return '';
    return str.replace(/[^a-zA-Z0-9\-\.\_\/\:\@]/g, '');
};

const runPm2Command = (command) => {
    return new Promise((resolve, reject) => {
        exec(`npx pm2 ${command}`, (error, stdout, stderr) => {
            if (error) return reject({ error, stderr });
            resolve(stdout);
        });
    });
};

// Persistencia de Usuarios Administrativos
const USERS_FILE = path.join(__dirname, '..', 'storage', 'data', 'users.json');

const getUsers = () => {
    if (!fs.existsSync(USERS_FILE)) return [{ username: 'admin', password: 'admin123', role: 'master' }];
    return JSON.parse(fs.readFileSync(USERS_FILE, 'utf8'));
};

const saveUsers = (users) => {
    if (!fs.existsSync(path.dirname(USERS_FILE))) fs.mkdirSync(path.dirname(USERS_FILE), { recursive: true });
    fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2));
};

// --- API ROUTES (PROTECTED) ---
const api = express.Router();
api.use(authenticate);

api.get('/users', (req, res) => {
    res.json({ success: true, users: getUsers() });
});

api.post('/users', (req, res) => {
    const { username, password, role = 'user' } = req.body;
    if (!username || !password) return res.status(400).json({ success: false, error: 'Username/Pass required' });
    const users = getUsers();
    if (users.find(u => u.username === username)) return res.status(400).json({ success: false, error: 'Exists' });
    users.push({ username, password, role });
    saveUsers(users);
    res.json({ success: true, message: 'User created' });
});

api.delete('/users/:username', (req, res) => {
    let users = getUsers();
    users = users.filter(u => u.username !== req.params.username);
    saveUsers(users);
    res.json({ success: true, message: 'User deleted' });
});

api.get('/bots', async (req, res) => {
    try {
        const stdout = await runPm2Command(`jlist`);
        const processes = JSON.parse(stdout);
        const bots = processes.map(proc => {
            const botName = proc.name;
            const tunnelPath = path.join(__dirname, '..', 'storage', 'instances', botName, 'tunnel.txt');
            let tunnelUrl = null;
            if (fs.existsSync(tunnelPath)) tunnelUrl = fs.readFileSync(tunnelPath, 'utf8').trim();
            
            return {
                id: botName,
                status: proc.pm2_env.status,
                memory: proc.monit ? proc.monit.memory : 0,
                cpu: proc.monit ? proc.monit.cpu : 0,
                port: proc.pm2_env.PORT,
                tunnelUrl
            };
        });
        res.json({ success: true, bots });
    } catch (err) {
        res.status(500).json({ success: false, error: 'PM2 Error' });
    }
});

api.post('/bots/:id/:action', async (req, res) => {
    const { id, action } = req.params;
    if (!['start', 'stop', 'restart'].includes(action)) return res.status(400).json({ error: 'Invalid action' });
    try {
        await runPm2Command(`${action} ${sanitize(id)}`);
        res.json({ success: true, message: `Action ${action} executed` });
    } catch (err) {
        res.status(500).json({ success: false, error: 'Exec Error' });
    }
});

app.use('/api', api);

// --- ADMIN ONE SERVING (SOLE INTERFACE) ---
const adminOnePath = path.join(__dirname, 'admin-one');
if (fs.existsSync(adminOnePath)) {
    // Serve Admin One files
    app.use('/', express.static(adminOnePath));
    
    // Redirect common admin paths to root
    app.get(['/admin', '/master', '/admin-one'], (req, res) => res.redirect('/'));

    // Catch-all for SPA routing (if needed)
    app.get('*', (req, res, next) => {
        if (req.path.startsWith('/api')) return next();
        res.sendFile(path.join(adminOnePath, 'index.html'));
    });
} else {
    app.get('/', (req, res) => res.send('Admin One not found. Please check folder structure.'));
}

app.listen(PORT, () => {
    console.log(`\n[ADMIN-ONE] Puerto 9000 Activado y Protegido.`);
    console.log(`[SECURITY] Master API Key activa para todas las peticiones de datos.\n`);
});
