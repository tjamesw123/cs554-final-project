import { useState, type RefObject } from 'react';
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

interface FavoritesProps {
  data: StarData[],
  starRefs: RefObject<StarRefsMap | null>,
  cameraControlsRef: RefObject<CameraControls | null>,
  handleMapStar: (star: StarData) => void,
  starFavorites: nameAndId[]
}
// , favoriteLoading
function Favorites({data, starRefs, cameraControlsRef, handleMapStar, starFavorites}: FavoritesProps) {
  return (
    <>
      <details className='favorites'>
        <summary>Favorites</summary>
        <div className='star-search-results favesList'>
        {starFavorites ? starFavorites.map(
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
        ) : "Favorites information is unavailable."}
        </div>
      </details>
    </>)
  
}

export default Favorites;