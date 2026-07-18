import React, { useState, useEffect } from "react";
const API_KEY = "86685f31ef0591039b0e4c5603230d8a";
function Weather() {
  const [city, setCity] = useState("Delhi");
  const [weather, setWeather] = useState(null);
  const [forecast, setForecast] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    fetchWeather();
  }, []);
  // Fetch weather using city name
  const fetchWeather = async () => {
    setLoading(true);
    setError("");
    try {
      const current = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?q=${city}&units=metric&appid=${API_KEY}`
      );
      if (!current.ok) {
        throw new Error("City not found");
      }
      const currentData = await current.json();
      setWeather(currentData);
      const forecastRes = await fetch(
        `https://api.openweathermap.org/data/2.5/forecast?q=${city}&units=metric&appid=${API_KEY}`
      );
      if (!forecastRes.ok) {
        throw new Error("Unable to fetch forecast.");
      }
      const forecastData = await forecastRes.json();
      const daily = forecastData.list.filter((item) =>
        item.dt_txt.includes("12:00:00")
      );
      setForecast(daily);
    } catch (err) {
      setError(err.message);
      setWeather(null);
      setForecast([]);
    }
    setLoading(false);
  };
  // Fetch weather using latitude & longitude
  const fetchWeatherByLocation = async (lat, lon) => {
    setLoading(true);
    setError("");
    try {
      const current = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=${API_KEY}`
      );
      if (!current.ok) {
        throw new Error("Unable to fetch weather.");
      }
      const currentData = await current.json();
      setWeather(currentData);
      const forecastRes = await fetch(
        `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&units=metric&appid=${API_KEY}`
      );
      if (!forecastRes.ok) {
        throw new Error("Unable to fetch forecast.");
      }
      const forecastData = await forecastRes.json();
      const daily = forecastData.list.filter((item) =>
        item.dt_txt.includes("12:00:00")
      );
      setForecast(daily);
      setCity(currentData.name);
    } catch (err) {
      setError(err.message);
      setWeather(null);
      setForecast([]);
    }
    setLoading(false);
  };
  // Get user's current location
  const getLocation = () => {
    if (!navigator.geolocation) {
      alert("Geolocation is not supported by your browser.");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (position) => {
        fetchWeatherByLocation(
          position.coords.latitude,
          position.coords.longitude
        );
      },
      (error) => {
        switch (error.code) {
          case error.PERMISSION_DENIED:
            alert("Location permission denied.");
            break;
          case error.POSITION_UNAVAILABLE:
            alert("Location information is unavailable.");
            break;
          case error.TIMEOUT:
            alert("Location request timed out.");
            break;
          default:
            alert("Unable to retrieve your location.");
        }
      }
    );
  };
  return (
    <div className="container">
      <h1>Weather Forecast</h1>
      <div className="search">
        <input
          type="text"
          placeholder="Enter city name"
          value={city}
          onChange={(e) => setCity(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              fetchWeather();
            }
          }}
        />
        <button onClick={fetchWeather}>Search</button>
        <button onClick={getLocation}>📍 My Location</button>
      </div>
      {loading && <h3>Loading...</h3>}
      {error && <h3>{error}</h3>}
      {weather && (
        <div className="card">
          <h2>
            {weather.name}, {weather.sys.country}
          </h2>
          <img
            src={`https://openweathermap.org/img/wn/${weather.weather[0].icon}@2x.png`}
            alt="Weather Icon"
          />
          <h1>{Math.round(weather.main.temp)}°C</h1>
          <p>
            {weather.weather[0].description
              .split(" ")
              .map(
                (word) =>
                  word.charAt(0).toUpperCase() + word.slice(1)
              )
              .join(" ")}
          </p>
          <p>Humidity: {weather.main.humidity}%</p>
          <p>Wind: {weather.wind.speed} m/s</p>
          <p>Feels Like: {Math.round(weather.main.feels_like)}°C</p>
          <p>Pressure: {weather.main.pressure} hPa</p>
          <p>Visibility: {(weather.visibility / 1000).toFixed(1)} km</p>
          <p>
            Sunrise:{" "}
            {new Date(
              weather.sys.sunrise * 1000
            ).toLocaleTimeString()}
          </p>
          <p>
            Sunset:{" "}
            {new Date(
              weather.sys.sunset * 1000
            ).toLocaleTimeString()}
          </p>
        </div>
      )}
      <h2>5-Day Forecast</h2>
      <div className="forecast">
        {forecast.map((item) => (
          <div className="forecast-card" key={item.dt}>
            <h3>
              {new Date(item.dt_txt).toLocaleDateString("en-IN", {
                day: "numeric",
                month: "short",
              })}
            </h3>
            <img
              src={`https://openweathermap.org/img/wn/${item.weather[0].icon}@2x.png`}
              alt="Forecast"
            />
            <p>{Math.round(item.main.temp)}°C</p>
            <p>{item.weather[0].main}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
export default Weather;