import { z } from 'zod';
export const ListModulesSchema = z.object({
    forceRefresh: z.boolean().optional().default(false),
});
export const GetModuleFieldsSchema = z.object({
    moduleName: z.string(),
    forceRefresh: z.boolean().optional().default(false),
    includeRaw: z.boolean().optional().default(false),
});
export const GetModuleMetadataBundleSchema = z.object({
    moduleName: z.string(),
    forceRefresh: z.boolean().optional().default(false),
    includeRaw: z.boolean().optional().default(false),
});
export const FindFieldsSchema = z.object({
    moduleName: z.string(),
    query: z.string(),
    forceRefresh: z.boolean().optional().default(false),
});
export const GetFieldOptionsSchema = z.object({
    moduleName: z.string(),
    fieldName: z.string(),
    forceRefresh: z.boolean().optional().default(false),
});
export const HealthcheckSchema = z.object({
    verbose: z.boolean().optional().default(false),
});
export const ClearCacheSchema = z.object({
    moduleName: z.string().optional(),
});
//# sourceMappingURL=schemas.js.map