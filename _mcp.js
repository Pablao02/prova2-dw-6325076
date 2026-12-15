import 'dotenv/config';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import McpLoader from './bootstrap/loaders/McpLoader.js';

const server = McpLoader();
const transport = new StdioServerTransport();

await server.connect(transport);