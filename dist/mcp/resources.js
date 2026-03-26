import { suiteCrmClient } from '../suitecrm/client.js';
export async function readResource(uri) {
    const path = uri.replace(/^suitecrm:\/\//, '');
    // suitecrm://modules
    if (path === 'modules' || path === 'modules/') {
        const modules = await suiteCrmClient.getModules();
        return {
            contents: [{
                    uri,
                    mimeType: 'application/json',
                    text: JSON.stringify(modules, null, 2)
                }]
        };
    }
    // suitecrm://modules/{moduleName}
    const moduleMatch = path.match(/^modules\/([^\/]+)$/);
    if (moduleMatch) {
        const moduleName = moduleMatch[1];
        const modules = await suiteCrmClient.getModules();
        const moduleInfo = modules.find(m => m.moduleName === moduleName);
        if (!moduleInfo)
            throw new Error(`Module ${moduleName} not found`);
        return {
            contents: [{
                    uri,
                    mimeType: 'application/json',
                    text: JSON.stringify(moduleInfo, null, 2)
                }]
        };
    }
    // suitecrm://modules/{moduleName}/fields
    const fieldsMatch = path.match(/^modules\/([^\/]+)\/fields$/);
    if (fieldsMatch) {
        const moduleName = fieldsMatch[1];
        const fields = await suiteCrmClient.getModuleFields(moduleName);
        return {
            contents: [{
                    uri,
                    mimeType: 'application/json',
                    text: JSON.stringify(fields, null, 2)
                }]
        };
    }
    // suitecrm://modules/{moduleName}/summary
    const summaryMatch = path.match(/^modules\/([^\/]+)\/summary$/);
    if (summaryMatch) {
        const moduleName = summaryMatch[1];
        const fields = await suiteCrmClient.getModuleFields(moduleName);
        const summary = `Summary of module ${moduleName}:
------------------------------
Fields count: ${fields.length}
Key fields: ${fields.filter(f => f.required).map(f => f.fieldName).join(', ')} (Required)
Relationships count: ${fields.filter(f => f.isRelationship).length}
------------------------------`;
        return {
            contents: [{
                    uri,
                    mimeType: 'text/plain',
                    text: summary
                }]
        };
    }
    throw new Error(`Unknown resource: ${uri}`);
}
//# sourceMappingURL=resources.js.map