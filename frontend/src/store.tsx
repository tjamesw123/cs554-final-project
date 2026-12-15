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


const starColorMult = 2.;

const starColorsMap = new Map<string, THREE.Color>([
  ["O", new THREE.Color(0.318*starColorMult, 0.588*starColorMult, 1*starColorMult)], // O Class
  ["B", new THREE.Color(0.424*starColorMult, 0.675*starColorMult, 1*starColorMult)], // B Class
  ["A", new THREE.Color(0.639*starColorMult, 0.812*starColorMult, 1*starColorMult)], // A Class
  ["F", new THREE.Color(0.855*starColorMult, 0.925*starColorMult, 1*starColorMult)], // F Class
  ["G", new THREE.Color(1*starColorMult, 0.933*starColorMult, 0.894*starColorMult)], // G Class
  ["K", new THREE.Color(1*starColorMult, 0.725*starColorMult, 0.569*starColorMult)], // K Class
  ["M", new THREE.Color(1*starColorMult, 0.416*starColorMult, 0.208*starColorMult)], // M Class
  ["L", new THREE.Color(1*starColorMult, 0.125*starColorMult, 0.024*starColorMult)], // L Classw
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

// const defaultStarColor = new THREE.Color(0.2*starColorMult, 0.5*starColorMult, 0*starColorMult);
const defaultStarColor = new THREE.Color(1*starColorMult, 0.933*starColorMult, 0.894*starColorMult);

function codeNotFound(c : string) {
  console.log(c);
  return defaultStarColor;
}

export const data: StarData[] = stars.slice(0, 10000).map((currstar) => (
  {
    _id: new ObjectId(),
    starColor: starColorsMap.get(currstar.simbad_spt ? currstar.simbad_spt.replaceAll(" ", "").replaceAll(">", "").replaceAll("=", "").replaceAll("esd", "")[0] : "K") ?? codeNotFound(currstar.simbad_spt), 
    position: [currstar.xg*starDistanceScale,currstar.yg*starDistanceScale,currstar.zg*starDistanceScale],
    scale: currstar.m
  }))