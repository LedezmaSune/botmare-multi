require('dotenv').config();
const fs = require('fs');
const path = require('path');

/**
 * Initializes and starts a bot instance.
 * @param {Object} config - Configuration object (optional, defaults to process.env)
 */
function startBot(config = {}) {
    const port = process.env.PORT || config.port;
    const sessionName = process.env.SESSION_NAME || config.sessionName;

    if (!sessionName) {
        throw new Error('SESSION_NAME is required to start a bot instance. Please provide it in the environment variables.');
    }

    if (!port) {
        throw new Error('PORT is required. Please provide it in the environment variables.');
    }

    // Isolate storage per instance
    const instanceDir = path.resolve(process.cwd(), `instances/${sessionName}`);
    const sessionsDir = path.join(instanceDir, 'sessions');
    const dataDir = path.join(instanceDir, 'data');
    const logDir = path.resolve(process.cwd(), 'logs');
    const logFile = path.join(logDir, `${sessionName}.log`);

    // Ensure directories exist
    fs.mkdirSync(sessionsDir, { recursive: true });
    fs.mkdirSync(dataDir, { recursive: true });
    fs.mkdirSync(logDir, { recursive: true });

    // Custom logger that writes to the instance's specific log file
    const log = (message) => {
        const timestamp = new Date().toISOString();
        const logEntry = `[${timestamp}] [${sessionName}] ${message}\n`;
        fs.appendFileSync(logFile, logEntry);
        console.log(logEntry.trim());
    };

    log(`Initializing bot instance...`);
    log(`Assigned PORT: ${port}`);
    log(`Sessions Directory: ${sessionsDir}`);
    log(`Data Directory: ${dataDir}`);
    log(`Log File: ${logFile}`);

    // Simulated Bot Logic (e.g., WhatsApp connection, etc.)
    // Note: No global variables are used. All state should be kept within this scope or isolated storage.
    
    // e.g., const bot = new BotClient({ sessionPath: sessionsDir, dataPath: dataDir });
    // bot.start();

    log(`Bot started successfully and listening/operating on port ${port}.`);

    // Return bot controls
    return {
        sessionName,
        port,
        stop: () => {
            log(`Bot instance stopped.`);
            // Perform cleanup here
        }
    };
}

module.exports = { startBot };

// Auto-start if executed directly (e.g., via PM2 or node command)
if (require.main === module) {
    try {
        startBot();
        
        // Keep the process alive for demonstration purposes
        setInterval(() => {}, 1000 * 60 * 60);
    } catch (error) {
        console.error(`Failed to start bot: ${error.message}`);
        process.exit(1);
    }
}
