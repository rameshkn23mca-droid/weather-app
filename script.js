const apiKey = "YOUR_API_KEY"; // Replace with your OpenWeatherMap API key

const resultDiv = document.getElementById("weatherResult");
const cityInput = document.getElementById("cityInput");
const getWeatherBtn = document.getElementById("getWeatherBtn");

let isCelsius = true;

getWeatherBtn.addEventListener("click", () => {
  const city = cityInput.value.trim();
  if (!city) {
    resultDiv.innerHTML = "<p>Please enter a city name.</p>";
    return;
  }
  fetchWeatherData(city);
});

function fetchWeatherData(city) {
  const units = isCelsius ? "metric" : "imperial";
  const unitSymbol = isCelsius ? "°C" : "°F";

  fetch(`https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=${units}`)
    .then(response => {
      if (!response.ok) throw new Error("City not found");
      return response.json();
    })
    .then(data => {
      const { name, main, weather } = data;
      resultDiv.innerHTML = `
        <h2>${name}</h2>
        <p><strong>${weather[0].main}</strong> - ${weather[0].description}</p>
        <p>Temperature: ${main.temp} ${unitSymbol}</p>
        <img src="https://openweathermap.org/img/wn/${weather[0].icon}@2x.png" alt="Weather icon">
        <button onclick="toggleUnit()">Switch to ${isCelsius ? "Fahrenheit" : "Celsius"}</button>
      `;
      fetchForecast(city, units, unitSymbol);
    })
    .catch(err => {
      resultDiv.innerHTML = `<p>${err.message}</p>`;
    });
}

function fetchForecast(city, units, unitSymbol) {
  fetch(`https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${apiKey}&units=${units}`)
    .then(response => response.json())
    .then(data => {
      const forecastDiv = document.createElement("div");
      forecastDiv.innerHTML = "<h3>5-Day Forecast</h3>";
      const dailyData = data.list.filter(item => item.dt_txt.includes("12:00:00"));
      dailyData.forEach(item => {
        forecastDiv.innerHTML += `
          <div>
            <p>${item.dt_txt.split(" ")[0]}</p>
            <p>${item.weather[0].description}</p>
            <p>Temp: ${item.main.temp} ${unitSymbol}</p>
            <img src="https://openweathermap.org/img/wn/${item.weather[0].icon}.png">
          </div>
        `;
      });
      resultDiv.appendChild(forecastDiv);
    });
}

function toggleUnit() {
  isCelsius = !isCelsius;
  const city = cityInput.value.trim();
  if (city) fetchWeatherData(city);
}

// Geolocation on load
window.onload = () => {
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(position => {
      const { latitude, longitude } = position.coords;
      const units = isCelsius ? "metric" : "imperial";
      const unitSymbol = isCelsius ? "°C" : "°F";
      fetch(`https://api.openweathermap.org/data/2.5/weather?lat=${latitude}&lon=${longitude}&appid=${apiKey}&units=${units}`)
        .then(response => response.json())
        .then(data => {
          const { name } = data;
          cityInput.value = name;
          fetchWeatherData(name);
        });
    });
  }
};
