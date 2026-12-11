import * as THREE from 'three'
import React, { useRef, useState, useMemo, useEffect, type Ref, type RefObject } from 'react'
import { Canvas, useFrame, type ThreeElement, type ThreeElements } from '@react-three/fiber'
import { Instance, InstancedAttribute, Instances} from '@react-three/drei'
import type { CameraControls, PositionMesh } from '@react-three/drei'

export function Box(props: ThreeElements['mesh']) {
    const meshRef = useRef<THREE.Mesh>(null!);
    const [hovered, setHover] = useState(false);
    const [active, setActive] = useState(false);
    useFrame((state, delta) => (meshRef.current.rotation.x += delta));
    return (
    <mesh
        {...props}
        ref={meshRef}
        scale={active ? 1.5 : 1}
        onClick={(event) => setActive(!active)}
        onPointerOver={(event) => setHover(true)}
        onPointerOut={(event) => setHover(false)}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color={hovered ? 'hotpink' : '#2f74c0'} />
    </mesh>
    );
}

export function Sphere(props: ThreeElements['mesh']) {
    const meshRef = useRef<THREE.Mesh>(null!);
    const [hovered, setHover] = useState(false);
    const [active, setActive] = useState(false);
    useFrame((state, delta) => (meshRef.current.rotation.x += delta));
    return (
    <mesh
        {...props}
        ref={meshRef}
        scale={active ? 1.5 : 1}
        onClick={(event) => setActive(!active)}
        onPointerOver={(event) => setHover(true)}
        onPointerOut={(event) => setHover(false)}>
        <sphereGeometry args={[1, 20, 20]} />
        <pointLight color={hovered ? 'hotpink' : '#2f74c0'} decay={0} intensity={Math.PI} />
        <meshStandardMaterial emissiveIntensity={6.0} emissive={hovered ? 'hotpink' : '#2f74c0'} color={hovered ? 'hotpink' : '#2f74c0'} toneMapped={false}/> # emissive="red" emissiveIntensity={2} 
    </mesh>
    )
}

import type { Vector3Tuple } from 'three'

interface DataProps {
  starColor: THREE.Color, position: Vector3Tuple
}

interface StarsProps {
  data: DataProps[]
  limit?: number
  cameraControlsRef : RefObject<CameraControls | null>
}

export function Stars({data, limit, cameraControlsRef}: StarsProps) {
  return (
    <Instances range={10000} limit={limit}>
      <sphereGeometry args={[0.45, 16, 16]} />
      <meshBasicMaterial color={[1,1,1]} toneMapped={false} />
      {data.map((props, i) => (
        <Star key={i} cameraControlsRef={cameraControlsRef} {...props} />
      ))}
    </Instances>
  )
}

type StarProps = {
  starColor: THREE.Color
  color?: THREE.Color
  position?: Vector3Tuple
  rotation?: Vector3Tuple
  scale?: number
  cameraControlsRef?: RefObject<CameraControls | null>
}

export function Star({starColor, color = new THREE.Color(), cameraControlsRef, scale, ...props}: StarProps) {
  const ref = useRef<PositionMesh>(null!);
  const [hovered, setHover] = useState(false);
  useFrame((state) => {
    // const t = state.clock.getElapsedTime() + random * 10000
    // ref.current.scale.x = ref.current.scale.y = ref.current.scale.z = scale ?? 0.4
    // ref.current.scale.x = ref.current.scale.y = ref.current.scale.z = THREE.MathUtils.lerp(ref.current.scale.z, scale ?? 1. * 0.4, 0.1)
    ref.current.color.lerp(color.set(hovered ? new THREE.Color( 4.5, 0, 0 ) : starColor), hovered ? 1 : 0.1)
  });
  return (
    <group {...props}>
      <Instance
        ref={ref}
        // onPointerOver={(e) => (e.stopPropagation(), setHover(true))}
        // onPointerOut={(e) => (e.stopPropagation(), setHover(false))}
        onClick={(e) => (console.log("Clicked!"), cameraControlsRef?.current?.fitToBox(ref.current, true))}
      />
    </group>
  );
}
