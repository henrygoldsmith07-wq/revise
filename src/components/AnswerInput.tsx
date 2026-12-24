"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { aiOcr } from "@/lib/optional-ai";
import { imageForAi } from "@/lib/file-data";
import { insertMathToken, MATH_TOKENS, type MathTokenId } from "@/domain/math-input";
import { Button, cx } from "./ui";
import { DictateIcon, DictateStopIcon, ICON_SIZE, PhotoIcon } from "./icons";

// Three ways in, because exam answers are not all typed: keyboard, voice, and
// a photo of handwritten working. Voice and photo are progressive
// enhancements — if the browser lacks speech recognition or no vision model is
// configured, those controls explain themselves and the textarea still works.

interface SpeechRecognitionLike extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  start(): void;
  stop(): void;
  onresult: ((event: { resultIndex: number; results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
}

function getRecognitionConstructor(): (new () => SpeechRecognitionLike) | undefined {
  if (typeof window === "undefined") return undefined;
  return (
    (window as unknown as { SpeechRecognition?: new () => SpeechRecognitionLike }).SpeechRecognition ??
    (window as unknown as { webkitSpeechRecognition?: new () => SpeechRecognitionLike }).webkitSpeechRecognition
  );
}

function getRecognition(): SpeechRecognitionLike | null {
  const ctor = getRecognitionConstructor();
  return ctor ? new ctor() : null;
}

// Support is read through useSyncExternalStore so the server renders `false`
// and the client corrects it after hydration, with no setState-in-effect.
const NO_SUBSCRIBE = () => () => {};
const speechSupported = () => Boolean(getRecognitionConstructor());
const speechUnsupportedOnServer = () => false;

export function AnswerInput({
  value,
  onChange,
  placeholder,
  rows = 5,
  id,
  label = "Your answer",
  describedBy,
  helperContext,
  mathMode = false,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  rows?: number;
  id?: string;
  label?: string;
  describedBy?: string;
  helperContext?: string;
  /** Show a compact maths-symbol palette for algebra/calculation answers. */
  mathMode?: boolean;
}) {
  const [listening, setListening] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [photoDraft, setPhotoDraft] = useState<string | null>(null);
  const [mathOpen, setMathOpen] = useState(false);
  const speechAvailable = useSyncExternalStore(NO_SUBSCRIBE, speechSupported, speechUnsupportedOnServer);
  const recognition = useRef<SpeechRecognitionLike | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const helperSuffix = helperContext ? ` for ${helperContext}` : "";

  // Dictation results arrive asynchronously, long after the render that
  // started them, so the callback needs the latest value rather than the one
  // captured when recognition began.
  const valueRef = useRef(value);
  useEffect(() => {
    valueRef.current = value;
  }, [value]);

  const emitChange = (next: string) => {
    valueRef.current = next;
    onChange(next);
  };

  const toggleVoice = () => {
    if (listening) {
      recognition.current?.stop();
      return;
    }
    const engine = getRecognition();
    if (!engine) {
      setStatus("This browser has no speech recognition. Chrome and Edge do.");
      return;
    }
    engine.continuous = true;
    engine.interimResults = false;
    engine.lang = "en-GB";
    engine.onresult = (event) => {
      let addition = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        if (result.isFinal) addition += result[0].transcript;
      }
      if (addition) emitChange(`${valueRef.current}${valueRef.current ? " " : ""}${addition.trim()}`);
    };
    engine.onend = () => setListening(false);
    engine.onerror = () => {
      setListening(false);
      setStatus("Dictation stopped. Check the microphone permission.");
    };
    recognition.current = engine;
    engine.start();
    setListening(true);
    setStatus(null);
  };

  const insertMath = (tokenId: MathTokenId) => {
    const textarea = textareaRef.current;
    const start = textarea?.selectionStart ?? valueRef.current.length;
    const end = textarea?.selectionEnd ?? start;
    const inserted = insertMathToken(valueRef.current, tokenId, start, end);
    emitChange(inserted.value);
    requestAnimationFrame(() => {
      const current = textareaRef.current;
      current?.focus();
      current?.setSelectionRange(inserted.selectionStart, inserted.selectionEnd);
    });
  };

  const onPhoto = async (file: File) => {
    try {
      setStatus("Reading your handwriting…");
      // Re-encoded first so camera metadata (location, device, time) never leaves.
      const image = await imageForAi(file);
      const result = await aiOcr(image.base64, image.mediaType, "handwriting");
      if (!result.data.text) {
        setStatus(result.note ? `${result.note} Type your answer instead.` : "Could not transcribe that image — type your answer instead.");
        return;
      }
      setPhotoDraft(result.data.text);
      setStatus(
        result.data.confidence < 0.6
          ? "Some handwriting was unclear. Check the signs, powers and units in the transcription."
          : "Check the transcription against your working before using it.",
      );
    } catch {
      setStatus("Could not read that photo — type your answer instead.");
    }
  };

  return (
    <div>
      {photoDraft !== null ? (
        <div className="mb-3 space-y-2 rounded-lg border border-line p-3">
          <label className="text-sm font-medium">Check your handwritten working
            <textarea className="field mt-2" aria-label={`Handwriting transcription${helperSuffix}`} rows={5} value={photoDraft} onChange={(e) => setPhotoDraft(e.target.value)} />
          </label>
          <div className="flex gap-2">
            <Button type="button" size="sm" aria-label={`Use this transcription${helperSuffix}`} onClick={() => {
              emitChange(valueRef.current ? `${valueRef.current}\n${photoDraft}` : photoDraft);
              setPhotoDraft(null);
              setStatus("Your checked transcription has been added to the answer.");
            }}>Use this transcription</Button>
            <Button type="button" size="sm" variant="ghost" aria-label={`Discard${helperSuffix}`} onClick={() => setPhotoDraft(null)}>Discard</Button>
          </div>
        </div>
      ) : null}
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <textarea
        ref={textareaRef}
        id={id}
        value={value}
        onChange={(e) => emitChange(e.target.value)}
        rows={rows}
        placeholder={placeholder ?? "Write your answer as you would in the exam…"}
        className="field nice-scroll resize-y font-normal text-base leading-6"
        aria-label={id ? undefined : label}
        aria-describedby={describedBy}
      />
      <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
        <Button
          size="sm"
          variant="ghost"
          type="button"
          onClick={toggleVoice}
          aria-pressed={listening}
          aria-label={`${listening ? "Stop dictation" : "Dictate"}${helperSuffix}`}
          className={cx("min-h-10 max-sm:min-h-11", listening && "text-danger")}
          title={speechAvailable ? "Dictate your answer" : "Speech recognition unavailable in this browser"}
        >
          {listening ? (
            <>
              <DictateStopIcon size={ICON_SIZE.sm} aria-hidden />
              Stop dictation
            </>
          ) : (
            <>
              <DictateIcon size={ICON_SIZE.sm} aria-hidden />
              Dictate
            </>
          )}
        </Button>
        <Button size="sm" variant="ghost" type="button" aria-label={`Photo of working${helperSuffix}`} onClick={() => fileInput.current?.click()} className="min-h-10 max-sm:min-h-11">
          <PhotoIcon size={ICON_SIZE.sm} aria-hidden />
          Photo of working
        </Button>
        <input
          ref={fileInput}
          type="file"
          accept="image/*"
          capture="environment"
          className="sr-only"
          aria-label={`Upload photo of handwritten working${helperSuffix}`}
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) void onPhoto(file);
            e.target.value = "";
          }}
        />
        {mathMode ? (
          <Button
            size="sm"
            variant="ghost"
            type="button"
            onClick={() => setMathOpen((open) => !open)}
            aria-expanded={mathOpen}
            aria-controls={id ? `${id}-math-tools` : undefined}
            aria-label={`Maths symbols${helperSuffix}`}
            className="min-h-10 max-sm:min-h-11"
          >
            Maths symbols
          </Button>
        ) : null}
        {value.trim() ? (
          <span className="text-[11px] text-ink3 sm:ml-auto tabular-nums">
            {value.trim().split(/\s+/).length} words
          </span>
        ) : null}
      </div>
      {mathMode && mathOpen ? (
        <div
          id={id ? `${id}-math-tools` : undefined}
          className="mt-2 rounded-lg border border-line bg-surface2 p-2"
          role="group"
          aria-label={`Maths symbols${helperSuffix}`}
        >
          <p className="text-[10px] uppercase tracking-wide text-ink3 font-semibold mb-1.5">
            Insert at cursor
          </p>
          <div className="flex flex-wrap gap-1">
            {MATH_TOKENS.map((token) => (
              <button
                key={token.id}
                type="button"
                title={token.title}
                aria-label={`${token.title}${helperSuffix}`}
                onClick={() => insertMath(token.id)}
                className="min-w-10 min-h-10 max-sm:min-w-11 max-sm:min-h-11 rounded-lg border border-line bg-surface px-2 text-sm font-medium text-ink hover:border-ink3 active:scale-[0.98]"
              >
                {token.label}
              </button>
            ))}
          </div>
          <p className="text-[11px] text-ink3 mt-1.5">
            Select part of your working before pressing x², x³, √ or a/b to wrap it.
          </p>
        </div>
      ) : null}
      {status ? (
        <p className="text-[11px] text-ink3 mt-1" role="status" aria-live="polite">
          {status}
        </p>
      ) : null}
    </div>
  );
}

export function toBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(",")[1] ?? "");
    reader.onerror = () => reject(new Error("Could not read that file."));
    reader.readAsDataURL(file);
  });
}
