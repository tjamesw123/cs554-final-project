import { useEffect, useState, type Dispatch, type SetStateAction } from 'react';
import { ObjectId } from 'bson';
import { getStarData, getStarName, getCurrentUser, favoriteStar, getUserFavorites, type StarAPIData, getFavoriteCountStar } from '../data.tsx';
import './StarUI.css';
import type { nameAndId } from './Favorites.tsx';
interface StarSidebarProps {
  starId: string | null;
  navigationMessage?: string;
  onClose: () => void;
  starFavorites : nameAndId[];
  updateStarFavorites: Dispatch<SetStateAction<nameAndId[]>>;
  starHistory : nameAndId[];
  updateStarHistory : Dispatch<SetStateAction<nameAndId[]>>;
}

// some numerical fields are stored as strings in MongoDB (should be passed as strings)
const displayNumber = (
  value: number | string | null | undefined
) => {
  if (
    value === null ||
    value === undefined ||
    value === ''
  ) {
    return 'Unavailable';
  }

  const number = Number(value);
  return Number.isFinite(number)
    ? number.toFixed(3)
    : 'Unavailable';
};




function StarSidebar({
  starId,
  navigationMessage,
  onClose,
  updateStarFavorites,
  starFavorites,
  updateStarHistory,
  starHistory
}: StarSidebarProps) {

  const [star, setStar] = useState<StarAPIData | null>(null);
  const [favCount, setFavCount] = useState<number | null>(null);
  const [error, setError] = useState(''); 
  const currentUser = getCurrentUser();
  const accessToken = currentUser?.accessToken;
  const [isFavorited, setIsFavorited] = useState(false);
  const [favoriteLoading, setFavoriteLoading] = useState(true);
  const [favoriteUpdating, setFavoriteUpdating] = useState(false);
  const [favoriteError, setFavoriteError] = useState('');

  // get the information for the star from mongo 
  useEffect(() => {
    if (!starId || starId === 'sun') return;
    let active = true;
    if (!ObjectId.isValid(starId)) {
      setError('Invalid star ID.');
      return;
    }

    getStarData(new ObjectId(starId))
      .then((response) => {
        const star : StarAPIData = response.data.star;
        if (active) {
          setStar(star);
          if (starHistory) {
            if (starHistory.length !== 0 && !starHistory[starHistory.length-1]._id.equals(new ObjectId(starId)) ) {
              if (starHistory.length >= 25) {
                updateStarHistory([...starHistory.splice(1), {_id: new ObjectId(starId), name: getStarName(star)}]);
              } else {
                updateStarHistory([...starHistory, {_id: new ObjectId(starId), name: getStarName(star)}]);
              }
            } else {
              updateStarHistory([...starHistory, {_id: new ObjectId(starId), name: getStarName(star)}]);
            }
          }
          setError('');
        }
      })
      .catch((err) => {
        alert(err);
        console.error("Error JSON:", JSON.stringify(err, Object.getOwnPropertyNames(err)));
        if (active) {
          setError('Star information is unavailable.');
        }
      });
    return () => {
      active = false;
    };
  }, [starId]); 

  useEffect(() => {
    if (!starId || starId === 'sun') return;
    let active = true;
    if (!ObjectId.isValid(starId)) {
      setError('Invalid star ID.');
      return;
    }

    getFavoriteCountStar(new ObjectId(starId))
      .then((response) => {
        if (active) {
          setFavCount(response.data.favorites.length);
          setError('');
        }
      })
      .catch(() => {
        if (active) {
          setError('Favorites information is unavailable.');
        }
      });
  }, [starId, isFavorited])

  // check if the selected star is already a favorited star
  useEffect(() => {
    setIsFavorited(false);
    setFavoriteError('');
    setFavoriteLoading(true);
    if (!accessToken || !starId || starId === 'sun' || !ObjectId.isValid(starId)) {
      setFavoriteLoading(false);
      return;
    }

    let active = true;
    getUserFavorites()
      .then((response) => {
        if (active) {
          const favorites = response.data.favorites;
          setIsFavorited(favorites.some(
            (favorite: { starId: string }) => favorite.starId === starId
          ));
        }
      })
      .catch(() => {
        if (active) {
          setFavoriteError('Favorite status is unavailable.');
        }
      })
      .finally(() => {
        if (active) {
          setFavoriteLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [starId, accessToken]);

  // add or remove the selected star from favorites when selected 
  const handleFavorite = async () => {
    if (!currentUser || !starId || starId === 'sun' ||
        !ObjectId.isValid(starId) || favoriteLoading ||
        favoriteUpdating || favoriteError) return;

    setFavoriteUpdating(true);
    setFavoriteError('');

    try {
      const response = await favoriteStar(new ObjectId(starId));
      // backend returns deleted if already favorited, 
      // returns the starId if added to favorites
      if (response.data.deleted === true) {
        setIsFavorited(false);
        updateStarFavorites(starFavorites.filter((favorite) => favorite._id.toHexString() != starId));
      } else if (String(response.data.starId) === starId) {
        setIsFavorited(true);
        updateStarFavorites([{_id: new ObjectId(starId), name: response.data.name}, ...starFavorites]);
      } else {
        throw new Error('Unexpected favorite response.');
      }
    } catch {
      setFavoriteError('Unable to update favorite status.');
    } finally {
      setFavoriteUpdating(false);
    }
  }; 

  // hide the sidebar when not in use
  if (!starId) return null;
  return (
    <aside className="star-sidebar">
            <div className="star-sidebar-header">
        <h2>
          {starId === 'sun' ? 'Sun' : star ? getStarName(star) : 'Star Information'}
        </h2>
        <button
          type="button"
          className="star-sidebar-close"
          onClick={onClose}
          aria-label="Close star information"
        >
          X
        </button>
      </div>
      {currentUser && starId !== 'sun' && star && (
        <>
          <button
            type="button"
            className={`star-favorite-button ${isFavorited ? 'favorited' : ''}`}
            aria-pressed={isFavorited}
            onClick={handleFavorite}
            disabled={favoriteLoading || favoriteUpdating || !!favoriteError}
          >
            <span className="favorite-icon">
              {isFavorited ? '\u2605' : '\u2606'}
            </span>
            {favoriteLoading ? 'Checking favorites...' :
              favoriteUpdating ? 'Updating favorites...' :
              favoriteError ? 'Favorites unavailable' :
              isFavorited ? 'Remove from favorites' : 'Add to favorites'}
          </button>

          {favoriteError && (
            <p className="star-sidebar-notice">
              {favoriteError}
            </p>
          )}
          <p className='star-sidebar-notice'>
            Favorites: {favCount}
          </p>
        </>
      )}

      {navigationMessage && (
        <p className="star-sidebar-notice">
          {navigationMessage}
        </p>
      )}

            {starId === 'sun' ? (
        <div className="star-sidebar-details">
          <h3>Star Information</h3>

          <p>
            <strong>Common name:</strong> Sun
          </p>

          <p>
            <strong>Spectral type:</strong> G2V
          </p>

          <p>
            <strong>Absolute magnitude:</strong> 4.83
          </p>

          <p>Star not in GCNS catalog.</p>
        </div>
      ) : error ? (
        <p>{error}</p>
      ) : !star ? (
        <p>Loading star information...</p>
      ) : (
        <>
          <div className="star-sidebar-details">
            <h3>Star Information</h3>
            <p>
              <strong>Description:</strong>{' '}
              {star.description || 'Unavailable'}
            </p>
            <p>
              <strong>Common name:</strong>{' '}
              {star.simbad_common || 'Unavailable'}
            </p>

            <p>
              <strong>SIMBAD name:</strong>{' '}
              {star.simbad_name || 'Unavailable'}
            </p>

            <p>
              <strong>Spectral type:</strong>{' '}
              {star.simbad_spt || 'Unavailable'}
            </p>

            <p>
              <strong>Distance (catalog value):</strong>{' '}
              {displayNumber(star.d)}
            </p>

            <p>
              <strong>G magnitude:</strong>{' '}
              {displayNumber(star.g)}
            </p>

            <p>
              <strong>Catalog magnitude (m):</strong>{' '}
              {displayNumber(star.m)}
            </p>
            <p>
              <strong>Color index (B-R):</strong>{' '}
              {displayNumber(star.b_r)}
            </p>
          </div>

          <div className="star-sidebar-details">
            <h3>Catalog Information</h3>
            <p>
              <strong>Gaia ID:</strong>{' '}
              {star.gaia_id || 'Unavailable'}
            </p>

            <p>
              <strong>2MASS ID:</strong>{' '}
              {star.id_2mass || 'Unavailable'}
            </p>

            <p>
              <strong>Category:</strong>{' '}
              {star.categories || 'Unavailable'}
            </p>
            <p>
              <strong>Data source:</strong>{' '}
              {star.simbad_xmatch || 'Unavailable'}
            </p>
          </div>

          <div className="star-sidebar-details">
            <h3>Galactic Coordinates</h3>
            <div className="star-sidebar-coordinates">
              <div>
                <strong>X</strong>
                <span>{displayNumber(star.xg)}</span>
              </div>

              <div>
                <strong>Y</strong>
                <span>{displayNumber(star.yg)}</span>
              </div>
              <div>
                <strong>Z</strong>
                <span>{displayNumber(star.zg)}</span>
              </div>
            </div>
          </div>
        </>
      )}
    </aside>
  );
}
export default StarSidebar;