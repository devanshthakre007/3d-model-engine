export type WalkStep = {
  action: "walk";
  to: [number, number, number];
  duration?: number;
};

export type WaveStep = {
  action: "wave";
  duration?: number;
};

export type LookStep = {
  action: "look";
  direction: "left" | "right" | "center";
  duration?: number;
};

export type SpeakStep = {
  action: "speak";
  text: string;
  duration?: number;
};

export type WaitStep = {
  action: "wait";
  duration: number;
};

export type CameraPanStep = {
  action: "cameraPan";
  from?: [number, number, number];
  to: [number, number, number];
  duration?: number;
};

export type ChapterStep = {
  action: "chapter";
  chapter: string;
  duration?: number;
};

export type StoryStep =
  | WalkStep
  | WaveStep
  | LookStep
  | SpeakStep
  | WaitStep
  | CameraPanStep
  | ChapterStep;
