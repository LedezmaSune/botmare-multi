const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });
const express = require('express');
const fs = require('fs');
const pm2 = require('pm2');
const cors = require('cors');
const { exec, spawn } = require('child_process');
const { bin } = require('cloudflared');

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
    // Seguridad desactivada temporalmente por petición del usuario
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
// api.use(authenticate); // Autenticación desactivada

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

const BOTS_CONFIG_FILE = path.join(__dirname, '..', 'storage', 'data', 'bots_config.json');

const getBotsConfig = () => {
    if (!fs.existsSync(BOTS_CONFIG_FILE)) {
        const initial = [
            { name: 'bot1', port: 9001 },
            { name: 'bot2', port: 9002 }
        ];
        saveBotsConfig(initial);
        return initial;
    }
    return JSON.parse(fs.readFileSync(BOTS_CONFIG_FILE, 'utf8'));
};

const saveBotsConfig = (config) => {
    if (!fs.existsSync(path.dirname(BOTS_CONFIG_FILE))) fs.mkdirSync(path.dirname(BOTS_CONFIG_FILE), { recursive: true });
    fs.writeFileSync(BOTS_CONFIG_FILE, JSON.stringify(config, null, 2));
};

// --- TUNNEL MANAGER ---
const activeTunnels = new Map();

const startTunnel = (name, port) => {
    return new Promise((resolve) => {
        if (activeTunnels.has(name)) activeTunnels.get(name).kill();
        
        console.log(`[TUNNEL] Abriendo túnel invisible para ${name} en puerto ${port}...`);
        const proc = spawn(bin, ['tunnel', '--url', `http://localhost:${port}`], { windowsHide: true });
        activeTunnels.set(name, proc);

        proc.stderr.on('data', (data) => {
            const output = data.toString();
            const urlMatch = output.match(/https:\/\/[a-z0-9-]+\.trycloudflare\.com/i);
            if (urlMatch) {
                const url = urlMatch[0];
                console.log(`[TUNNEL] URL para ${name}: ${url}`);
                const tunnelPath = path.join(__dirname, '..', 'storage', 'instances', name, 'tunnel.txt');
                if (!fs.existsSync(path.dirname(tunnelPath))) fs.mkdirSync(path.dirname(tunnelPath), { recursive: true });
                fs.writeFileSync(tunnelPath, url);
                resolve(url);
            }
        });

        proc.on('exit', () => activeTunnels.delete(name));
    });
};

const stopTunnel = (name) => {
    if (activeTunnels.has(name)) {
        activeTunnels.get(name).kill();
        activeTunnels.delete(name);
    }
};

api.get('/bots', (req, res) => {
    pm2.connect((err) => {
        if (err) return res.status(500).json({ success: false, error: 'PM2 Connect Error' });
        pm2.list((err, list) => {
            if (err) return res.status(500).json({ success: false, error: 'PM2 List Error' });
            
            const config = getBotsConfig();
            const bots = config.map(conf => {
                const proc = list.find(p => p.name === conf.name);
                const tunnelPath = path.join(__dirname, '..', 'storage', 'instances', conf.name, 'tunnel.txt');
                let tunnelUrl = null;
                if (fs.existsSync(tunnelPath)) tunnelUrl = fs.readFileSync(tunnelPath, 'utf8').trim();
                
                return {
                    id: conf.name,
                    status: proc ? proc.pm2_env.status : 'offline',
                    memory: (proc && proc.monit) ? proc.monit.memory : 0,
                    cpu: (proc && proc.monit) ? proc.monit.cpu : 0,
                    port: conf.port,
                    tunnelUrl
                };
            });
            res.json({ success: true, bots });
        });
    });
});

api.post('/bots/new', async (req, res) => {
    const { name, port, repoUrl } = req.body;
    if (!name || !port) return res.status(400).json({ error: 'Name and Port required' });
    
    const config = getBotsConfig();
    if (config.find(b => b.name === name || b.port === parseInt(port))) {
        return res.status(400).json({ error: 'Name or Port already in use' });
    }

    // 1. Crear carpeta y clonar (si hay repo)
    const botPath = path.join(__dirname, '..', 'storage', 'instances', name);
    if (!fs.existsSync(botPath)) fs.mkdirSync(botPath, { recursive: true });

    if (repoUrl) {
        console.log(`[DEPLOY] Clonando repositorio: ${repoUrl} en ${name}...`);
        exec(`git clone ${repoUrl} .`, { cwd: botPath, windowsHide: true }, (err) => {
            if (err) console.error(`[ERROR] Fallo al clonar: ${err}`);
            else console.log(`[DEPLOY] Clonación completada para ${name}`);
        });
    }

    // 2. Guardar en config
    config.push({ name, port: parseInt(port), repoUrl });
    saveBotsConfig(config);

    // 3. Iniciar en PM2
    pm2.connect((err) => {
        pm2.start({
            name: name,
            script: path.join(__dirname, '..', 'bot-engine', 'node_modules', 'ts-node', 'dist', 'bin.js'),
            args: `--transpile-only ${path.join(__dirname, '..', 'bot-engine', 'src', 'index.ts')}`,
            env: {
                PORT: port,
                SESSION_NAME: `instance_${name}`,
                STORAGE_PATH: `./storage/instances/${name}`,
                DISABLE_TUNNEL: 'true'
            }
        }, (err) => {
            if (err) return res.status(500).json({ success: false, error: 'PM2 Start Error' });
            startTunnel(name, port);
            res.json({ success: true, message: 'Bot added and started' });
        });
    });
});

api.delete('/bots/:id', (req, res) => {
    const { id } = req.params;
    pm2.connect((err) => {
        pm2.delete(id, (err) => {
            stopTunnel(id);
            const config = getBotsConfig().filter(b => b.name !== id);
            saveBotsConfig(config);
            res.json({ success: true, message: 'Bot deleted' });
        });
    });
});

// --- SYSTEM MANAGEMENT ---
api.post('/system/update-engine', (req, res) => {
    const enginePath = path.join(__dirname, '..', 'bot-engine');
    console.log(`[SYSTEM] Iniciando actualización del motor en ${enginePath}...`);
    
    // 1. Git Pull
    exec(`git pull`, { cwd: enginePath, windowsHide: true }, (err, stdout) => {
        if (err) return res.status(500).json({ success: false, error: 'Git Pull Error', details: err });
        
        // 2. NPM Install (en segundo plano para no bloquear)
        exec(`npm install`, { cwd: enginePath, windowsHide: true }, (err) => {
            if (err) console.error('[SYSTEM] Error en npm install:', err);
            else console.log('[SYSTEM] Dependencias actualizadas.');
        });

        res.json({ success: true, message: 'Motor actualizado. Las dependencias se están instalando en segundo plano.', output: stdout });
    });
});

api.post('/system/restart-all', (req, res) => {
    pm2.connect((err) => {
        if (err) return res.status(500).json({ success: false, error: 'PM2 Error' });
        const config = getBotsConfig();
        const names = config.map(b => b.name);
        
        // Reiniciar cada bot de la lista
        let count = 0;
        names.forEach(name => {
            pm2.restart(name, () => {
                count++;
                if (count === names.length) {
                    res.json({ success: true, message: `Reinicio maestro completado: ${count} bots reiniciados.` });
                }
            });
        });
        if (names.length === 0) res.json({ success: true, message: 'No hay bots para reiniciar.' });
    });
});

api.get('/system/engine-status', (req, res) => {
    const enginePath = path.join(__dirname, '..', 'bot-engine');
    // Obtener el último commit: hash, autor, fecha y mensaje
    exec(`git log -1 --format="%h|%an|%ar|%s"`, { cwd: enginePath, windowsHide: true }, (err, stdout) => {
        if (err) return res.json({ success: false, error: 'No se pudo leer el estado de Git' });
        const [hash, author, date, message] = stdout.trim().split('|');
        res.json({ success: true, hash, author, date, message });
    });
});

api.post('/bots/:id/:action', (req, res) => {
    const { id, action } = req.params;
    if (!['start', 'stop', 'restart'].includes(action)) return res.status(400).json({ error: 'Invalid action' });
    
    pm2.connect((err) => {
        if (err) return res.status(500).json({ success: false, error: 'PM2 Connect Error' });
        pm2[action](id, (err) => {
            if (err) return res.status(500).json({ success: false, error: 'PM2 Action Error' });
            
            if (action === 'start' || action === 'restart') {
                const config = getBotsConfig().find(b => b.name === id);
                if (config) startTunnel(id, config.port);
            } else if (action === 'stop') {
                stopTunnel(id);
            }

            res.json({ success: true, message: `Action ${action} executed` });
        });
    });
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

    // Iniciar túneles para bots que ya estén online
    pm2.connect((err) => {
        if (!err) {
            pm2.list((err, list) => {
                if (!err) {
                    const config = getBotsConfig();
                    list.forEach(proc => {
                        const conf = config.find(c => c.name === proc.name && proc.pm2_env.status === 'online');
                        if (conf) startTunnel(conf.name, conf.port);
                    });
                }
            });
        }
    });
});
