import { useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  AlertCircle,
  BookOpen,
  ChevronRight,
  FileText,
  Loader2,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import type { TopicMaterial } from '../types/study';
import { formatShortUzDate, validateLectureInput } from '../utils/studyLogic';

interface HomeViewProps {
  recentTopics: TopicMaterial[];
  isLoading: boolean;
  errorMessage: string | null;
  isOffline: boolean;
  onAnalyze: (payload: {
    title: string;
    text: string;
    file: File | null;
  }) => Promise<void>;
  onLoadSample: () => void;
  onOpenTopic: (topic: TopicMaterial) => void;
  onDeleteTopic: (topicId: string) => void;
  onClearError: () => void;
}

export function HomeView({
  recentTopics,
  isLoading,
  errorMessage,
  isOffline,
  onAnalyze,
  onLoadSample,
  onOpenTopic,
  onDeleteTopic,
  onClearError,
}: HomeViewProps) {
  const [title, setTitle] = useState('');
  const [text, setText] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [localError, setLocalError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const combinedError = localError ?? errorMessage;

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null;
    setLocalError(null);
    onClearError();
    if (!file) {
      return;
    }
    const check = validateLectureInput({ text: '', file });
    if (!check.valid) {
      setLocalError(check.error ?? 'Fayl mos kelmadi.');
      setSelectedFile(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      return;
    }
    setSelectedFile(file);
  };

  const handleRemoveFile = () => {
    setSelectedFile(null);
    setLocalError(null);
    onClearError();
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setLocalError(null);
    onClearError();

    if (isOffline) {
      setLocalError(
        "Internet aloqasi yo'q. Matnni tahlil qilish uchun tarmoqqa ulaning yoki Namuna mavzuni oching."
      );
      return;
    }

    const validation = validateLectureInput({
      text,
      file: selectedFile,
    });
    if (!validation.valid) {
      setLocalError(validation.error ?? "Ma'lumotni tekshiring.");
      return;
    }

    await onAnalyze({
      title: title.trim(),
      text: text.trim(),
      file: selectedFile,
    });
  };

  return (
    <div className="space-y-8">
      <section className="space-y-2">
        <h1 className="max-w-2xl text-2xl font-bold tracking-tight text-[#1C1F1D] [text-wrap:balance] sm:text-3xl">
          Ma'ruzani yuklang, tushuning va o'zingizni sinang
        </h1>
        <p className="max-w-2xl text-base leading-relaxed text-[#585E5A]">
          Ma'ruza matnini joylashtiring yoki PDF fayl tanlang. Ilova qisqa konspekt, asosiy atamalar, flashcardlar va 10 ta test savolini tayyorlaydi.
        </p>
      </section>

      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
        <form
          onSubmit={handleSubmit}
          noValidate
          className="space-y-5 rounded-2xl border border-[#E6E4DD] bg-white p-4 sm:p-6 lg:col-span-7"
        >
          <div className="space-y-2">
            <label
              htmlFor="topic-title"
              className="block text-sm font-semibold text-[#1C1F1D]"
            >
              Mavzu nomi (ixtiyoriy)
            </label>
            <input
              id="topic-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              disabled={isLoading}
              placeholder="Masalan: Hujayra biologiyasi, 4-ma'ruza"
              className="min-h-[48px] w-full rounded-xl border border-[#E6E4DD] bg-[#FAF9F6] px-4 py-3 text-base text-[#1C1F1D] placeholder:text-[#787E7A] focus:border-[#1B4D3E] focus:bg-white focus:outline-none disabled:opacity-60"
            />
          </div>

          <div className="space-y-2">
            <label
              htmlFor="lecture-text"
              className="block text-sm font-semibold text-[#1C1F1D]"
            >
              Ma'ruza matni
            </label>
            <textarea
              id="lecture-text"
              rows={7}
              value={text}
              onChange={(e) => {
                setText(e.target.value);
                if (localError) setLocalError(null);
              }}
              disabled={isLoading}
              placeholder="Konspekt, darslikdan parcha yoki ma'ruza matnini shu yerga qo'ying..."
              className="w-full resize-y rounded-xl border border-[#E6E4DD] bg-[#FAF9F6] p-4 text-base leading-relaxed text-[#1C1F1D] placeholder:text-[#787E7A] focus:border-[#1B4D3E] focus:bg-white focus:outline-none disabled:opacity-60"
            />
          </div>

          <div className="space-y-2">
            <span className="block text-sm font-semibold text-[#1C1F1D]">
              Yoki PDF fayl yuklang
            </span>
            <input
              ref={fileInputRef}
              id="pdf-upload"
              type="file"
              accept="application/pdf,.pdf"
              onChange={handleFileChange}
              disabled={isLoading}
              tabIndex={-1}
              aria-hidden="true"
              className="hidden"
            />
            {selectedFile ? (
              <div className="flex min-h-[56px] items-center justify-between gap-3 rounded-xl border border-[#C5D8D0] bg-[#EAF1EE] px-4 py-2">
                <div className="flex min-w-0 items-center gap-3">
                  <FileText
                    className="h-5 w-5 shrink-0 text-[#1B4D3E]"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[#1C1F1D]">
                      {selectedFile.name}
                    </p>
                    <p className="text-xs text-[#585E5A] tabular-nums">
                      {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB · PDF hujjat
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleRemoveFile}
                  disabled={isLoading}
                  aria-label="Yuklangan PDF faylni olib tashlash"
                  className="inline-flex min-h-[48px] min-w-[48px] shrink-0 items-center justify-center rounded-xl text-[#1C1F1D] transition-colors hover:bg-[#DDE9E4] focus-visible:outline-2 focus-visible:outline-[#1B4D3E]"
                >
                  <X className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={isLoading}
                className="flex min-h-[56px] w-full items-center justify-center gap-3 rounded-xl border border-dashed border-[#C5D8D0] bg-[#FAF9F6] px-4 py-3 text-sm font-medium text-[#1C1F1D] transition-colors hover:border-[#1B4D3E] hover:bg-[#EAF1EE]/50 focus-visible:outline-2 focus-visible:outline-[#1B4D3E] disabled:opacity-60"
              >
                <Upload
                  className="h-5 w-5 shrink-0 text-[#1B4D3E]"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <span>PDF fayl tanlash (12 MB gacha)</span>
              </button>
            )}
          </div>

          {combinedError && (
            <div
              role="alert"
              className="flex items-start gap-3 rounded-xl border border-[#FECDCA] bg-[#FEF3F2] p-4 text-sm text-[#B42318]"
            >
              <AlertCircle
                className="mt-0.5 h-5 w-5 shrink-0"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <div className="space-y-1">
                <p className="font-semibold">Xatolik</p>
                <p>{combinedError}</p>
              </div>
            </div>
          )}

          {isLoading && (
            <div
              role="status"
              aria-live="polite"
              className="flex items-center gap-3 rounded-xl border border-[#C5D8D0] bg-[#EAF1EE] p-4 text-sm text-[#1B4D3E]"
            >
              <Loader2
                className="h-5 w-5 shrink-0 animate-spin"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <div>
                <p className="font-semibold">Ma'ruza tahlil qilinmoqda...</p>
                <p className="text-[#585E5A]">
                  Konspekt, flashcardlar va 10 ta test savoli tuzilmoqda.
                </p>
              </div>
            </div>
          )}

          <div className="flex flex-col gap-3 pt-2 sm:flex-row">
            <button
              type="submit"
              disabled={isLoading}
              className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#1B4D3E] px-6 py-3 text-base font-semibold text-white transition-colors hover:bg-[#143B2F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4D3E] disabled:cursor-not-allowed disabled:opacity-70"
            >
              {isLoading ? 'Tahlil qilinmoqda...' : 'Tahlil qilish'}
            </button>
            <button
              type="button"
              onClick={onLoadSample}
              disabled={isLoading}
              className="inline-flex min-h-[48px] items-center justify-center rounded-xl border border-[#E6E4DD] bg-[#FAF9F6] px-5 py-3 text-base font-semibold text-[#1C1F1D] transition-colors hover:bg-[#F3F2EE] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4D3E] disabled:opacity-60"
            >
              Namuna mavzu
            </button>
          </div>
        </form>

        <aside className="space-y-6 lg:col-span-5">
          <div className="space-y-4">
            <div className="flex items-baseline justify-between border-b border-[#E6E4DD] pb-3">
              <h2 className="text-lg font-bold text-[#1C1F1D]">
                Oxirgi mavzular
              </h2>
              <span className="text-xs font-medium text-[#787E7A] tabular-nums">
                {recentTopics.length} ta
              </span>
            </div>

            {recentTopics.length === 0 ? (
              <div className="rounded-2xl border border-[#E6E4DD] bg-[#F3F2EE]/60 p-6 text-center">
                <BookOpen
                  className="mx-auto mb-3 h-7 w-7 text-[#585E5A]"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <p className="text-sm font-semibold text-[#1C1F1D]">
                  Hali saqlangan mavzular yo'q
                </p>
                <p className="mt-1 text-sm text-[#585E5A]">
                  Ma'ruza yuklang yoki tayyor "Namuna mavzu" tugmasini bosing.
                </p>
                <button
                  type="button"
                  onClick={onLoadSample}
                  className="mt-4 inline-flex min-h-[48px] items-center justify-center rounded-xl border border-[#C5D8D0] bg-white px-5 py-2.5 text-sm font-semibold text-[#1B4D3E] transition-colors hover:bg-[#EAF1EE]"
                >
                  Namuna mavzuni ochish
                </button>
              </div>
            ) : (
              <ul className="divide-y divide-[#E6E4DD] rounded-2xl border border-[#E6E4DD] bg-white">
                {recentTopics.map((topic) => (
                  <li key={topic.id} className="flex items-center gap-1 p-2">
                    <button
                      type="button"
                      onClick={() => onOpenTopic(topic)}
                      aria-label={`"${topic.title}" mavzusini ochish`}
                      className="flex min-h-[56px] min-w-0 flex-1 items-center justify-between gap-3 rounded-xl px-3 py-2 text-left transition-colors hover:bg-[#FAF9F6] focus-visible:outline-2 focus-visible:outline-[#1B4D3E]"
                    >
                      <div className="min-w-0 space-y-1">
                        <p className="truncate text-sm font-semibold text-[#1C1F1D]">
                          {topic.title}
                        </p>
                        <p className="truncate text-xs text-[#585E5A] tabular-nums">
                          {topic.questions.length} ta savol · {topic.terms.length} ta atama · {formatShortUzDate(topic.createdAt)}
                        </p>
                      </div>
                      <ChevronRight
                        className="h-5 w-5 shrink-0 text-[#787E7A]"
                        strokeWidth={1.75}
                        aria-hidden="true"
                      />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteTopic(topic.id)}
                      aria-label={`"${topic.title}" mavzusini o'chirish`}
                      className="inline-flex min-h-[48px] min-w-[48px] shrink-0 items-center justify-center rounded-xl text-[#787E7A] transition-colors hover:bg-[#FEF3F2] hover:text-[#B42318] focus-visible:outline-2 focus-visible:outline-[#1B4D3E]"
                    >
                      <Trash2 className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
