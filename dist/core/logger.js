import winston from 'winston';
import { env } from '../config/env.js';
const redactSecrets = winston.format((info) => {
    const secrets = [
        env.SUITECRM_CLIENT_SECRET,
        env.SUITECRM_PASSWORD,
        process.env.SUITECRM_ACCESS_TOKEN, // In case we ever log it
    ].filter(Boolean);
    let result = JSON.stringify(info);
    secrets.forEach((secret) => {
        if (secret) {
            result = result.replace(new RegExp(secret, 'g'), '[REDACTED]');
        }
    });
    return JSON.parse(result);
});
export const logger = winston.createLogger({
    level: env.LOG_LEVEL || 'info',
    format: winston.format.combine(winston.format.timestamp(), redactSecrets(), winston.format.json()),
    transports: [
        new winston.transports.Console({
            stderrLevels: ['error', 'warn'], // Send these to stderr so they don't interfere with stdout in stdio MCP
        }),
    ],
});
//# sourceMappingURL=logger.js.map