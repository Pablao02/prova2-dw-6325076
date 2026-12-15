import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import CourseService from '../../app/Services/CourseService.js';

export default function McpFactory() {
    const server = new McpServer({
        name: 'unifaat-academic',
        version: '1.0.0'
    });

    server.registerTool(
        'list_courses',
        {
            description: 'Lista os cursos cadastrados com paginação.',
            inputSchema: {
                page: z.number().int().min(1).default(1),
                limit: z.number().int().min(1).max(50).default(10)
            }
        },
        async ({ page, limit }) => {
            const result = await CourseService.list(page, limit);
            return {
                content: [{ type: 'text', text: JSON.stringify(result) }]
            };
        }
    );

    server.registerTool(
        'get_course',
        {
            description: 'Consulta um curso pelo identificador.',
            inputSchema: {
                id: z.number().int().positive()
            }
        },
        async ({ id }) => {
            const course = await CourseService.getById(id);
            return {
                content: [{
                    type: 'text',
                    text: JSON.stringify(course || { error: 'Curso não encontrado.' })
                }]
            };
        }
    );

    server.registerTool(
        'create_course',
        {
            description: 'Cadastra um novo curso.',
            inputSchema: {
                name: z.string().min(2).max(150),
                description: z.string().max(1000).optional()
            }
        },
        async ({ name, description }) => {
            const course = await CourseService.create({ name, description });
            return {
                content: [{ type: 'text', text: JSON.stringify(course) }]
            };
        }
    );

    return server;
}