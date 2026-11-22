
import { useEffect, useState } from "react";
import "./App.css";

const API_KEY = import.meta.env.VITE_TMDB_API_KEY;
const BASE_URL = "https://api.themoviedb.org/3";
const IMAGE_URL = "https://image.tmdb.org/t/p/w500";

function App() {
  const [movies, setMovies] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedMovie, setSelectedMovie] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Fetch movies from the TMDB API
  async function fetchMovies(query = "") {
    setLoading(true);
    setError("");

    if (!API_KEY) {
      setError(
        "TMDB API key is missing. Add VITE_TMDB_API_KEY to your .env file."
      );
      setMovies([]);
      setLoading(false);
      return;
    }

    const endpoint = query.trim()
      ? "/search/movie"
      : "/movie/popular";

    const params = new URLSearchParams({
      api_key: API_KEY,
      language: "en-US",
      page: "1",
    });

    if (query.trim()) {
      params.set("query", query.trim());
    }

    try {
      const response = await fetch(
        `${BASE_URL}${endpoint}?${params}`
      );

      if (!response.ok) {
        throw new Error(
          "Unable to fetch movies. Check your API key."
        );
      }

      const data = await response.json();
      setMovies(data.results || []);
    } catch (err) {
      setError(err.message);
      setMovies([]);
    } finally {
      setLoading(false);
    }
  }

  // Load popular movies when the page opens
  useEffect(() => {
    // This request intentionally initializes component state from the API.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchMovies();
  }, []);

  // Handle search form submission
  function handleSearch(event) {
    event.preventDefault();
    setSelectedMovie(null);
    fetchMovies(search);
  }

  // Return to popular movies
  function handlePopular() {
    setSearch("");
    setSelectedMovie(null);
    fetchMovies();
  }

  return (
    <div className="app">
      <header className="header">
        <h1>🎬 Movie Explorer</h1>
        <p>Discover amazing movies from around the world</p>

        <form className="search-form" onSubmit={handleSearch}>
          <input
            type="text"
            placeholder="Search for a movie..."
            value={search}
            onChange={(event) =>
              setSearch(event.target.value)
            }
          />

          <button type="submit">Search</button>
        </form>

        <button
          className="popular-button"
          onClick={handlePopular}
        >
          Popular Movies
        </button>
      </header>

      <main>
        <h2>Explore Movies</h2>

        {loading && <p>Loading movies...</p>}

        {error && <p className="error">{error}</p>}

        {!loading && !error && movies.length === 0 && (
          <p>No movies found. Try another search.</p>
        )}

        {!loading && !error && (
          <div className="movie-grid">
            {movies.map((movie) => (
              <div className="movie-card" key={movie.id}>
                {movie.poster_path ? (
                  <img
                    src={`${IMAGE_URL}${movie.poster_path}`}
                    alt={movie.title}
                    loading="lazy"
                  />
                ) : (
                  <div className="no-poster">
                    No poster available
                  </div>
                )}

                <div className="movie-info">
                  <h3>{movie.title}</h3>

                  <p>
                    ⭐ {movie.vote_average.toFixed(1)}
                  </p>

                  <p>
                    {movie.release_date || "Unknown release date"}
                  </p>

                  <button
                    onClick={() => setSelectedMovie(movie)}
                  >
                    View Details
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {selectedMovie && (
        <div
          className="modal-overlay"
          onClick={() => setSelectedMovie(null)}
        >
          <div
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-label={selectedMovie.title}
            onClick={(event) => event.stopPropagation()}
          >
            <button
              className="close-button"
              onClick={() => setSelectedMovie(null)}
              aria-label="Close movie details"
            >
              ✕
            </button>

            <h2>{selectedMovie.title}</h2>

            <p>
              ⭐ Rating: {selectedMovie.vote_average.toFixed(1)}
            </p>

            <p>
              Release Date:{" "}
              {selectedMovie.release_date || "Unknown"}
            </p>

            <p>
              {selectedMovie.overview ||
                "No description available."}
            </p>
          </div>
        </div>
      )}

      <footer>
        This product uses the TMDB API but is not
        endorsed or certified by TMDB.
      </footer>
    </div>
  );
}

export default App;
