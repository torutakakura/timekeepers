export interface Participant {
  id: string;
  name: string;
}

export interface Topic {
  id: string;
  title: string;
  timeLimit: number; // in minutes
  startTime?: Date;
  endTime?: Date;
  actualDuration?: number; // in seconds
  notes?: string;
}

export interface Meeting {
  id: string;
  title: string;
  participants: Participant[];
  topics: Topic[];
  currentTopicIndex: number;
  status: 'setup' | 'in-progress' | 'completed';
  startTime?: Date;
  endTime?: Date;
}

export type VoiceGender = 'male' | 'female';

export interface Settings {
  voiceGender: VoiceGender;
  warningBeforeEnd: number; // minutes before end to show warning
}