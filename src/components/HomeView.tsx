import { useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  AlertCircle,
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
    <div className="space-y-6">
      <section className="space-y-2 border-b border-[#E6E4DD] pb-4">
        <h1 className="max-w-2xl text-[26px] font-bold leading-[1.25] tracking-[-0.02em] text-[#1C1F1D] [text-wrap:balance]">
          Ma'ruzani yuklang, tushuning va o'zingizni sinang
        </h1>
        <p className="max-w-2xl text-[15px] leading-[1.55] text-[#585E5A]">
          Matn joylashtiring yoki PDF tanlang: qisqa konspekt, atamalar, flashcardlar va 10 ta test savoli tayyorlanadi.
        </p>
      </section>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <form
          onSubmit={handleSubmit}
          noValidate
          className="space-y-4 lg:col-span-7"
        >
          <div className="space-y-1.5">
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
              className="min-h-[48px] w-full rounded-xl border border-[#DDDAD0] bg-white px-4 py-2.5 text-[15px] text-[#1C1F1D] placeholder:text-[#787E7A] focus:border-[#1B4D3E] focus:outline-none disabled:opacity-60"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="lecture-text"
              className="block text-sm font-semibold text-[#1C1F1D]"
            >
              Ma'ruza matni
            </label>
            <textarea
              id="lecture-text"
              rows={4}
              value={text}
              onChange={(e) => {
                setText(e.target.value);
                if (localError) setLocalError(null);
              }}
              disabled={isLoading}
              placeholder="Konspekt, darslikdan parcha yoki ma'ruza matnini shu yerga qo'ying..."
              className="w-full resize-y rounded-xl border border-[#DDDAD0] bg-white p-3.5 text-[15px] leading-[1.55] text-[#1C1F1D] placeholder:text-[#787E7A] focus:border-[#1B4D3E] focus:outline-none disabled:opacity-60"
            />
          </div>

          <div className="space-y-1.5">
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
              <div className="flex min-h-[48px] items-center justify-between gap-3 border-y border-[#C5D8D0] bg-[#EAF1EE]/70 px-3 py-2">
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
                className="flex min-h-[48px] w-full items-center justify-center gap-2.5 rounded-xl border border-dashed border-[#C5D8D0] bg-white px-4 py-2.5 text-sm font-medium text-[#1C1F1D] transition-colors hover:border-[#1B4D3E] hover:bg-[#EAF1EE]/40 focus-visible:outline-2 focus-visible:outline-[#1B4D3E] disabled:opacity-60"
              >
                <Upload
                  className="h-4 w-4 shrink-0 text-[#1B4D3E]"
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
              className="flex items-start gap-3 border-y border-[#FECDCA] bg-[#FEF3F2] px-3 py-3 text-sm text-[#B42318]"
            >
              <AlertCircle
                className="mt-0.5 h-5 w-5 shrink-0"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <div className="space-y-0.5">
                <p className="font-semibold">Xatolik</p>
                <p>{combinedError}</p>
              </div>
            </div>
          )}

          {isLoading && (
            <div
              role="status"
              aria-live="polite"
              className="flex items-center gap-3 border-y border-[#C5D8D0] bg-[#EAF1EE] px-3 py-3 text-sm text-[#1B4D3E]"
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

          <div className="space-y-2 pt-1">
            <button
              type="submit"
              disabled={isLoading}
              className="inline-flex min-h-[48px] w-full items-center justify-center rounded-xl bg-[#1B4D3E] px-6 py-3 text-base font-semibold text-white transition-colors hover:bg-[#143B2F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4D3E] disabled:cursor-not-allowed disabled:opacity-70"
            >
              {isLoading ? 'Tahlil qilinmoqda...' : 'Tahlil qilish'}
            </button>

            <div className="flex justify-center">
              <button
                type="button"
                onClick={onLoadSample}
                disabled={isLoading}
                className="inline-flex min-h-[48px] items-center justify-center px-3 text-[15px] font-semibold text-[#1B4D3E] underline underline-offset-4 decoration-[#1B4D3E]/70 transition-colors hover:text-[#143B2F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4D3E] disabled:opacity-60"
              >
                Namuna mavzu
              </button>
            </div>
          </div>
        </form>

        <aside className="space-y-4 border-t border-[#E6E4DD] pt-6 lg:col-span-5 lg:border-t-0 lg:border-l lg:pl-6 lg:pt-0">
          <div className="flex items-baseline justify-between border-b border-[#E6E4DD] pb-3">
            <h2 className="text-lg font-bold tracking-[-0.01em] text-[#1C1F1D]">
              Oxirgi mavzular
            </h2>
            <span className="text-[13px] font-medium text-[#585E5A] tabular-nums">
              {recentTopics.length} ta
            </span>
          </div>

          {recentTopics.length === 0 ? (
            <div className="py-4">
              <p className="text-[15px] font-semibold text-[#1C1F1D]">
                Hali saqlangan mavzular yo'q
              </p>
              <p className="mt-1 text-[14px] leading-relaxed text-[#585E5A]">
                Yuklangan va ko'rilgan ma'ruzalaringiz shu yerda saqlanadi.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-[#E6E4DD]">
              {recentTopics.map((topic) => (
                <li key={topic.id} className="flex items-center gap-1 py-1">
                  <button
                    type="button"
                    onClick={() => onOpenTopic(topic)}
                    aria-label={`"${topic.title}" mavzusini ochish`}
                    className="flex min-h-[56px] min-w-0 flex-1 items-center justify-between gap-3 py-2 text-left transition-colors hover:text-[#1B4D3E] focus-visible:outline-2 focus-visible:outline-[#1B4D3E]"
                  >
                    <div className="min-w-0 space-y-1">
                      <p className="truncate text-[15px] font-semibold text-[#1C1F1D]">
                        {topic.title}
                      </p>
                      <p className="truncate text-[13px] text-[#585E5A] tabular-nums">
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
                    className="inline-flex min-h-[48px] min-w-[48px] shrink-0 items-center justify-center rounded-xl text-[#787E7A] transition-colors hover:text-[#B42318] focus-visible:outline-2 focus-visible:outline-[#1B4D3E]"
                  >
                    <Trash2 className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </aside>
      </div>
    </div>
  );
}
