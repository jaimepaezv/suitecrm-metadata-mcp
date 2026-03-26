#!/usr/bin/env node
import { SuiteCrmMcpServer } from './mcp/server.js';
import { logger } from './core/logger.js';
const server = new SuiteCrmMcpServer();
server.run().catch((error) => {
    logger.error('Failed to start SuiteCRM Metadata MCP Server', { error });
    process.exit(1);
});
//# sourceMappingURL=index.js.map