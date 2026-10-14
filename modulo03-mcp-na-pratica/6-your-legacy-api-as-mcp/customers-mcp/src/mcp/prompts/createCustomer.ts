import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import z from 'zod';

export function registerCreateCustomerPrompt(server: McpServer) {
  server.registerPrompt(
    'create_customer_prompt',
    {
      description: 'Prompt to create a new customer with a name and phone',
      argsSchema: {
        name: z.string().describe('Full name of the customer'),
        phone: z.string().describe('phone number of the customer'),
      },
    },
    ({ name, phone }) => ({
      messages: [
        {
          role: 'user',
          content: {
            type: 'text',
            text: `Please create a new customer using the create_customer tool.\nName: ${name}\nPhone: ${phone}`,
          },
        },
      ],
    })
  );
}
