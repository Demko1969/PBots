import { randomUUID } from 'node:crypto';

// Installed workflows and provider migrations refer to these persisted n8n IDs.
export const WEBHOOK_CREDENTIAL_ID = 'ortakAkilWebhook';
export const OPENAI_CREDENTIAL_ID = 'ortakAkilOpenAi';
export const WORKFLOW_FILES = [
  'multi-agent-planner.json', 'multi-agent-worker.json', 'multi-agent-judge.json',
  'multi-agent-main.json', 'multi-agent-ui-plan.json', 'multi-agent-ui-worker.json',
  'multi-agent-ui-judge.json', 'multi-agent-ui-docs.json',
];
export const CORE_WORKFLOW_IDS = ['eCWvLGwule5hEaJL', 'd4eiJ2ZTu87WU8eC', 'SE1azDIAs87vFUna'];
export const PUBLISHED_IDS = [...CORE_WORKFLOW_IDS, 'FQaBhDfItsZvVTNf', 'dWKIaKeVID1i2XTs', 'mOkdCDiQB67MDpCB'];

export function secureWebhooks(workflow) {
  for (const node of workflow.nodes) {
    if (node.type === 'n8n-nodes-base.webhook') {
      node.parameters.authentication = 'headerAuth';
      node.credentials = { ...node.credentials, httpHeaderAuth: { id: WEBHOOK_CREDENTIAL_ID, name: 'PBots internal access' } };
    }
    if (node.type === '@n8n/n8n-nodes-langchain.chatTrigger') {
      node.parameters.public = false;
      node.parameters.authentication = 'n8nUserAuth';
    }
  }
  return workflow;
}

export const PROVIDER_ENDPOINT = 'http://127.0.0.1:5689/generate';

export function routeProviderRequests(workflow) {
  if (!CORE_WORKFLOW_IDS.includes(workflow.id)) return false;
  let found = false;
  for (const node of workflow.nodes) {
    if (node.type !== 'n8n-nodes-base.httpRequest' ||
        !['https://api.openai.com/v1/responses', PROVIDER_ENDPOINT].includes(node.parameters.url)) continue;
    node.parameters.url = PROVIDER_ENDPOINT;
    node.credentials = { ...node.credentials, httpHeaderAuth: { id: WEBHOOK_CREDENTIAL_ID, name: 'PBots internal access' } };
    found = true;
  }
  return found;
}

export function restoreProviderRequests(workflow) {
  if (!CORE_WORKFLOW_IDS.includes(workflow.id)) return;
  for (const node of workflow.nodes) {
    if (node.type !== 'n8n-nodes-base.httpRequest' || node.parameters.url !== PROVIDER_ENDPOINT) continue;
    node.parameters.url = 'https://api.openai.com/v1/responses';
    node.credentials = { ...node.credentials, httpHeaderAuth: { id: OPENAI_CREDENTIAL_ID, name: 'OpenAI API' } };
  }
}

export function prepareWorkflow(source) {
  const workflow = structuredClone(source);
  for (const key of ['shared', 'createdAt', 'updatedAt', 'activeVersionId', 'versionCounter', 'triggerCount', 'meta', 'sourceWorkflowId']) delete workflow[key];
  workflow.active = false;
  workflow.versionId = randomUUID();
  workflow.pinData = {};
  workflow.staticData = null;
  workflow.tags = [];
  for (const node of workflow.nodes) {
    if (node.credentials?.httpHeaderAuth) {
      node.credentials.httpHeaderAuth = { id: OPENAI_CREDENTIAL_ID, name: 'OpenAI API' };
    }
    for (const type of ['googleDriveOAuth2Api', 'googleDocsOAuth2Api']) {
      if (node.credentials?.[type]) delete node.credentials[type];
    }
  }
  routeProviderRequests(workflow);
  return secureWebhooks(workflow);
}
