
// Import useEffect and useState hooks from React
import { useEffect, useState } from "react";

// Import the CSS file for styling the application
import "./App.css";

// TMDB API key stored in the .env file
const API_KEY = import.meta.env.VITE_TMDB_API_KEY;

// Base URL used to communicate with the TMDB API
const BASE_URL = "https://api.themoviedb.org/3";

// Base URL used to retrieve movie poster images
const IMAGE_URL = "https://image.tmdb.org/t/p/w500";

function App() {

  // Store the list of movies retrieved from the API
  const [movies, setMovies] = useState([]);

  // Store the text entered by the user in the search input
  const [search, setSearch] = useState("");

  // Store the movie selected by the user for viewing details
  // null means that no movie is currently selected
  const [selectedMovie, setSelectedMovie] = useState(null);

  // Track whether the application is currently fetching movies
  const [loading, setLoading] = useState(false);

  // Store error messages if something goes wrong
  const [error, setError] = useState("");


  // ==========================================
  // FUNCTION 1: FETCH MOVIES FROM THE TMDB API
  // ==========================================

  // This asynchronous function retrieves movies from TMDB.
  // If a search query is provided, it searches for movies.
  // If no query is provided, it retrieves popular movies.

  async function fetchMovies(query = "") {

    // Show the loading message while fetching data
    setLoading(true);

    // Clear any previous error messages
    setError("");

    // Check whether the API key exists
    if (!API_KEY) {

      // Display an error if the API key is missing
      setError(
        "TMDB API key is missing. Add VITE_TMDB_API_KEY to your .env file."
      );

      // Clear the existing movie list
      setMovies([]);

      // Stop the loading indicator
      setLoading(false);

      // Stop executing the function
      return;
    }

    // Choose the API endpoint depending on whether
    // the user has entered a search query.
    const endpoint = query.trim()
      ? "/search/movie" // Search for movies
      : "/movie/popular"; // Retrieve popular movies

    // Create URL parameters required by the TMDB API
    const params = new URLSearchParams({

      // Authenticate the request using the API key
      api_key: API_KEY,

      // Request movie information in English
      language: "en-US",

      // Retrieve the first page of results
      page: "1",
    });

    // If the user entered a search term,
    // add it to the API request parameters
    if (query.trim()) {
      params.set("query", query.trim());
    }

    // Try to retrieve movie data from the API
    try {

      // Send an HTTP request to the TMDB API
      // await waits until the request is completed
      const response = await fetch(
        `${BASE_URL}${endpoint}?${params}`
      );

      // Check whether the HTTP request was successful
      if (!response.ok) {

        // Throw an error if the request failed
        throw new Error(
          "Unable to fetch movies. Check your API key."
        );
      }

      // Convert the API response into JavaScript JSON data
      const data = await response.json();

      // Extract the movie results and update the movies state
      // If no results exist, use an empty array
      setMovies(data.results || []);

    } catch (err) {

      // Store the error message so it can be displayed
      setError(err.message);

      // Clear the movie list if an error occurs
      setMovies([]);

    } finally {

      // Stop the loading indicator whether the request
      // succeeds or fails
      setLoading(false);
    }
  }


  // ==========================================
  // FUNCTION 2: LOAD POPULAR MOVIES ON PAGE LOAD
  // ==========================================

  // useEffect runs when the App component mounts.
  // The empty dependency array means it runs once per mount.
  // This automatically loads popular movies when the website opens.

  useEffect(() => {

    // Fetch popular movies from TMDB
    // No search query is passed, so popular movies are retrieved.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchMovies();

  }, []);


  // ==========================================
  // FUNCTION 3: HANDLE MOVIE SEARCH
  // ==========================================

  // This function executes when the user submits the search form.

  function handleSearch(event) {

    // Prevent the browser from refreshing the page
    // when the form is submitted
    event.preventDefault();

    // Close the movie details popup if one is open
    setSelectedMovie(null);

    // Fetch movies matching the user's search input
    fetchMovies(search);
  }


  // ==========================================
  // FUNCTION 4: RETURN TO POPULAR MOVIES
  // ==========================================

  // This function runs when the Popular Movies button is clicked.

  function handlePopular() {

    // Clear the search input
    setSearch("");

    // Close the movie details popup
    setSelectedMovie(null);

    // Fetch popular movies because no query is provided
    fetchMovies();
  }


  // ==========================================
  // MAIN USER INTERFACE (JSX)
  // ==========================================

  return (

    // Main container for the entire application
    <div className="app">

      {/* ==================================
          HEADER SECTION
      ================================== */}

      <header className="header">

        {/* Application title */}
        <h1>🎬 Movie Explorer</h1>

        {/* Short description below the title */}
        <p>Discover amazing movies from around the world</p>


        {/* ==================================
            SEARCH FORM
        ================================== */}

        {/* When submitted, execute handleSearch */}
        <form className="search-form" onSubmit={handleSearch}>

          {/* Input field where users enter movie titles */}
          <input
            type="text"

            // Placeholder displayed when the input is empty
            placeholder="Search for a movie..."

            // Connect the input value to the search state
            value={search}

            // Update search state whenever the user types
            onChange={(event) =>
              setSearch(event.target.value)
            }
          />

          {/* Submit button that triggers the search form */}
          <button type="submit">Search</button>

        </form>


        {/* Button that retrieves popular movies */}
        <button
          className="popular-button"
          onClick={handlePopular}
        >
          Popular Movies
        </button>

      </header>


      {/* ==================================
          MAIN CONTENT SECTION
      ================================== */}

      <main>

        {/* Heading for the movie collection */}
        <h2>Explore Movies</h2>


        {/* Display loading message while fetching movies */}
        {loading && <p>Loading movies...</p>}


        {/* Display an error message if an error occurs */}
        {error && <p className="error">{error}</p>}


        {/* Display this message if no movies are found */}
        {!loading && !error && movies.length === 0 && (
          <p>No movies found. Try another search.</p>
        )}


        {/* Display movie cards only when:
            1. The application is not loading.
            2. No error has occurred. */}

        {!loading && !error && (

          // Container that holds all movie cards
          <div className="movie-grid">

            {/* Loop through the movies array.
                Create one movie card for each movie. */}

            {movies.map((movie) => (

              // Each movie card uses its unique TMDB ID as its key
              <div className="movie-card" key={movie.id}>


                {/* ==================================
                    MOVIE POSTER
                ================================== */}

                {/* Check whether the movie has a poster */}
                {movie.poster_path ? (

                  // Display the poster if it exists
                  <img
                    src={`${IMAGE_URL}${movie.poster_path}`}
                    alt={movie.title}

                    // Load images only when they approach the viewport
                    loading="lazy"
                  />

                ) : (

                  // Display a placeholder if no poster exists
                  <div className="no-poster">
                    No poster available
                  </div>

                )}


                {/* ==================================
                    MOVIE INFORMATION
                ================================== */}

                <div className="movie-info">

                  {/* Display the movie title */}
                  <h3>{movie.title}</h3>

                  {/* Display the movie rating to one decimal place */}
                  <p>
                    ⭐ {movie.vote_average.toFixed(1)}
                  </p>

                  {/* Display release date.
                      Show a fallback if the date is missing. */}
                  <p>
                    {movie.release_date || "Unknown release date"}
                  </p>


                  {/* Button that opens the movie details popup */}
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


      {/* ==================================
          MOVIE DETAILS MODAL
      ================================== */}

      {/* Only display the modal if a movie has been selected */}
      {selectedMovie && (

        // Background overlay behind the popup
        <div
          className="modal-overlay"

          // Clicking outside the popup closes it
          onClick={() => setSelectedMovie(null)}
        >

          {/* Actual popup containing movie information */}
          <div
            className="modal"

            // Accessibility attributes for the dialog
            role="dialog"
            aria-modal="true"
            aria-label={selectedMovie.title}

            // Prevent clicks inside the popup from
            // triggering the overlay's close event
            onClick={(event) => event.stopPropagation()}
          >

            {/* ==================================
                CLOSE BUTTON
            ================================== */}

            {/* Clicking this button closes the popup */}
            <button
              className="close-button"
              onClick={() => setSelectedMovie(null)}
              aria-label="Close movie details"
            >
              ✕
            </button>


            {/* ==================================
                SELECTED MOVIE INFORMATION
            ================================== */}

            {/* Display selected movie title */}
            <h2>{selectedMovie.title}</h2>

            {/* Display selected movie rating */}
            <p>
              ⭐ Rating: {selectedMovie.vote_average.toFixed(1)}
            </p>

            {/* Display selected movie release date */}
            <p>
              Release Date:{" "}
              {selectedMovie.release_date || "Unknown"}
            </p>

            {/* Display movie description.
                Show fallback text if no description exists. */}
            <p>
              {selectedMovie.overview ||
                "No description available."}
            </p>

          </div>

        </div>

      )}


      {/* ==================================
          FOOTER SECTION
      ================================== */}

      <footer>

        {/* TMDB attribution disclaimer */}
        This product uses the TMDB API but is not
        endorsed or certified by TMDB.

      </footer>

    </div>
  );
}


// Export App so it can be imported into main.jsx
export default App;