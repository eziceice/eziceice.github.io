/**
 * Client-side search functionality for blog posts
 */

// Global variable to store posts data
let postsData = [];

/**
 * Initialize search functionality
 */
async function initSearch() {
  try {
    // Fetch posts.json
    const response = await fetch('/posts.json');
    if (!response.ok) {
      throw new Error('Failed to load posts data');
    }
    postsData = await response.json();

    // Set up event listeners
    const searchInput = document.getElementById('search-input');
    const searchButton = document.getElementById('search-button');
    const clearButton = document.getElementById('clear-search');

    if (searchInput) {
      // Search on input (with debouncing)
      let debounceTimer;
      searchInput.addEventListener('input', function(e) {
        clearTimeout(debounceTimer);
        debounceTimer = setTimeout(() => {
          performSearch(e.target.value);
        }, 300);
      });

      // Search on Enter key
      searchInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
          e.preventDefault();
          performSearch(e.target.value);
        }
      });
    }

    if (searchButton) {
      searchButton.addEventListener('click', function() {
        const query = searchInput ? searchInput.value : '';
        performSearch(query);
      });
    }

    if (clearButton) {
      clearButton.addEventListener('click', function() {
        if (searchInput) {
          searchInput.value = '';
        }
        clearSearchResults();
      });
    }
  } catch (error) {
    console.error('Error initializing search:', error);
  }
}

/**
 * Perform search based on query string
 * @param {string} query - Search query
 */
function performSearch(query) {
  const searchResults = document.getElementById('search-results');

  if (!searchResults) {
    return;
  }

  // Clear previous results
  searchResults.innerHTML = '';

  // If query is empty, hide results
  if (!query || query.trim() === '') {
    searchResults.style.display = 'none';
    return;
  }

  // Show results container
  searchResults.style.display = 'block';

  // Normalize query for case-insensitive search
  const normalizedQuery = query.toLowerCase().trim();

  // Search through posts
  const results = postsData.filter(post => {
    const titleMatch = post.title.toLowerCase().includes(normalizedQuery);
    const excerptMatch = post.excerpt.toLowerCase().includes(normalizedQuery);
    const categoryMatch = post.category.toLowerCase().includes(normalizedQuery);
    const tagsMatch = post.tags.some(tag => tag.toLowerCase().includes(normalizedQuery));

    return titleMatch || excerptMatch || categoryMatch || tagsMatch;
  });

  // Display results
  if (results.length === 0) {
    searchResults.innerHTML = `
      <div class="search-no-results">
        <p><i class="fa fa-search"></i> No results found for "${escapeHtml(query)}"</p>
        <p class="text-muted">Try different keywords or check your spelling.</p>
      </div>
    `;
  } else {
    // Create results header
    const resultsHeader = document.createElement('div');
    resultsHeader.className = 'search-results-header';
    resultsHeader.innerHTML = `
      <p>Found <strong>${results.length}</strong> result${results.length !== 1 ? 's' : ''} for "${escapeHtml(query)}"</p>
    `;
    searchResults.appendChild(resultsHeader);

    // Create results list
    const resultsList = document.createElement('div');
    resultsList.className = 'search-results-list';

    results.forEach(post => {
      const resultItem = document.createElement('div');
      resultItem.className = 'search-result-item';

      // Highlight matching terms in title and excerpt
      const highlightedTitle = highlightText(post.title, normalizedQuery);
      const highlightedExcerpt = highlightText(post.excerpt, normalizedQuery);

      resultItem.innerHTML = `
        <h3 class="search-result-title">
          <a href="${post.url}">${highlightedTitle}</a>
        </h3>
        <p class="search-result-excerpt">${highlightedExcerpt}</p>
        <div class="search-result-meta">
          <span class="search-result-date"><i class="fa fa-calendar"></i> ${post.date}</span>
          <span class="search-result-category"><i class="fa fa-folder"></i> ${post.category}</span>
        </div>
      `;

      resultsList.appendChild(resultItem);
    });

    searchResults.appendChild(resultsList);
  }
}

/**
 * Clear search results
 */
function clearSearchResults() {
  const searchResults = document.getElementById('search-results');
  if (searchResults) {
    searchResults.innerHTML = '';
    searchResults.style.display = 'none';
  }
}

/**
 * Highlight matching text in a string
 * @param {string} text - Original text
 * @param {string} query - Search query to highlight
 * @returns {string} HTML string with highlighted text
 */
function highlightText(text, query) {
  if (!query || query.trim() === '') {
    return escapeHtml(text);
  }

  const escapedText = escapeHtml(text);
  const regex = new RegExp(`(${escapeRegex(query)})`, 'gi');

  return escapedText.replace(regex, '<mark>$1</mark>');
}

/**
 * Escape HTML special characters
 * @param {string} text - Text to escape
 * @returns {string} Escaped text
 */
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

/**
 * Escape special regex characters
 * @param {string} text - Text to escape
 * @returns {string} Escaped text
 */
function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Close search results when clicking outside
 */
document.addEventListener('click', function(e) {
  const searchContainer = document.querySelector('.search-container');
  const searchResults = document.getElementById('search-results');

  if (searchContainer && searchResults && !searchContainer.contains(e.target)) {
    // Don't hide if clicking on a search result link
    if (!e.target.closest('.search-result-item')) {
      searchResults.style.display = 'none';
    }
  }
});

// Initialize search when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initSearch);
} else {
  initSearch();
}
