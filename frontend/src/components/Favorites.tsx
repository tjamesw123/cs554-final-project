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

interface FavoritesProps {
  data: StarData[],
  starRefs: RefObject<StarRefsMap | null> ,
  cameraControlsRef: RefObject<CameraControls | null>
  handleMapStar: (star: StarData) => void 
}

function Favorites({data, starRefs, cameraControlsRef, handleMapStar}: FavoritesProps) {

  // search Elasticsearch when the user is no longer typeing
  
  // get the favorites of the user,
  // for each star id, grab the star and DO NOT grab the description data
  const currentUser = getCurrentUser();
  const accessToken = currentUser?.accessToken;
  const [starList, updateStarList] = useState<nameAndId[]>([]);
  const [error, setError] = useState(''); 

  useEffect(() => {
    async function fetchFavorites() {
      try {
        updateStarList((await getUserFavorites()).data.favorites.map(
          async (s : FavoriteData) => {
            return {
              name: getStarName((await getStarData(s.starId)).data.star),
              _id: s.starId
            };
          }
        ));
      } catch (err) {
        setError('Favorites information is unavailable.');
      }
    }
    fetchFavorites();
  });

  return (
    <>
      {starList ? starList.map(
        (sNameAndId) => {return (
          <button
            type="button"
            className="counter"
            onClick={() => {if (data?.length) {goToStar(
              sNameAndId._id.toHexString(),
              starRefs,
              cameraControlsRef);
              handleMapStar(data[0]);}}}
          >
            
          </button>
        );}
      ) : "Likes information is unavailable."}
    </>
  )
}

export default Favorites;