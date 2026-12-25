import { createMockApi } from './server.ts';

const port = Number(process.env.MOCK_API_PORT ?? 4010);
// Listens on this computer only.
createMockApi().listen(port, '127.0.0.1', () => console.log(`Mock API with made-up data: http://127.0.0.1:${port}`));
