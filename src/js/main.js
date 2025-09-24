// Import our custom CSS
import "../scss/styles.scss";

// Import all of Bootstrap’s JS
import * as bootstrap from "bootstrap";

import Alert from "bootstrap/js/dist/alert";

// or, specify which plugins you need:
import { Tooltip, Toast, Popover } from "bootstrap";

document.addEventListener("DOMContentLoaded", () => {
  const button = document.getElementById("getWeatherBtn");
  button.addEventListener("click", getWeather);
});

async function getWeather() {
  const city = document.getElementById("cityInput").value.trim();
  if (!city) return alert("Please enter a city");

  const cacheKey = `weather_${city.toLowerCase()}`;
  const cachedData = localStorage.getItem(cacheKey);

  if (cachedData) {
    const data = JSON.parse(cachedData);
    const lastFetched = new Date(data.timestamp);
    const now = new Date();
    const diffHours = (now - lastFetched) / (1000 * 60 * 60);

    if (diffHours < 3) {
      console.log("✅ Using cached data");
      displayWeather(data.weather);
      return;
    }
  }

  try {
    const response = await fetch(
      `https://api.weatherapi.com/v1/current.json?key=0c80b2b56f1943ada19100744230103&q=${city}&aqi=no`
    );

    if (!response.ok) throw new Error("City not found");

    const weather = await response.json();

    localStorage.setItem(
      cacheKey,
      JSON.stringify({ weather, timestamp: new Date().toISOString() })
    );

    displayWeather(weather);
  } catch (error) {
    alert(`Error: ${error.message}`);
  }
}

function displayWeather(data) {
  document.getElementById("weatherResult").classList.remove("d-none");
  document.getElementById(
    "locationName"
  ).textContent = `${data.location.name}, ${data.location.country}`;
  document.getElementById("temperature").textContent = data.current.temp_c;
  document.getElementById("feelsLike").textContent = data.current.feelslike_c;
  document.getElementById("humidity").textContent = data.current.humidity;
  document.getElementById("lastUpdated").textContent =
    data.current.last_updated;
}

document.addEventListener("DOMContentLoaded", () => {
  const button = document.getElementById("getWeatherBtn");
  button.addEventListener("click", getWeather);

  const showCachedButton = document.getElementById("showCachedBtn");
  showCachedButton.addEventListener("click", showAllCachedWeather);
});



function showAllCachedWeather() {
  const weatherResult = document.getElementById("weatherResult");
  weatherResult.classList.remove("d-none");

  const container = document.getElementById("weatherResult");
  container.innerHTML = "";

  let hasData = false;

  for (let key in localStorage) {
    if (key.startsWith("weather_")) {
      try {
        const entry = JSON.parse(localStorage.getItem(key));
        const data = entry.weather;
        const lastUpdated = new Date(entry.timestamp).toLocaleString();

        const card = document.createElement("div");
        card.className = "card mb-3 p-3";

        card.innerHTML = `
          <h5>${data.location.name}, ${data.location.country}</h5>
          <p><strong>Temperature:</strong> ${data.current.temp_c}°C</p>
          <p><strong>Feels Like:</strong> ${data.current.feelslike_c}°C</p>
          <p><strong>Humidity:</strong> ${data.current.humidity}%</p>
          <p class="text-muted"><small>Cached at: ${lastUpdated}</small></p>
        `;

        container.appendChild(card);
        hasData = true;
      } catch (e) {
        console.warn(`Failed to parse data for ${key}`);
      }
    }
  }

  if (!hasData) {
    container.innerHTML = "<p class='text-muted'>No cached data found.</p>";
  }
}
