import type { Vector3Tuple } from 'three'
import * as THREE from 'three'
import { ObjectId } from 'bson'

// {
//     "gaia_id": "Gaia EDR3 5853498713190525696",
//     "id_2mass": "",
//     "simbad_name": "NAME Proxima Centauri",
//     "simbad_xmatch": "gcns",
//     "simbad_common": "",
//     "simbad_spt": "M5.5Ve",
//     "flythrucode": "N|P",
//     "g": 8.985,
//     "m": 13.412,
//     "b_r": 3.805,
//     "xg": 0.903,
//     "yg": -0.937,
//     "zg": -0.044,
//     "d": 1.302
// },

// const colors = [
//     [0.55, 0.9, 0.7], // blue // Class B or O
//     [0.0, 0.0, 1.0], // white // Class F or A
//     [0.14, 0.9, 0.85], // light yellow // Class G
//     [0.18, 1.0, 0.7], // yellow // 
//     [0.09, 1.0, 0.7], //orange
//     [0.0, 1.0, 0.7] // red
// ];


// const starColors = [
//   [0.608, 0.714, 1], // O Class
//   [0.702, 0.784, 1], // B Class
//   [0.855, 0.886, 1], // A Class
//   [0.984, 0.965, 1], // F Class
//   [1, 0.933, 0.894], // G Class
//   [1, 0.859, 0.718], // K Class
//   [1, 0.718, 0.424], // M Class
//   [1, 0.494, 0], // L Class
//   [1, 0.227, 0], // T Class
//   [0, 0, 0], // Y Class
// ]


const starColorMult = 2.;

const starColorsMap = new Map<string, THREE.Color>([
  ["O", new THREE.Color(0.608*starColorMult, 0.714*starColorMult, 1*starColorMult)], // O Class
  ["B", new THREE.Color(0.702*starColorMult, 0.784*starColorMult, 1*starColorMult)], // B Class
  ["A", new THREE.Color(0.855*starColorMult, 0.886*starColorMult, 1*starColorMult)], // A Class
  ["F", new THREE.Color(0.984*starColorMult, 0.965*starColorMult, 1*starColorMult)], // F Class
  ["G", new THREE.Color(1*starColorMult, 0.933*starColorMult, 0.894*starColorMult)], // G Class
  ["K", new THREE.Color(1*starColorMult, 0.859*starColorMult, 0.718*starColorMult)], // K Class
  ["M", new THREE.Color(1*starColorMult, 0.718*starColorMult, 0.424*starColorMult)], // M Class
  ["L", new THREE.Color(1*starColorMult, 0.494*starColorMult, 0*starColorMult)], // L Classw
  ["T", new THREE.Color(1*starColorMult, 0.227*starColorMult, 0*starColorMult)], // T Class
  ["Y", new THREE.Color(1*starColorMult, 0.188*starColorMult, 0*starColorMult)], // Y Class
])

type GaiaStar = {
  gaia_id: string
  id_2mass: string
  simbad_name: string
  simbad_xmatch: string
  simbad_common: string
  simbad_spt: string
  flythrucode: string
  g: number
  m: number
  b_r: number
  xg: number
  yg: number
  zg: number
  d: number
}

import starData from './gcns4_data.json'

const stars = starData as GaiaStar[]


export type StarData = {
  _id: ObjectId,
  starColor: THREE.Color,
  position: Vector3Tuple,
  scale: number,
}

const randomVector = (r: number): Vector3Tuple => [r / 2 - Math.random() * r, r / 2 - Math.random() * r, r / 2 - Math.random() * r]

const randomEuler = (): Vector3Tuple => [Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI]

// export const data: StarData[] = Array.from({ length: 1000 }, () => ({random: Math.random(), starColor: new THREE.Color( Math.random()*2, Math.random()*2, Math.random()*2 ), position: randomVector(100), rotation: randomEuler()}))

const starDistanceScale = 5.;

export const data: StarData[] = stars.slice(0, 10000).map((currstar) => (
  {
    _id: new ObjectId(),
    starColor: starColorsMap.get(currstar.simbad_spt ? currstar.simbad_spt[0] : "K") ?? new THREE.Color(0.2*starColorMult, 0.5*starColorMult, 0*starColorMult), 
    position: [currstar.xg*starDistanceScale,currstar.yg*starDistanceScale,currstar.zg*starDistanceScale],
    scale: currstar.m
  }))