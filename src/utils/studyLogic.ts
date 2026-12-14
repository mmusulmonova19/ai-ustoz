import type {
  QuizAnswerRecord,
  QuizQuestion,
  ReviewStep,
  TestResult,
  TopicMaterial,
  WeakSubtopic,
} from '../types/study';

export const MAX_PDF_BYTES = 12 * 1024 * 1024; // 12 MB
export const MIN_TEXT_LENGTH = 40;
export const MAX_RECENT_TOPICS = 10;
export const MAX_SAVED_RESULTS = 20;

export const TOPICS_STORAGE_KEY = 'ai_ustoz_topics_v1';
export const RESULTS_STORAGE_KEY = 'ai_ustoz_results_v1';

export interface StorageLike {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
}

export interface FileLike {
  name: string;
  size: number;
  type: string;
}

export interface ValidationResult {
  valid: boolean;
  error?: string;
}

export function validateLectureInput(params: {
  text: string;
  file: FileLike | null;
}): ValidationResult {
  const trimmedText = params.text.trim();

  if (params.file) {
    const isPdfMime = params.file.type === 'application/pdf';
    const isPdfName = params.file.name.toLowerCase().endsWith('.pdf');
    if (!isPdfMime && !isPdfName) {
      return {
        valid: false,
        error: 'Faqat PDF formatidagi fayl yuklash mumkin.',
      };
    }
    if (params.file.size === 0) {
      return {
        valid: false,
        error: "Tanlangan PDF fayl bo'sh. Boshqa fayl tanlang.",
      };
    }
    if (params.file.size > MAX_PDF_BYTES) {
      return {
        valid: false,
        error: 'PDF fayl hajmi 12 MB dan oshmasligi kerak.',
      };
    }
    return { valid: true };
  }

  if (!trimmedText) {
    return {
      valid: false,
      error: "Ma'ruza matnini kiriting yoki PDF fayl yuklang.",
    };
  }

  if (trimmedText.length < MIN_TEXT_LENGTH) {
    return {
      valid: false,
      error: `Matn juda qisqa. Kamida ${MIN_TEXT_LENGTH} ta belgi kiriting.`,
    };
  }

  return { valid: true };
}

export function evaluateTestSession(params: {
  topicId: string;
  topicTitle: string;
  questions: QuizQuestion[];
  answers: QuizAnswerRecord[];
  nowIso?: string;
}): TestResult {
  const totalCount = params.questions.length;
  const correctCount = params.answers.filter((item) => item.isCorrect).length;
  const percentage =
    totalCount > 0 ? Math.round((correctCount / totalCount) * 100) : 0;

  const subtopicTotals = new Map<string, { wrong: number; total: number }>();

  for (const q of params.questions) {
    const existing = subtopicTotals.get(q.subtopic) ?? { wrong: 0, total: 0 };
    existing.total += 1;
    subtopicTotals.set(q.subtopic, existing);
  }

  for (const ans of params.answers) {
    if (!ans.isCorrect) {
      const existing = subtopicTotals.get(ans.subtopic) ?? {
        wrong: 0,
        total: 1,
      };
      existing.wrong += 1;
      subtopicTotals.set(ans.subtopic, existing);
    }
  }

  const weakSubtopics: WeakSubtopic[] = Array.from(subtopicTotals.entries())
    .filter(([, counts]) => counts.wrong > 0)
    .map(([subtopic, counts]) => ({
      subtopic,
      wrongCount: counts.wrong,
      totalCount: counts.total,
    }))
    .sort((a, b) => b.wrongCount - a.wrongCount);

  const reviewPlan = buildReviewPlan({
    correctCount,
    totalCount,
    weakSubtopics,
  });

  const completedAt = params.nowIso ?? new Date().toISOString();

  return {
    id: `res_${Date.parse(completedAt) || Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    topicId: params.topicId,
    topicTitle: params.topicTitle,
    completedAt,
    correctCount,
    totalCount,
    percentage,
    weakSubtopics,
    reviewPlan,
    answers: params.answers,
  };
}

export function buildReviewPlan(params: {
  correctCount: number;
  totalCount: number;
  weakSubtopics: WeakSubtopic[];
}): ReviewStep[] {
  if (params.weakSubtopics.length === 0) {
    return [
      {
        title: "Asosiy atamalarni tez ko'zdan kechiring",
        detail:
          "Barcha savollarga to'g'ri javob berdingiz. 3 kundan so'ng flashcardlarni bir marta takrorlash bilimingizni mustahkamlaydi.",
      },
      {
        title: "Ustozdan chuqurroq savol so'rang",
        detail:
          "Mavzuning amaliy qo'llanilishi haqida savol berib, tushunchangizni yanada kengaytiring.",
      },
    ];
  }

  const steps: ReviewStep[] = params.weakSubtopics.slice(0, 3).map((weak) => ({
    title: `"${weak.subtopic}" bo'limini qayta o'qing`,
    detail: `Bu qismda ${weak.totalCount} ta savoldan ${weak.wrongCount} tasida xato bo'ldi. Avval konspektdagi tegishli xatboshini o'qib chiqing.`,
  }));

  steps.push({
    title: 'Flashcardlar va qayta test',
    detail:
      "Atamalarni flashcardlar orqali bir marta aylantirib chiqgach, testni yana urinib ko'ring.",
  });

  return steps;
}

export function resolveFlashcardSwipe(params: {
  deltaX: number;
  velocityX?: number;
  currentIndex: number;
  totalCards: number;
}): { nextIndex: number; moved: 'next' | 'prev' | 'stay' } {
  if (params.totalCards <= 0) {
    return { nextIndex: 0, moved: 'stay' };
  }

  const velocity = params.velocityX ?? 0;
  const swipedLeft = params.deltaX <= -50 || velocity <= -0.35;
  const swipedRight = params.deltaX >= 50 || velocity >= 0.35;

  if (swipedLeft && params.currentIndex < params.totalCards - 1) {
    return { nextIndex: params.currentIndex + 1, moved: 'next' };
  }

  if (swipedRight && params.currentIndex > 0) {
    return { nextIndex: params.currentIndex - 1, moved: 'prev' };
  }

  return { nextIndex: params.currentIndex, moved: 'stay' };
}

function getSafeStorage(storage?: StorageLike): StorageLike | null {
  if (storage) {
    return storage;
  }
  if (typeof window !== 'undefined' && window.localStorage) {
    return window.localStorage;
  }
  return null;
}

export function loadTopicsFromStorage(storage?: StorageLike): TopicMaterial[] {
  const target = getSafeStorage(storage);
  if (!target) {
    return [];
  }
  try {
    const raw = target.getItem(TOPICS_STORAGE_KEY);
    if (!raw) {
      return [];
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed.filter(
      (item): item is TopicMaterial =>
        Boolean(item) &&
        typeof item.id === 'string' &&
        typeof item.title === 'string' &&
        Array.isArray(item.questions)
    );
  } catch {
    return [];
  }
}

export function saveTopicToStorage(
  topic: TopicMaterial,
  storage?: StorageLike
): TopicMaterial[] {
  const existing = loadTopicsFromStorage(storage);
  const filtered = existing.filter((item) => item.id !== topic.id);
  const updated = [topic, ...filtered].slice(0, MAX_RECENT_TOPICS);
  const target = getSafeStorage(storage);
  if (target) {
    try {
      target.setItem(TOPICS_STORAGE_KEY, JSON.stringify(updated));
    } catch {
      // Ignore quota errors cleanly without crashing UI
    }
  }
  return updated;
}

export function deleteTopicFromStorage(
  topicId: string,
  storage?: StorageLike
): TopicMaterial[] {
  const existing = loadTopicsFromStorage(storage);
  const updated = existing.filter((item) => item.id !== topicId);
  const target = getSafeStorage(storage);
  if (target) {
    try {
      target.setItem(TOPICS_STORAGE_KEY, JSON.stringify(updated));
    } catch {
      // Ignore quota errors cleanly
    }
  }
  return updated;
}

export function loadResultsFromStorage(storage?: StorageLike): TestResult[] {
  const target = getSafeStorage(storage);
  if (!target) {
    return [];
  }
  try {
    const raw = target.getItem(RESULTS_STORAGE_KEY);
    if (!raw) {
      return [];
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed.filter(
      (item): item is TestResult =>
        Boolean(item) &&
        typeof item.id === 'string' &&
        typeof item.topicId === 'string' &&
        typeof item.correctCount === 'number'
    );
  } catch {
    return [];
  }
}

export function saveResultToStorage(
  result: TestResult,
  storage?: StorageLike
): TestResult[] {
  const existing = loadResultsFromStorage(storage);
  const updated = [result, ...existing].slice(0, MAX_SAVED_RESULTS);
  const target = getSafeStorage(storage);
  if (target) {
    try {
      target.setItem(RESULTS_STORAGE_KEY, JSON.stringify(updated));
    } catch {
      // Ignore quota errors cleanly
    }
  }
  return updated;
}

const UZ_MONTHS = [
  'yanvar',
  'fevral',
  'mart',
  'aprel',
  'may',
  'iyun',
  'iyul',
  'avgust',
  'sentabr',
  'oktabr',
  'noyabr',
  'dekabr',
];

export function formatShortUzDate(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return '';
  }
  const day = date.getDate();
  const month = UZ_MONTHS[date.getMonth()] ?? '';
  return `${day}-${month}`;
}
