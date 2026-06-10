// ─── Agent definitions ────────────────────────────────────────────────────────

export interface AgentModelInfo {
  name: string;
  provider: string;
  parameters: string;
  contextWindow: string;
  strengths: string[];
  status: 'online' | 'degraded' | 'offline';
}

export interface AgentTask {
  id: string;
  title: string;
  status: 'pending' | 'in_progress' | 'completed' | 'blocked';
  priority: 'high' | 'medium' | 'low';
  due?: string;
}

export const AGENTS = [
  {
    id: 'create',  name: 'CREATE',  color: '#D85A30', role: 'Content & Copywriting',
    model: 'qwen2.5:3b',      projectId: 'BDdYMD2bD6Lbj2RK',
    modelInfo: {
      name: 'Qwen 2.5', provider: 'Alibaba Cloud', parameters: '3B', contextWindow: '32K',
      strengths: ['Multilingual generation', 'Creative writing', 'Instruction following', 'Low hallucination rate'],
      status: 'online' as const,
    },
    tasks: [
      { id: 'c1', title: 'Draft weekly newsletter — Market Pulse #47', status: 'in_progress', priority: 'high', due: '2026-06-03' },
      { id: 'c2', title: 'Generate social captions for product launch', status: 'pending', priority: 'high', due: '2026-06-04' },
      { id: 'c3', title: 'Rewrite landing page hero copy', status: 'pending', priority: 'medium', due: '2026-06-05' },
      { id: 'c4', title: 'Create email drip sequence — onboarding flow', status: 'blocked', priority: 'medium' },
      { id: 'c5', title: 'Polish blog post — AI trends Q3 2026', status: 'completed', priority: 'low' },
      { id: 'c6', title: 'Translate press release to French', status: 'pending', priority: 'low', due: '2026-06-07' },
    ],
  },
  {
    id: 'publish', name: 'PUBLISH', color: '#1D9E75', role: 'Social & WordPress',
    model: 'qwen2.5:3b',      projectId: 'C8nDMw7ZBcrh9Vwe',
    modelInfo: {
      name: 'Qwen 2.5', provider: 'Alibaba Cloud', parameters: '3B', contextWindow: '32K',
      strengths: ['Multilingual generation', 'Structured output', 'Instruction following', 'Low hallucination rate'],
      status: 'online' as const,
    },
    tasks: [
      { id: 'p1', title: 'Schedule Instagram posts for product launch', status: 'in_progress', priority: 'high', due: '2026-06-03' },
      { id: 'p2', title: 'Publish blog post to WordPress — AI trends', status: 'pending', priority: 'high', due: '2026-06-04' },
      { id: 'p3', title: 'Queue Twitter/X thread — dev insights', status: 'pending', priority: 'medium', due: '2026-06-05' },
      { id: 'p4', title: 'Update Radaar posting schedule for Q3', status: 'pending', priority: 'medium' },
      { id: 'p5', title: 'Cross-post LinkedIn article', status: 'completed', priority: 'low' },
    ],
  },
  {
    id: 'operate', name: 'OPERATE', color: '#185FA5', role: 'CRM & Taskade',
    model: 'smollm2:1.7b',    projectId: 'xzrXBjBdPaYRKQGA',
    modelInfo: {
      name: 'SmolLM2', provider: 'HuggingFace', parameters: '1.7B', contextWindow: '8K',
      strengths: ['Fast inference', 'Task classification', 'CRM data extraction', 'Low resource usage'],
      status: 'degraded' as const,
    },
    tasks: [
      { id: 'o1', title: 'Digest new CRM leads from Fusebase', status: 'in_progress', priority: 'high', due: '2026-06-03' },
      { id: 'o2', title: 'Update Taskade project — Lead pipeline board', status: 'pending', priority: 'high', due: '2026-06-04' },
      { id: 'o3', title: 'Enrich leads with Clearbit data', status: 'blocked', priority: 'medium' },
      { id: 'o4', title: 'Send follow-up emails to cold leads', status: 'pending', priority: 'medium', due: '2026-06-05' },
      { id: 'o5', title: 'Generate weekly CRM report', status: 'pending', priority: 'low', due: '2026-06-06' },
    ],
  },
  {
    id: 'monitor', name: 'MONITOR', color: '#BA7517', role: 'Analytics & Finance',
    model: 'deepseek-r1:1.5b',projectId: 'aTKdnTRkW3TZgSAy',
    modelInfo: {
      name: 'DeepSeek R1', provider: 'DeepSeek', parameters: '1.5B', contextWindow: '128K',
      strengths: ['Reasoning chains', 'Numerical analysis', 'Long context processing', 'Pattern detection'],
      status: 'online' as const,
    },
    tasks: [
      { id: 'm1', title: 'Run Operational Health Watchdog — all agents', status: 'in_progress', priority: 'high', due: '2026-06-03' },
      { id: 'm2', title: 'Pull exchange rates & update finance sheet', status: 'pending', priority: 'high', due: '2026-06-03' },
      { id: 'm3', title: 'Analyze Google Drive metrics — monthly report', status: 'pending', priority: 'medium', due: '2026-06-05' },
      { id: 'm4', title: 'Flag anomaly — CREATE agent latency spike', status: 'blocked', priority: 'high' },
      { id: 'm5', title: 'Generate weather-context briefing for scheduling', status: 'completed', priority: 'low' },
    ],
  },
  {
    id: 'build',   name: 'BUILD',   color: '#534AB7', role: 'VPS, GitHub & n8n',
    model: 'llama3.2:3b',     projectId: 'bcgaX5RYY55nLFyW',
    modelInfo: {
      name: 'Llama 3.2', provider: 'Meta', parameters: '3B', contextWindow: '128K',
      strengths: ['Code generation', 'Shell scripting', 'Tool calling', 'Long context reasoning'],
      status: 'online' as const,
    },
    tasks: [
      { id: 'b1', title: 'Phase 4 deployment — Zep Memory Engine', status: 'in_progress', priority: 'high', due: '2026-06-03' },
      { id: 'b2', title: 'Run v3.0 stack verification checklist', status: 'pending', priority: 'high', due: '2026-06-04' },
      { id: 'b3', title: 'Push n8n workflow updates to GitHub', status: 'pending', priority: 'medium', due: '2026-06-05' },
      { id: 'b4', title: 'Audit VPS security — rotate SSH keys', status: 'pending', priority: 'high' },
      { id: 'b5', title: 'Update Docker compose for new service', status: 'completed', priority: 'medium' },
      { id: 'b6', title: 'Benchmark Ollama model inference speeds', status: 'pending', priority: 'low', due: '2026-06-07' },
    ],
  },
] as const;

export type AgentId = typeof AGENTS[number]['id'];

// ─── Taskade project IDs per agent ────────────────────────────────────────────
export const PROJECT_IDS: Record<AgentId, string> = {
  create:  'BDdYMD2bD6Lbj2RK',
  publish: 'C8nDMw7ZBcrh9Vwe',
  operate: 'xzrXBjBdPaYRKQGA',
  monitor: 'aTKdnTRkW3TZgSAy',
  build:   'bcgaX5RYY55nLFyW',
};

// ─── Credential rows ──────────────────────────────────────────────────────────
export const CREDENTIALS = [
  { id: 'newsdata',    label: 'NewsData.io',          agent: 'CREATE',  status: 'unknown' },
  { id: 'openmeteo',  label: 'Open-Meteo',            agent: 'MONITOR', status: 'unknown' },
  { id: 'exchange',   label: 'Exchangerate.host',     agent: 'MONITOR', status: 'unknown' },
  { id: 'restcountry',label: 'REST Countries',        agent: 'MONITOR', status: 'unknown' },
  { id: 'taskade',    label: 'Taskade API',           agent: 'ALL',     status: 'unknown' },
  { id: 'fusebase',   label: 'Fusebase API',          agent: 'OPERATE', status: 'unknown' },
  { id: 'radaar',     label: 'Radaar API',            agent: 'PUBLISH', status: 'unknown' },
  { id: 'openai',     label: 'OpenAI API',            agent: 'BUILD',   status: 'unknown' },
  { id: 'github',     label: 'GitHub Token',          agent: 'BUILD',   status: 'unknown' },
  { id: 'wordpress',  label: 'WordPress REST',        agent: 'PUBLISH', status: 'unknown' },
  { id: 'googledrive',label: 'Google Drive',          agent: 'MONITOR', status: 'unknown' },
  { id: 'zep',        label: 'Zep Memory',            agent: 'ALL',     status: 'unknown' },
];

// ─── Memory categories ────────────────────────────────────────────────────────
export const MEMORY_CATEGORIES = [
  'All', 'Voice IDs', 'Brand Rules', 'Client Notes', 'SOPs', 'Tool Configs', 'Learned Patterns',
] as const;
export type MemoryCategory = typeof MEMORY_CATEGORIES[number];

// ─── i18n ─────────────────────────────────────────────────────────────────────
export const I18N = {
  en: {
    command: 'Command', activity: 'Activity', admin: 'Admin',
    connect: 'Connect', connecting: 'Connecting…', connected: 'Connected', disconnected: 'Disconnected',
    tokenPlaceholder: 'Paste your gateway token…',
    tokenLabel: 'Gateway Token',
    loginTitle: 'BDH Command Center',
    loginSub: 'Enter your gateway token to connect to OpenClaw',
    typeMessage: 'Type a message…',
    attach: 'Attach file',
    sessions: 'Sessions',
    newSession: 'New session',
    allActivity: 'All Activity',
    lastAction: 'Last action',
    apiLog: 'API Log',
    refresh: 'Refresh',
    agentSettings: 'Agent Settings',
    documents: 'Documents',
    fileBrowser: 'File Browser',
    memory: 'Memory',
    credentials: 'Credentials',
    save: 'Save',
    systemPrompt: 'System Prompt',
    chars: 'chars',
    uploadFiles: 'Drop files here or click to upload',
    search: 'Search…',
    filter: 'Filter',
    testConn: 'Test',
    apiKey: 'API Key',
    status: 'Status',
    actions: 'Actions',
    deleteFile: 'Delete',
    download: 'Download',
    notification: 'Notifications',
    noEntries: 'No entries yet',
    loading: 'Loading…',
    streamingDot: '●',
    modelInfo: 'Model Info',
    provider: 'Provider',
    parameters: 'Params',
    contextWindow: 'Context',
    strengths: 'Strengths',
    tasks: 'Tasks',
    agentTasks: 'Agent Tasks',
    taskPriority: 'Priority',
    taskDue: 'Due',
    taskBlocked: 'Blocked',
    high: 'High',
    medium: 'Medium',
    low: 'Low',
    online: 'Online',
    degraded: 'Degraded',
    offline: 'Offline',
    agentInfo: 'Agent Info',
    noActiveAgent: 'Click an agent bubble above to see model details and tasks.',
  },
  fr: {
    command: 'Commande', activity: 'Activité', admin: 'Admin',
    connect: 'Connecter', connecting: 'Connexion…', connected: 'Connecté', disconnected: 'Déconnecté',
    tokenPlaceholder: 'Collez votre jeton de passerelle…',
    tokenLabel: 'Jeton de passerelle',
    loginTitle: 'BDH Centre de Commande',
    loginSub: 'Entrez votre jeton pour vous connecter à OpenClaw',
    typeMessage: 'Tapez un message…',
    attach: 'Joindre un fichier',
    sessions: 'Sessions',
    newSession: 'Nouvelle session',
    allActivity: 'Toute l\'activité',
    lastAction: 'Dernière action',
    apiLog: 'Journal API',
    refresh: 'Actualiser',
    agentSettings: 'Paramètres agents',
    documents: 'Documents',
    fileBrowser: 'Explorateur',
    memory: 'Mémoire',
    credentials: 'Identifiants',
    save: 'Enregistrer',
    systemPrompt: 'Invite système',
    chars: 'car.',
    uploadFiles: 'Déposez des fichiers ou cliquez pour téléverser',
    search: 'Rechercher…',
    filter: 'Filtrer',
    testConn: 'Tester',
    apiKey: 'Clé API',
    status: 'Statut',
    actions: 'Actions',
    deleteFile: 'Supprimer',
    download: 'Télécharger',
    notification: 'Notifications',
    noEntries: 'Aucune entrée',
    loading: 'Chargement…',
    streamingDot: '●',
    modelInfo: 'Info Modèle',
    provider: 'Fournisseur',
    parameters: 'Params',
    contextWindow: 'Contexte',
    strengths: 'Forces',
    tasks: 'Tâches',
    agentTasks: 'Tâches Agent',
    taskPriority: 'Priorité',
    taskDue: 'Échéance',
    taskBlocked: 'Bloqué',
    high: 'Haute',
    medium: 'Moyenne',
    low: 'Basse',
    online: 'En ligne',
    degraded: 'Dégradé',
    offline: 'Hors ligne',
    agentInfo: 'Info Agent',
    noActiveAgent: 'Cliquez sur un agent ci-dessus pour voir les détails.',
  },
} as const;

export type Lang = keyof typeof I18N;
export type Strings = typeof I18N['en'];
