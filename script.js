
const searchBtn = document.getElementById("searchBtn");
const cityInput = document.getElementById("cityInput");

const weatherResult = document.getElementById("weatherResult");
const errorMessage = document.getElementById("errorMessage");

// Search button
searchBtn.addEventListener("click", getWeather);

// Search by pressing Enter
cityInput.addEventListener("keydown", function(event) {
    if (event.key === "Enter") {
        getWeather();
    }
});

// Get weather information
async function getWeather() {
    const city = cityInput.value.trim();

    if (city === "") {
        errorMessage.textContent = "Please enter a city name!";
        weatherResult.style.display = "none";
        return;
    }

    searchBtn.disabled = true;
    searchBtn.textContent = "Searching...";
    errorMessage.textContent = "";
    weatherResult.style.display = "none";

    try {
        // Find city coordinates
        const geoURL =
            `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;

        const geoResponse = await fetch(geoURL);

        if (!geoResponse.ok) {
            throw new Error("Unable to find city.");
        }

        const geoData = await geoResponse.json();

        if (!geoData.results || geoData.results.length === 0) {
            throw new Error("City not found. Try another city.");
        }

        const place = geoData.results[0];

        // Get weather information
        const weatherURL =
            `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&timezone=auto`;

        const weatherResponse = await fetch(weatherURL);

        if (!weatherResponse.ok) {
            throw new Error("Unable to get weather information.");
        }

        const weatherData = await weatherResponse.json();
        const current = weatherData.current;

        // Display city
        document.getElementById("cityName").textContent =
            place.name + ", " + (place.country || "");

        // Display temperature
        document.getElementById("temperature").textContent =
            Math.round(current.temperature_2m) + "°C";

        // Display humidity and wind
        document.getElementById("humidity").textContent =
            current.relative_humidity_2m + "%";

        document.getElementById("wind").textContent =
            current.wind_speed_10m + " km/h";

        // Weather condition and icon
        const code = current.weather_code;

        let description = "Unknown";
        let icon = "🌤️";

        if (code === 0) {
            description = "Clear Sky";
            icon = "☀️";
        } else if (code <= 3) {
            description = "Partly Cloudy";
            icon = "⛅";
        } else if (code <= 48) {
            description = "Foggy";
            icon = "🌫️";
        } else if (code <= 57) {
            description = "Drizzle";
            icon = "🌦️";
        } else if (code <= 67) {
            description = "Rainy";
            icon = "🌧️";
        } else if (code <= 77) {
            description = "Snowy";
            icon = "❄️";
        } else if (code <= 82) {
            description = "Rain Showers";
            icon = "🌧️";
        } else if (code <= 86) {
            description = "Snow Showers";
            icon = "❄️";
        } else if (code >= 95) {
            description = "Thunderstorm";
            icon = "⛈️";
        }

        document.getElementById("description").textContent = description;
        document.getElementById("weatherIcon").textContent = icon;

        weatherResult.style.display = "block";

    } catch (error) {
        errorMessage.textContent =
            error.message || "Something went wrong. Please try again.";

        weatherResult.style.display = "none";

    } finally {
        searchBtn.disabled = false;
        searchBtn.textContent = "Search";
    }
}
