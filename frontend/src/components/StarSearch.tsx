
import {useState} from 'react';
import type {StarInterface} from './StarSidebar.tsx';
import './StarUI.css';

interface StarSearchProps {
  stars: StarInterface[];
  onSelectStar: (star: StarInterface) => void;
}

function StarSearch(props: StarSearchProps) {
  const [searchTerm, setSearchTerm] = useState('');

  // filter the stars based on the name or Gaia ID entered 
  const filteredStars = props.stars.filter((star) => {
    const search = searchTerm.toLowerCase().trim();

    return (
      star.name.toLowerCase().includes(search) ||
      (star.gaiaId !== undefined &&
        star.gaiaId.toLowerCase().includes(search))
    );
  });

  // update the search field when the user types
  const handleSearchChange = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    setSearchTerm(event.target.value);
  };

  // pass the selected star to the parent component
  const handleSelectStar = (star: StarInterface) => {
    props.onSelectStar(star);
    setSearchTerm('');
  };

  return (
    <div className="star-search">
      <label htmlFor="star-search-input">
        Search Stars
      </label>

      <input
        type="text"
        id="star-search-input"
        placeholder="Search by name or Gaia ID"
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
                  key={star.id}
                  onClick={() => handleSelectStar(star)}
                >
                  <span>{star.name}</span>

                  {star.gaiaId && (
                    <span className="star-search-id">
                      Gaia ID: {star.gaiaId}
                    </span>
                  )}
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
