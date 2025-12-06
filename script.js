// Your WeatherAPI key and endpoint
const API_KEY = "bd470037ee8d4a729fd141757250612";
const BASE_URL = "https://api.weatherapi.com/v1/current.json";

// Elements
const form = document.getElementById("weatherForm");
const locationInput = document.getElementById("locationInput");
const searchBtn = document.getElementById("searchBtn");
const errorMessage = document.getElementById("errorMessage");

const weatherResult = document.getElementById("weatherResult");
const cityNameEl = document.getElementById("cityName");
const localTimeEl = document.getElementById("localTime");
const temperatureEl = document.getElementById("temperature");
const conditionTextEl = document.getElementById("conditionText");
const feelsLikeEl = document.getElementById("feelsLike");
const humidityEl = document.getElementById("humidity");
const weatherIconEl = document.getElementById("weatherIcon");
const aqiTextEl = document.getElementById("aqiText");

// Unit toggle elements
const celsiusBtn = document.getElementById("celsiusBtn");
const fahrenheitBtn = document.getElementById("fahrenheitBtn");

// State
let lastData = null;
let currentUnit = "C"; // "C" or "F"

// Form submit
form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const query = locationInput.value.trim();
  if (!query) {
    showError("Please enter a location.");
    return;
  }

  setLoading(true);
  clearError();

  try {
    const url = `${BASE_URL}?key=${API_KEY}&q=${encodeURIComponent(
      query
    )}&aqi=yes`;

    const response = await fetch(url);

    if (!response.ok) {
      const errData = await response.json().catch(() => null);
      const apiMsg = errData?.error?.message || "Unable to fetch weather.";
      throw new Error(apiMsg);
    }

    const data = await response.json();
    lastData = data; // Save so we can re-render on unit toggle
    currentUnit = "C";
    updateUnitButtons();
    updateUI(data);
  } catch (err) {
    showError(err.message || "Something went wrong. Try again.");
    weatherResult.classList.add("hidden");
    lastData = null;
  } finally {
    setLoading(false);
  }
});

// Unit toggle handlers
celsiusBtn.addEventListener("click", () => {
  if (currentUnit !== "C") {
    currentUnit = "C";
    updateUnitButtons();
    if (lastData) updateTemperatureAndFeelsLike(lastData);
  }
});

fahrenheitBtn.addEventListener("click", () => {
  if (currentUnit !== "F") {
    currentUnit = "F";
    updateUnitButtons();
    if (lastData) updateTemperatureAndFeelsLike(lastData);
  }
});

function updateUnitButtons() {
  if (currentUnit === "C") {
    celsiusBtn.classList.add("active");
    fahrenheitBtn.classList.remove("active");
  } else {
    fahrenheitBtn.classList.add("active");
    celsiusBtn.classList.remove("active");
  }
}

function updateUI(data) {
  const location = data.location;
  const current = data.current;

  // Location info
  cityNameEl.textContent = `${location.name}, ${location.country}`;
  localTimeEl.textContent = `Local time: ${location.localtime}`;

  // Icon + condition
  if (current.condition && current.condition.icon) {
    // WeatherAPI icon URL is usually like //cdn.weatherapi.com/...
    const iconUrl = current.condition.icon.startsWith("http")
      ? current.condition.icon
      : `https:${current.condition.icon}`;
    weatherIconEl.src = iconUrl;
    weatherIconEl.style.display = "block";
  } else {
    weatherIconEl.style.display = "none";
  }

  conditionTextEl.textContent = current.condition?.text || "—";

  // Temperature & feels like (depends on currentUnit)
  updateTemperatureAndFeelsLike(data);

  // Humidity
  humidityEl.textContent = `Humidity: ${current.humidity}%`;

  // AQI
  updateAqi(data);

  weatherResult.classList.remove("hidden");
}

function updateTemperatureAndFeelsLike(data) {
  const current = data.current;

  if (currentUnit === "C") {
    temperatureEl.textContent = `${current.temp_c.toFixed(1)}°C`;
    feelsLikeEl.textContent = `Feels like: ${current.feelslike_c.toFixed(
      1
    )}°C`;
  } else {
    temperatureEl.textContent = `${current.temp_f.toFixed(1)}°F`;
    feelsLikeEl.textContent = `Feels like: ${current.feelslike_f.toFixed(
      1
    )}°F`;
  }
}

function updateAqi(data) {
  const aq = data.current?.air_quality;
  if (!aq || typeof aq["us-epa-index"] === "undefined") {
    aqiTextEl.textContent = "Air quality: Not available";
    return;
  }

  const index = aq["us-epa-index"]; // 1 to 6
  const desc = getAqiDescription(index);
  aqiTextEl.textContent = `Air quality (US EPA): ${index} – ${desc}`;
}

function getAqiDescription(index) {
  switch (index) {
    case 1:
      return "Good";
    case 2:
      return "Moderate";
    case 3:
      return "Unhealthy for sensitive groups";
    case 4:
      return "Unhealthy";
    case 5:
      return "Very unhealthy";
    case 6:
      return "Hazardous";
    default:
      return "Unknown";
  }
}

// Helpers
function showError(message) {
  errorMessage.textContent = message;
}

function clearError() {
  errorMessage.textContent = "";
}

function setLoading(isLoading) {
  if (isLoading) {
    searchBtn.disabled = true;
    searchBtn.textContent = "Loading...";
  } else {
    searchBtn.disabled = false;
    searchBtn.textContent = "Get Weather";
  }
}
