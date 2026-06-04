import { createContext, useContext } from "react";
import type * as THREE from "three";
import type { RobotHandle } from "../components/LittleRobot";

type StoryRuntimeValue = {
  registerRobot: (handle: RobotHandle | null) => void;
  registerCamera: (camera: THREE.Camera | null) => void;
  getRobot: () => RobotHandle | undefined;
  getCamera: () => THREE.Camera | null;
};

export const StoryRuntimeContext = createContext<StoryRuntimeValue | null>(null);

export function useStoryRuntime() {
  const ctx = useContext(StoryRuntimeContext);
  if (!ctx) throw new Error("useStoryRuntime requires StoryRuntimeProvider");
  return ctx;
}
