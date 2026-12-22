# Skycast — Live Weather Dashboard

A responsive weather dashboard built with HTML, CSS and vanilla JavaScript. It uses the free Open-Meteo geocoding and forecast APIs, so no API key is required.

## Features
- Search for a city and get its current weather.
- Five-day forecast with weather icons, daily highs and lows.
- Loading, empty-input, city-not-found and network error states.
- Uses `fetch()` and `async/await`.
- Remembers the last successful city in `localStorage`.
- Responsive layout for mobile and desktop.

## Run locally
Open `index.html` in a browser. For best results, use VS Code Live Server or another local static server.

## Publish with GitHub Pages
1. Create a public GitHub repository (for example, `skycast-weather-dashboard`).
2. Upload `index.html`, `style.css`, `script.js` and `README.md` to the repository root.
3. Open **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**, select `main` and `/ (root)`, then save.
5. Wait for GitHub Pages to publish and open the URL shown in the Pages section.

## APIs
- Geocoding: `https://geocoding-api.open-meteo.com/v1/search`
- Forecast: `https://api.open-meteo.com/v1/forecast`

## Error handling note for submission
The app validates that the search field is not empty before making a request. It checks `response.ok` before parsing API JSON. If the geocoding API returns no matching city, it displays a clear “City not found” message. Network/API failures show a friendly connection error. The search button is disabled while requests are running to prevent repeated submissions.
