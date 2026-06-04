import gsap from "gsap";
import type * as THREE from "three";
import type { RobotHandle } from "../components/LittleRobot";
import type { StoryStep } from "../types/story";

type StoryCallbacks = {
  onSpeak?: (text: string) => void;
  onChapter?: (chapterId: string, title?: string) => void;
  onComplete?: () => void;
};

type StoryContext = {
  getRobot: () => RobotHandle | undefined;
  getCamera: () => THREE.Camera | null;
};

export function playStory(
  steps: StoryStep[],
  context: StoryContext,
  callbacks: StoryCallbacks = {},
): gsap.core.Timeline {
  const timeline = gsap.timeline({
    onComplete: () => {
      context.getRobot()?.setIdle(true);
      callbacks.onComplete?.();
    },
  });

  context.getRobot()?.setIdle(false);

  steps.forEach((step) => {
    switch (step.action) {
      case "cameraPan": {
        const camera = context.getCamera();
        if (!camera) break;
        if (step.from) {
          timeline.set(camera.position, {
            x: step.from[0],
            y: step.from[1],
            z: step.from[2],
          });
        }
        timeline.to(camera.position, {
          x: step.to[0],
          y: step.to[1],
          z: step.to[2],
          duration: step.duration ?? 2,
          ease: "power2.inOut",
        });
        break;
      }
      case "chapter":
        timeline.add(() => callbacks.onChapter?.(step.chapter));
        timeline.to({}, { duration: step.duration ?? 1 });
        break;
      case "walk": {
        const robot = context.getRobot();
        if (robot) timeline.add(robot.walkTo(step.to, step.duration ?? 2));
        break;
      }
      case "wave": {
        const robot = context.getRobot();
        if (robot) timeline.add(robot.wave(step.duration ?? 1.5));
        break;
      }
      case "look": {
        const robot = context.getRobot();
        if (robot) timeline.add(robot.look(step.direction, step.duration ?? 0.5));
        break;
      }
      case "speak":
        timeline.add(() => callbacks.onSpeak?.(step.text));
        if (context.getRobot()) {
          timeline.add(context.getRobot()!.speak(step.duration ?? 2));
        } else {
          timeline.to({}, { duration: step.duration ?? 2 });
        }
        break;
      case "wait":
        timeline.to({}, { duration: step.duration });
        break;
    }
  });

  return timeline;
}
