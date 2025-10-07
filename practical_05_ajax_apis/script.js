/*
AJAX & API Integration JavaScript
Made by Hitansh Parikh - 23CS054
*/

// Configuration for API keys and endpoints
const CONFIG = {
    // For demo purposes, using free APIs that don't require keys
    WEATHER_API_KEY: 'demo_key', // Replace with actual OpenWeatherMap API key
    NEWS_API_KEY: 'demo_key',    // Replace with actual NewsAPI key
    WEATHER_URL: 'https://api.openweathermap.org/data/2.5/weather',
    NEWS_URL: 'https://newsapi.org/v2/top-headlines',
    CRYPTO_URL: 'https://api.coingecko.com/api/v3/simple/price',
    JSONPLACEHOLDER_URL: 'https://jsonplaceholder.typicode.com',
    LOCAL_API: 'api.php' // Local fallback API
};

// Global variables
let updateInterval;
let updateCount = 0;
let successCount = 0;
let errorCount = 0;
let searchTimeout;

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

function initializeApp() {
    console.log('Initializing AJAX Dashboard...');
    
    // Load initial data
    loadWeather();
    loadCrypto();
    loadNews();
    
    // Setup file upload
    setupFileUpload();
    
    // Setup search functionality
    setupSearch();
    
    console.log('AJAX Dashboard initialized successfully!');
}

// Weather API functions
async function loadWeather() {
    const weatherContainer = document.getElementById('weatherData');
    
    try {
        showLoading(weatherContainer, 'Loading weather data...');
        
        // Try local API first, then fallback to mock data
        let weatherData;
        
        try {
            const response = await fetch(`${CONFIG.LOCAL_API}?action=weather`);
            if (response.ok) {
                weatherData = await response.json();
            } else {
                throw new Error('Local API failed');
            }
        } catch (localError) {
            console.log('Using mock weather data');
            // Fallback to mock weather data
            weatherData = {
                name: 'Mumbai',
                main: {
                    temp: 28.5,
                    feels_like: 32.1,
                    humidity: 78,
                    pressure: 1013
                },
                weather: [{
                    main: 'Partly Cloudy',
                    description: 'partly cloudy',
                    icon: '02d'
                }],
                wind: {
                    speed: 3.2
                }
            };
            
            // Simulate API delay
            await delay(1000);
        }
        
        displayWeatherData(weatherData);
        
    } catch (error) {
        console.error('Weather API Error:', error);
        showError(weatherContainer, 'Failed to load weather data. Please try again.');
    }
}

function displayWeatherData(data) {
    const weatherContainer = document.getElementById('weatherData');
    
    const html = `
        <div class="row align-items-center">
            <div class="col-md-6">
                <div class="weather-icon text-primary">
                    <i class="fas fa-cloud-sun"></i>
                </div>
                <h3 class="mb-1">${data.name}</h3>
                <h2 class="text-primary mb-0">${Math.round(data.main.temp)}°C</h2>
                <p class="text-muted mb-0">${data.weather[0].description}</p>
            </div>
            <div class="col-md-6">
                <div class="weather-details">
                    <div class="d-flex justify-content-between mb-2">
                        <span>Feels like:</span>
                        <strong>${Math.round(data.main.feels_like)}°C</strong>
                    </div>
                    <div class="d-flex justify-content-between mb-2">
                        <span>Humidity:</span>
                        <strong>${data.main.humidity}%</strong>
                    </div>
                    <div class="d-flex justify-content-between mb-2">
                        <span>Pressure:</span>
                        <strong>${data.main.pressure} hPa</strong>
                    </div>
                    <div class="d-flex justify-content-between">
                        <span>Wind Speed:</span>
                        <strong>${data.wind.speed} m/s</strong>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    weatherContainer.innerHTML = html;
}

// Cryptocurrency API functions
async function loadCrypto() {
    const cryptoContainer = document.getElementById('cryptoData');
    
    try {
        showLoading(cryptoContainer, 'Loading crypto prices...');
        
        // Using CoinGecko API (free, no key required)
        const response = await fetch(`${CONFIG.CRYPTO_URL}?ids=bitcoin,ethereum,cardano&vs_currencies=usd&include_24hr_change=true`);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        displayCryptoData(data);
        
    } catch (error) {
        console.error('Crypto API Error:', error);
        
        // Fallback to mock data
        const mockCryptoData = {
            bitcoin: { usd: 45250.50, usd_24h_change: 2.45 },
            ethereum: { usd: 3125.75, usd_24h_change: -1.23 },
            cardano: { usd: 1.85, usd_24h_change: 5.67 }
        };
        
        await delay(1000);
        displayCryptoData(mockCryptoData);
    }
}

function displayCryptoData(data) {
    const cryptoContainer = document.getElementById('cryptoData');
    
    const cryptos = [
        { id: 'bitcoin', name: 'Bitcoin', symbol: 'BTC', icon: 'fab fa-bitcoin' },
        { id: 'ethereum', name: 'Ethereum', symbol: 'ETH', icon: 'fab fa-ethereum' },
        { id: 'cardano', name: 'Cardano', symbol: 'ADA', icon: 'fas fa-coins' }
    ];
    
    let html = '<div class="row">';
    
    cryptos.forEach(crypto => {
        const coinData = data[crypto.id];
        if (coinData) {
            const changeClass = coinData.usd_24h_change >= 0 ? 'text-success' : 'text-danger';
            const changeIcon = coinData.usd_24h_change >= 0 ? 'fa-arrow-up' : 'fa-arrow-down';
            
            html += `
                <div class="col-12 mb-3">
                    <div class="d-flex justify-content-between align-items-center">
                        <div class="d-flex align-items-center">
                            <i class="${crypto.icon} text-warning me-3" style="font-size: 1.5rem;"></i>
                            <div>
                                <h6 class="mb-0">${crypto.name}</h6>
                                <small class="text-muted">${crypto.symbol}</small>
                            </div>
                        </div>
                        <div class="text-end">
                            <div class="crypto-price">$${coinData.usd.toLocaleString()}</div>
                            <small class="${changeClass}">
                                <i class="fas ${changeIcon}"></i>
                                ${Math.abs(coinData.usd_24h_change).toFixed(2)}%
                            </small>
                        </div>
                    </div>
                </div>
            `;
        }
    });
    
    html += '</div>';
    cryptoContainer.innerHTML = html;
}

// News API functions
async function loadNews() {
    const newsContainer = document.getElementById('newsData');
    
    try {
        showLoading(newsContainer, 'Loading latest news...');
        
        let newsData;
        
        try {
            const response = await fetch(`${CONFIG.LOCAL_API}?action=news`);
            if (response.ok) {
                newsData = await response.json();
            } else {
                throw new Error('Local API failed');
            }
        } catch (localError) {
            console.log('Using mock news data');
            // Fallback to mock news data
            newsData = {
                articles: [
                    {
                        title: "Tech Innovation Drives Market Growth",
                        description: "Technology sector continues to show strong performance with innovative solutions leading the way.",
                        url: "#",
                        urlToImage: "https://via.placeholder.com/100x80/3b82f6/ffffff?text=Tech",
                        publishedAt: new Date().toISOString(),
                        source: { name: "Tech News" }
                    },
                    {
                        title: "Climate Change Solutions Advance",
                        description: "New renewable energy technologies promise significant environmental impact reductions.",
                        url: "#",
                        urlToImage: "https://via.placeholder.com/100x80/10b981/ffffff?text=Green",
                        publishedAt: new Date(Date.now() - 3600000).toISOString(),
                        source: { name: "Environmental Today" }
                    },
                    {
                        title: "Global Economy Shows Resilience",
                        description: "Markets demonstrate stability despite ongoing challenges, with positive indicators across sectors.",
                        url: "#",
                        urlToImage: "https://via.placeholder.com/100x80/f59e0b/ffffff?text=Economy",
                        publishedAt: new Date(Date.now() - 7200000).toISOString(),
                        source: { name: "Financial Times" }
                    },
                    {
                        title: "Healthcare Breakthroughs Continue",
                        description: "Medical research yields promising results in treatment and prevention of diseases.",
                        url: "#",
                        urlToImage: "https://via.placeholder.com/100x80/ef4444/ffffff?text=Health",
                        publishedAt: new Date(Date.now() - 10800000).toISOString(),
                        source: { name: "Health Weekly" }
                    }
                ]
            };
            
            await delay(800);
        }
        
        displayNewsData(newsData);
        
    } catch (error) {
        console.error('News API Error:', error);
        showError(newsContainer, 'Failed to load news. Please try again.');
    }
}

function displayNewsData(data) {
    const newsContainer = document.getElementById('newsData');
    
    let html = '';
    
    data.articles.slice(0, 4).forEach(article => {
        const publishedDate = new Date(article.publishedAt).toLocaleDateString();
        
        html += `
            <div class="news-item">
                <div class="row">
                    <div class="col-md-3">
                        <img src="${article.urlToImage}" alt="News" class="img-fluid rounded" style="width: 100%; height: 80px; object-fit: cover;">
                    </div>
                    <div class="col-md-9">
                        <h6 class="mb-2">
                            <a href="${article.url}" target="_blank" class="text-decoration-none text-dark">
                                ${article.title}
                            </a>
                        </h6>
                        <p class="text-muted mb-2" style="font-size: 0.9rem;">${article.description}</p>
                        <div class="d-flex justify-content-between">
                            <small class="text-muted">${article.source.name}</small>
                            <small class="text-muted">${publishedDate}</small>
                        </div>
                    </div>
                </div>
            </div>
        `;
    });
    
    newsContainer.innerHTML = html;
}

// Live search functionality
function setupSearch() {
    const searchInput = document.getElementById('liveSearchInput');
    if (searchInput) {
        searchInput.addEventListener('input', function() {
            const query = this.value.trim();
            if (query.length > 0) {
                performLiveSearch(query);
            } else {
                hideSearchResults();
            }
        });
        
        // Hide results when clicking outside
        document.addEventListener('click', function(e) {
            if (!e.target.closest('.live-search')) {
                hideSearchResults();
            }
        });
    }
}

function performLiveSearch(query) {
    clearTimeout(searchTimeout);
    
    searchTimeout = setTimeout(async () => {
        const resultsContainer = document.getElementById('searchResults');
        
        try {
            showSearchLoading();
            
            const response = await fetch(`${CONFIG.JSONPLACEHOLDER_URL}/users?q=${query}`);
            const users = await response.json();
            
            // Filter users based on query
            const filteredUsers = users.filter(user => 
                user.name.toLowerCase().includes(query.toLowerCase()) ||
                user.email.toLowerCase().includes(query.toLowerCase()) ||
                user.username.toLowerCase().includes(query.toLowerCase())
            );
            
            displaySearchResults(filteredUsers);
            
        } catch (error) {
            console.error('Search API Error:', error);
            
            // Mock search results
            const mockResults = [
                { id: 1, name: 'John Doe', email: 'john@example.com', username: 'johndoe' },
                { id: 2, name: 'Jane Smith', email: 'jane@example.com', username: 'janesmith' },
                { id: 3, name: 'Bob Johnson', email: 'bob@example.com', username: 'bobjohnson' }
            ].filter(user => 
                user.name.toLowerCase().includes(query.toLowerCase()) ||
                user.email.toLowerCase().includes(query.toLowerCase())
            );
            
            displaySearchResults(mockResults);
        }
    }, 300);
}

function showSearchLoading() {
    const resultsContainer = document.getElementById('searchResults');
    resultsContainer.innerHTML = '<div class="search-result-item text-center"><div class="loading-spinner"></div> Searching...</div>';
    resultsContainer.style.display = 'block';
}

function displaySearchResults(results) {
    const resultsContainer = document.getElementById('searchResults');
    
    if (results.length === 0) {
        resultsContainer.innerHTML = '<div class="search-result-item text-muted">No results found</div>';
    } else {
        let html = '';
        results.slice(0, 5).forEach(user => {
            html += `
                <div class="search-result-item" onclick="selectSearchResult('${user.name}', '${user.email}')">
                    <div class="fw-bold">${user.name}</div>
                    <small class="text-muted">${user.email}</small>
                </div>
            `;
        });
        resultsContainer.innerHTML = html;
    }
    
    resultsContainer.style.display = 'block';
}

function selectSearchResult(name, email) {
    const searchInput = document.getElementById('liveSearchInput');
    searchInput.value = `${name} (${email})`;
    hideSearchResults();
}

function hideSearchResults() {
    const resultsContainer = document.getElementById('searchResults');
    resultsContainer.style.display = 'none';
}

// File upload functionality
function setupFileUpload() {
    const uploadForm = document.getElementById('uploadForm');
    if (uploadForm) {
        uploadForm.addEventListener('submit', handleFileUpload);
    }
}

async function handleFileUpload(e) {
    e.preventDefault();
    
    const fileInput = document.getElementById('fileInput');
    const files = fileInput.files;
    
    if (files.length === 0) {
        showUploadMessage('Please select files to upload.', 'warning');
        return;
    }
    
    const progressContainer = document.getElementById('progressContainer');
    const progressBar = document.getElementById('uploadProgress');
    const progressText = document.getElementById('progressText');
    
    // Show progress bar
    progressContainer.style.display = 'block';
    
    try {
        // Simulate file upload with progress
        for (let i = 0; i <= 100; i += 10) {
            await delay(100);
            progressBar.style.width = `${i}%`;
            progressBar.setAttribute('aria-valuenow', i);
            progressText.textContent = `${i}% uploaded`;
        }
        
        // Simulate successful upload
        await delay(500);
        
        let uploadedFiles = [];
        for (let file of files) {
            uploadedFiles.push({
                name: file.name,
                size: formatFileSize(file.size),
                type: file.type
            });
        }
        
        displayUploadResults(uploadedFiles);
        
        // Reset form
        fileInput.value = '';
        progressContainer.style.display = 'none';
        
    } catch (error) {
        console.error('Upload Error:', error);
        showUploadMessage('Upload failed. Please try again.', 'error');
        progressContainer.style.display = 'none';
    }
}

function displayUploadResults(files) {
    let html = '<div class="success-message"><i class="fas fa-check-circle me-2"></i>Files uploaded successfully!</div>';
    html += '<div class="mt-2">';
    
    files.forEach(file => {
        html += `
            <div class="d-flex justify-content-between align-items-center py-1">
                <span>${file.name}</span>
                <small class="text-muted">${file.size}</small>
            </div>
        `;
    });
    
    html += '</div>';
    showUploadMessage(html, 'success');
}

function showUploadMessage(message, type) {
    const messagesContainer = document.getElementById('uploadMessages');
    const className = type === 'error' ? 'error-message' : 'success-message';
    
    messagesContainer.innerHTML = `<div class="${className}">${message}</div>`;
    
    setTimeout(() => {
        messagesContainer.innerHTML = '';
    }, 5000);
}

// API Testing functionality
async function testAPI() {
    const method = document.getElementById('httpMethod').value;
    const endpoint = document.getElementById('apiEndpoint').value;
    const body = document.getElementById('requestBody').value;
    const responseContainer = document.getElementById('apiResponse');
    
    if (!endpoint) {
        responseContainer.innerHTML = '<div class="error-message">Please enter an API endpoint.</div>';
        return;
    }
    
    try {
        responseContainer.innerHTML = '<div class="text-center"><div class="loading-spinner"></div> Testing API...</div>';
        
        const options = {
            method: method,
            headers: {
                'Content-Type': 'application/json'
            }
        };
        
        if (method !== 'GET' && body) {
            options.body = body;
        }
        
        const response = await fetch(endpoint, options);
        const data = await response.json();
        
        displayAPIResponse(response, data);
        
    } catch (error) {
        console.error('API Test Error:', error);
        responseContainer.innerHTML = `
            <div class="error-message">
                <strong>Error:</strong> ${error.message}
            </div>
        `;
    }
}

function displayAPIResponse(response, data) {
    const responseContainer = document.getElementById('apiResponse');
    
    const statusClass = response.ok ? 'text-success' : 'text-danger';
    
    const html = `
        <div class="mt-3">
            <div class="d-flex justify-content-between align-items-center mb-2">
                <strong>Response:</strong>
                <span class="${statusClass}">Status: ${response.status}</span>
            </div>
            <pre style="background: #f8f9fa; padding: 1rem; border-radius: 4px; max-height: 300px; overflow-y: auto; font-size: 0.875rem;">${JSON.stringify(data, null, 2)}</pre>
        </div>
    `;
    
    responseContainer.innerHTML = html;
}

// Real-time updates functionality
function startRealTimeUpdates() {
    const startBtn = document.getElementById('startUpdates');
    const stopBtn = document.getElementById('stopUpdates');
    const logContainer = document.getElementById('realTimeLog');
    
    startBtn.disabled = true;
    stopBtn.disabled = false;
    
    logContainer.innerHTML = '<small class="text-muted">Starting real-time updates...</small>';
    
    updateInterval = setInterval(() => {
        updateCount++;
        
        // Simulate random success/error
        const isSuccess = Math.random() > 0.2; // 80% success rate
        
        if (isSuccess) {
            successCount++;
            addLogEntry('success', `Update ${updateCount}: Data fetched successfully`);
        } else {
            errorCount++;
            addLogEntry('error', `Update ${updateCount}: Failed to fetch data`);
        }
        
        // Update counters
        document.getElementById('updateCounter').textContent = updateCount;
        document.getElementById('successCounter').textContent = successCount;
        document.getElementById('errorCounter').textContent = errorCount;
        document.getElementById('lastUpdate').textContent = new Date().toLocaleTimeString();
        
    }, 2000); // Update every 2 seconds
}

function stopRealTimeUpdates() {
    const startBtn = document.getElementById('startUpdates');
    const stopBtn = document.getElementById('stopUpdates');
    
    if (updateInterval) {
        clearInterval(updateInterval);
        updateInterval = null;
    }
    
    startBtn.disabled = false;
    stopBtn.disabled = true;
    
    addLogEntry('info', 'Real-time updates stopped');
}

function addLogEntry(type, message) {
    const logContainer = document.getElementById('realTimeLog');
    const timestamp = new Date().toLocaleTimeString();
    
    const colors = {
        success: '#10b981',
        error: '#ef4444',
        info: '#3b82f6'
    };
    
    const icons = {
        success: '✓',
        error: '✗',
        info: 'ℹ'
    };
    
    const entry = document.createElement('div');
    entry.style.cssText = `
        color: ${colors[type]};
        margin-bottom: 0.25rem;
        font-size: 0.875rem;
    `;
    entry.innerHTML = `[${timestamp}] ${icons[type]} ${message}`;
    
    logContainer.appendChild(entry);
    
    // Keep only last 10 entries
    while (logContainer.children.length > 10) {
        logContainer.removeChild(logContainer.firstChild);
    }
    
    // Scroll to bottom
    logContainer.scrollTop = logContainer.scrollHeight;
}

// Refresh all data
function refreshAllData() {
    loadWeather();
    loadCrypto();
    loadNews();
    
    // Show refresh notification
    const toast = document.createElement('div');
    toast.style.cssText = `
        position: fixed;
        top: 80px;
        right: 20px;
        background: #10b981;
        color: white;
        padding: 12px 20px;
        border-radius: 8px;
        z-index: 10000;
        font-weight: 500;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
    `;
    toast.innerHTML = '<i class="fas fa-sync-alt me-2"></i>Refreshing all data...';
    
    document.body.appendChild(toast);
    
    setTimeout(() => {
        toast.remove();
    }, 3000);
}

// Utility functions
function showLoading(container, message = 'Loading...') {
    container.innerHTML = `
        <div class="text-center py-4">
            <div class="loading-spinner"></div>
            <p class="mt-2 text-muted">${message}</p>
        </div>
    `;
}

function showError(container, message) {
    container.innerHTML = `
        <div class="error-message text-center">
            <i class="fas fa-exclamation-triangle me-2"></i>
            ${message}
        </div>
    `;
}

function delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

function formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

// Initialize everything when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeApp);
} else {
    initializeApp();
}