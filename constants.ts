import type { OllamaModel } from './types';

export const OLLAMA_MODELS: OllamaModel[] = [
  { name: "Code Llama", value: "codellama" },
  { name: "Llama 3", value: "llama3" },
  { name: "Mistral", value: "mistral" },
  { name: "Phi-3", value: "phi3" },
];

export const TOOL_DEFINITIONS = [
    { tool: 'TERMINAL', title: 'CyberOps Terminal', icon: 'M_ >' },
    { tool: 'CHAT', title: 'AI Assistant', icon: '💬' },
    { tool: 'ANOMALY_DETECTOR', title: 'Anomaly Detector', icon: '📈' },
    { tool: 'THREAT_HUNTER', title: 'Threat Hunter', icon: '🎯' },
    { tool: 'PHISHING_ANALYZER', title: 'Phishing Analyzer', icon: '🎣' },
    { tool: 'CODE_EDITOR', title: 'Vulnerability Predictor', icon: '</>' },
    { tool: 'WEB_INSPECTOR', title: 'Web Inspector', icon: '🌐' },
    { tool: 'SOAR_AUTOMATION', title: 'SOAR Automation', icon: '🤖' },
    { tool: 'FILE_EXPLORER', title: 'File Explorer', icon: '🗂️' },
    { tool: 'TASK_SCHEDULER', title: 'Task Scheduler', icon: '⏰' },
    { tool: 'SETTINGS', title: 'System Settings', icon: '⚙️' },
] as const;