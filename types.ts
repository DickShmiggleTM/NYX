export interface WindowState {
  id: number;
  tool: Tool;
  title: string;
  isOpen: boolean;
  zIndex: number;
  position: { x: number; y: number };
  size: { width: number, height: number };
}

export type Tool = 
  'TERMINAL' | 
  'SETTINGS' | 
  'CODE_EDITOR' | 
  'WEB_INSPECTOR' | 
  'CHAT' | 
  'FILE_EXPLORER' | 
  'TASK_SCHEDULER' |
  'ANOMALY_DETECTOR' |
  'THREAT_HUNTER' |
  'PHISHING_ANALYZER' |
  'SOAR_AUTOMATION';

export type Theme = 'matrix' | 'cyberpunk';

export interface OllamaModel {
    name: string;
    value: string;
}

export interface ChatMessage {
    role: 'user' | 'model';
    parts: ({ text: string } | { inlineData: { mimeType: string; data: string } })[];
}

export interface FileSystemNode {
    id: string;
    name: string;
    type: 'file' | 'folder';
    children?: FileSystemNode[];
}

export interface ScheduledTask {
    id: number;
    name: string;
    command: string;
    interval: number; // in seconds
    lastRun?: number;
    enabled: boolean;
}