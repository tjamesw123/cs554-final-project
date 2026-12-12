import * as THREE from 'three'
import React, { useRef, useState, useMemo, useEffect, type Ref, type RefObject, useContext, createContext, type MutableRefObject, type ReactNode } from 'react'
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
import type { StarData } from './store'
import type { ObjectId } from 'bson'

interface DataProps {
  _id: ObjectId, starColor: THREE.Color, position: Vector3Tuple
}

interface StarsProps {
  data: DataProps[]
  limit?: number
  cameraControlsRef : RefObject<CameraControls | null>
  onSelectStar: (star: StarData) => void
}

export function Stars({data, limit, cameraControlsRef, onSelectStar}: StarsProps) {
  return (
    <Instances range={10000} limit={limit}>
      <sphereGeometry args={[0.45, 16, 16]} />
      <meshBasicMaterial color={[1,1,1]} toneMapped={false} />
      {data.map((props, i) => (
        <Star key={i} cameraControlsRef={cameraControlsRef} onSelectStar={onSelectStar} {...props} />
      ))}
    </Instances>
  )
}

type StarProps = {
  _id: ObjectId
  starColor: THREE.Color
  color?: THREE.Color
  position?: Vector3Tuple
  rotation?: Vector3Tuple
  scale?: number
  cameraControlsRef?: RefObject<CameraControls | null>
  onSelectStar: (star: StarData) => void
}

type StarRefsMap = Map<string, PositionMesh>;

export const StarRefsContext =  createContext<React.RefObject<StarRefsMap | null> | null>(null);

interface StarRefsProviderProps {
  children: ReactNode;
}

export function StarRefsProvider({ children } : StarRefsProviderProps) {
  const starRefs = useRef<StarRefsMap>(new Map());

  return (
    <StarRefsContext.Provider value={starRefs}>
      {children}
    </StarRefsContext.Provider>
  );
}

export function Star({_id, starColor, color = new THREE.Color(), cameraControlsRef, scale, onSelectStar, ...props}: StarProps) {
  const ref = useRef<PositionMesh>(null!);
  
  const starRefs = useContext(StarRefsContext);

  const [hovered, setHover] = useState(false);

  useEffect(() => {
    if (!starRefs || !ref.current) return;

    starRefs.current?.set(_id.toHexString(), ref.current);

    return () => {
      starRefs.current?.delete(_id.toHexString());
    };
  }, [_id, starRefs]);

  useEffect(() => {
    if (ref.current.color != null && ref.current.color != starColor) {
      ref.current.color = starColor;
    }
  }, [ref])

  return (
    <group {...props}>
      <Instance
        ref={ref}
        // onPointerOver={(e) => (e.stopPropagation(), setHover(true))}
        // onPointerOut={(e) => (e.stopPropagation(), setHover(false))}
        onClick={(e) => (console.log("Clicked!"), cameraControlsRef?.current?.fitToBox(ref.current, true), 
          onSelectStar(
            {
              "_id": _id, 
              "starColor": starColor, 
              "position": [ref.current.position.x, ref.current.position.y, ref.current.position.z], 
              "scale": scale ? scale : 1.
            }))}
      />
    </group>
  );
}
