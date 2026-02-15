
export enum AIMode {
  STANDARD = 'Standard',
  KIDS = 'Explain like I\'m 10',
  PROFESSIONAL = 'Professional Mode',
  EXAM = 'Exam Mode',
  DEVELOPER = 'Developer Mode'
}

export interface MessagePart {
  text?: string;
  inlineData?: {
    mimeType: string;
    data: string;
  };
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model' | 'system';
  content: string;
  parts?: MessagePart[];
  timestamp: Date;
  isImage?: boolean;
  imageUrl?: string;
  isAudio?: boolean;
  audioUrl?: string;
  isThinking?: boolean;
}

export interface FileData {
  name: string;
  mimeType: string;
  base64: string;
}
