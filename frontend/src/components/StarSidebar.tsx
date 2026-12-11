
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
  star: StarInterface | null;
  onClose: () => void;
}

function StarSidebar(props: StarSidebarProps) {
  // don't want to display the sidebar if no star is selected
  if (props.star === null) {
    return null;
  }

  const star = props.star;

  return (
    <aside className="star-sidebar">
      <div className="star-sidebar-header">
        <h2>{star.name}</h2>

        <button
          type="button"
          className="star-sidebar-close"
          onClick={props.onClose}
          aria-label="Close star information"
        >
          X
        </button>
      </div>

      <h3>Star Information</h3>

      <div className="star-sidebar-details">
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
      </div>

      <div className="star-sidebar-description">
        <h3>Description</h3>

        <p>
          {star.description ??
            'No additional information is available for this star.'}
        </p>
      </div>
    </aside>
  );
}

export default StarSidebar;
