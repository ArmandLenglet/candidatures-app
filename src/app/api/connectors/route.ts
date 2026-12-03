import { handler, json } from '@/lib/http';
import { connectorStatus } from '@/lib/connectors';
import { llmConfigured } from '@/lib/llm';

export const GET = handler(async () => json({ connectors: connectorStatus(), llmConfigured: llmConfigured() }));
