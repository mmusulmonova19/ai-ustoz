import test from 'node:test';
import assert from 'node:assert/strict';
import {
  evaluateTestSession,
  loadResultsFromStorage,
  loadTopicsFromStorage,
  resolveFlashcardSwipe,
  saveResultToStorage,
  saveTopicToStorage,
  validateLectureInput,
  type StorageLike,
} from './studyLogic';
import { SAMPLE_TOPIC } from '../data/sampleTopic';

function createMemoryStorage(): StorageLike {
  const store = new Map<string, string>();
  return {
    getItem(key: string) {
      return store.get(key) ?? null;
    },
    setItem(key: string, value: string) {
      store.set(key, value);
    },
  };
}

test('validateLectureInput rejects empty input and short text', () => {
  const empty = validateLectureInput({ text: '   ', file: null });
  assert.equal(empty.valid, false);
  assert.ok(empty.error?.includes('kiriting'));

  const short = validateLectureInput({ text: 'Qisqa matn', file: null });
  assert.equal(short.valid, false);
  assert.ok(short.error?.includes('Kamida'));

  const valid = validateLectureInput({
    text: "Mitoxondriya hujayraning asosiy energiya stansiyasi bo'lib, ATF molekulalarini sintez qiladi.",
    file: null,
  });
  assert.equal(valid.valid, true);
});

test('validateLectureInput validates PDF mime type, empty file, and 12MB cap', () => {
  const wrongExt = validateLectureInput({
    text: '',
    file: { name: 'notes.docx', size: 1024, type: 'application/msword' },
  });
  assert.equal(wrongExt.valid, false);

  const emptyFile = validateLectureInput({
    text: '',
    file: { name: 'lecture.pdf', size: 0, type: 'application/pdf' },
  });
  assert.equal(emptyFile.valid, false);

  const hugeFile = validateLectureInput({
    text: '',
    file: {
      name: 'lecture.pdf',
      size: 13 * 1024 * 1024,
      type: 'application/pdf',
    },
  });
  assert.equal(hugeFile.valid, false);

  const validPdf = validateLectureInput({
    text: '',
    file: { name: 'maruza.pdf', size: 512000, type: 'application/pdf' },
  });
  assert.equal(validPdf.valid, true);
});

test('evaluateTestSession computes exact score, weak subtopics, and review plan', () => {
  const questions = SAMPLE_TOPIC.questions;
  const answers = questions.map((q, index) => {
    const pickWrong = index === 0 || index === 1 || index === 4;
    const selectedIndex = pickWrong
      ? (q.correctIndex + 1) % q.options.length
      : q.correctIndex;
    return {
      questionId: q.id,
      subtopic: q.subtopic,
      selectedIndex,
      correctIndex: q.correctIndex,
      isCorrect: !pickWrong,
    };
  });

  const result = evaluateTestSession({
    topicId: SAMPLE_TOPIC.id,
    topicTitle: SAMPLE_TOPIC.title,
    questions,
    answers,
    nowIso: '2026-12-14T10:00:00.000Z',
  });

  assert.equal(result.totalCount, 10);
  assert.equal(result.correctCount, 7);
  assert.equal(result.percentage, 70);
  assert.ok(result.weakSubtopics.length >= 1);
  assert.ok(result.reviewPlan.length >= 2);
});

test('resolveFlashcardSwipe handles left/right swipe thresholds and bounds', () => {
  assert.deepEqual(
    resolveFlashcardSwipe({ deltaX: -75, currentIndex: 0, totalCards: 5 }),
    { nextIndex: 1, moved: 'next' }
  );

  assert.deepEqual(
    resolveFlashcardSwipe({ deltaX: 80, currentIndex: 2, totalCards: 5 }),
    { nextIndex: 1, moved: 'prev' }
  );

  assert.deepEqual(
    resolveFlashcardSwipe({ deltaX: 90, currentIndex: 0, totalCards: 5 }),
    { nextIndex: 0, moved: 'stay' }
  );

  assert.deepEqual(
    resolveFlashcardSwipe({ deltaX: -20, currentIndex: 1, totalCards: 5 }),
    { nextIndex: 1, moved: 'stay' }
  );
});

test('storage helpers save, deduplicate, and recover from corrupted JSON', () => {
  const storage = createMemoryStorage();
  storage.setItem('ai_ustoz_topics_v1', '{broken-json');
  assert.deepEqual(loadTopicsFromStorage(storage), []);

  saveTopicToStorage(SAMPLE_TOPIC, storage);
  saveTopicToStorage({ ...SAMPLE_TOPIC, title: 'Yangilangan mavzu' }, storage);

  const loaded = loadTopicsFromStorage(storage);
  assert.equal(loaded.length, 1);
  assert.equal(loaded[0].title, 'Yangilangan mavzu');

  const res = evaluateTestSession({
    topicId: SAMPLE_TOPIC.id,
    topicTitle: SAMPLE_TOPIC.title,
    questions: SAMPLE_TOPIC.questions,
    answers: SAMPLE_TOPIC.questions.map((q) => ({
      questionId: q.id,
      subtopic: q.subtopic,
      selectedIndex: q.correctIndex,
      correctIndex: q.correctIndex,
      isCorrect: true,
    })),
  });

  saveResultToStorage(res, storage);
  const loadedResults = loadResultsFromStorage(storage);
  assert.equal(loadedResults.length, 1);
  assert.equal(loadedResults[0].percentage, 100);
});
