import { forwardRef, Suspense } from "react";
import { Html } from "@react-three/drei";
import GlbHero from "./HeroModel";
import type { RobotHandle } from "./LittleRobot";

type HeroCharacterProps = {
  position?: [number, number, number];
  scale?: number;
};

function LoadingHero() {
  return (
    <Html center distanceFactor={8}>
      <div
        style={{
          color: "#3d3548",
          fontFamily: "Georgia, serif",
          fontSize: "14px",
          whiteSpace: "nowrap",
          background: "rgba(255,252,248,0.85)",
          padding: "8px 14px",
          borderRadius: "2px",
        }}
      >
        Loading hero…
      </div>
    </Html>
  );
}

const HeroCharacter = forwardRef<RobotHandle, HeroCharacterProps>(
  function HeroCharacter(props, ref) {
    return (
      <Suspense fallback={<LoadingHero />}>
        <GlbHero ref={ref} {...props} />
      </Suspense>
    );
  },
);

export default HeroCharacter;
