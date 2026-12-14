export type AppTab = 'home' | 'topic' | 'test' | 'results';

export interface TermItem {
  term: string;
  definition: string;
}

export interface FlashcardItem {
  id: string;
  front: string;
  back: string;
}

export interface QuizQuestion {
  id: string;
  subtopic: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface TopicMaterial {
  id: string;
  title: string;
  sourceLabel: string;
  createdAt: string;
  summary: string;
  keyPoints: string[];
  terms: TermItem[];
  flashcards: FlashcardItem[];
  questions: QuizQuestion[];
  sourceContext: string;
  suggestedQuestions: string[];
  isSample?: boolean;
}

export interface QuizAnswerRecord {
  questionId: string;
  subtopic: string;
  selectedIndex: number;
  correctIndex: number;
  isCorrect: boolean;
}

export interface WeakSubtopic {
  subtopic: string;
  wrongCount: number;
  totalCount: number;
}

export interface ReviewStep {
  title: string;
  detail: string;
}

export interface TestResult {
  id: string;
  topicId: string;
  topicTitle: string;
  completedAt: string;
  correctCount: number;
  totalCount: number;
  percentage: number;
  weakSubtopics: WeakSubtopic[];
  reviewPlan: ReviewStep[];
  answers: QuizAnswerRecord[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
}
