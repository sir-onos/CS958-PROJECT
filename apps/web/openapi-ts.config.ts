import { defineConfig } from '@hey-api/openapi-ts';

// Generates a typed client and Zod validators from the contract. The client checks every response
// against its schema, so a server that drifts from the contract fails loudly instead of quietly.
export default defineConfig({
  input: '../../packages/contracts/telemedicine-v1.yaml',
  output: { path: 'src/api/generated', module: { extension: null } },
  plugins: [
    { name: '@hey-api/client-fetch', baseUrl: false, throwOnError: true },
    '@hey-api/typescript',
    { name: 'zod', dates: { offset: true } },
    { name: '@hey-api/sdk', validator: { response: 'zod' } },
  ],
});
