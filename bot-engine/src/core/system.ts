import { execSync } from 'child_process';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';

export class SystemUtils {
    // Helper to get the base path for storage
    static getStoragePath(subDir: string = ''): string {
        // PRIORIDAD: 1. Variable de entorno (PM2) | 2. Default storage
        const root = process.env.STORAGE_PATH || path.join(process.cwd(), 'storage', 'instances', 'default');
        const fullPath = path.isAbsolute(root) ? path.join(root, subDir) : path.resolve(process.cwd(), root, subDir);
        return fullPath;
    }

    static checkDependencies() {
        console.log("[Phase 0] Skipping slow dependency check...");
    }

    static validateEnv() {
        console.log("[Phase 0] Validating Environment...");
        if (!fs.existsSync(path.resolve('.env'))) {
            console.warn("[Phase 0] Warning: .env file not found.");
        }
    }

    static ensureDirs() {
        // Now everything is relative to STORAGE_PATH
        const dirs = [
            this.getStoragePath('data'),
            this.getStoragePath('auth_info_baileys'),
            this.getStoragePath('backups'),
            this.getStoragePath('instances')
        ];
        
        dirs.forEach(dir => {
            if (!fs.existsSync(dir)) {
                fs.mkdirSync(dir, { recursive: true });
                console.log(`[Phase 0] Created missing directory: ${dir}`);
            }
        });
    }
}
