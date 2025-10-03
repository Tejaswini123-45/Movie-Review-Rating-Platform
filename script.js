document.addEventListener('DOMContentLoaded', () => {
    // --- DOM Elements ---
    const moviesGrid = document.getElementById('movies-grid');
    const searchInput = document.getElementById('searchInput');
    const modalContainer = document.getElementById('movie-modal');
    
    // This will store the full list of movies fetched from the JSON file
    let allMovies = [];

    // --- Main Function to Fetch and Display Movies ---
    async function initializeMovies() {
        try {
            const response = await fetch('movies.json');
            if (!response.ok) {
                throw new Error(`HTTP error! Status: ${response.status}`);
            }
            allMovies = await response.json();
            displayMovies(allMovies);
        } catch (error) {
            console.error("Could not fetch movies:", error);
            moviesGrid.innerHTML = '<p class="error-message">Could not load movie data. Please check your `movies.json` file and try again.</p>';
        }
    }

    // --- Function to Display Movies in the Grid ---
    function displayMovies(movies) {
        moviesGrid.innerHTML = ''; // Clear existing movies
        
        if (movies.length === 0) {
            moviesGrid.innerHTML = '<p class="error-message">No movies found matching your search.</p>';
            return;
        }

        movies.forEach(movie => {
            const movieCard = document.createElement('div');
            movieCard.classList.add('movie-card');
            
            // Use a placeholder if poster_path is missing
            const posterUrl = movie.poster_path ? movie.poster_path : 'https://via.placeholder.com/200x300.png?text=No+Image';
            movieCard.innerHTML = `<img src="${posterUrl}" alt="${movie.title}">`;
            
            // Add click event to open the modal
            movieCard.addEventListener('click', () => openModal(movie));
            
            moviesGrid.appendChild(movieCard);
        });
    }

    // --- Functionality for the Search Bar ---
    searchInput.addEventListener('input', () => {
        const searchTerm = searchInput.value.toLowerCase().trim();
        
        const filteredMovies = allMovies.filter(movie => 
            movie.title.toLowerCase().includes(searchTerm)
        );
        
        displayMovies(filteredMovies);
    });

    // --- Modal Functionality ---
    function openModal(movie) {
        // Retrieve saved data from Local Storage using the movie title as a unique key
        const savedData = JSON.parse(localStorage.getItem(movie.title)) || {};

        const posterUrl = movie.poster_path ? movie.poster_path : '';

        modalContainer.innerHTML = `
            <div class="modal-content">
                <span class="close-btn">&times;</span>
                <div class="modal-body" style="background-image: linear-gradient(rgba(31, 31, 31, 0.85), rgba(31, 31, 31, 0.85)), url(${posterUrl});">
                    <img src="${posterUrl}" alt="${movie.title}" class="modal-poster">
                    <div class="modal-details">
                        <h2>${movie.title}</h2>
                        <p>${movie.overview}</p>
                        <hr>
                        <h4>Your Rating & Vibe</h4>
                        <div class="rating">
                            <p>Stars: 
                                <input type="number" id="rating-input" min="1" max="5" value="${savedData.rating || ''}" placeholder="1-5"> / 5
                            </p>
                            <p>Vibe: 
                                <input type="text" id="vibe-input" value="${savedData.vibe || ''}" placeholder="e.g., Mind-Bending, Cozy Watch">
                            </p>
                        </div>
                        <button class="save-btn">Save</button>
                    </div>
                </div>
            </div>
        `;

        modalContainer.classList.remove('hidden');

        // Add event listeners for the new modal buttons
        modalContainer.querySelector('.close-btn').addEventListener('click', closeModal);
        modalContainer.querySelector('.save-btn').addEventListener('click', () => saveRating(movie.title));

        // Close modal if the background is clicked
        modalContainer.addEventListener('click', (event) => {
            if (event.target === modalContainer) {
                closeModal();
            }
        });
    }

    function closeModal() {
        modalContainer.classList.add('hidden');
        modalContainer.innerHTML = ''; // Clean up the modal content
    }

    function saveRating(movieTitle) {
        const rating = document.getElementById('rating-input').value;
        const vibe = document.getElementById('vibe-input').value;

        if (rating || vibe) {
            const dataToSave = { rating, vibe };
            // Save to Local Storage using the movie title as the key
            localStorage.setItem(movieTitle, JSON.stringify(dataToSave));
            alert('Your review has been saved!');
            closeModal();
        } else {
            alert('Please provide a rating or a vibe to save.');
        }
    }
    
    // --- Initialize the App ---
    initializeMovies();
});


