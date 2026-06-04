import type { StoryStep } from "./story";

export type ChapterDefinition = {
  id: string;
  title: string;
  sky: string;
  ground: string;
  fog: string;
};

export type Lesson = {
  id: string;
  title: string;
  subtitle?: string;
  chapters: ChapterDefinition[];
  story: StoryStep[];
};

export function getInitialCamera(lesson: Lesson): [number, number, number] {
  const pan = lesson.story.find(
    (s): s is Extract<StoryStep, { action: "cameraPan" }> => s.action === "cameraPan",
  );
  return pan?.from ?? [0, 2.5, 9];
}
