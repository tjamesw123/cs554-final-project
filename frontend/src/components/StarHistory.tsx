import { type RefObject } from 'react';
import { CameraControls, PositionMesh} from '@react-three/drei'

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

function StarHistory({data, starRefs, cameraControlsRef, handleMapStar, starHistory}: HistoryProps) {
  return (
    <>
      <details className='favorites'>
        <summary>History</summary>
        <div className='star-search-results favesList'>
        {starHistory ? starHistory.toReversed().map(
          (sNameAndId) => {return (
            <div className='star-search-result'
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
            </div>
          );}
        ) : "History information is unavailable."}
        </div>
      </details>
    </>)
}

export default StarHistory;