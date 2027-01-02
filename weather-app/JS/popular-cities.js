const cities = ["delhi", "london", "tokyo", "dubai", "paris", "lisbon"];

async function citiesWeather() {
  if (!isApiKeyConfigured) return;

  for (const cityName of cities) {
    const url = `https://api.openweathermap.org/data/2.5/weather?q=${cityName}&appid=${apiKey}&units=metric`;

    const cityIcon = document.getElementById(`${cityName}Icon`);

    try {
      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        setPopularCityTemp(cityName, data.main?.temp);
        if (cityIcon && data.weather?.[0]) {
          cityIcon.src = `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`;
          cityIcon.alt = `${data.weather[0].description} weather in ${data.name}`;
        }
      } else {
        setPopularCityTemp(cityName, null);
      }
    } catch (err) {
      setPopularCityTemp(cityName, null);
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
