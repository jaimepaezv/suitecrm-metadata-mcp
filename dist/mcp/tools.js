import { suiteCrmClient } from '../suitecrm/client.js';
import { metadataCache } from '../core/cache.js';
import { ListModulesSchema, GetModuleFieldsSchema, GetModuleMetadataBundleSchema, FindFieldsSchema, GetFieldOptionsSchema, HealthcheckSchema, ClearCacheSchema } from './schemas.js';
import { env } from '../config/env.js';
export async function listModulesTool(args) {
    const { forceRefresh } = ListModulesSchema.parse(args);
    const start = Date.now();
    const modules = await suiteCrmClient.getModules(forceRefresh);
    const cacheHit = metadataCache.get('modules')?.isHit ?? false;
    return {
        content: [{
                type: 'text',
                text: JSON.stringify({
                    modules,
                    count: modules.length,
                    timestamp: new Date().toISOString(),
                    cache: { hit: cacheHit, duration: Date.now() - start }
                }, null, 2)
            }]
    };
}
export async function getModuleFieldsTool(args) {
    const { moduleName, forceRefresh, includeRaw } = GetModuleFieldsSchema.parse(args);
    const start = Date.now();
    const fields = await suiteCrmClient.getModuleFields(moduleName, forceRefresh);
    const cacheHit = metadataCache.get(`fields:${moduleName}`)?.isHit ?? false;
    const resultFields = includeRaw ? fields : fields.map(({ raw, ...rest }) => rest);
    return {
        content: [{
                type: 'text',
                text: JSON.stringify({
                    module: moduleName,
                    fields: resultFields,
                    count: fields.length,
                    timestamp: new Date().toISOString(),
                    cache: { hit: cacheHit, duration: Date.now() - start }
                }, null, 2)
            }]
    };
}
export async function getModuleMetadataBundleTool(args) {
    const { moduleName, forceRefresh, includeRaw } = GetModuleMetadataBundleSchema.parse(args);
    const start = Date.now();
    const [modules, fields] = await Promise.all([
        suiteCrmClient.getModules(forceRefresh),
        suiteCrmClient.getModuleFields(moduleName, forceRefresh)
    ]);
    const moduleInfo = modules.find(m => m.moduleName === moduleName);
    const resultFields = includeRaw ? fields : fields.map(({ raw, ...rest }) => rest);
    // Generate a readable summary for LLM
    const summary = `Module: ${moduleName}
Total Fields: ${fields.length}
Key Fields: ${fields.slice(0, 10).map(f => f.fieldName).join(', ')}...
Relationships: ${fields.filter(f => f.isRelationship).length}
Required: ${fields.filter(f => f.required).length}`;
    return {
        content: [{
                type: 'text',
                text: JSON.stringify({
                    summary,
                    module: moduleInfo,
                    fields: resultFields,
                    timestamp: new Date().toISOString(),
                    cache: { duration: Date.now() - start }
                }, null, 2)
            }]
    };
}
export async function findFieldsTool(args) {
    const { moduleName, query, forceRefresh } = FindFieldsSchema.parse(args);
    const fields = await suiteCrmClient.getModuleFields(moduleName, forceRefresh);
    const searchLower = query.toLowerCase();
    const found = fields.filter(f => f.fieldName.toLowerCase().includes(searchLower) ||
        (f.label && f.label.toLowerCase().includes(searchLower)) ||
        (f.helpText && f.helpText.toLowerCase().includes(searchLower)));
    return {
        content: [{
                type: 'text',
                text: JSON.stringify({
                    module: moduleName,
                    query,
                    count: found.length,
                    results: found.map(({ raw, ...rest }) => rest),
                    timestamp: new Date().toISOString()
                }, null, 2)
            }]
    };
}
export async function getFieldOptionsTool(args) {
    const { moduleName, fieldName, forceRefresh } = GetFieldOptionsSchema.parse(args);
    const fields = await suiteCrmClient.getModuleFields(moduleName, forceRefresh);
    const field = fields.find(f => f.fieldName === fieldName);
    if (!field) {
        throw new Error(`Field '${fieldName}' not found in module '${moduleName}'`);
    }
    if (!field.options) {
        return {
            content: [{
                    type: 'text',
                    text: `Field '${fieldName}' does not have fixed options.`
                }]
        };
    }
    return {
        content: [{
                type: 'text',
                text: JSON.stringify({
                    module: moduleName,
                    field: fieldName,
                    options: field.options,
                    timestamp: new Date().toISOString()
                }, null, 2)
            }]
    };
}
export async function healthcheckTool(args) {
    const { verbose } = HealthcheckSchema.parse(args);
    const health = await suiteCrmClient.healthcheck();
    const result = {
        connectivity: health.status,
        timestamp: new Date().toISOString(),
    };
    if (verbose) {
        result.latency = health.latency;
        result.config = {
            baseUrl: env.SUITECRM_BASE_URL,
            logLevel: env.LOG_LEVEL,
            cacheTtl: env.SUITECRM_CACHE_TTL_MS
        };
    }
    return {
        content: [{
                type: 'text',
                text: JSON.stringify(result, null, 2)
            }]
    };
}
export async function clearCacheTool(args) {
    const { moduleName } = ClearCacheSchema.parse(args);
    if (moduleName) {
        metadataCache.delete(`fields:${moduleName}`);
    }
    else {
        metadataCache.clear();
    }
    return {
        content: [{
                type: 'text',
                text: moduleName ? `Cache cleared for module ${moduleName}` : 'All metadata cache cleared'
            }]
    };
}
//# sourceMappingURL=tools.js.map