import { z } from 'zod';
import dotenv from 'dotenv';
import path from 'path';

// Load .env from the root
dotenv.config();

export const envSchema = z.object({
  SUITECRM_BASE_URL: z.string().url('SUITECRM_BASE_URL must be a valid URL'),
  SUITECRM_CLIENT_ID: z.string().min(1, 'SUITECRM_CLIENT_ID is required'),
  SUITECRM_CLIENT_SECRET: z.string().min(1, 'SUITECRM_CLIENT_SECRET is required'),
  SUITECRM_USERNAME: z.string().optional(),
  SUITECRM_PASSWORD: z.string().optional(),
  SUITECRM_TIMEOUT_MS: z.coerce.number().default(30000),
  SUITECRM_CACHE_TTL_MS: z.coerce.number().default(3600000),
  LOG_LEVEL: z.enum(['debug', 'info', 'warn', 'error']).default('info'),
  MCP_TRANSPORT: z.enum(['stdio', 'http']).default('stdio'),
  MCP_PORT: z.coerce.number().default(3000),
});

export type Env = z.infer<typeof envSchema>;

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('❌ Configuration error: Invalid environment variables');
  console.error(parsed.error.flatten().fieldErrors);
  process.exit(1);
}

export const env = parsed.data;
