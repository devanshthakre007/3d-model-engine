import { useRef, useState } from "react";
import type { Lesson } from "../types/lesson";
import { playStory } from "../story/playStory";
import { useStoryRuntime } from "../story/StoryRuntimeContext";

type PictureBookUIProps = {
  lesson: Lesson;
  chapterId: string;
  onChapterChange: (chapterId: string) => void;
};

export default function PictureBookUI({
  lesson,
  chapterId,
  onChapterChange,
}: PictureBookUIProps) {
  const { getRobot, getCamera } = useStoryRuntime();
  const [started, setStarted] = useState(false);
  const [dialogue, setDialogue] = useState("");
  const [chapterTitle, setChapterTitle] = useState(lesson.chapters[0]?.title ?? "");
  const [isPlaying, setIsPlaying] = useState(false);
  const [finished, setFinished] = useState(false);
  const timelineRef = useRef<ReturnType<typeof playStory> | null>(null);

  const currentChapter =
    lesson.chapters.find((c) => c.id === chapterId) ?? lesson.chapters[0];

  const handleBegin = () => {
    setStarted(true);
    setDialogue("After a very long journey, a little robot sets off on a new path.");
    onChapterChange("dawn");
  };

  const handlePlay = () => {
    if (isPlaying) return;
    timelineRef.current?.kill();
    setIsPlaying(true);
    setFinished(false);

    timelineRef.current = playStory(
      lesson.story,
      { getRobot, getCamera },
      {
        onSpeak: setDialogue,
        onChapter: (id) => {
          onChapterChange(id);
          const ch = lesson.chapters.find((c) => c.id === id);
          if (ch) setChapterTitle(ch.title);
        },
        onComplete: () => {
          setIsPlaying(false);
          setFinished(true);
          setDialogue("The end. Thank you for reading.");
        },
      },
    );
  };

  const handleReset = () => {
    timelineRef.current?.kill();
    getRobot()?.reset();
    setIsPlaying(false);
    setFinished(false);
    setStarted(false);
    setDialogue("");
    onChapterChange("dawn");
    setChapterTitle(lesson.chapters[0]?.title ?? "");
  };

  if (!started) {
    return (
      <div className="picture-book">
        <div className="picture-book__title-screen">
          <p className="picture-book__eyebrow">An interactive Story Session</p>
          <h1>3d-story</h1>
          <button type="button" className="picture-book__cta" onClick={handleBegin}>
            Begin
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="picture-book">
      <header className="picture-book__header">
        <span className="picture-book__chapter">{currentChapter?.title ?? chapterTitle}</span>
      </header>

      <footer className="picture-book__footer">
        {dialogue && (
          <div className="picture-book__narration">
            <p>{dialogue}</p>
          </div>
        )}

        <div className="picture-book__actions">
          {!isPlaying && !finished && (
            <button type="button" className="picture-book__cta" onClick={handlePlay}>
              {dialogue ? "Continue story" : "Play story"}
            </button>
          )}
          {isPlaying && <span className="picture-book__status">…</span>}
          {(finished || dialogue) && (
            <button type="button" className="picture-book__secondary" onClick={handleReset}>
              Start over
            </button>
          )}
        </div>

        <p className="picture-book__hint">Drag to look around · Scroll to zoom</p>
      </footer>
    </div>
  );
}
