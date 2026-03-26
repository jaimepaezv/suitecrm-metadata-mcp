# SuiteCRM Metadata MCP Server

A production-ready Model Context Protocol (MCP) server for SuiteCRM 8, focused on module and field metadata discovery.

## Features

- **Module Discovery**: List all available modules and their high-level metadata.
- **Field Metadata**: Get detailed, normalized information about fields within a module.
- **Search**: Search for fields by name or label across modules.
- **Normalization**: Translates complex SuiteCRM structures into a clean, AGENT-friendly format.
- **Caching**: Intelligent in-memory caching with TTL to minimize API calls.
- **Health Indicators**: Built-in healthcheck to verify SuiteCRM connectivity.
- **Contextual Prompts**: Ready-to-use prompts for module analysis and mapping.

## Architecture

Refined Clean Architecture:
- `src/core`: Common utilities (errors, logger, cache).
- `src/suitecrm`: SuiteCRM API client, authentication, and normalizers.
- `src/mcp`: MCP-specific implementation (tools, resources, prompts).
- `src/config`: Environment validation via Zod.

## Prerequisites

- Node.js 20.x or higher
- SuiteCRM 8 instance with V8 API enabled
- OAuth2 Client ID and Secret

## Installation

1. Clone or copy the project.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Copy `.env.example` to `.env` and fill in your SuiteCRM details:
   ```env
   SUITECRM_BASE_URL=https://your-suitecrm.com
   SUITECRM_CLIENT_ID=your-client-id
   SUITECRM_CLIENT_SECRET=your-client-secret
   SUITECRM_USERNAME=optional-username
   SUITECRM_PASSWORD=optional-password
   ```

## Usage

### Build
```bash
npm run build
```

### Run (Stdio)
This is the default mode for most MCP clients (like Claude Desktop).
```bash
npm start
```

### Run (Development)
```bash
npm run dev
```

## Available Tools

- `suitecrm_list_modules`: Lists all modules.
- `suitecrm_get_module_fields`: Gets fields for a module.
- `suitecrm_get_module_metadata_bundle`: Full metadata bundle with a readable summary.
- `suitecrm_find_fields`: Search fields in a module.
- `suitecrm_get_field_options`: Get enum options for a field.
- `suitecrm_healthcheck`: Verifies connection.
- `suitecrm_clear_metadata_cache`: Manual cache invalidation.

## Available Resources

- `suitecrm://modules`: List of all modules.
- `suitecrm://modules/{moduleName}`: Metadata for a single module.
- `suitecrm://modules/{moduleName}/fields`: List of fields for a module.
- `suitecrm://modules/{moduleName}/summary`: Human-readable summary of the module.

## Available Prompts

- `inspect_module(moduleName)`: Expert analysis of a module.
- `compare_modules(moduleA, moduleB)`: Comparison between two modules.
- `generate_field_mapping(sourceModule, targetModule)`: Suggerencia de mapeo de campos.

## Testing

Run unit and integration tests:
```bash
npm test
```

## License

MIT
