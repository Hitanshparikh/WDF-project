/*
API Configuration
Made by Hitansh Parikh - 23CS054
*/

// API Configuration - Replace with actual API keys for production
const API_CONFIG = {
    // Weather API (OpenWeatherMap)
    WEATHER: {
        BASE_URL: 'https://api.openweathermap.org/data/2.5',
        API_KEY: 'your_openweather_api_key_here', // Replace with actual key
        DEFAULT_CITY: 'Mumbai,IN'
    },
    
    // News API
    NEWS: {
        BASE_URL: 'https://newsapi.org/v2',
        API_KEY: 'your_news_api_key_here', // Replace with actual key
        COUNTRY: 'in',
        CATEGORY: 'general'
    },
    
    // Cryptocurrency API (CoinGecko - No key required)
    CRYPTO: {
        BASE_URL: 'https://api.coingecko.com/api/v3',
        COINS: ['bitcoin', 'ethereum', 'cardano', 'polkadot', 'chainlink'],
        VS_CURRENCY: 'usd'
    },
    
    // JSONPlaceholder for testing
    JSONPLACEHOLDER: {
        BASE_URL: 'https://jsonplaceholder.typicode.com'
    }
};

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = API_CONFIG;
}