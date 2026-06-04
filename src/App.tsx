import { useState } from "react";
import { Canvas } from "@react-three/fiber";
import GoingHomeWorld from "./components/going-home/GoingHomeWorld";
import PictureBookUI from "./components/PictureBookUI";
import { StoryRuntimeProvider } from "./story/StoryRuntimeProvider";
import { currentLesson } from "./story/loadLesson";
import "./App.css";

export default function App() {
  const [chapterId, setChapterId] = useState("dawn");

  return (
    <StoryRuntimeProvider>
      <Canvas
        shadows
        style={{ width: "100%", height: "100%", display: "block" }}
        camera={{ position: [0, 2.5, 9], fov: 45 }}
        dpr={[1, 2]}
      >
        <GoingHomeWorld
          lesson={currentLesson}
          chapterId={chapterId}
          interactive
        />
      </Canvas>

      <PictureBookUI
        lesson={currentLesson}
        chapterId={chapterId}
        onChapterChange={setChapterId}
      />
    </StoryRuntimeProvider>
  );
}
