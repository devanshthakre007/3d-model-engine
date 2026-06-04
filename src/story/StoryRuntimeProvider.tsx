import { useMemo, useRef } from "react";
import type * as THREE from "three";
import type { RobotHandle } from "../components/LittleRobot";
import { StoryRuntimeContext } from "./StoryRuntimeContext";

export function StoryRuntimeProvider({ children }: { children: React.ReactNode }) {
  const robotRef = useRef<RobotHandle | null>(null);
  const cameraRef = useRef<THREE.Camera | null>(null);

  const value = useMemo(
    () => ({
      registerRobot: (handle: RobotHandle | null) => {
        robotRef.current = handle;
      },
      registerCamera: (camera: THREE.Camera | null) => {
        cameraRef.current = camera;
      },
      getRobot: () => robotRef.current ?? undefined,
      getCamera: () => cameraRef.current,
    }),
    [],
  );

  return (
    <StoryRuntimeContext.Provider value={value}>{children}</StoryRuntimeContext.Provider>
  );
}
