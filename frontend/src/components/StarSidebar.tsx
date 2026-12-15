
import type { StarData } from '../store';
import './StarUI.css';

export interface StarInterface {
  id: string;
  gaiaId?: string;
  name: string;
  spectralType?: string;
  distance?: number;
  luminosity?: number;
  description?: string;
}

interface StarSidebarProps {
  star: StarData | null;
  onClose: () => void;
}

function StarSidebar(props: StarSidebarProps) {
  // don't want to display the sidebar if no star is selected
  if (props.star === null) {
    console.log("Star is null!");
    return null;
  }

  const star = props.star;

  return (
    <div className="star-sidebar">
      <button
          type="button"
          className="star-sidebar-close"
          onClick={props.onClose}
          aria-label="Close star information"
        >
          X
      </button>
      <div>
        <h2>{star._id.toHexString()}</h2>

        
      </div>

      <h3>Star Information</h3>

      {/* <div>
        <p>
          <strong>Gaia ID:</strong>{' '}
          {star.gaiaId ?? 'Unavailable'}
        </p>

        <p>
          <strong>Spectral Type:</strong>{' '}
          {star.spectralType ?? 'Unknown'}
        </p>

        <p>
          <strong>Distance:</strong>{' '}
          {star.distance !== undefined
            ? `${star.distance} light-years`
            : 'Unknown'}
        </p>

        <p>
          <strong>Luminosity:</strong>{' '}
          {star.luminosity !== undefined
            ? `${star.luminosity} L☉`
            : 'Unknown'}
        </p>
      </div> */}

      <div className="star-sidebar-description">
        <h3>Description</h3>

        {/* <p>
          {star.description ??
            'No additional information is available for this star.'}
        </p> */}
      </div>
    </div>
  );
}

export default StarSidebar;
