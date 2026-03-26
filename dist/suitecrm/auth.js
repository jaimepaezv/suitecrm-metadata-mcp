import axios from 'axios';
import { env } from '../config/env.js';
import { logger } from '../core/logger.js';
import { AuthenticationError, SuiteCrmApiError, UpstreamTimeoutError } from '../core/errors.js';
export class SuiteCrmAuth {
    accessToken = null;
    expiresAt = null;
    baseUrl;
    constructor(baseUrl) {
        // Defensively remove trailing slashes from the configured base URL
        this.baseUrl = baseUrl.replace(/\/+$/, '');
    }
    clearToken() {
        this.accessToken = null;
        this.expiresAt = null;
    }
    async getAccessToken() {
        if (this.accessToken && this.expiresAt && Date.now() < this.expiresAt) {
            return this.accessToken;
        }
        try {
            logger.info('Requesting new SuiteCRM access token...');
            const response = await axios.post(`${this.baseUrl}/Api/access_token`, this.getRequestBody(), {
                headers: { 'Content-Type': 'application/json' },
                timeout: env.SUITECRM_TIMEOUT_MS,
            });
            this.accessToken = response.data.access_token;
            // Expires in is in seconds, buffer 1 minute for safety
            this.expiresAt = Date.now() + (response.data.expires_in - 60) * 1000;
            logger.info('Access token obtained successfully');
            return this.accessToken;
        }
        catch (error) {
            if (axios.isAxiosError(error)) {
                if (error.code === 'ECONNABORTED') {
                    throw new UpstreamTimeoutError('Timeout while requesting access token');
                }
                if (error.response?.status === 401) {
                    throw new AuthenticationError('Invalid credentials or unauthorized', error.response.data);
                }
                throw new SuiteCrmApiError(`Failed to authenticate: ${error.message}`, error.response?.status, error.response?.data);
            }
            throw new AuthenticationError(`Unexpected authentication error: ${error.message}`);
        }
    }
    getRequestBody() {
        // If username/password provided, use password grant, otherwise client credentials
        if (env.SUITECRM_USERNAME && env.SUITECRM_PASSWORD) {
            return {
                grant_type: 'password',
                client_id: env.SUITECRM_CLIENT_ID,
                client_secret: env.SUITECRM_CLIENT_SECRET,
                username: env.SUITECRM_USERNAME,
                password: env.SUITECRM_PASSWORD,
                scope: '',
            };
        }
        return {
            grant_type: 'client_credentials',
            client_id: env.SUITECRM_CLIENT_ID,
            client_secret: env.SUITECRM_CLIENT_SECRET,
            scope: '',
        };
    }
}
//# sourceMappingURL=auth.js.map