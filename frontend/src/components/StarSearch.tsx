
import {useState} from 'react';
import type {StarInterface} from './StarSidebar.tsx';
import './StarUI.css';
import type { StarData } from '../store.tsx';

interface StarSearchProps {
  stars: StarData[];
  selectAndGoToStar: (star: StarData) => void;
  onSelectStar: (star: StarData) => void;
}

function StarSearch(props: StarSearchProps) {
  const [searchTerm, setSearchTerm] = useState('');

  // filter the stars based on the name or Gaia ID entered
  // const filteredStars = props.stars;
  const filteredStars = props.stars.filter((star) => {
    const search = searchTerm.toLowerCase().trim();

    return (
      star._id.toHexString().toLowerCase().includes(search)
    );
  });

  // update the search field when the user types
  const handleSearchChange = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    setSearchTerm(event.target.value);
  };

  // pass the selected star to the parent component
  const handleSelectStar = (star: StarData) => {
    // props.onSelectStar(star);
    props.selectAndGoToStar(star);
    setSearchTerm('');
  };

  return (
    <div className="star-search">
      <div className='backgroundDiv'>
        <label htmlFor="star-search-input">
          Search Stars
        </label>
      </div>
      <input
        type="text"
        id="star-search-input"
        placeholder="Search by name or id"
        value={searchTerm}
        onChange={handleSearchChange}
      />

      {searchTerm.trim() !== '' && (
        <div className="star-search-results">
          {filteredStars.length > 0 ? (
            filteredStars.slice(0, 10).map((star) => {
              return (
                <button
                  type="button"
                  className="star-search-result"
                  key={star._id.toHexString()}
                  onClick={() => handleSelectStar(star)}
                >
                  <span>{star._id.toHexString()}</span>

                  {/* {star.gaiaId && (
                    <span className="star-search-id">
                      Gaia ID: {star.gaiaId}
                    </span>
                  )} */}
                </button>
              );
            })
          ) : (
            <p>No matching stars found.</p>
          )}
        </div>
      )}
    </div>
  );
}
export default StarSearch; 
