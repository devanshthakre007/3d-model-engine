import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
} from "react";
import { useFrame } from "@react-three/fiber";
import gsap from "gsap";
import * as THREE from "three";

type RobotCharacterProps = {
  position?: [number, number, number];
  scale?: number;
};

export type RobotHandle = {
  walkTo: (to: [number, number, number], duration?: number) => gsap.core.Tween;
  wave: (duration?: number) => gsap.core.Timeline;
  look: (direction: "left" | "right" | "center", duration?: number) => gsap.core.Tween;
  speak: (duration?: number) => gsap.core.Timeline;
  setIdle: (enabled: boolean) => void;
  reset: () => void;
};

const LOOK_ANGLES = {
  left: 0.6,
  right: -0.6,
  center: 0,
} as const;

function MetalMaterial({ color }: { color: string }) {
  return (
    <meshStandardMaterial
      color={color}
      metalness={0.85}
      roughness={0.25}
    />
  );
}

const RobotCharacter = forwardRef<RobotHandle, RobotCharacterProps>(
  function RobotCharacter({ position = [0, 0, 0], scale = 1 }, ref) {
    const groupRef = useRef<THREE.Group>(null!);
    const leftArmRef = useRef<THREE.Group>(null!);
    const rightArmRef = useRef<THREE.Group>(null!);
    const headRef = useRef<THREE.Group>(null!);
    const idleRef = useRef(true);
    const activeTimelineRef = useRef<gsap.core.Timeline | null>(null);

    useImperativeHandle(ref, () => ({
      setIdle(enabled: boolean) {
        idleRef.current = enabled;
      },

      walkTo(to, duration = 2) {
        idleRef.current = false;
        return gsap.to(groupRef.current.position, {
          x: to[0],
          y: to[1],
          z: to[2],
          duration,
          ease: "power2.inOut",
        });
      },

      wave(duration = 1.5) {
        idleRef.current = false;
        const arm = rightArmRef.current.rotation;

        return gsap
          .timeline()
          .to(arm, { x: -1.4, duration: duration * 0.25, ease: "power2.out" })
          .to(arm, {
            z: 0.3,
            duration: duration * 0.15,
            yoyo: true,
            repeat: 3,
            ease: "sine.inOut",
          })
          .to(arm, { x: 0, z: 0, duration: duration * 0.25, ease: "power2.in" });
      },

      look(direction, duration = 0.5) {
        idleRef.current = false;
        return gsap.to(headRef.current.rotation, {
          y: LOOK_ANGLES[direction],
          duration,
          ease: "power2.inOut",
        });
      },

      speak(duration = 2) {
        idleRef.current = false;
        const head = headRef.current.rotation;

        return gsap
          .timeline()
          .to(head, { x: 0.08, duration: duration * 0.2, ease: "sine.inOut" })
          .to(head, {
            x: -0.04,
            duration: duration * 0.15,
            yoyo: true,
            repeat: Math.max(2, Math.floor(duration)),
            ease: "sine.inOut",
          })
          .to(head, { x: 0, duration: duration * 0.2, ease: "sine.inOut" });
      },

      reset() {
        activeTimelineRef.current?.kill();
        activeTimelineRef.current = null;
        idleRef.current = true;

        if (groupRef.current) {
          gsap.set(groupRef.current.position, {
            x: position[0],
            y: position[1],
            z: position[2],
          });
        }
        if (leftArmRef.current) gsap.set(leftArmRef.current.rotation, { x: 0, z: 0 });
        if (rightArmRef.current) gsap.set(rightArmRef.current.rotation, { x: 0, z: 0 });
        if (headRef.current) gsap.set(headRef.current.rotation, { x: 0, y: 0 });
      },
    }));

    useEffect(() => {
      return () => {
        activeTimelineRef.current?.kill();
      };
    }, []);

    useFrame(({ clock }) => {
      if (!idleRef.current) return;

      const t = clock.getElapsedTime();

      if (leftArmRef.current) {
        leftArmRef.current.rotation.x = Math.sin(t * 2) * 0.35;
      }
      if (rightArmRef.current) {
        rightArmRef.current.rotation.x = Math.sin(t * 2 + Math.PI) * 0.35;
      }
      if (headRef.current) {
        headRef.current.rotation.y = Math.sin(t * 0.8) * 0.15;
      }
    });

    return (
      <group ref={groupRef} position={position} scale={scale}>
        <mesh position={[0, 1.2, 0]} castShadow>
          <boxGeometry args={[1.2, 1.4, 0.7]} />
          <MetalMaterial color="#5a6a7a" />
        </mesh>

        <mesh position={[0, 1.3, 0.36]} castShadow>
          <boxGeometry args={[0.6, 0.5, 0.05]} />
          <meshStandardMaterial color="#00d4ff" emissive="#00aacc" emissiveIntensity={0.6} />
        </mesh>

        <group ref={headRef} position={[0, 2.2, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.7, 0.6, 0.6]} />
            <MetalMaterial color="#6b7b8c" />
          </mesh>

          <mesh position={[-0.18, 0.05, 0.31]}>
            <sphereGeometry args={[0.08, 16, 16]} />
            <meshStandardMaterial color="#ff3344" emissive="#ff1122" emissiveIntensity={1.2} />
          </mesh>
          <mesh position={[0.18, 0.05, 0.31]}>
            <sphereGeometry args={[0.08, 16, 16]} />
            <meshStandardMaterial color="#ff3344" emissive="#ff1122" emissiveIntensity={1.2} />
          </mesh>

          <mesh position={[0, 0.45, 0]}>
            <cylinderGeometry args={[0.03, 0.03, 0.3, 8]} />
            <MetalMaterial color="#888" />
          </mesh>
          <mesh position={[0, 0.62, 0]}>
            <sphereGeometry args={[0.06, 12, 12]} />
            <meshStandardMaterial color="#ffcc00" emissive="#ffaa00" emissiveIntensity={0.8} />
          </mesh>
        </group>

        <group ref={leftArmRef} position={[-0.85, 1.5, 0]}>
          <mesh position={[0, -0.35, 0]} castShadow>
            <boxGeometry args={[0.25, 0.7, 0.25]} />
            <MetalMaterial color="#4a5a6a" />
          </mesh>
          <mesh position={[0, -0.85, 0]} castShadow>
            <boxGeometry args={[0.3, 0.35, 0.3]} />
            <MetalMaterial color="#3a4a5a" />
          </mesh>
        </group>

        <group ref={rightArmRef} position={[0.85, 1.5, 0]}>
          <mesh position={[0, -0.35, 0]} castShadow>
            <boxGeometry args={[0.25, 0.7, 0.25]} />
            <MetalMaterial color="#4a5a6a" />
          </mesh>
          <mesh position={[0, -0.85, 0]} castShadow>
            <boxGeometry args={[0.3, 0.35, 0.3]} />
            <MetalMaterial color="#3a4a5a" />
          </mesh>
        </group>

        <group position={[-0.35, 0.35, 0]}>
          <mesh position={[0, -0.15, 0]} castShadow>
            <boxGeometry args={[0.3, 0.5, 0.35]} />
            <MetalMaterial color="#4a5a6a" />
          </mesh>
          <mesh position={[0, -0.55, 0]} castShadow>
            <boxGeometry args={[0.35, 0.25, 0.4]} />
            <MetalMaterial color="#2a3a4a" />
          </mesh>
        </group>

        <group position={[0.35, 0.35, 0]}>
          <mesh position={[0, -0.15, 0]} castShadow>
            <boxGeometry args={[0.3, 0.5, 0.35]} />
            <MetalMaterial color="#4a5a6a" />
          </mesh>
          <mesh position={[0, -0.55, 0]} castShadow>
            <boxGeometry args={[0.35, 0.25, 0.4]} />
            <MetalMaterial color="#2a3a4a" />
          </mesh>
        </group>
      </group>
    );
  },
);

export default RobotCharacter;
