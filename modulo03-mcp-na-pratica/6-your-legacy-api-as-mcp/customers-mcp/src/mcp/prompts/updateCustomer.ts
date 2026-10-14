import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { CustomerUpdateSchema } from '../../domain/customer.ts';

export function registerUpdateCustomerPrompt(server: McpServer) {
  server.registerPrompt(
    'update_customer_prompt',
    {
      description:
        "Prompt to update an existing customer's name and/or phone by _id",
      argsSchema: CustomerUpdateSchema.shape,
    },
    (customer) => ({
      messages: [
        {
          role: 'user',
          content: {
            type: 'text',
            text: `Please update the customer using the update_customer tool.\nThe API requires both name and phone, so if one of them is missing, fetch the current value with the get_customer tool first and keep it.\nUpdate: ${JSON.stringify(customer)}`,
          },
        },
      ],
    })
  );
}
