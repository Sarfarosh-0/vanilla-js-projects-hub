const cities = ["delhi", "london", "tokyo", "dubai", "paris", "lisbon"];

async function citiesWeather() {
  if (!isApiKeyConfigured) return;

  for (const cityName of cities) {
    const url = `https://api.openweathermap.org/data/2.5/weather?q=${cityName}&appid=${apiKey}&units=metric`;

    const cityTemp = document.getElementById(`${cityName}Temp`);
    const cityIcon = document.getElementById(`${cityName}Icon`);

    try {
      const res = await fetch(url);
      if (!res.ok) continue;

      const data = await res.json();

      if (cityTemp) cityTemp.textContent = Math.floor(data.main.temp);
      if (cityIcon) {
        cityIcon.src = `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`;
        cityIcon.alt = `${data.weather[0].description} weather in ${data.name}`;
      }
    } catch (err) {
      console.error(`Error fetching weather for ${cityName}:`, err);
    }
  }
}

// Same path as a search: status messages, errors and stale requests are handled there.
for (const cityName of cities) {
  document
    .getElementById(`${cityName}Btn`)
    ?.addEventListener("click", () => loadWeather(cityName));
}

citiesWeather();
