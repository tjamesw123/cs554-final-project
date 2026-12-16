import type { Vector3Tuple } from 'three'
import * as THREE from 'three'
import { ObjectId } from 'bson'



const starColorMult = 2.;

export const starColorsMap = new Map<string, THREE.Color>([
  ["O", new THREE.Color(0.318*starColorMult, 0.588*starColorMult, 1*starColorMult)], // O Class
  ["B", new THREE.Color(0.424*starColorMult, 0.675*starColorMult, 1*starColorMult)], // B Class
  ["A", new THREE.Color(0.639*starColorMult, 0.812*starColorMult, 1*starColorMult)], // A Class
  ["F", new THREE.Color(0.855*starColorMult, 0.925*starColorMult, 1*starColorMult)], // F Class
  ["G", new THREE.Color(1*starColorMult, 0.933*starColorMult, 0.894*starColorMult)], // G Class
  ["K", new THREE.Color(1*starColorMult, 0.725*starColorMult, 0.569*starColorMult)], // K Class
  ["M", new THREE.Color(1*starColorMult, 0.416*starColorMult, 0.208*starColorMult)], // M Class
  ["L", new THREE.Color(1*starColorMult, 0.125*starColorMult, 0.024*starColorMult)], // L Class
  ["T", new THREE.Color(1*starColorMult, 0.02*starColorMult, 0*starColorMult)], // T Class
  ["Y", new THREE.Color(1*starColorMult, 0*starColorMult, 0*starColorMult)], // Y Class
  ["D", new THREE.Color(0.8, 0.8, 0.8)], // White dwarf class
  ["d", new THREE.Color(0.2, 0.1, 0.1)], // Red dwarf class
  ["s", new THREE.Color(0.2, 0.1, 0.5)], // Subdwarf class
  ["k", new THREE.Color(0.639*starColorMult, 0.812*starColorMult, 1*starColorMult)], // Also A class
])

type GaiaStar = {
  gaia_id: string
  id_2mass: string
  simbad_name: string
  simbad_xmatch: string
  simbad_common: string
  simbad_spt: string
  g: number
  m: number
  b_r: number
  xg: number
  yg: number
  zg: number
  d: number
}


export type StarData = {
  _id: ObjectId,
  starColor: THREE.Color,
  position: Vector3Tuple,
  scale: number,
}

export const starDistanceScale = 5.;

export const defaultStarColor = new THREE.Color(1*starColorMult, 0.933*starColorMult, 0.894*starColorMult);

export function codeNotFound(c : string) {
  console.log(c);
  return defaultStarColor;
}