const key = "71de26a7b0eeba45ee51d5038fc512f0"; // OpenWeather key
const forecastKey = "45c90841f0244010bf684127251408"; // WeatherAPI key     
const url = "https://api.openweathermap.org/data/2.5/";


const getResult = (cityName, shouldUpdateStorage = true) => {
    const query = `${url}weather?q=${cityName}&appid=${key}&units=metric&lang=tr`;

    fetch(query)
        .then(response => {
            if (!response.ok) throw new Error();
            return response.json();
        })
        .then(result => {
            displayResult(result);
            if (shouldUpdateStorage) {
                saveToLocalStorage(cityName);
                updateRecentSearchesUI();
            }
            getForecastWeatherAPI(cityName);
        })
        .catch(err => alert("Şehir bulunamadı!"));
};

const displayResult = (result) => {
    document.querySelector('.city').innerText = `${result.name}, ${result.sys.country}`;
    document.querySelector('.temp').innerText = `${Math.round(result.main.temp)}°C`;
    document.querySelector('.feels-like').innerText = `Hissedilen: ${Math.round(result.main.feels_like)}°C`;
    document.querySelector('.desc').innerText = result.weather[0].description;

    const iconCode = result.weather[0].icon;
    const iconUrl = `https://openweathermap.org/img/wn/${iconCode}@2x.png`;
    document.getElementById('weather-icon').src = iconUrl;
    document.getElementById('weather-icon').alt = result.weather[0].description;

    document.querySelector('.wind-info').innerText = `Rüzgar: ${result.wind.speed} m/s`;
};

function saveToLocalStorage(cityName) {
    let recentSearches = JSON.parse(localStorage.getItem('recentSearches')) || [];

    recentSearches = recentSearches.filter(city => city.toLowerCase() !== cityName.toLowerCase());
    recentSearches.push(cityName);

    if (recentSearches.length > 5) {
        recentSearches.shift();
    }

    localStorage.setItem('recentSearches', JSON.stringify(recentSearches));
}

function updateRecentSearchesUI() {
    const recentSearches = JSON.parse(localStorage.getItem('recentSearches')) || [];
    const container = document.getElementById('recent-searches');

    container.innerHTML = ''; 

    recentSearches.slice().reverse().forEach(city => {
        const btn = document.createElement('button');
        btn.textContent = city;
        btn.classList.add('recent-btn');
        btn.addEventListener('click', () => {
            getResult(city, false); 
        });
        container.appendChild(btn);
    });
}

window.addEventListener('DOMContentLoaded', () => {
    updateRecentSearchesUI();
});

const form = document.querySelector('form');
const searchBar = document.getElementById('searchBar');

form.addEventListener('submit', function (e) {
    e.preventDefault();
    const city = searchBar.value.trim();
    if (city !== "") {
        getResult(city, true); 
        searchBar.value = ""; 
    }
});


function getForecastWeatherAPI(cityName) {
    const url = `https://api.weatherapi.com/v1/forecast.json?key=${forecastKey}&q=${cityName}&days=7&aqi=no&alerts=no&lang=tr`;

    fetch(url)
        .then(response => {
            if (!response.ok) throw new Error();
            return response.json();
        })
        .then(data => {
            displayForecast(data);
        })
        .catch(err => {
            console.error("WeatherAPI tahmin hatası:", err);
            document.getElementById('forecast').innerHTML = "7 günlük tahmin alınamadı.";
        });
}

function displayForecast(data) {
    const forecastDiv = document.getElementById('forecast');
    forecastDiv.innerHTML = ""; 

    data.forecast.forecastday
        .slice(1, 8) 
        .forEach(day => {
            const dayDiv = document.createElement('div');
            dayDiv.classList.add('forecast-day');
            dayDiv.innerHTML = `
                <strong>${day.date}</strong> 
                ${day.day.maxtemp_c}°C / ${day.day.mintemp_c}°C - 
                ${day.day.condition.text} 
                <img src="https:${day.day.condition.icon}" alt="${day.day.condition.text}">`;
            forecastDiv.appendChild(dayDiv);
        });
}

