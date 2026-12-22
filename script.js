const GEOCODING_URL = "https://geocoding-api.open-meteo.com/v1/search";
const FORECAST_URL = "https://api.open-meteo.com/v1/forecast";

const form = document.querySelector("#search-form");
const input = document.querySelector("#city-input");
const button = document.querySelector("#search-button");
const statusBox = document.querySelector("#status");
const weatherContent = document.querySelector("#weather-content");
const forecastGrid = document.querySelector("#forecast-grid");

const weatherTypes = {
  0: ["Clear sky", "sun"], 1: ["Mainly clear", "sun-cloud"], 2: ["Partly cloudy", "sun-cloud"],
  3: ["Overcast", "cloud"], 45: ["Fog", "fog"], 48: ["Rime fog", "fog"],
  51: ["Light drizzle", "rain"], 53: ["Drizzle", "rain"], 55: ["Heavy drizzle", "rain"],
  56: ["Freezing drizzle", "rain"], 57: ["Heavy freezing drizzle", "rain"],
  61: ["Slight rain", "rain"], 63: ["Moderate rain", "rain"], 65: ["Heavy rain", "rain"],
  66: ["Freezing rain", "rain"], 67: ["Heavy freezing rain", "rain"],
  71: ["Slight snow", "snow"], 73: ["Moderate snow", "snow"], 75: ["Heavy snow", "snow"],
  77: ["Snow grains", "snow"], 80: ["Rain showers", "rain"], 81: ["Moderate showers", "rain"],
  82: ["Violent showers", "rain"], 85: ["Snow showers", "snow"], 86: ["Heavy snow showers", "snow"],
  95: ["Thunderstorm", "storm"], 96: ["Thunderstorm with hail", "storm"], 99: ["Thunderstorm with heavy hail", "storm"]
};

const icons = {
  sun: `<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="11"/><path d="M32 5v8M32 51v8M5 32h8M51 32h8M13 13l6 6M45 45l6 6M51 13l-6 6M19 45l-6 6"/></svg>`,
  "sun-cloud": `<svg viewBox="0 0 64 64"><path d="M19 24a13 13 0 0 1 25-5M32 5v6M11 17l5 4M48 11l-4 5"/><path d="M17 47h30a9 9 0 0 0 0-18 14 14 0 0 0-27-2 10 10 0 0 0-3 20Z"/></svg>`,
  cloud: `<svg viewBox="0 0 64 64"><path d="M15 47h34a10 10 0 0 0 0-20 15 15 0 0 0-29-3 11 11 0 0 0-5 23Z"/></svg>`,
  fog: `<svg viewBox="0 0 64 64"><path d="M15 35h34a9 9 0 0 0 0-18 14 14 0 0 0-27-2 10 10 0 0 0-7 20ZM9 45h46M15 53h34"/></svg>`,
  rain: `<svg viewBox="0 0 64 64"><path d="M15 36h34a10 10 0 0 0 0-20 15 15 0 0 0-29-3 11 11 0 0 0-5 23Z"/><path d="m22 43-3 7m15-7-3 7m15-7-3 7"/></svg>`,
  snow: `<svg viewBox="0 0 64 64"><path d="M15 34h34a10 10 0 0 0 0-20 15 15 0 0 0-29-3 11 11 0 0 0-5 23Z"/><path d="M22 43v9m-4-4 8 0m12-5v9m-4-4 8 0m8-5v9m-4-4 8 0"/></svg>`,
  storm: `<svg viewBox="0 0 64 64"><path d="M15 35h34a10 10 0 0 0 0-20 15 15 0 0 0-29-3 11 11 0 0 0-5 23Z"/><path d="m34 36-9 13h8l-3 10 12-16h-8l4-7"/></svg>`
};

function weatherFor(code) {
  return weatherTypes[code] || ["Unknown conditions", "cloud"];
}

function setStatus(message, type = "") {
  statusBox.textContent = message;
  statusBox.className = `status ${type}`;
}

async function findCity(name) {
  const url = `${GEOCODING_URL}?name=${encodeURIComponent(name)}&count=1&language=en&format=json`;
  const response = await fetch(url);
  if (!response.ok) throw new Error("network");
  const data = await response.json();
  if (!data.results || data.results.length === 0) throw new Error("not-found");
  return data.results[0];
}

async function getWeather(latitude, longitude) {
  const params = new URLSearchParams({
    latitude, longitude,
    current: "temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m",
    daily: "weather_code,temperature_2m_max,temperature_2m_min",
    timezone: "auto",
    forecast_days: "6"
  });
  const response = await fetch(`${FORECAST_URL}?${params}`);
  if (!response.ok) throw new Error("network");
  return response.json();
}

function renderCurrent(city, data) {
  const current = data.current;
  const daily = data.daily;
  const [label, icon] = weatherFor(current.weather_code);
  document.querySelector("#location-name").textContent = `${city.name}, ${city.country}`;
  document.querySelector("#location-meta").textContent = [city.admin1, city.country].filter(Boolean).join(" · ");
  document.querySelector("#current-condition").textContent = label;
  document.querySelector("#current-temp").textContent = Math.round(current.temperature_2m);
  document.querySelector("#current-icon").innerHTML = icons[icon];
  document.querySelector("#wind-speed").textContent = `${Math.round(current.wind_speed_10m)} km/h`;
  document.querySelector("#humidity").textContent = `${current.relative_humidity_2m}%`;
  document.querySelector("#today-high").textContent = `${Math.round(daily.temperature_2m_max[0])}°C`;
  document.querySelector("#today-low").textContent = `${Math.round(daily.temperature_2m_min[0])}°C`;
}

function renderForecast(daily) {
  forecastGrid.replaceChildren();
  for (let index = 1; index <= 5; index++) {
    const date = new Date(`${daily.time[index]}T12:00:00`);
    const [label, icon] = weatherFor(daily.weather_code[index]);
    const card = document.createElement("article");
    card.className = "day-card";

    const day = document.createElement("div");
    day.className = "day-name";
    day.textContent = date.toLocaleDateString(undefined, { weekday: "short" });
    const dateText = document.createElement("div");
    dateText.className = "day-date";
    dateText.textContent = date.toLocaleDateString(undefined, { day: "numeric", month: "short" });
    const iconBox = document.createElement("div");
    iconBox.className = "day-icon";
    iconBox.innerHTML = icons[icon];
    const condition = document.createElement("div");
    condition.className = "day-condition";
    condition.textContent = label;
    const temps = document.createElement("div");
    temps.className = "day-temps";
    const high = document.createElement("span");
    high.textContent = `${Math.round(daily.temperature_2m_max[index])}°`;
    const low = document.createElement("span");
    low.textContent = `${Math.round(daily.temperature_2m_min[index])}°`;
    temps.append(high, low);
    card.append(day, dateText, iconBox, condition, temps);
    forecastGrid.append(card);
  }
}

async function searchWeather(cityName) {
  const cleanName = cityName.trim();
  if (!cleanName) {
    weatherContent.hidden = true;
    setStatus("Please enter a city name before searching.", "error");
    input.focus();
    return;
  }
  button.disabled = true;
  button.querySelector("span:first-child").textContent = "Loading";
  setStatus(`Finding the latest weather for ${cleanName}...`);
  weatherContent.hidden = true;

  try {
    const city = await findCity(cleanName);
    const data = await getWeather(city.latitude, city.longitude);
    if (!data.current || !data.daily) throw new Error("network");
    renderCurrent(city, data);
    renderForecast(data.daily);
    weatherContent.hidden = false;
    setStatus(`Weather loaded for ${city.name}.`, "success");
    localStorage.setItem("skycast-last-city", city.name);
  } catch (error) {
    weatherContent.hidden = true;
    if (error.message === "not-found") {
      setStatus("City not found. Check the spelling or try a nearby major city.", "error");
    } else {
      setStatus("We couldn't load the weather. Check your internet connection and try again.", "error");
    }
  } finally {
    button.disabled = false;
    button.querySelector("span:first-child").textContent = "Search";
  }
}

form.addEventListener("submit", event => {
  event.preventDefault();
  searchWeather(input.value);
});

const savedCity = localStorage.getItem("skycast-last-city");
if (savedCity) {
  input.value = savedCity;
  searchWeather(savedCity);
}
