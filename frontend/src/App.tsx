import { useContext, useEffect, useRef, useState, type RefObject } from 'react'
import { Canvas, useFrame, type ThreeElements } from '@react-three/fiber'
import { Stats, OrbitControls, Bvh, CameraControls, Grid, Instance, Instances, PositionMesh} from '@react-three/drei'
// import { Grid, Center, AccumulativeShadows, RandomizedLight, Environment, useGLTF, CameraControls } from '@react-three/drei'
import * as THREE from 'three'
import {Star, StarRefsContext, StarRefsProvider, Stars} from './rendering.tsx'
import StarSearch from './components/StarSearch'; 
import Favorites, { type nameAndId } from './components/Favorites';
import StarSidebar from './components/StarSidebar' 
import {Bloom, EffectComposer} from '@react-three/postprocessing'
import { KernelSize, Resolution } from 'postprocessing'
import { Leva, useControls } from 'leva'
import './App.css'
import { type StarData } from './store'
import { Perf } from 'r3f-perf'
import { ObjectId } from 'bson'
import { getCurrentFavorites, getCurrentHistory, getCurrentUser, getInitialStarData, getUserHistory, logout, type StarSearchResult } from './auth.tsx'
import LoginModal from './components/modals/LoginModal.tsx'
import SignUpModal from './components/modals/SignupModal.tsx'
import StarHistory from './components/StarHistory.tsx'

type StarRefsMap = Map<string, PositionMesh>;

// moves the camera to the selected star
export function goToStar(id: string, starRefs: RefObject<StarRefsMap | null> | null, cameraControlsRef: RefObject<CameraControls | null>) {
  const mesh = starRefs?.current?.get(id);
  if (!mesh || !cameraControlsRef.current) {
    return false;
  }
  cameraControlsRef.current.fitToBox(mesh, true);
  return true;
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
  const [enabledBloom, setEnabledBloom] = useState(true);
  const [enabledProfiler, setEnabledProfiler] = useState(true);

  const { starsRendered } = useControls({ starsRendered: {  label: 'Stars', value: 10000, min: 0, max: 10000, step: 10 } });

  const cameraControlsRef = useRef<CameraControls>(null);

  const starRefs = useContext(StarRefsContext);
  const sunData : StarData = {"_id": new ObjectId(), "starColor": new THREE.Color(1, 0.945, 0.918), "position": [0,0,0], "scale": 1.};
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showSignUpModal, setShowSignUpModal] = useState(false);

  const [loggedIn, setLoggedIn] = useState<boolean>(getCurrentUser() ? true : false);
  const [starFavorites, updateStarFavorites] = useState<nameAndId[]>([]);
  const [starFavoritesLoading, setStarFavoritesLoading] = useState<boolean>(true);

  const [starHistory, updateStarHistory] = useState<nameAndId[]>([]);
  const [starHistoryLoading, setStarHistoryLoading] = useState<boolean>(true);

  
  useEffect(() => {
    const fetchData = async () => {
      try {
        setStarFavoritesLoading(true);

        const initialData = await getCurrentFavorites();

        updateStarFavorites(initialData);
      } catch (error) {
        console.error("Error fetching star favorites:", error);
      } finally {
        setStarFavoritesLoading(false);
      }
    };
    if (getCurrentUser() != null) {
      fetchData();
    }
  }, [loggedIn])

useEffect(() => {
    const fetchData = async () => {
      try {
        setStarHistoryLoading(true);

        const initialData = await getCurrentHistory();

        updateStarHistory(initialData);
      } catch (error) {
        console.error("Error fetching star history:", error);
      } finally {
        setStarHistoryLoading(false);
      }
    };
    if (getCurrentUser() != null) {
      fetchData();
    }
  }, [loggedIn])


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
  const [selectedStarId, setSelectedStarId] = useState<string | null>(null);
  const [navigationMessage, setNavigationMessage] = useState('');
  // Handle a star selected directly from the map.
  const handleMapStar = (star: StarData) => {
    setSelectedStarId(star._id.toHexString());
    setNavigationMessage('');
  };

  // handle the Sun separately since as it is no in the dataset
  const handleSunSelect = () => {
    setSelectedStarId('sun');
    setNavigationMessage('');
  };

  // handle a star selected from elasticsearch search results 
  const handleSearchStar = (star: StarSearchResult) => {
    setSelectedStarId(star.mongoId);
    const index = data?.findIndex(
    item => item._id.toHexString() === star.mongoId
    ) ?? -1;

    const visible = index >= 0 && index < starsRendered;
    const moved = visible && goToStar(
      star.mongoId,
      starRefs,
      cameraControlsRef
    );

    setNavigationMessage(
      moved
        ? ''
        : 'This star is not currently available on the rendered map. Its catalog information is still available.'
    );
  };

  // Close the star information sidebar.
    const handleCloseSidebar = () => {
      setSelectedStarId(null);
      setNavigationMessage('');
    };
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
                  onSelectStar={handleSunSelect}
                />
              </Instances>
              {data ? <Stars
                data={data}
                limit={starsRendered}
                cameraControlsRef={cameraControlsRef}
                onSelectStar={handleMapStar}
              /> : ""}
            </Bvh>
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
              onClick={() => {goToStar(sunData._id.toHexString(), starRefs, cameraControlsRef); handleSunSelect();}}
            >Go to sun!
            </button>
            <button
              type="button"
              className="counter"
              onClick={() => {if (data?.length) {goToStar(data[0]._id.toHexString(), starRefs, cameraControlsRef); handleMapStar(data[0]);}}}
            >Go to first id of first star that's not the sun!
            </button>
            <button
              type="button"
              className="counter"
              onClick={() => {getUserHistory().then(response => console.log(response.data)).catch(error => console.error(error));}}
            >Request user star history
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
              key={selectedStarId ?? 'none'}
              starId={selectedStarId}
              navigationMessage={navigationMessage}
              onClose={handleCloseSidebar}
              updateStarFavorites={updateStarFavorites}
              starFavorites={starFavorites}
              updateStarHistory={updateStarHistory}
              starHistory={starHistory}
            />
            {data && starRefs && !starFavoritesLoading ? 
            <Favorites
              data={data}
              starRefs={starRefs}
              cameraControlsRef={cameraControlsRef}
              handleMapStar={handleMapStar}
              loggedIn={loggedIn}
              starFavorites={starFavorites}
            />
            : ""}
            {data && starRefs && !starHistoryLoading ? 
            <StarHistory
              data={data}
              starRefs={starRefs}
              cameraControlsRef={cameraControlsRef}
              handleMapStar={handleMapStar}
              loggedIn={loggedIn}
              starHistory={starHistory}
            />
            : ""}
            
            <StarSearch
              onSelectStar={handleSearchStar} 
            />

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
