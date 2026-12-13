import { useContext, useRef, useState, type Dispatch, type SetStateAction } from 'react'
import { Canvas, useFrame, type ThreeElements } from '@react-three/fiber'
import { Stats, OrbitControls, Bvh, CameraControls, Grid, Instance, Instances} from '@react-three/drei'
// import { Grid, Center, AccumulativeShadows, RandomizedLight, Environment, useGLTF, CameraControls } from '@react-three/drei'
import * as THREE from 'three'
import {Star, StarRefsContext, StarRefsProvider, Stars} from './rendering.tsx'
import StarSearch from './components/StarSearch'; 
import StarSidebar from './components/StarSidebar'
import type {StarInterface} from './components/StarSidebar'

import {Bloom, EffectComposer} from '@react-three/postprocessing'
import { KernelSize, Resolution } from 'postprocessing'

import { Leva, useControls } from 'leva'

import './App.css'
import { data, type StarData } from './store'

import { Perf } from 'r3f-perf'
import { ObjectId } from 'bson'



//temp star data
const stars: StarInterface[] = [
  {
    id: '1',
    name: 'Sirius',
    spectralType: 'A1V',
    distance: 8.6,
    description: 'The brightest star in the night sky.'
  },
  {
    id: '2',
    name: 'Vega',
    spectralType: 'A0V',
    distance: 25
  },
  {
    id: '3',
    name: 'Betelgeuse',
    spectralType: 'M1-M2',
    description: 'A red supergiant star in Orion.'
  }
];

function App() { 
  const [count, setCount] = useState(0); 
  const [enabledBloom, setEnabledBloom] = useState(true);
  const [enabledProfiler, setEnabledProfiler] = useState(true);
  // const { range } = useControls({ range: { value: 100, min: 0, max: 300, step: 10 } });

  const { starsRendered } = useControls({ starsRendered: {  label: 'Stars', value: 10000, min: 0, max: 10000, step: 10 } });

  const cameraControlsRef = useRef<CameraControls>(null);

  const starRefs = useContext(StarRefsContext);
  // console.log(starRefs);

  // Keep track of the star selected from the search results
  const [selectedStar, setSelectedStar] = useState<StarData | null>(null);
  return (
    <> 
    
    {/* Search through the available stars and update the selected star */}
    {/* <StarSearch
      stars={stars}
      onSelectStar={setSelectedStar}
    /> */}
      <div className="container_row">
        <div className="layer1">
            {/* <div className='bar'> */}
            <button
              type="button"
              className="counter"
              onClick={() => setCount((count) => count + 1)}
            >
              Count is {count}
            </button>
            <button
              type="button"
              className="counter"
              onClick={() => setEnabledProfiler(!enabledProfiler)}
            >
              Profiler is {enabledProfiler ? "enabled" : "disabled"}
            </button>

            <button
              type="button"
              className="counter"
              onClick={() => setEnabledBloom(!enabledBloom)}
            >
              Bloom is {enabledBloom ? "enabled" : "disabled"}
            </button>

            <button
              type="button"
              className="counter"
              onClick={() => {
                const mesh = starRefs?.current?.get(data[0]._id.toHexString());
                if (!mesh) return;
                cameraControlsRef.current?.fitToBox(mesh, true);
                setSelectedStar(
                  {
                    "_id": data[0]._id, 
                    "starColor": data[0].starColor, 
                    "position": [mesh.position.x, mesh.position.y, mesh.position.z], 
                    "scale": data[0].scale ? data[0].scale : 1.
                  })
              }
            }>Go to first id of first star that's not the sun!
            </button>
            {/* </div> */}
            <div className='bar'>
              {/* hideTitleBar={true} */}

              {/* titleBar={{drag: true, filter: false}} */}
              <Leva hideCopyButton fill={true} titleBar={false}/>
            </div>
            
            {/* <p>{selectedStar ? selectedStar._id.toString() : "None selected"}</p> */}
            {/* Display information about the selected star */}
            <StarSidebar
              star={selectedStar}
              onClose={() => setSelectedStar(null)}
            />
        </div>
        <div className="layer2">
            <Canvas 
              gl={{ antialias: false }} 
              camera={{
                near: 0.1,
                far: 1000.0
              }}
            > 
              <EffectComposer>
                {enabledBloom ?
                <Bloom
                  intensity={0.4} // The bloom intensity. // 5.0
                  kernelSize={KernelSize.SMALL} // blur kernel size
                  luminanceThreshold={0.9} // luminance threshold. Raise this value to mask out darker elements in the scene.
                  luminanceSmoothing={0.025} // smoothness of the luminance threshold. Range is [0, 1]
                  mipmapBlur={true} // Enables or disables mipmap blur.
                  resolutionX={Resolution.AUTO_SIZE} // The horizontal resolution.
                  resolutionY={Resolution.AUTO_SIZE} // The vertical resolution.
                />
                : ""
                }
              </EffectComposer>
              
              <Bvh firstHitOnly>
                <Instances>
                  <sphereGeometry args={[0.45, 16, 16]} />
                  <meshBasicMaterial color={[1,1,1]} toneMapped={false} />
                  <Star key={"sun"}
                    _id={new ObjectId()}
                    cameraControlsRef={cameraControlsRef}
                    starColor={new THREE.Color( 1, 0.945, 0.918 )}
                    position={[0,0,0]}
                    onSelectStar={setSelectedStar}
                  />
                </Instances>
                <Stars 
                  data={data} 
                  limit={starsRendered} 
                  cameraControlsRef={cameraControlsRef} 
                  onSelectStar={setSelectedStar} 
                />
              </Bvh>
              {/* data.length */}
              <CameraControls ref={cameraControlsRef} />
              <axesHelper args={[5]} />
              {enabledProfiler ? <Perf /> : ""}
              
            </Canvas>
        </div>
      </div>
      
      
    </>
  )
}

export default App
