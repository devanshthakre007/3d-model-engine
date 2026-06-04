import { forwardRef, useEffect, useImperativeHandle, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import gsap from "gsap";
import * as THREE from "three";
import type { RobotHandle } from "./LittleRobot";

/** Served from public/models/ (source: assets/models/robot2.glb) */
export const HERO_MODEL_URL = "/models/robot2.glb";

type HeroModelProps = {
  position?: [number, number, number];
  scale?: number;
};

const LOOK = { left: 0.4, right: -0.4, center: 0 } as const;

/** Y rotation so the model faces the camera at scene start */
const FACE_CAMERA_Y = Math.PI;

const GlbHero = forwardRef<RobotHandle, HeroModelProps>(function GlbHero(
  { position = [-1, 0, 0], scale: scaleProp },
  ref,
) {
  const { scene } = useGLTF(HERO_MODEL_URL);
  const model = useMemo(() => scene.clone(true), [scene]);
  const groupRef = useRef<THREE.Group>(null!);
  const modelRef = useRef<THREE.Group>(null!);
  const idleRef = useRef(true);
  const walkingRef = useRef(false);
  const walkPhaseRef = useRef(0);
  const walkSpeedRef = useRef(9);
  const wheelsRef = useRef<THREE.Object3D[]>([]);
  const [autoScale, setAutoScale] = useState(1);

  useLayoutEffect(() => {
    const box = new THREE.Box3().setFromObject(model);
    const size = box.getSize(new THREE.Vector3());
    const height = size.y || 1;
    setAutoScale(1.2 / height);

    const center = box.getCenter(new THREE.Vector3());
    model.position.x -= center.x;
    model.position.z -= center.z;
    model.position.y -= box.min.y;

    const wheels: THREE.Object3D[] = [];
    model.traverse((node) => {
      if (/wheel/i.test(node.name)) wheels.push(node);
    });
    wheelsRef.current = wheels;
  }, [model]);

  const finalScale = (scaleProp ?? 1) * autoScale;
  const hasWheels = () => wheelsRef.current.length > 0;

  const stopWalkPose = () => {
    walkingRef.current = false;
    walkPhaseRef.current = 0;
    gsap.set(modelRef.current.position, { x: 0, y: 0, z: 0 });
    gsap.set(modelRef.current.rotation, { x: 0, z: 0 });
  };

  useImperativeHandle(ref, () => ({
    setIdle(v: boolean) {
      idleRef.current = v;
      if (v) stopWalkPose();
    },
    walkTo(to, duration = 2) {
      idleRef.current = false;
      walkingRef.current = true;
      walkPhaseRef.current = 0;

      const from = groupRef.current.position;
      const dx = to[0] - from.x;
      const dz = to[2] - from.z;
      const dist = Math.hypot(dx, dz);
      const walkAngle = Math.atan2(dx, dz) + FACE_CAMERA_Y;
      const turnDur = Math.min(0.35, duration * 0.2);
      const moveDur = Math.max(duration - turnDur * 0.5, 0.5);
      walkSpeedRef.current = dist > 0.01 ? (dist / moveDur) * 12 : 9;
      const groundY = position[1];

      return gsap
        .timeline({ onComplete: stopWalkPose })
        .to(modelRef.current.rotation, { y: walkAngle, duration: turnDur, ease: "power2.out" })
        .to(
          groupRef.current.position,
          { x: to[0], y: groundY, z: to[2], duration: moveDur, ease: "linear" },
          "<0.05",
        )
        .to(
          modelRef.current.rotation,
          { y: FACE_CAMERA_Y, duration: turnDur, ease: "power2.inOut" },
          "-=0.25",
        );
    },
    wave(duration = 1.2) {
      idleRef.current = false;
      return gsap
        .timeline()
        .to(modelRef.current.rotation, {
          z: 0.15,
          duration: duration * 0.25,
          ease: "back.out(1.4)",
        })
        .to(modelRef.current.rotation, { z: 0, duration: duration * 0.25, ease: "power2.in" });
    },
    look(dir, duration = 0.5) {
      idleRef.current = false;
      return gsap.to(modelRef.current.rotation, {
        y: FACE_CAMERA_Y + LOOK[dir],
        duration,
        ease: "power2.inOut",
      });
    },
    speak(duration = 2) {
      idleRef.current = false;
      return gsap
        .timeline()
        .to(modelRef.current.position, {
          y: 0.05,
          duration: 0.12,
          yoyo: true,
          repeat: Math.max(3, Math.floor(duration * 2)),
          ease: "sine.inOut",
        });
    },
    reset() {
      idleRef.current = true;
      stopWalkPose();
      gsap.set(groupRef.current.position, {
        x: position[0],
        y: position[1],
        z: position[2],
      });
      gsap.set(modelRef.current.rotation, { x: 0, y: FACE_CAMERA_Y, z: 0 });
      gsap.set(modelRef.current.position, { x: 0, y: 0, z: 0 });
    },
  }));

  useEffect(
    () => () => {
      gsap.killTweensOf(groupRef.current);
      gsap.killTweensOf(modelRef.current);
    },
    [],
  );

  useFrame(({ clock }, delta) => {
    if (walkingRef.current) {
      walkPhaseRef.current += delta * walkSpeedRef.current;
      if (hasWheels()) {
        for (const wheel of wheelsRef.current) {
          wheel.rotation.x += delta * walkSpeedRef.current;
        }
        modelRef.current.position.y = 0;
        modelRef.current.rotation.x = 0;
        modelRef.current.rotation.z = 0;
      } else {
        const step = Math.sin(walkPhaseRef.current);
        const bounce = Math.abs(Math.sin(walkPhaseRef.current * 2));
        modelRef.current.position.y = bounce * 0.06;
        modelRef.current.rotation.z = step * 0.05;
        modelRef.current.rotation.x = Math.cos(walkPhaseRef.current) * 0.035;
      }
      return;
    }

    if (!idleRef.current || hasWheels()) return;
    const t = clock.getElapsedTime();
    modelRef.current.position.y = Math.sin(t * 1.2) * 0.02;
  });

  return (
    <group ref={groupRef} position={position} scale={finalScale}>
      <group ref={modelRef} rotation={[0, FACE_CAMERA_Y, 0]}>
        <primitive object={model} castShadow receiveShadow />
      </group>
    </group>
  );
});

useGLTF.preload(HERO_MODEL_URL);

export default GlbHero;
