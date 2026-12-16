import { useEffect, useState, type ChangeEvent } from 'react';
import { getStarName, searchStars, type StarSearchResult } from '../auth.tsx';
import './StarUI.css';

interface StarSearchProps {
  onSelectStar: (star: StarSearchResult) => void;
}

function StarSearch({ onSelectStar }: StarSearchProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [results, setResults] = useState<StarSearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // search Elasticsearch when the user is no longer typeing 
  useEffect(() => {
    const query = searchTerm.trim();
    if (!query) return;
    let active = true;
    const timeout = window.setTimeout(async () => {
      try {
        const stars = await searchStars(query);

        if (active) {
          setResults(stars);
        }
      } catch {
        if (active) {
          setError('Unable to search stars.');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }, 300);

    return () => {
      active = false;
      window.clearTimeout(timeout);
    };
  }, [searchTerm]);

  const handleSearchChange = (event: ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value;
    setSearchTerm(value);
    setResults([]);
    setError('');
    setLoading(Boolean(value.trim()));
  };

  const handleSelectStar = (star: StarSearchResult) => {
    onSelectStar(star);
    setSearchTerm('');
    setResults([]);
    setLoading(false);
    setError('');
  };

  return (
    <div className="star-search">
      <div className="backgroundDiv">
        <label htmlFor="star-search-input">
          Search Stars
        </label>
      </div>

      <input
        type="text"
        id="star-search-input"
        placeholder="Search by name, Gaia ID or spectral type"
        value={searchTerm}
        maxLength={200}
        onChange={handleSearchChange}
      />

      {searchTerm.trim() !== '' && (
        <div className="star-search-results">
          {loading ? (
            <p>Searching stars...</p>
          ) : error ? (
            <p>{error}</p>
          ) : results.length > 0 ? (
            results.map((star) => (
              <button
                type="button"
                className="star-search-result"
                key={star.mongoId}
                onClick={() => handleSelectStar(star)}
              >
                <span>{getStarName(star)}</span>
                {star.gaia_id && (
                  <span className="star-search-id">
                    {star.gaia_id}
                  </span>
                )}

                {star.simbad_spt && (
                  <span className="star-search-id">
                    Spectral type: {star.simbad_spt}
                  </span>
                )}
              </button>
            ))
          ) : (
            <p>No matching stars found.</p>
          )}
        </div>
      )}
    </div>
  );
}

export default StarSearch;