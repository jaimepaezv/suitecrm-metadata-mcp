import { z } from 'zod';
export declare const envSchema: z.ZodObject<{
    SUITECRM_BASE_URL: z.ZodString;
    SUITECRM_CLIENT_ID: z.ZodString;
    SUITECRM_CLIENT_SECRET: z.ZodString;
    SUITECRM_USERNAME: z.ZodOptional<z.ZodString>;
    SUITECRM_PASSWORD: z.ZodOptional<z.ZodString>;
    SUITECRM_TIMEOUT_MS: z.ZodDefault<z.ZodCoercedNumber<unknown>>;
    SUITECRM_CACHE_TTL_MS: z.ZodDefault<z.ZodCoercedNumber<unknown>>;
    LOG_LEVEL: z.ZodDefault<z.ZodEnum<{
        error: "error";
        debug: "debug";
        info: "info";
        warn: "warn";
    }>>;
    MCP_TRANSPORT: z.ZodDefault<z.ZodEnum<{
        stdio: "stdio";
        http: "http";
    }>>;
    MCP_PORT: z.ZodDefault<z.ZodCoercedNumber<unknown>>;
}, z.core.$strip>;
export type Env = z.infer<typeof envSchema>;
export declare const env: {
    SUITECRM_BASE_URL: string;
    SUITECRM_CLIENT_ID: string;
    SUITECRM_CLIENT_SECRET: string;
    SUITECRM_TIMEOUT_MS: number;
    SUITECRM_CACHE_TTL_MS: number;
    LOG_LEVEL: "error" | "debug" | "info" | "warn";
    MCP_TRANSPORT: "stdio" | "http";
    MCP_PORT: number;
    SUITECRM_USERNAME?: string | undefined;
    SUITECRM_PASSWORD?: string | undefined;
};
