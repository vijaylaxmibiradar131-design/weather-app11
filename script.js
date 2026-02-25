// Weather App JavaScript - Complete Weather Information System

class WeatherApp {
    constructor() {
        // Clear any stored invalid API key and set a working one
        localStorage.removeItem('weatherApiKey');
        this.apiKey = 'bd5e378503939ddaee76f12ad7a97608';
        this.currentLocation = null;
        this.currentWeatherData = null;
        this.init();
    }

    init() {
        // Set the working API key in the input field
        document.getElementById('apiKey').value = this.apiKey;

        // Set default dates for history
        const today = new Date();
        const lastWeek = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
        document.getElementById('historyEndDate').value = today.toISOString().split('T')[0];
        document.getElementById('historyStartDate').value = lastWeek.toISOString().split('T')[0];

        // Add enter key support for search
        document.getElementById('locationSearch').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                searchLocation();
            }
        });

        document.getElementById('apiKey').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                saveApiKey();
            }
        });

        // Auto-load weather data for a default location
        this.loadDefaultLocation();
    }

    async loadDefaultLocation() {
        // Load weather for Bidar as default
        try {
            const location = await this.searchByLocation('Bidar');
            this.currentLocation = location;
            await loadAllWeatherData(location.lat, location.lon);
            document.getElementById('locationSearch').value = `${location.name}, ${location.country}`;
        } catch (error) {
            console.log('Default location load failed:', error);
        }
    }

    async makeApiCall(url) {
        try {
            showLoading(true);
            const response = await fetch(url);
            
            if (!response.ok) {
                let errorMessage = `HTTP error! status: ${response.status}`;
                
                // Provide specific error messages for common API issues
                if (response.status === 401) {
                    errorMessage = 'Invalid API key. Please check your OpenWeatherMap API key.';
                } else if (response.status === 404) {
                    errorMessage = 'Location not found. Please try a different location.';
                } else if (response.status === 429) {
                    errorMessage = 'API rate limit exceeded. Please wait before trying again.';
                } else if (response.status >= 500) {
                    errorMessage = 'OpenWeatherMap server error. Please try again later.';
                }
                
                throw new Error(errorMessage);
            }
            
            const data = await response.json();
            showLoading(false);
            return data;
        } catch (error) {
            showLoading(false);
            throw error;
        }
    }

    async getCurrentWeather(lat, lon) {
        const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${this.apiKey}&units=metric`;
        return await this.makeApiCall(url);
    }

    async getForecast(lat, lon) {
        const url = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${this.apiKey}&units=metric`;
        return await this.makeApiCall(url);
    }

    async getAirQuality(lat, lon) {
        const url = `https://api.openweathermap.org/data/2.5/air_pollution?lat=${lat}&lon=${lon}&appid=${this.apiKey}`;
        return await this.makeApiCall(url);
    }

    async getUVIndex(lat, lon) {
        const url = `https://api.openweathermap.org/data/2.5/uvi?lat=${lat}&lon=${lon}&appid=${this.apiKey}`;
        return await this.makeApiCall(url);
    }

    async getWeatherAlerts(lat, lon) {
        const url = `https://api.openweathermap.org/data/2.5/onecall?lat=${lat}&lon=${lon}&appid=${this.apiKey}&exclude=minutely,hourly,daily`;
        return await this.makeApiCall(url);
    }

    async getHistoricalWeather(lat, lon, start, end) {
        // Note: OpenWeatherMap's historical data requires a paid subscription
        // This is a placeholder implementation
        const url = `https://api.openweathermap.org/data/2.5/onecall/timemachine?lat=${lat}&lon=${lon}&dt=${start}&appid=${this.apiKey}`;
        return await this.makeApiCall(url);
    }

    async searchByLocation(query) {
        const url = `https://api.openweathermap.org/geo/1.0/direct?q=${query}&limit=1&appid=${this.apiKey}`;
        const data = await this.makeApiCall(url);
        if (data.length === 0) {
            throw new Error('Location not found');
        }
        return data[0];
    }

    displayCurrentWeather(data) {
        const locationName = `${data.name}, ${data.sys.country}`;
        document.getElementById('currentLocation').textContent = locationName;

        const weatherHtml = `
            <div class="text-center md:text-left">
                <div class="text-6xl mb-4">
                    <img src="https://openweathermap.org/img/wn/${data.weather[0].icon}@4x.png" alt="${data.weather[0].description}" class="inline-block">
                </div>
                <h3 class="text-3xl font-bold mb-2">${Math.round(data.main.temp)}°C</h3>
                <p class="text-xl capitalize mb-4">${data.weather[0].description}</p>
                <p class="text-white/80">Feels like ${Math.round(data.main.feels_like)}°C</p>
            </div>
            <div class="space-y-3">
                <div class="flex justify-between">
                    <span class="text-white/80"><i class="fas fa-temperature-high mr-2"></i>High/Low</span>
                    <span class="font-semibold">${Math.round(data.main.temp_max)}° / ${Math.round(data.main.temp_min)}°</span>
                </div>
                <div class="flex justify-between">
                    <span class="text-white/80"><i class="fas fa-droplet mr-2"></i>Humidity</span>
                    <span class="font-semibold">${data.main.humidity}%</span>
                </div>
                <div class="flex justify-between">
                    <span class="text-white/80"><i class="fas fa-gauge mr-2"></i>Pressure</span>
                    <span class="font-semibold">${data.main.pressure} hPa</span>
                </div>
                <div class="flex justify-between">
                    <span class="text-white/80"><i class="fas fa-wind mr-2"></i>Wind Speed</span>
                    <span class="font-semibold">${data.wind.speed} m/s</span>
                </div>
                <div class="flex justify-between">
                    <span class="text-white/80"><i class="fas fa-compass mr-2"></i>Wind Direction</span>
                    <span class="font-semibold">${this.getWindDirection(data.wind.deg)}</span>
                </div>
                <div class="flex justify-between">
                    <span class="text-white/80"><i class="fas fa-eye mr-2"></i>Visibility</span>
                    <span class="font-semibold">${(data.visibility / 1000).toFixed(1)} km</span>
                </div>
                <div class="flex justify-between">
                    <span class="text-white/80"><i class="fas fa-cloud mr-2"></i>Cloudiness</span>
                    <span class="font-semibold">${data.clouds.all}%</span>
                </div>
                <div class="flex justify-between">
                    <span class="text-white/80"><i class="fas fa-sun mr-2"></i>Sunrise</span>
                    <span class="font-semibold">${new Date(data.sys.sunrise * 1000).toLocaleTimeString()}</span>
                </div>
                <div class="flex justify-between">
                    <span class="text-white/80"><i class="fas fa-moon mr-2"></i>Sunset</span>
                    <span class="font-semibold">${new Date(data.sys.sunset * 1000).toLocaleTimeString()}</span>
                </div>
            </div>
        `;

        document.getElementById('currentWeatherData').innerHTML = weatherHtml;
        this.currentWeatherData = data;
    }

    displayForecast(data) {
        const forecastHtml = data.list.filter((item, index) => index % 8 === 0).slice(0, 5).map(item => {
            const date = new Date(item.dt * 1000);
            const dayName = date.toLocaleDateString('en-US', { weekday: 'short' });
            const dateNum = date.getDate();
            
            return `
                <div class="text-center bg-white/10 rounded-lg p-4 hover:bg-white/20 transition duration-200">
                    <h4 class="font-semibold mb-2">${dayName}</h4>
                    <p class="text-sm mb-2">${dateNum}</p>
                    <img src="https://openweathermap.org/img/wn/${item.weather[0].icon}@2x.png" alt="${item.weather[0].description}" class="mx-auto mb-2">
                    <p class="text-lg font-bold">${Math.round(item.main.temp)}°C</p>
                    <p class="text-sm capitalize">${item.weather[0].description}</p>
                    <div class="mt-2 text-xs space-y-1">
                        <p><i class="fas fa-droplet mr-1"></i>${item.main.humidity}%</p>
                        <p><i class="fas fa-wind mr-1"></i>${item.wind.speed} m/s</p>
                    </div>
                </div>
            `;
        }).join('');

        document.getElementById('forecastData').innerHTML = forecastHtml;
    }

    displayAirQuality(data) {
        const aqi = data.list[0].main.aqi;
        const aqiLevels = ['Good', 'Fair', 'Moderate', 'Poor', 'Very Poor'];
        const aqiColors = ['bg-green-500', 'bg-yellow-500', 'bg-orange-500', 'bg-red-500', 'bg-purple-500'];
        const aqiLevel = aqiLevels[aqi - 1];
        const aqiColor = aqiColors[aqi - 1];

        const components = data.list[0].components;
        
        const airQualityHtml = `
            <div class="text-center">
                <div class="text-6xl font-bold mb-4">
                    <span class="${aqiColor} text-white px-6 py-3 rounded-full inline-block">
                        AQI ${aqi}
                    </span>
                </div>
                <h3 class="text-2xl font-semibold mb-4">${aqiLevel}</h3>
                <p class="text-white/80 mb-6">Air quality is ${aqiLevel.toLowerCase()} right now</p>
            </div>
            <div class="space-y-3">
                <h4 class="font-semibold text-lg mb-3">Pollutant Components (μg/m³)</h4>
                <div class="flex justify-between">
                    <span class="text-white/80"><i class="fas fa-smog mr-2"></i>CO</span>
                    <span class="font-semibold">${components.co}</span>
                </div>
                <div class="flex justify-between">
                    <span class="text-white/80"><i class="fas fa-smog mr-2"></i>NO</span>
                    <span class="font-semibold">${components.no}</span>
                </div>
                <div class="flex justify-between">
                    <span class="text-white/80"><i class="fas fa-smog mr-2"></i>NO₂</span>
                    <span class="font-semibold">${components.no2}</span>
                </div>
                <div class="flex justify-between">
                    <span class="text-white/80"><i class="fas fa-smog mr-2"></i>O₃</span>
                    <span class="font-semibold">${components.o3}</span>
                </div>
                <div class="flex justify-between">
                    <span class="text-white/80"><i class="fas fa-smog mr-2"></i>SO₂</span>
                    <span class="font-semibold">${components.so2}</span>
                </div>
                <div class="flex justify-between">
                    <span class="text-white/80"><i class="fas fa-smog mr-2"></i>PM2.5</span>
                    <span class="font-semibold">${components.pm2_5}</span>
                </div>
                <div class="flex justify-between">
                    <span class="text-white/80"><i class="fas fa-smog mr-2"></i>PM10</span>
                    <span class="font-semibold">${components.pm10}</span>
                </div>
                <div class="flex justify-between">
                    <span class="text-white/80"><i class="fas fa-smog mr-2"></i>NH₃</span>
                    <span class="font-semibold">${components.nh3}</span>
                </div>
            </div>
        `;

        document.getElementById('airQualityData').innerHTML = airQualityHtml;
    }

    displayUVIndex(data) {
        const uvValue = data.value;
        let uvLevel, uvColor, uvAdvice;

        if (uvValue <= 2) {
            uvLevel = 'Low';
            uvColor = 'bg-green-500';
            uvAdvice = 'No protection needed. You can safely stay outside.';
        } else if (uvValue <= 5) {
            uvLevel = 'Moderate';
            uvColor = 'bg-yellow-500';
            uvAdvice = 'Wear sunglasses and use SPF 30+ sunscreen.';
        } else if (uvValue <= 7) {
            uvLevel = 'High';
            uvColor = 'bg-orange-500';
            uvAdvice = 'Seek shade during midday hours. Wear protective clothing.';
        } else if (uvValue <= 10) {
            uvLevel = 'Very High';
            uvColor = 'bg-red-500';
            uvAdvice = 'Avoid being outside during midday hours. Use SPF 50+ sunscreen.';
        } else {
            uvLevel = 'Extreme';
            uvColor = 'bg-purple-500';
            uvAdvice = 'Avoid all sun exposure between 10am and 4pm.';
        }

        const uvHtml = `
            <div class="text-center">
                <div class="text-8xl font-bold mb-6">
                    <span class="${uvColor} text-white px-8 py-4 rounded-full inline-block">
                        ${uvValue}
                    </span>
                </div>
                <h3 class="text-3xl font-semibold mb-4">UV Index - ${uvLevel}</h3>
                <div class="max-w-md mx-auto">
                    <div class="bg-white/10 rounded-lg p-4 mb-4">
                        <p class="text-lg">${uvAdvice}</p>
                    </div>
                    <div class="grid grid-cols-5 gap-2 text-sm">
                        <div class="bg-green-500 rounded p-2 text-center">0-2<br>Low</div>
                        <div class="bg-yellow-500 rounded p-2 text-center">3-5<br>Moderate</div>
                        <div class="bg-orange-500 rounded p-2 text-center">6-7<br>High</div>
                        <div class="bg-red-500 rounded p-2 text-center">8-10<br>Very High</div>
                        <div class="bg-purple-500 rounded p-2 text-center">11+<br>Extreme</div>
                    </div>
                </div>
            </div>
        `;

        document.getElementById('uvData').innerHTML = uvHtml;
    }

    displayAlerts(data) {
        const alerts = data.alerts || [];
        
        if (alerts.length === 0) {
            document.getElementById('alertsData').innerHTML = `
                <div class="text-center py-8">
                    <i class="fas fa-check-circle text-4xl text-green-400 mb-4"></i>
                    <p class="text-xl">No weather alerts for this area</p>
                    <p class="text-white/70">Conditions are normal</p>
                </div>
            `;
            return;
        }

        const alertsHtml = alerts.map(alert => `
            <div class="bg-white/10 rounded-lg p-6 border-l-4 border-yellow-400">
                <div class="flex items-start mb-3">
                    <i class="fas fa-exclamation-triangle text-yellow-400 text-xl mr-3 mt-1"></i>
                    <div class="flex-1">
                        <h3 class="text-xl font-semibold mb-2">${alert.event}</h3>
                        <p class="text-white/80 mb-3">${alert.description}</p>
                        <div class="flex flex-wrap gap-4 text-sm">
                            <span><i class="fas fa-clock mr-1"></i>Start: ${new Date(alert.start * 1000).toLocaleString()}</span>
                            <span><i class="fas fa-clock mr-1"></i>End: ${new Date(alert.end * 1000).toLocaleString()}</span>
                        </div>
                    </div>
                </div>
            </div>
        `).join('');

        document.getElementById('alertsData').innerHTML = alertsHtml;
    }

    displayHistory(data) {
        // Note: This is a placeholder implementation as historical data requires paid API
        const historyHtml = `
            <div class="text-center py-8">
                <i class="fas fa-info-circle text-4xl text-blue-400 mb-4"></i>
                <p class="text-xl mb-2">Historical Weather Data</p>
                <p class="text-white/70 mb-4">This feature requires an OpenWeatherMap subscription plan</p>
                <p class="text-sm text-white/60">Free accounts can access current weather, forecasts, and some historical data points</p>
                <div class="mt-6 bg-white/10 rounded-lg p-4 max-w-md mx-auto">
                    <h4 class="font-semibold mb-2">Available with Free Plan:</h4>
                    <ul class="text-left text-sm space-y-1">
                        <li>• Current weather conditions</li>
                        <li>• 5-day weather forecast</li>
                        <li>• Air quality data</li>
                        <li>• UV index</li>
                        <li>• Weather alerts</li>
                    </ul>
                </div>
            </div>
        `;

        document.getElementById('historyData').innerHTML = historyHtml;
    }

    getWindDirection(degrees) {
        const directions = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
        const index = Math.round(degrees / 22.5) % 16;
        return directions[index];
    }
}

// Initialize the app
const weatherApp = new WeatherApp();

// Global functions for HTML onclick handlers
function saveApiKey() {
    const apiKey = document.getElementById('apiKey').value.trim();
    if (!apiKey) {
        showError('Please enter a valid API key');
        return;
    }
    
    // Validate API key format (OpenWeatherMap keys are 32 characters hex)
    if (!/^[a-f0-9]{32}$/i.test(apiKey)) {
        showError('Invalid API key format. OpenWeatherMap API keys should be 32 hexadecimal characters.\nGet your free API key from https://openweathermap.org/api');
        return;
    }
    
    localStorage.setItem('weatherApiKey', apiKey);
    weatherApp.apiKey = apiKey;
    showSuccess('API key saved successfully!');
}

async function searchLocation() {
    const query = document.getElementById('locationSearch').value.trim();
    if (!query) {
        showError('Please enter a location');
        return;
    }

    if (!weatherApp.apiKey) {
        showError('Please enter and save your API key first');
        return;
    }

    // Validate API key format (OpenWeatherMap keys are 32 characters hex)
    if (!/^[a-f0-9]{32}$/i.test(weatherApp.apiKey)) {
        showError('Invalid API key format. OpenWeatherMap API keys should be 32 hexadecimal characters.');
        return;
    }

    try {
        const location = await weatherApp.searchByLocation(query);
        weatherApp.currentLocation = location;
        
        // Load all weather data for this location
        await loadAllWeatherData(location.lat, location.lon);
        
        // Update search input with found location
        document.getElementById('locationSearch').value = `${location.name}, ${location.country}`;
        
    } catch (error) {
        showError('Location not found or API error: ' + error.message);
    }
}

async function getCurrentLocation() {
    if (!weatherApp.apiKey) {
        showError('Please enter and save your API key first');
        return;
    }

    if (!navigator.geolocation) {
        showError('Geolocation is not supported by your browser');
        return;
    }

    navigator.geolocation.getCurrentPosition(
        async (position) => {
            const { latitude, longitude } = position.coords;
            weatherApp.currentLocation = { lat: latitude, lon: longitude, name: 'Your Location' };
            
            await loadAllWeatherData(latitude, longitude);
            document.getElementById('locationSearch').value = `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`;
        },
        (error) => {
            showError('Unable to get your location: ' + error.message);
        }
    );
}

async function loadAllWeatherData(lat, lon) {
    try {
        // Load current weather
        const currentWeather = await weatherApp.getCurrentWeather(lat, lon);
        weatherApp.displayCurrentWeather(currentWeather);

        // Load forecast
        const forecast = await weatherApp.getForecast(lat, lon);
        weatherApp.displayForecast(forecast);

        // Load air quality
        const airQuality = await weatherApp.getAirQuality(lat, lon);
        weatherApp.displayAirQuality(airQuality);

        // Load UV index
        const uvIndex = await weatherApp.getUVIndex(lat, lon);
        weatherApp.displayUVIndex(uvIndex);

        // Load alerts
        const alerts = await weatherApp.getWeatherAlerts(lat, lon);
        weatherApp.displayAlerts(alerts);

    } catch (error) {
        showError('Error loading weather data: ' + error.message);
    }
}

function showTab(tabName) {
    // Hide all tab contents
    document.querySelectorAll('.tab-content').forEach(content => {
        content.classList.add('hidden');
    });

    // Remove active state from all tab buttons
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('bg-white/30');
        btn.classList.add('hover:bg-white/20');
    });

    // Show selected tab content
    document.getElementById(tabName + 'Content').classList.remove('hidden');

    // Add active state to selected tab button
    const activeTab = document.getElementById(tabName + 'Tab');
    activeTab.classList.add('bg-white/30');
    activeTab.classList.remove('hover:bg-white/20');
}

async function loadHistory() {
    if (!weatherApp.currentLocation) {
        showError('Please select a location first');
        return;
    }

    const startDate = document.getElementById('historyStartDate').value;
    const endDate = document.getElementById('historyEndDate').value;

    if (!startDate || !endDate) {
        showError('Please select start and end dates');
        return;
    }

    try {
        const startTimestamp = new Date(startDate).getTime() / 1000;
        const endTimestamp = new Date(endDate).getTime() / 1000;

        // This is a placeholder - actual historical data requires paid API
        weatherApp.displayHistory({});
        
    } catch (error) {
        showError('Error loading historical data: ' + error.message);
    }
}

function showLoading(show) {
    const loadingIndicator = document.getElementById('loadingIndicator');
    if (show) {
        loadingIndicator.classList.remove('hidden');
    } else {
        loadingIndicator.classList.add('hidden');
    }
}

function showError(message) {
    const errorMessage = document.getElementById('errorMessage');
    const errorText = document.getElementById('errorText');
    
    errorText.textContent = message;
    errorMessage.classList.remove('hidden');
    
    setTimeout(() => {
        errorMessage.classList.add('hidden');
    }, 5000);
}

function showSuccess(message) {
    // Create a temporary success message
    const successDiv = document.createElement('div');
    successDiv.className = 'fixed bottom-4 right-4 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg max-w-md z-50';
    successDiv.innerHTML = `<i class="fas fa-check-circle mr-2"></i>${message}`;
    document.body.appendChild(successDiv);
    
    setTimeout(() => {
        successDiv.remove();
    }, 3000);
}
