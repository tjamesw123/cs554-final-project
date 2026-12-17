import { useEffect, useState, type ChangeEvent, type RefObject } from 'react';
import { getStarName, getStarData, getUserFavorites, getCurrentUser, type StarSearchResult } from '../auth.tsx';
import { Stats, OrbitControls, Bvh, CameraControls, Grid, Instance, Instances, PositionMesh} from '@react-three/drei'

import './StarUI.css';
import type { ObjectId } from 'bson';
import { type StarData } from '../store.tsx'

import { goToStar } from '../App.tsx';

export type FavoriteData = {
  _id: ObjectId,
  starId: ObjectId,
  userId: ObjectId
};

export type nameAndId = {
  name: string,
  _id: ObjectId
}



type StarRefsMap = Map<string, PositionMesh>;

interface HistoryProps {
  data: StarData[],
  starRefs: RefObject<StarRefsMap | null>,
  cameraControlsRef: RefObject<CameraControls | null>,
  handleMapStar: (star: StarData) => void,
  loggedIn: boolean,
  starHistory: nameAndId[]
}

function StarHistory({data, starRefs, cameraControlsRef, handleMapStar, loggedIn, starHistory}: HistoryProps) {
  const currentUser = getCurrentUser();
  const accessToken = currentUser?.accessToken;
  const [error, setError] = useState('');

  return (
    <>
      <div className='favorites'>
      <h1>History</h1>
      {starHistory ? starHistory.map(
        (sNameAndId) => {return (
          <button
            type="button"
            className="counter"
            onClick={() => {
                if (data?.length) {
                  goToStar(
                    sNameAndId._id.toHexString(),
                    starRefs,
                    cameraControlsRef
                  );
                  handleMapStar(data.find((d) => d._id.equals(sNameAndId._id)) ?? data[0]);
                }
              }
            }
          >
            {sNameAndId.name}
          </button>
        );}
      ) : "History information is unavailable."}
      </div>
    </>)
}

export default StarHistory;