import { useEffect } from "react";
import { useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import HeroCharacter from "../HeroCharacter";
import type { RobotHandle } from "../LittleRobot";
import PastelChapter from "./PastelChapter";
import { useStoryRuntime } from "../../story/StoryRuntimeContext";
import { getInitialCamera, type Lesson } from "../../types/lesson";

type GoingHomeWorldProps = {
  lesson: Lesson;
  chapterId: string;
  interactive: boolean;
};

export default function GoingHomeWorld({
  lesson,
  chapterId,
  interactive,
}: GoingHomeWorldProps) {
  const { camera, scene } = useThree();
  const { registerCamera, registerRobot } = useStoryRuntime();
  const chapter = lesson.chapters.find((c) => c.id === chapterId) ?? lesson.chapters[0];
  const initialCamera = getInitialCamera(lesson);

  useEffect(() => {
    registerCamera(camera);
    camera.position.set(initialCamera[0], initialCamera[1], initialCamera[2]);
    return () => registerCamera(null);
  }, [camera, initialCamera, registerCamera]);

  useEffect(() => {
    scene.background = new THREE.Color(chapter.sky);
    scene.fog = new THREE.Fog(chapter.fog, 8, 28);
  }, [chapter.sky, chapter.fog, scene]);

  const bindRobot = (handle: RobotHandle | null) => {
    registerRobot(handle);
  };

  return (
    <>
      <color attach="background" args={[chapter.sky]} />
      <fog attach="fog" args={[chapter.fog, 8, 28]} />
      <ambientLight intensity={0.65} />
      <directionalLight
        position={[5, 10, 5]}
        intensity={0.85}
        color="#FFF8F0"
        castShadow
        shadow-mapSize={[1024, 1024]}
      />
      <hemisphereLight args={[chapter.sky, chapter.ground, 0.45]} />

      <PastelChapter chapter={chapter} />

      <HeroCharacter ref={bindRobot} position={[-1, 0, 0]} />

      <OrbitControls
        enabled={interactive}
        makeDefault
        target={[0, 1, 0]}
        enablePan={false}
        maxPolarAngle={Math.PI / 2.1}
        minDistance={3}
        maxDistance={14}
      />
    </>
  );
}
