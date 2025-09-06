// This is a placeholder. The actual content will be the full content of types.ts.
export enum MessageRole {
  USER = 'user',
  MODEL = 'model',
  ERROR = 'error'
}

export interface Source {
  uri: string;
  title: string;
}

export interface MindMapNode {
  label: string;
  children?: MindMapNode[];
}

export interface ChatMessage {
  id: number;
  role: MessageRole;
  content: string;
  imageUrl?: string;
  isVoice?: boolean;
  sources?: Source[];
  mindMapData?: MindMapNode;
  qrCodeUrl?: string;
}

export interface Settings {
  language: string;
}