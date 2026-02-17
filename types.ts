
export interface Verse {
  reference: string;
  text: string;
  theme: string;
}

export interface DailyStudy {
  id: string;
  title: string;
  bibleText: string;
  explanation: string;
  application: string;
  prayer: string;
  theme: string;
  date: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswerIndex: number;
  explanation: string;
}

export interface StudyPlan {
  id: string;
  title: string;
  durationDays: number;
  theme: 'Fé' | 'Propósito' | 'Ansiedade' | 'Família' | 'Vida Cristã';
  progress: number;
  description: string;
}

export interface UserProfile {
  name: string;
  streak: number;
  completedStudies: number;
  favorites: string[]; // IDs of studies or verses
  notes: Record<string, string>; // ID -> note
}
