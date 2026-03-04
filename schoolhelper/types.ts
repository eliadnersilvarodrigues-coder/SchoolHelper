
export interface Subtask {
  id: string;
  text: string;
  completed: boolean;
}

export interface Task {
  id: string;
  text: string;
  dueDate: string;
  completed: boolean;
  completedAt?: string; // Timestamp ISO string of when the task was completed
  createdAt: string; // Timestamp ISO string of when the task was created
  priority: 'low' | 'medium' | 'high';
  subtasks?: Subtask[];
}

// Interfaces do Guia de Redação Interativo
export interface EssayChecklistItem {
    label: string;
    description: string;
    completed: boolean;
}

export interface EssayGuideStructure {
    checklist: EssayChecklistItem[];
    vocabulary: string[];
    argumentationTips: string[];
}

export interface Essay {
  id: string;
  theme: string;
  status: 'pending' | 'writing' | 'review' | 'completed';
  dueDate: string;
  createdAt: string;
  content?: string; // O texto da redação
  outline?: string | EssayGuideStructure; // Suporta string (legado) ou estrutura nova
  feedback?: string; // A correção da IA
}

export interface Flashcard {
  front: string;
  back: string;
}

// Nova estrutura para o Quiz de Múltipla Escolha
export interface StudyQuiz {
  question: string;
  options: string[];
  correctIndex: number;
}

export interface StudyGuideStructure {
  quiz: StudyQuiz[];
  studyTopics?: string[];
}

export interface Test {
  id: string;
  subject: string; 
  topics: string; 
  date: string;
  status: 'upcoming' | 'completed';
  completedAt?: string; // Data em que o aluno marcou como feita
  studyGuide?: StudyGuideStructure; 
  flashcards?: Flashcard[]; 
}

export type AppSection = 'dashboard' | 'tasks' | 'essays' | 'tests';

export type ToastType = 'success' | 'error' | 'info';

export interface Toast {
  id: string;
  type: ToastType;
  message: string;
}
