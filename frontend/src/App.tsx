import { useContext, useEffect, useRef, useState, type Dispatch, type RefObject, type SetStateAction } from 'react'
import { Canvas, useFrame, type ThreeElements } from '@react-three/fiber'
import { Stats, OrbitControls, Bvh, CameraControls, Grid, Instance, Instances, PositionMesh} from '@react-three/drei'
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
import { getCurrentUser, getInitialStarData, getUserHistory, logout } from './auth.tsx'
import LoginModal from './components/modals/LoginModal.tsx'
import SignUpModal from './components/modals/SignupModal.tsx'

type StarRefsMap = Map<string, PositionMesh>;

function selectAndGoToStar(star : StarData, starRefs : RefObject<StarRefsMap | null> | null, cameraControlsRef : RefObject<CameraControls | null>, setSelectedStar: Dispatch<SetStateAction<StarData | null>>) {
  const mesh = starRefs?.current?.get(star._id.toHexString());
  if (!mesh) return;
  cameraControlsRef.current?.fitToBox(mesh, true);
  setSelectedStar(star);
}

const levaTheme = {
  colors: {
    elevation1: '#16171d',
    elevation2: '#1a2233',
    elevation3: '#28547a',

    accent1: '#ffffff',
    accent2: '#ffffff',
    accent3: '#ffffff',

    highlight1: '#ffffff',
    highlight2: '#d0d0d0',
    highlight3: '#a0a0a0',

    vivid1: '#28547a',
  },
  fonts: {
    mono: 'monospace',
    sans: 'Arial, sans-serif',
  },
  radii: {
    xs: '3px',
    sm: '4px',
    lg: '6px',
  },
  space: {
    xs: '3px',
    sm: '5px',
    md: '8px',
    rowGap: '7px',
    colGap: '7px',
  },
};

function App() { 
  const [count, setCount] = useState(0); 
  const [enabledBloom, setEnabledBloom] = useState(true);
  const [enabledProfiler, setEnabledProfiler] = useState(true);
  // const { range } = useControls({ range: { value: 100, min: 0, max: 300, step: 10 } });

  const { starsRendered } = useControls({ starsRendered: {  label: 'Stars', value: 10000, min: 0, max: 10000, step: 10 } });

  const cameraControlsRef = useRef<CameraControls>(null);

  const starRefs = useContext(StarRefsContext);

  const sunData : StarData = {"_id": new ObjectId(), "starColor": new THREE.Color( 1, 0.945, 0.918 ), "position": [0,0,0],  "scale": 1.};

  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showSignUpModal, setShowSignUpModal] = useState(false);

  const [loggedIn, setLoggedIn] = useState<boolean>(getCurrentUser() ? true : false);

  const [data, setData] = useState<StarData[] | null>(null);
  const [loading, setLoading] = useState(true);


  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);

        const initialData = await getInitialStarData();

        setData(initialData);
      } catch (error) {
        console.error("Error fetching star data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleOpenLoginModal = () => {
    setShowLoginModal(true);
  };
  const handleOpenSignUpModal = () => {
    setShowSignUpModal(true);
  };

  const handleCloseModals = () => {
    setShowLoginModal(false);
    setShowSignUpModal(false);
  };

  // Keep track of the star selected from the search results
  const [selectedStar, setSelectedStar] = useState<StarData | null>(null);
  return (
    <> 
    
    {/* Search through the available stars and update the selected star */}
       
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
                  _id={sunData._id}
                  cameraControlsRef={cameraControlsRef}
                  starColor={sunData.starColor}
                  position={sunData.position}
                  scale={sunData.scale}
                  onSelectStar={setSelectedStar}
                />
              </Instances>
              {data ? <Stars 
                data={data} 
                limit={starsRendered} 
                cameraControlsRef={cameraControlsRef} 
                onSelectStar={setSelectedStar} 
              /> : ""}
              
            </Bvh>
            {/* data.length */}
            <CameraControls ref={cameraControlsRef} />
            <axesHelper args={[5]} />
            {enabledProfiler ? <Perf position={'bottom-right'}/> : ""}
            
      </Canvas>
      
      <div className="ui_layer">
            <div className='inlineflex'>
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
                selectAndGoToStar(sunData, starRefs, cameraControlsRef, setSelectedStar);
              }
            }>Go to sun!
            </button>
            <button
              type="button"
              className="counter"
              onClick={() => {
                data ? selectAndGoToStar(data[0], starRefs, cameraControlsRef, setSelectedStar) : "";
              }
            }>Go to first id of first star that's not the sun!
            </button>
            <button
              type="button"
              className="counter"
              onClick={async () => {
                const userHistory = await getUserHistory();
                console.log(userHistory.data);
              }
            }>Request user star history
            </button>

            {!loggedIn ? 
            <div className='rightAlign'>
            <button
              className='button'
              onClick={() => {
                handleOpenLoginModal();
              }}
            >
              Login
            </button>
            <button
              className='button'
              onClick={() => {
                handleOpenSignUpModal();
              }}
            >
              Sign Up
            </button>
            </div>
            : ""}

            {loggedIn ? 
            <div className='rightAlign'>
            <div className='textdisplay'>{getCurrentUser()?.username}</div>
            <button
              className='button'
              onClick={() => {
                logout(setLoggedIn);
              }}
            >
              Log out
            </button>
            </div>
            : ""}

            </div>
            
            <div className='bar'>
              <Leva theme={levaTheme} hideCopyButton fill={true} titleBar={false}/>
            </div>
            {loading && <div>Loading stars...</div>}
            
            {/* Display information about the selected star */}
            <StarSidebar
              star={selectedStar}
              onClose={() => setSelectedStar(null)}
            />
            {data ? <StarSearch
              stars={data}
              selectAndGoToStar={(star) => selectAndGoToStar(star, starRefs, cameraControlsRef, setSelectedStar)}
              onSelectStar={setSelectedStar}
            /> : ""}
            

      </div>
      

      {showLoginModal && (
      <LoginModal
        isOpen={showLoginModal}
        handleClose={handleCloseModals}
        setLoggedIn={setLoggedIn}
      />
      )}
      {showSignUpModal && (
      <SignUpModal
        isOpen={showSignUpModal}
        handleClose={handleCloseModals}
      />
      )}
      
    </>
  )
}

export default App
