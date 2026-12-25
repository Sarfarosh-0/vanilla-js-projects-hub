// DOM Elements
const city = document.getElementById("city");
const country = document.getElementById("country");
const weatherIcon = document.querySelector(".locationImage img");
const cityTemp = document.getElementById("cityTemp");
const feelsLikes = document.getElementById("feelsLikes");
const weatherType = document.getElementById("weatherType");
const humidity = document.getElementById("humidity");
const windSpeed = document.getElementById("windSpeed");
const pressure = document.getElementById("pressure");
const visibility = document.getElementById("visibility");

const weatherCard = document.getElementById("currentLocation");
const maxTemp = document.getElementById("maxTemp");
const minTemp = document.getElementById("minTemp");

// Search Inputs
const searchInput = document.getElementById("searchInput");
const searchButton = document.getElementById("searchButton");

// Replace with your OpenWeatherMap API key
const API_KEY = "YOUR_API_KEY_HERE";
window.apiKey = API_KEY;
const apiKey = API_KEY;

const isApiKeyConfigured = Boolean(apiKey) && apiKey !== "YOUR_API_KEY_HERE";
const MISSING_KEY_MESSAGE =
  "Live weather is unavailable. Add your OpenWeatherMap API key in JS/script.js to enable it.";

const weatherStatus = document.getElementById("weatherStatus");

function showStatus(message) {
  if (!weatherStatus) return;
  weatherStatus.textContent = message;
  weatherStatus.classList.remove("hidden");
}

function hideStatus() {
  if (!weatherStatus) return;
  weatherStatus.textContent = "";
  weatherStatus.classList.add("hidden");
}

const backgroundMap = {
  Thunderstorm: "Resources/backgrounds/Thunderstorm.webp",
  Drizzle: "Resources/backgrounds/Light-Rain.webp",
  Rain: "Resources/backgrounds/Heavy-Rain.webp",
  Snow: "Resources/backgrounds/Snowfall.webp",
  Clouds: "Resources/backgrounds/Cloudy.webp",
};

const atmosphereConditions = [
  "Mist",
  "Smoke",
  "Haze",
  "Dust",
  "Fog",
  "Sand",
  "Ash",
  "Squall",
  "Tornado",
];

const EMPTY_IMAGE =
  "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";

let currentRequestId = 0;

// Clear previously displayed weather and forecast information.
function clearWeather() {
  city.textContent = "--";
  country.textContent = "";
  cityTemp.textContent = "--";
  feelsLikes.textContent = "--";
  weatherType.textContent = "Weather unavailable";

  humidity.textContent = "--";
  windSpeed.textContent = "--";
  pressure.textContent = "--";
  visibility.textContent = "--";

  if (maxTemp) maxTemp.textContent = "--";
  if (minTemp) minTemp.textContent = "--";

  weatherIcon.src = EMPTY_IMAGE;
  weatherIcon.alt = "Weather unavailable";

  weatherCard.style.backgroundImage = "";

  document.querySelectorAll(".forecast-time").forEach((element) => {
    element.textContent = "--";
  });

  document.querySelectorAll(".forecast-temp").forEach((element) => {
    element.textContent = "--";
  });

  document.querySelectorAll(".forecast-icon").forEach((element) => {
    element.src = EMPTY_IMAGE;
    element.alt = "Forecast unavailable";
  });
}

// Return a useful message for API and network errors.
function getErrorMessage(error) {
  if (error.status === 404 || error.status === 400) {
    return "City not found. Please check the city name and try again.";
  }

  if (error.status === 401 || error.status === 403) {
    return "Weather service authentication failed. Please check the API key.";
  }

  if (error.status === 429) {
    return "Too many requests. Please try again later.";
  }

  if (error instanceof TypeError) {
    return "Unable to connect to the weather service. Check your internet connection.";
  }

  return "Unable to retrieve weather information. Please try again.";
}

// Fetch current weather without updating the page.
async function fetchWeather(queryParam) {
  const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(queryParam)}&appid=${apiKey}&units=metric`;

  const response = await fetch(url);

  if (!response.ok) {
    const error = new Error("Weather request failed");
    error.status = response.status;
    throw error;
  }

  return response.json();
}

// Fetch hourly forecast without updating the page.
async function hourlyForecast(queryParam) {
  const hourlyUrl = `https://api.openweathermap.org/data/2.5/forecast?q=${encodeURIComponent(queryParam)}&cnt=5&appid=${apiKey}&units=metric`;

  const response = await fetch(hourlyUrl);

  if (!response.ok) {
    const error = new Error("Forecast request failed");
    error.status = response.status;
    throw error;
  }

  const data = await response.json();

  if (!Array.isArray(data.list)) {
    throw new Error("Invalid forecast response");
  }

  return data.list;
}

// Display current weather after both requests succeed.
function displayWeather(data) {
  const condition = data.weather[0];
  const regionNames = new Intl.DisplayNames(["en"], {
    type: "region",
  });

  city.textContent = data.name;
  country.textContent = data.sys.country
    ? regionNames.of(data.sys.country)
    : "";

  weatherType.textContent = condition.description;
  weatherIcon.src = `https://openweathermap.org/img/wn/${condition.icon}@2x.png`;
  weatherIcon.alt = `${condition.description} weather in ${data.name}`;

  const weatherCondition = condition.main;

  if (backgroundMap[weatherCondition]) {
    weatherCard.style.backgroundImage =
      `url('${backgroundMap[weatherCondition]}')`;
  } else if (atmosphereConditions.includes(weatherCondition)) {
    weatherCard.style.backgroundImage =
      "url('Resources/backgrounds/Fog.webp')";
  } else if (weatherCondition === "Clear") {
    const isNight = condition.icon.includes("n");

    weatherCard.style.backgroundImage = isNight
      ? "url('Resources/backgrounds/Clear-Night.webp')"
      : "url('Resources/backgrounds/Bright-Sunny.webp')";
  } else {
    weatherCard.style.backgroundImage = "";
  }

  cityTemp.textContent = Math.floor(data.main.temp);
  feelsLikes.textContent = Math.floor(data.main.feels_like);

  if (minTemp) minTemp.textContent = Math.floor(data.main.temp_min);
  if (maxTemp) maxTemp.textContent = Math.floor(data.main.temp_max);

  humidity.textContent = data.main.humidity;
  windSpeed.textContent = data.wind.speed;
  pressure.textContent = data.main.pressure;
  visibility.textContent = (data.visibility / 1000).toFixed(1);
}

// Display the hourly forecast.
function displayHourlyForecast(forecastList) {
  const hourlyTime = document.querySelectorAll(".forecast-time");
  const hourlyIcon = document.querySelectorAll(".forecast-icon");
  const hourlyTemp = document.querySelectorAll(".forecast-temp");

  forecastList.forEach((item, index) => {
    const time =
      index === 0
        ? "Now"
        : new Date(item.dt * 1000).toLocaleTimeString("en-IN", {
            hour: "numeric",
            hour12: true,
          });

    if (hourlyTime[index]) {
      hourlyTime[index].textContent = time;
    }

    if (hourlyTemp[index]) {
      hourlyTemp[index].textContent = Math.round(item.main.temp);
    }

    if (hourlyIcon[index]) {
      hourlyIcon[index].src =
        `https://openweathermap.org/img/wn/${item.weather[0].icon}@2x.png`;

      hourlyIcon[index].alt =
        `${item.weather[0].description} weather forecast`;
    }
  });
}

// Load current weather and forecast together.
async function loadWeather(query) {
  const requestId = ++currentRequestId;

  if (!isApiKeyConfigured) {
    clearWeather();
    showStatus(MISSING_KEY_MESSAGE);
    return;
  }

  clearWeather();
  showStatus("Loading weather information...");

  try {
    const [weatherData, forecastData] = await Promise.all([
      fetchWeather(query),
      hourlyForecast(query),
    ]);

    // Ignore results from an older search.
    if (requestId !== currentRequestId) return;

    displayWeather(weatherData);
    displayHourlyForecast(forecastData);
    hideStatus();
  } catch (error) {
    // Ignore errors from an older search.
    if (requestId !== currentRequestId) return;

    console.error("Error fetching weather information:", error);

    clearWeather();
    showStatus(getErrorMessage(error));
  }
}

function handleSearch() {
  const query = searchInput.value.trim();

  if (query !== "") {
    loadWeather(query);
    searchInput.value = "";
  }
}

searchButton.addEventListener("click", handleSearch);

searchInput.addEventListener("keypress", (event) => {
  if (event.key === "Enter") {
    handleSearch();
  }
});

// Initial load for Lucknow.
loadWeather("Lucknow");
