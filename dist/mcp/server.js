import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { CallToolRequestSchema, ListToolsRequestSchema, ListResourcesRequestSchema, ReadResourceRequestSchema, ListPromptsRequestSchema, GetPromptRequestSchema, } from '@modelcontextprotocol/sdk/types.js';
import { logger } from '../core/logger.js';
import { listModulesTool, getModuleFieldsTool, getModuleMetadataBundleTool, findFieldsTool, getFieldOptionsTool, healthcheckTool, clearCacheTool } from './tools.js';
import { readResource } from './resources.js';
import { PROMPTS, getPrompt } from './prompts.js';
export class SuiteCrmMcpServer {
    server;
    constructor() {
        this.server = new Server({
            name: 'suitecrm-metadata-mcp',
            version: '1.0.0',
        }, {
            capabilities: {
                resources: {},
                tools: {},
                prompts: {},
            },
        });
        this.setupHandlers();
        this.setupErrorHandling();
    }
    setupHandlers() {
        // --- TOOLS ---
        this.server.setRequestHandler(ListToolsRequestSchema, async () => ({
            tools: [
                {
                    name: 'suitecrm_list_modules',
                    description: 'List all available modules in SuiteCRM',
                    inputSchema: {
                        type: 'object',
                        properties: {
                            forceRefresh: { type: 'boolean', description: 'Force bypass cache' }
                        }
                    }
                },
                {
                    name: 'suitecrm_get_module_fields',
                    description: 'Get normalized field metadata for a specific module',
                    inputSchema: {
                        type: 'object',
                        properties: {
                            moduleName: { type: 'string' },
                            forceRefresh: { type: 'boolean' },
                            includeRaw: { type: 'boolean' }
                        },
                        required: ['moduleName']
                    }
                },
                {
                    name: 'suitecrm_get_module_metadata_bundle',
                    description: 'Get a full bundle of module and field metadata with a summary for LLM',
                    inputSchema: {
                        type: 'object',
                        properties: {
                            moduleName: { type: 'string' },
                            forceRefresh: { type: 'boolean' },
                            includeRaw: { type: 'boolean' }
                        },
                        required: ['moduleName']
                    }
                },
                {
                    name: 'suitecrm_find_fields',
                    description: 'Search for fields within a module by name or label',
                    inputSchema: {
                        type: 'object',
                        properties: {
                            moduleName: { type: 'string' },
                            query: { type: 'string' },
                            forceRefresh: { type: 'boolean' }
                        },
                        required: ['moduleName', 'query']
                    }
                },
                {
                    name: 'suitecrm_get_field_options',
                    description: 'Get available options (enums) for a specific field',
                    inputSchema: {
                        type: 'object',
                        properties: {
                            moduleName: { type: 'string' },
                            fieldName: { type: 'string' },
                            forceRefresh: { type: 'boolean' }
                        },
                        required: ['moduleName', 'fieldName']
                    }
                },
                {
                    name: 'suitecrm_healthcheck',
                    description: 'Check connectivity and health of the SuiteCRM connection',
                    inputSchema: {
                        type: 'object',
                        properties: {
                            verbose: { type: 'boolean' }
                        }
                    }
                },
                {
                    name: 'suitecrm_clear_metadata_cache',
                    description: 'Clear the local metadata cache',
                    inputSchema: {
                        type: 'object',
                        properties: {
                            moduleName: { type: 'string', description: 'Module specific or all if empty' }
                        }
                    }
                }
            ]
        }));
        this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
            const { name, arguments: args } = request.params;
            logger.info(`Tool called: ${name}`, { args });
            try {
                switch (name) {
                    case 'suitecrm_list_modules':
                        return await listModulesTool(args);
                    case 'suitecrm_get_module_fields':
                        return await getModuleFieldsTool(args);
                    case 'suitecrm_get_module_metadata_bundle':
                        return await getModuleMetadataBundleTool(args);
                    case 'suitecrm_find_fields':
                        return await findFieldsTool(args);
                    case 'suitecrm_get_field_options':
                        return await getFieldOptionsTool(args);
                    case 'suitecrm_healthcheck':
                        return await healthcheckTool(args);
                    case 'suitecrm_clear_metadata_cache':
                        return await clearCacheTool(args);
                    default:
                        throw new Error(`Tool not found: ${name}`);
                }
            }
            catch (error) {
                logger.error(`Error in tool ${name}: ${error.message}`, { error });
                return {
                    content: [{ type: 'text', text: `Error: ${error.message}` }],
                    isError: true
                };
            }
        });
        // --- RESOURCES ---
        this.server.setRequestHandler(ListResourcesRequestSchema, async () => ({
            resources: [
                {
                    uri: 'suitecrm://modules',
                    name: 'Modules list',
                    description: 'List of all SuiteCRM modules',
                    mimeType: 'application/json'
                }
            ]
        }));
        this.server.setRequestHandler(ReadResourceRequestSchema, async (request) => {
            return await readResource(request.params.uri);
        });
        // --- PROMPTS ---
        this.server.setRequestHandler(ListPromptsRequestSchema, async () => ({
            prompts: Object.values(PROMPTS)
        }));
        this.server.setRequestHandler(GetPromptRequestSchema, async (request) => {
            const { name, arguments: args } = request.params;
            return await getPrompt(name, args);
        });
    }
    setupErrorHandling() {
        this.server.onerror = (error) => {
            logger.error('MCP Server Error', { error });
        };
        process.on('SIGINT', async () => {
            await this.server.close();
            process.exit(0);
        });
    }
    async run() {
        const transport = new StdioServerTransport();
        await this.server.connect(transport);
        logger.info('SuiteCRM Metadata MCP Server running on stdio');
    }
}
//# sourceMappingURL=server.js.map