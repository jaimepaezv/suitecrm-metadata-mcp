import { z } from 'zod';
export declare const ListModulesSchema: z.ZodObject<{
    forceRefresh: z.ZodDefault<z.ZodOptional<z.ZodBoolean>>;
}, z.core.$strip>;
export declare const GetModuleFieldsSchema: z.ZodObject<{
    moduleName: z.ZodString;
    forceRefresh: z.ZodDefault<z.ZodOptional<z.ZodBoolean>>;
    includeRaw: z.ZodDefault<z.ZodOptional<z.ZodBoolean>>;
}, z.core.$strip>;
export declare const GetModuleMetadataBundleSchema: z.ZodObject<{
    moduleName: z.ZodString;
    forceRefresh: z.ZodDefault<z.ZodOptional<z.ZodBoolean>>;
    includeRaw: z.ZodDefault<z.ZodOptional<z.ZodBoolean>>;
}, z.core.$strip>;
export declare const FindFieldsSchema: z.ZodObject<{
    moduleName: z.ZodString;
    query: z.ZodString;
    forceRefresh: z.ZodDefault<z.ZodOptional<z.ZodBoolean>>;
}, z.core.$strip>;
export declare const GetFieldOptionsSchema: z.ZodObject<{
    moduleName: z.ZodString;
    fieldName: z.ZodString;
    forceRefresh: z.ZodDefault<z.ZodOptional<z.ZodBoolean>>;
}, z.core.$strip>;
export declare const HealthcheckSchema: z.ZodObject<{
    verbose: z.ZodDefault<z.ZodOptional<z.ZodBoolean>>;
}, z.core.$strip>;
export declare const ClearCacheSchema: z.ZodObject<{
    moduleName: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
