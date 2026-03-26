import { PROMPTS, getPrompt } from '../../src/mcp/prompts.js';
import { jest } from '@jest/globals';

jest.unstable_mockModule('../../src/suitecrm/client.js', () => {
  return {
    suiteCrmClient: {
      getModules: jest.fn<any>().mockResolvedValue([{ moduleName: 'TestModule', isAvailable: true }]),
      getModuleFields: jest.fn<any>().mockResolvedValue([
        { fieldName: 'id', type: 'id' },
        { fieldName: 'name', type: 'name', options: [{ value: '1', label: 'One' }] }
      ]),
      healthcheck: jest.fn<any>().mockResolvedValue({ status: 'OK', latency: 42 })
    }
  };
});

// Import after mocking
const tools = await import('../../src/mcp/tools.js');
const { readResource } = await import('../../src/mcp/resources.js');

describe('MCP Implementation (Smoke)', () => {
  
  describe('Tools', () => {
    test('healthcheckTool works', async () => {
      const res = await tools.healthcheckTool({});
      expect(res.content[0]?.text).toContain('"connectivity": "OK"');
    });

    test('listModulesTool works', async () => {
      const res = await tools.listModulesTool({});
      expect(res.content[0]?.text).toContain('TestModule');
    });

    test('getModuleFieldsTool works', async () => {
      const res = await tools.getModuleFieldsTool({ moduleName: 'TestModule' });
      expect(res.content[0]?.text).toContain('fieldName');
    });

    test('findFieldsTool works with query', async () => {
      const res = await tools.findFieldsTool({ moduleName: 'TestModule', query: 'name' });
      const data = JSON.parse(res.content[0]?.text as string);
      expect(data.count).toBe(1);
      expect(data.results[0]?.fieldName).toBe('name');
    });

    test('getFieldOptionsTool handles field with options', async () => {
      const res = await tools.getFieldOptionsTool({ moduleName: 'TestModule', fieldName: 'name' });
      expect(res.content[0]?.text).toContain('One');
    });

    test('clearCacheTool works', async () => {
      const res = await tools.clearCacheTool({});
      expect(res.content[0]?.text).toContain('cleared');
    });
  });

  describe('Resources', () => {
    test('readResource routes correclty', async () => {
      const res = await readResource('suitecrm://modules');
      expect(res.contents[0]?.text).toContain('TestModule');
    });
  });

  describe('Prompts', () => {
    test('prompt list is complete', () => {
      expect(Object.keys(PROMPTS).length).toBeGreaterThan(0);
    });

    test('getPrompt generates structure', async () => {
      const prompt = await getPrompt('inspect_module', { moduleName: 'TestModule' });
      expect(prompt.messages[0]?.content.text).toContain('TestModule');
    });
  });
});
