import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './ImageGallery.css';

const API_URL = 'https://api.unsplash.com/search/photos';
const IMAGES_PER_PAGE = 20;

const ImageGallery = () => {
  const [query, setQuery] = useState('');
  const [images, setImages] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [isLoading, setIsLoading] = useState(false);

  const debounce = (func, delay) => {
    let timeoutId;
    return (...args) => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => func(...args), delay);
    };
  };

  const fetchImages = async () => {
    if (!query || query.trim() === '') {
      setIsLoading(false);
      alert('Please enter a valid search query');
      return;
    }
    try {
      setIsLoading(true);
      console.log('API Key:', import.meta.env.VITE_API_KEY);
      console.log('Query:', query);
      const response = await axios.get(`${API_URL}`, {
        params: {
          query: query || 'random',
          page,
          per_page: IMAGES_PER_PAGE,
          client_id: import.meta.env.VITE_API_KEY
        },
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
        }
      });
      console.log('Rate Limit:', response.headers['x-ratelimit-limit']);
      console.log('Remaining:', response.headers['x-ratelimit-remaining']);
      console.log('API Response:', response.data);
      setImages(response.data.results || []);
      setTotalPages(response.data.total_pages || 1);
      if (!response.data.results || response.data.results.length === 0) {
        alert('No images found for this query');
      }
    } catch (error) {
      const errorMessage = error.response?.data?.errors?.[0] || error.message;
      console.error('Error details:', errorMessage, error);
      alert(`Failed to fetch images from Unsplash: ${errorMessage}`);
    } finally {
      setIsLoading(false);
    }
  };

  const debouncedFetchImages = debounce(fetchImages, 500);

  useEffect(() => {
    if (query && query.trim() !== '') {
      debouncedFetchImages();
    }
  }, [query, page]);

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    debouncedFetchImages();
  };

  const handleCategorySearch = (category) => {
    setQuery(category);
    setPage(1);
  };

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col">
      <header className="bg-gradient-to-r from-blue-500 to-purple-600 text-white py-6">
        <div className="container mx-auto px-4">
          <h1 className="text-4xl font-bold tracking-tight text-center">Unsplash Image Gallery</h1>
          <p className="mt-2 text-lg text-center">Discover stunning photos from Unsplash</p>
          <nav className="mt-4 flex justify-center gap-4 flex-wrap">
            <button
              onClick={() => handleCategorySearch('nature')}
              className="px-4 py-2 bg-white text-blue-600 rounded-lg hover:bg-blue-100 transition duration-300"
            >
              Nature
            </button>
            <button
              onClick={() => handleCategorySearch('city')}
              className="px-4 py-2 bg-white text-blue-600 rounded-lg hover:bg-blue-100 transition duration-300"
            >
              City
            </button>
            <button
              onClick={() => handleCategorySearch('random')}
              className="px-4 py-2 bg-white text-blue-600 rounded-lg hover:bg-blue-100 transition duration-300"
            >
              Top Images
            </button>
          </nav>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 flex-grow">
        <form onSubmit={handleSearch} className="mb-8 flex justify-center gap-2 max-w-lg mx-auto">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search for images..."
            className="w-full p-3 rounded-l-lg border-2 border-gray-300 focus:outline-none focus:border-blue-500 transition duration-300"
          />
          <button
            type="submit"
            className="bg-blue-600 text-white px-6 py-3 rounded-r-lg hover:bg-blue-700 transition duration-300"
          >
            Search
          </button>
        </form>

        {isLoading ? (
          <div className="flex justify-center items-center h-64">
            <div className="spinner border-t-4 border-blue-500 border-solid rounded-full w-12 h-12 animate-spin"></div>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {images.map((image) => (
                <div
                  key={image.id}
                  className="image-card bg-white rounded-lg shadow-lg overflow-hidden transform hover:scale-105 transition duration-300"
                >
                  <a href={image.links.html} target="_blank" rel="noopener noreferrer">
                    <img
                      src={image.urls.regular}
                      alt={image.alt_description || 'Unsplash image'}
                      className="w-full h-48 object-cover"
                    />
                  </a>
                  <p className="p-4 text-center text-sm">
                    Photo by{' '}
                    <a
                      href={`${image.user.links.html}?utm_source=your_app_name&utm_medium=referral`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:underline"
                    >
                      {image.user.name}
                    </a>
                  </p>
                </div>
              ))}
            </div>

            {images.length > 0 && (
              <div className="flex justify-center items-center gap-4 mt-8">
                <button
                  onClick={() => setPage(page - 1)}
                  disabled={page === 1}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 transition duration-300"
                >
                  Previous
                </button>
                <span className="text-lg font-medium">{`Page ${page} of ${totalPages}`}</span>
                <button
                  onClick={() => setPage(page + 1)}
                  disabled={page === totalPages}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 transition duration-300"
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </main>

      <footer className="bg-gray-800 text-white py-4 text-center">
        <p className="text-sm">
          Designed by{' '}
          <a
            href="https://amitpandey.site/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-400 hover:text-blue-300 transition duration-300"
          >
            Amit Pandey
          </a>
        </p>
      </footer>
    </div>
  );
};

export default ImageGallery;