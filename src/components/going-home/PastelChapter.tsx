import { Float, Stars } from "@react-three/drei";
import type { ChapterDefinition } from "../../types/lesson";

type PastelChapterProps = {
  chapter: ChapterDefinition;
};

function FloatingShape({
  position,
  color,
  shape,
  size = 0.4,
  speed = 1,
}: {
  position: [number, number, number];
  color: string;
  shape: "sphere" | "box" | "cone";
  size?: number;
  speed?: number;
}) {
  return (
    <Float speed={speed} rotationIntensity={0.15} floatIntensity={0.35}>
      <mesh position={position} castShadow receiveShadow>
        {shape === "sphere" && <sphereGeometry args={[size, 12, 12]} />}
        {shape === "box" && <boxGeometry args={[size, size, size]} />}
        {shape === "cone" && <coneGeometry args={[size * 0.8, size * 1.4, 6]} />}
        <meshStandardMaterial color={color} roughness={0.95} metalness={0} />
      </mesh>
    </Float>
  );
}

function StarField() {
  return <Stars radius={40} depth={30} count={1200} factor={3} saturation={0.15} fade speed={0.4} />;
}

const CHAPTER_PROPS: Record<
  string,
  { shapes: Array<{ pos: [number, number, number]; color: string; shape: "sphere" | "box" | "cone" }> }
> = {
  dawn: {
    shapes: [
      { pos: [-3, 0.8, -2], color: "#E8B4B8", shape: "cone" },
      { pos: [4, 0.6, -3], color: "#B4D4E8", shape: "sphere" },
      { pos: [-1, 1.2, 2], color: "#D5E8C5", shape: "box" },
    ],
  },
  plains: {
    shapes: [
      { pos: [-2, 1.5, -1], color: "#F2C4D8", shape: "sphere" },
      { pos: [3, 2, 0], color: "#C4E8F2", shape: "box" },
      { pos: [0, 1.8, -3], color: "#E8D5A3", shape: "cone" },
      { pos: [-4, 1.2, 2], color: "#D5C4F2", shape: "sphere" },
    ],
  },
  garden: {
    shapes: [
      { pos: [-1.5, 0.9, 1], color: "#F2B4C4", shape: "sphere" },
      { pos: [2, 1.4, -2], color: "#B4E8D5", shape: "box" },
      { pos: [3.5, 0.7, 1.5], color: "#E8C4F2", shape: "cone" },
    ],
  },
  night: { shapes: [] },
};

export default function PastelChapter({ chapter }: PastelChapterProps) {
  const props = CHAPTER_PROPS[chapter.id] ?? CHAPTER_PROPS.dawn;

  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[40, 40]} />
        <meshStandardMaterial color={chapter.ground} roughness={1} />
      </mesh>

      {chapter.id === "dawn" &&
        [0, 1, 2].map((i) => (
          <mesh key={i} position={[(i - 1) * 5, 0.4, -6]} castShadow>
            <coneGeometry args={[1.8, 1.2, 5]} />
            <meshStandardMaterial color={i === 1 ? "#D5E8D5" : "#C5D8C5"} roughness={0.95} />
          </mesh>
        ))}

      {props.shapes.map((s, i) => (
        <FloatingShape
          key={i}
          position={s.pos}
          color={s.color}
          shape={s.shape}
          size={0.35 + (i % 3) * 0.08}
          speed={0.5 + i * 0.1}
        />
      ))}

      {chapter.id === "night" && <StarField />}
    </group>
  );
}
