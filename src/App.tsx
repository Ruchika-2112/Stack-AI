import React, { useState, useEffect } from 'react';
import { GeoLocation, WeatherData, UnitSystem } from './types/weather';
import { fetchWeatherData } from './services/openMeteoApi';
import { Header } from './components/Header';
import { CitySearch } from './components/CitySearch';
import { CurrentWeatherCard } from './components/CurrentWeatherCard';
import { HourlyForecast } from './components/HourlyForecast';
import { DailyForecast } from './components/DailyForecast';
import { PlanningCard } from './components/PlanningCard';
import { FavoritesModal } from './components/FavoritesModal';
import { AlertTriangle, CloudSun, Loader2, Sparkles } from 'lucide-react';

const DEFAULT_CITY: GeoLocation = {
  id: 5391959,
  name: "San Francisco",
  latitude: 37.7749,
  longitude: -122.4194,
  country: "United States",
  admin1: "California",
  countryCode: "US"
};

export default function App() {
  const [selectedCity, setSelectedCity] = useState<GeoLocation>(DEFAULT_CITY);
  const [weatherData, setWeatherData] = useState<WeatherData | null>(null);
  const [unitSystem, setUnitSystem] = useState<UnitSystem>('metric');
  const [favorites, setFavorites] = useState<GeoLocation[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [favoritesModalOpen, setFavoritesModalOpen] = useState<boolean>(false);
  const [darkTheme, setDarkTheme] = useState<boolean>(false);

  // Load favorites & unit preference & theme from localStorage
  useEffect(() => {
    try {
      const savedFavs = localStorage.getItem('weather_favorite_cities');
      if (savedFavs) {
        setFavorites(JSON.parse(savedFavs));
      }

      const savedUnit = localStorage.getItem('weather_unit_system') as UnitSystem;
      if (savedUnit === 'metric' || savedUnit === 'imperial') {
        setUnitSystem(savedUnit);
      }

      const savedTheme = localStorage.getItem('weather_theme');
      if (savedTheme === 'dark' || (!savedTheme && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
        setDarkTheme(true);
        document.documentElement.classList.add('dark');
      } else {
        setDarkTheme(false);
        document.documentElement.classList.remove('dark');
      }
    } catch (e) {
      console.error(e);
    }
  }, []);

  // Fetch weather data when selectedCity or unitSystem changes
  const loadWeather = async (city: GeoLocation, isSilentRefresh = false) => {
    if (!isSilentRefresh) setIsLoading(true);
    else setIsRefreshing(true);
    setError(null);

    try {
      const data = await fetchWeatherData(city, unitSystem);
      setWeatherData(data);
    } catch (err: any) {
      console.error("Error loading weather data:", err);
      setError(err?.message || "Failed to load weather data. Please check connection.");
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    loadWeather(selectedCity);
  }, [selectedCity, unitSystem]);

  const handleToggleFavorite = (loc: GeoLocation) => {
    setFavorites(prev => {
      const exists = prev.some(
        f => f.id === loc.id || (f.name === loc.name && f.country === loc.country)
      );
      let updated: GeoLocation[];
      if (exists) {
        updated = prev.filter(f => f.id !== loc.id && !(f.name === loc.name && f.country === loc.country));
      } else {
        updated = [loc, ...prev];
      }
      localStorage.setItem('weather_favorite_cities', JSON.stringify(updated));
      return updated;
    });
  };

  const handleUnitToggle = (unit: UnitSystem) => {
    setUnitSystem(unit);
    localStorage.setItem('weather_unit_system', unit);
  };

  const handleToggleDarkTheme = () => {
    const next = !darkTheme;
    setDarkTheme(next);
    if (next) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('weather_theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('weather_theme', 'light');
    }
  };

  return (
    <div className={`min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 font-sans transition-colors duration-300 pb-16`}>
      {/* App Header */}
      <Header
        unitSystem={unitSystem}
        onToggleUnit={handleUnitToggle}
        favoritesCount={favorites.length}
        onOpenFavorites={() => setFavoritesModalOpen(true)}
        onRefresh={() => loadWeather(selectedCity, true)}
        isRefreshing={isRefreshing}
        darkTheme={darkTheme}
        onToggleDarkTheme={handleToggleDarkTheme}
      />

      {/* Main App Container */}
      <main className="w-full max-w-6xl mx-auto px-4 sm:px-6">
        {/* Search & Location Bar */}
        <CitySearch
          onSelectCity={(city) => setSelectedCity(city)}
          currentCity={selectedCity}
          favorites={favorites}
          onToggleFavorite={handleToggleFavorite}
        />

        {/* Loading State */}
        {isLoading && !weatherData ? (
          <div className="py-24 text-center flex flex-col items-center justify-center gap-4">
            <div className="p-4 rounded-3xl bg-sky-50 dark:bg-sky-950/60 text-sky-600 dark:text-sky-400">
              <Loader2 className="w-10 h-10 animate-spin" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                Fetching Open-Meteo Weather Data
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                Loading live forecast for {selectedCity.name}...
              </p>
            </div>
          </div>
        ) : error ? (
          /* Error State */
          <div className="bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 rounded-3xl p-8 text-center max-w-lg mx-auto my-12 shadow-lg">
            <AlertTriangle className="w-12 h-12 text-red-500 mx-auto mb-3" />
            <h2 className="text-lg font-bold text-red-800 dark:text-red-200 mb-2">
              Unable to Load Weather
            </h2>
            <p className="text-sm text-red-600 dark:text-red-300 mb-5">
              {error}
            </p>
            <button
              onClick={() => loadWeather(selectedCity)}
              className="px-5 py-2.5 rounded-xl bg-red-600 text-white font-semibold text-xs hover:bg-red-500 transition-colors shadow-md cursor-pointer"
            >
              Try Again
            </button>
          </div>
        ) : weatherData ? (
          /* Weather Content View */
          <div>
            {/* Current Weather Hero */}
            <CurrentWeatherCard
              weatherData={weatherData}
              unitSystem={unitSystem}
            />

            {/* Smart Planning Recommendations */}
            <PlanningCard
              weatherData={weatherData}
              unitSystem={unitSystem}
            />

            {/* Hourly Forecast */}
            <HourlyForecast
              hourlyList={weatherData.hourly}
              unitSystem={unitSystem}
            />

            {/* 7-Day Forecast */}
            <DailyForecast
              dailyList={weatherData.daily}
              unitSystem={unitSystem}
            />
          </div>
        ) : null}
      </main>

      {/* Favorites Modal */}
      <FavoritesModal
        isOpen={favoritesModalOpen}
        onClose={() => setFavoritesModalOpen(false)}
        favorites={favorites}
        onSelectFavorite={(city) => setSelectedCity(city)}
        onRemoveFavorite={handleToggleFavorite}
      />

      {/* Footer */}
      <footer className="w-full max-w-6xl mx-auto mt-12 pt-6 border-t border-slate-200/60 dark:border-slate-800/60 px-4 text-center text-xs text-slate-400 dark:text-slate-500 flex flex-col sm:flex-row items-center justify-between gap-2">
        <p>Powered by Open-Meteo Free Weather API & Gemini AI Personal Advisor</p>
        <p className="flex items-center gap-1">
          <CloudSun className="w-3.5 h-3.5 text-sky-500" /> Weather Forecast & Trip Planner
        </p>
      </footer>
    </div>
  );
}
