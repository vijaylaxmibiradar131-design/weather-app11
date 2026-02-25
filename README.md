# Weather App - Complete Weather Information System

A comprehensive weather application that provides real-time weather data, forecasts, air quality information, UV index, and weather alerts using the OpenWeatherMap API.

## Features

### 🌤️ Current Weather
- Real-time temperature, humidity, pressure, wind speed and direction
- Weather conditions with animated icons
- Feels like temperature, visibility, cloudiness
- Sunrise and sunset times
- High and low temperatures for the day

### 📅 5-Day Forecast
- 5-day weather forecast with daily summaries
- Temperature predictions and weather conditions
- Humidity and wind information for each day

### 🌬️ Air Quality Index
- Real-time air quality monitoring
- AQI levels (Good, Fair, Moderate, Poor, Very Poor)
- Detailed pollutant components (CO, NO, NO₂, O₃, SO₂, PM2.5, PM10, NH₃)

### ☀️ UV Index
- Current UV index readings
- UV level classifications with safety advice
- Color-coded UV index scale

### ⚠️ Weather Alerts
- Real-time weather alerts and warnings
- Alert descriptions and timeframes
- Severe weather notifications

### 🔍 Location Features
- Search by city name or coordinates
- Geolocation support (use current location)
- Automatic location detection

## Getting Started

### 1. Get API Key
1. Visit [OpenWeatherMap](https://openweathermap.org/api)
2. Sign up for a free account
3. Get your API key from the dashboard

### 2. Configure the App
1. Open `index.html` in your browser
2. Enter your API key in the configuration section
3. Click "Save Key"

### 3. Use the App
1. Search for a location or use your current location
2. Navigate through different tabs for various weather information
3. View current weather, forecasts, air quality, UV index, and alerts

## API Features Used

### Free Plan Features
- **Current Weather Data**: Real-time weather conditions
- **5-Day Weather Forecast**: Extended weather predictions
- **Air Pollution Data**: Air quality index and pollutant components
- **UV Index**: Current UV radiation levels
- **Weather Alerts**: Severe weather warnings (when available)
- **Geocoding API**: Location search and coordinates

### Premium Features (Requires Subscription)
- **Historical Weather Data**: Past weather information
- **Extended Forecasts**: 16-day and 30-day forecasts
- **Minute-by-minute forecasts**: Hourly precipitation data
- **Weather Maps**: Various weather map layers
- **Climate Data**: Historical climate information

## Technical Details

### Technologies Used
- **HTML5**: Semantic markup and structure
- **TailwindCSS**: Modern, responsive styling
- **JavaScript (ES6+)**: Application logic and API integration
- **Font Awesome**: Weather and UI icons
- **OpenWeatherMap API**: Weather data provider

### API Endpoints
- `/weather` - Current weather data
- `/forecast` - 5-day forecast
- `/air_pollution` - Air quality data
- `/uvi` - UV index
- `/onecall` - Weather alerts and comprehensive data
- `/geo/1.0/direct` - Location search

### Data Display
- Temperature in Celsius (configurable to Fahrenheit)
- Wind speed in m/s
- Pressure in hPa
- Visibility in kilometers
- Time in local timezone

## Browser Compatibility
- Chrome 60+
- Firefox 55+
- Safari 12+
- Edge 79+

## File Structure
```
weather-app/
├── index.html          # Main application HTML
├── script.js           # JavaScript application logic
├── README.md           # This documentation
```

## Usage Tips

1. **API Key Security**: Your API key is stored locally in browser storage
2. **Location Search**: You can search by city name, state, or coordinates (lat,lon)
3. **Data Refresh**: Weather data updates automatically when you search for a new location
4. **Mobile Responsive**: The app works on both desktop and mobile devices
5. **Error Handling**: The app displays helpful error messages for API issues

## API Rate Limits
- Free plan: 60 calls/minute, 1,000,000 calls/month
- Data updates every 10 minutes for current weather
- Forecast data updates every 3 hours

## Troubleshooting

### Common Issues
1. **"API key not valid"**: Check your API key and ensure it's correctly entered
2. **"Location not found"**: Try more specific location names or use coordinates
3. **"Network error"**: Check your internet connection
4. **"Rate limit exceeded"**: You've exceeded the API call limits, wait before trying again

### Debugging
- Open browser developer tools (F12)
- Check the Console tab for error messages
- Verify API key is correctly saved in local storage

## Future Enhancements
- Multiple location support
- Weather data export
- Customizable units (Fahrenheit, mph, etc.)
- Weather maps integration
- Push notifications for weather alerts
- Offline data caching

## License
This project is for educational purposes. Please respect the OpenWeatherMap API terms of service.

## Support
For API-related issues, visit [OpenWeatherMap Support](https://openweathermap.org/support)
For application issues, check the browser console for error messages.
