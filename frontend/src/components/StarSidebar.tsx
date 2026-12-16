import { useEffect, useState } from 'react';
import { ObjectId } from 'bson';
import { getStarData, getStarName, getCurrentUser, type StarAPIData } from '../auth.tsx';
import './StarUI.css';
interface StarSidebarProps {
  starId: string | null;
  navigationMessage?: string;
  onClose: () => void;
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
  onClose
}: StarSidebarProps) {

  const [star, setStar] = useState<StarAPIData | null>(null);
  const [error, setError] = useState(''); 
  const currentUser = getCurrentUser();
  const isFavorited = currentUser?.savedStars?.some(
    (id) => String(id) === starId
  ) ?? false;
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
        if (active) {
          setStar(response.data.star);
          setError('');
        }
      })
      .catch(() => {
        if (active) {
          setError('Star information is unavailable.');
        }
      });
    return () => {
      active = false;
    };
  }, [starId]);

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
        <button
          type="button"
          className={`star-favorite-button ${isFavorited ? 'favorited' : ''}`}
          aria-pressed={isFavorited}
          disabled
        >
          <span className="favorite-icon">
            {isFavorited ? '★' : '☆'}
          </span>
          {isFavorited ? 'Remove from favorites' : 'Add to favorites'}
        </button>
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