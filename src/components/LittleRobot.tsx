import { forwardRef, useEffect, useImperativeHandle, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import gsap from "gsap";
import * as THREE from "three";

type LittleRobotProps = {
  position?: [number, number, number];
  scale?: number;
};

export type RobotHandle = {
  walkTo: (
    to: [number, number, number],
    duration?: number,
  ) => gsap.core.Tween | gsap.core.Timeline;
  wave: (duration?: number) => gsap.core.Timeline;
  look: (direction: "left" | "right" | "center", duration?: number) => gsap.core.Tween;
  speak: (duration?: number) => gsap.core.Timeline;
  setIdle: (enabled: boolean) => void;
  reset: () => void;
};

const LOOK = { left: 0.5, right: -0.5, center: 0 } as const;

const LittleRobot = forwardRef<RobotHandle, LittleRobotProps>(function LittleRobot(
  { position = [0, 0.5, 0], scale = 0.85 },
  ref,
) {
  const groupRef = useRef<THREE.Group>(null!);
  const bodyRef = useRef<THREE.Group>(null!);
  const headRef = useRef<THREE.Group>(null!);
  const armRef = useRef<THREE.Group>(null!);
  const idleRef = useRef(true);

  useImperativeHandle(ref, () => ({
    setIdle(v: boolean) {
      idleRef.current = v;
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
    wave(duration = 1.2) {
      idleRef.current = false;
      const arm = armRef.current.rotation;
      return gsap
        .timeline()
        .to(arm, { x: -1.3, duration: duration * 0.3, ease: "back.out(1.4)" })
        .to(arm, { x: 0, duration: duration * 0.3, ease: "power2.in" });
    },
    look(dir, duration = 0.5) {
      idleRef.current = false;
      return gsap.to(headRef.current.rotation, {
        y: LOOK[dir],
        duration,
        ease: "power2.inOut",
      });
    },
    speak(duration = 2) {
      idleRef.current = false;
      const head = headRef.current.rotation;
      return gsap
        .timeline()
        .to(head, {
          x: 0.05,
          duration: 0.15,
          yoyo: true,
          repeat: Math.max(3, Math.floor(duration * 2)),
          ease: "sine.inOut",
        });
    },
    reset() {
      idleRef.current = true;
      gsap.set(groupRef.current.position, {
        x: position[0],
        y: position[1],
        z: position[2],
      });
      gsap.set(headRef.current.rotation, { x: 0, y: 0 });
      gsap.set(armRef.current.rotation, { x: 0 });
    },
  }));

  useEffect(() => () => gsap.killTweensOf(groupRef.current), []);

  useFrame(({ clock }) => {
    if (!idleRef.current) return;
    const t = clock.getElapsedTime();
    bodyRef.current.position.y = Math.sin(t * 1.2) * 0.03;
    headRef.current.rotation.y = Math.sin(t * 0.6) * 0.06;
  });

  return (
    <group ref={groupRef} position={position} scale={scale}>
      <group ref={bodyRef}>
        <mesh position={[0, 0.35, 0]} castShadow>
          <capsuleGeometry args={[0.22, 0.35, 8, 16]} />
          <meshStandardMaterial color="#E8EEF2" roughness={0.9} metalness={0.05} />
        </mesh>
        <mesh position={[0, 0.05, 0]} castShadow>
          <boxGeometry args={[0.5, 0.12, 0.35]} />
          <meshStandardMaterial color="#B8C5D0" roughness={0.85} />
        </mesh>
      </group>

      <group ref={headRef} position={[0, 0.75, 0]}>
        <mesh castShadow>
          <sphereGeometry args={[0.28, 20, 20]} />
          <meshStandardMaterial color="#F5F7FA" roughness={0.8} />
        </mesh>
        <mesh position={[-0.1, 0.02, 0.2]}>
          <sphereGeometry args={[0.05, 10, 10]} />
          <meshStandardMaterial color="#4A5568" />
        </mesh>
        <mesh position={[0.1, 0.02, 0.2]}>
          <sphereGeometry args={[0.05, 10, 10]} />
          <meshStandardMaterial color="#4A5568" />
        </mesh>
        <mesh position={[0, -0.06, 0.22]}>
          <boxGeometry args={[0.12, 0.03, 0.02]} />
          <meshStandardMaterial color="#94A3B8" />
        </mesh>
      </group>

      <group ref={armRef} position={[0.32, 0.45, 0]}>
        <mesh position={[0, -0.12, 0]} castShadow>
          <capsuleGeometry args={[0.05, 0.2, 6, 10]} />
          <meshStandardMaterial color="#E8EEF2" roughness={0.9} />
        </mesh>
      </group>

      <mesh position={[-0.32, 0.33, 0]} castShadow>
        <capsuleGeometry args={[0.05, 0.2, 6, 10]} />
        <meshStandardMaterial color="#E8EEF2" roughness={0.9} />
      </mesh>

      <mesh position={[-0.14, 0.02, 0]} castShadow>
        <capsuleGeometry args={[0.06, 0.18, 6, 10]} />
        <meshStandardMaterial color="#B8C5D0" roughness={0.85} />
      </mesh>
      <mesh position={[0.14, 0.02, 0]} castShadow>
        <capsuleGeometry args={[0.06, 0.18, 6, 10]} />
        <meshStandardMaterial color="#B8C5D0" roughness={0.85} />
      </mesh>
    </group>
  );
});

export default LittleRobot;
