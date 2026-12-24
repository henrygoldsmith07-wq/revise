"use client";

import Link from "next/link";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { LessonMode } from "@/components/LessonMode";
import { SubjectPicker } from "@/components/SubjectPicker";
import { allSubjects, allTopics, getQualification, getSubject, getTopic } from "@/domain/curriculum";
import { adaptiveReturnHref, resolveLessonSubject } from "@/domain/study-navigation";
import { useStoreFields } from "@/state/store";
import { ButtonLink, Panel, Pill } from "@/components/ui";

// /lesson — learn a topic from zero. Lists topics for the selected subject and
// hands off to LessonMode; entry point for learning before flashcards.
export default function LessonPage() {
  return (
    <Suspense fallback={null}>
      <LessonBrowser />
    </Suspense>
  );
}

function LessonBrowser() {
  const params = useSearchParams();
  // A new deep link must reset a prior manual selection, even on client navigation.
  return <LessonBrowserForRequest key={`${params.get("subject") ?? ""}:${params.get("topic") ?? ""}:${params.get("checkpoint") ?? ""}`} />;
}

function LessonBrowserForRequest() {
  const store = useStoreFields("settings", "updateSettings");
  const params = useSearchParams();
  const subjects = useMemo(
    () => allSubjects().filter((s) => store.settings.subjectIds.includes(s.id)),
    [store.settings.subjectIds],
  );
  const subjectOptions = useMemo(
    () =>
      subjects.map((subject) => ({
        id: subject.id,
        name: subject.name,
        detail: subject.specCode ? `Spec ${subject.specCode}` : "Step-by-step checkpoints",
      })),
    [subjects],
  );
  const topicParam = params.get("topic");
  const returnHref = params.get("from") === "adaptive" ? adaptiveReturnHref(params.get("return")) : null;

  // Explicit subject, then the linked topic's subject, then the remembered path.
  // A topic-only repair/practical link must not open another enrolled subject.
  const [subjectId, setSubjectId] = useState(() => resolveLessonSubject({
    enrolledSubjectIds: subjects.map((subject) => subject.id),
    requestedSubject: params.get("subject"),
    topicSubject: topicParam ? getTopic(topicParam)?.subjectId : null,
    rememberedSubject: store.settings.lastLessonSubject,
  }));
  // A guide page's lesson link names a subject the visitor may not have picked
  // in onboarding. The roadmap only opens enrolled subjects, so say which
  // subject the link needed instead of silently showing another roadmap.
  const requestedSubjectId = params.get("subject") ?? (topicParam ? getTopic(topicParam)?.subjectId : null) ?? null;
  const requestedSubject = requestedSubjectId ? getSubject(requestedSubjectId) : undefined;
  const requestedSubjectOutside = Boolean(requestedSubject && !store.settings.subjectIds.includes(requestedSubject.id));
  const requestedQualification = requestedSubject ? getQualification(requestedSubject.qualificationId) : undefined;
  const topics = useMemo(() => (subjectId ? allTopics([subjectId]) : []), [subjectId]);
  const initialTopicId = topicParam && topics.some((topic) => topic.id === topicParam) ? topicParam : undefined;
  // A marked answer links to the checkpoint that teaches the point it lost
  // (`checkpoint=<spec point id>`); LessonMode falls back to the topic's
  // first checkpoint when the id is not one of the topic's.
  const initialCheckpointId = initialTopicId ? params.get("checkpoint") ?? undefined : undefined;
  const [lessonActive, setLessonActive] = useState(Boolean(initialTopicId));
  const roadmapHeadingRef = useRef<HTMLHeadingElement>(null);
  const wasLessonActive = useRef(lessonActive);

  useEffect(() => {
    if (wasLessonActive.current && !lessonActive) {
      window.scrollTo({ top: 0, behavior: "auto" });
      roadmapHeadingRef.current?.focus({ preventScroll: true });
    }
    wasLessonActive.current = lessonActive;
  }, [lessonActive]);

  const changeSubject = (value: string) => {
    setSubjectId(value);
    if (value) void store.updateSettings({ lastLessonSubject: value });
  };

  const lessonMode = subjectId ? (
    <LessonMode
      key={`${subjectId}:${initialTopicId ?? ""}:${initialCheckpointId ?? ""}`}
      topics={topics}
      initialTopicId={initialTopicId}
      initialCheckpointId={initialCheckpointId}
      onActiveChange={setLessonActive}
      onExit={() => setSubjectId("")}
    />
  ) : null;

  return (
    <div className={lessonActive ? "max-w-3xl mx-auto" : "max-w-3xl mx-auto space-y-5"}>
      <header hidden={lessonActive} className={lessonActive ? "hidden" : undefined}>
        <p className="text-[11px] uppercase tracking-[0.13em] text-ink3 font-bold">Learn</p>
        <h1 ref={roadmapHeadingRef} tabIndex={-1} className="text-xl font-semibold tracking-tight mt-1 focus:outline-none">Learning roadmap</h1>
        <p className="text-sm text-ink3 mt-0.5">
          Follow your subject from foundations to exam-ready ideas with detailed, step-by-step lessons.
        </p>
        <nav aria-label="Other ways to learn" className="mt-2 flex flex-wrap gap-x-4 text-sm text-ink2">
          <Link href="/tutor" className="inline-flex min-h-11 items-center underline underline-offset-4 hover:text-ink">Ask the tutor</Link>
          <Link href="/study" className="inline-flex min-h-11 items-center underline underline-offset-4 hover:text-ink">Choose how to study</Link>
        </nav>
      </header>

      {requestedSubjectOutside && requestedSubject && !lessonActive ? (
        <Panel className="border-accent/40">
          <p className="text-sm text-ink">
            {[requestedQualification?.name, requestedSubject.name].filter(Boolean).join(" ")} is not in your subjects, so this lesson is not open. Add it in Settings to learn it.
          </p>
          <ButtonLink href="/settings" variant="primary" className="mt-2 inline-block">Open Settings</ButtonLink>
        </Panel>
      ) : null}

      <section aria-label="Choose a lesson subject" hidden={lessonActive} className={lessonActive ? "hidden" : "card bg-surface2/40 p-3 sm:p-4"}>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-[11px] uppercase tracking-wide text-ink3 font-semibold">Choose a subject</p>
            <p className="mt-0.5 text-xs text-ink3">Pick a path to see its units and checkpoint lessons.</p>
          </div>
          {subjectId ? <Pill tone="accent">{subjects.find((subject) => subject.id === subjectId)?.name ?? "your course"}</Pill> : null}
        </div>
        {subjectOptions.length ? (
          <div className="mt-3">
            <SubjectPicker
              options={subjectOptions}
              selectedIds={subjectId ? [subjectId] : []}
              onChange={(ids) => {
                const next = ids[0];
                if (next) changeSubject(next);
              }}
              selectionMode="single"
              ariaLabel="Lesson subject"
              density="compact"
            />
          </div>
        ) : (
          <div className="mt-3 rounded-xl border border-dashed border-line px-3 py-2.5 text-xs text-ink3">
            <p>Add a subject in Settings to open its roadmap.</p>
            <ButtonLink href="/settings" variant="primary" className="mt-2 inline-block">Open Settings</ButtonLink>
          </div>
        )}
      </section>

      {subjectId ? (
        <>
          {returnHref ? (
            <p hidden={lessonActive} className={lessonActive ? "hidden" : "text-[11px] text-ink3"}>
              Opened from your session — <a className="underline hover:text-ink" href={returnHref}>go back to it</a> when you are ready.
            </p>
          ) : null}
          {lessonMode}
        </>
      ) : null}
    </div>
  );
}
