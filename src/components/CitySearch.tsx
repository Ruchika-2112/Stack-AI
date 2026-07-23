import React, { useState, useEffect, useRef } from 'react';
import { Search, MapPin, X, Star, History, Loader2, Navigation } from 'lucide-react';
import { GeoLocation } from '../types/weather';
import { searchCities } from '../services/openMeteoApi';

interface CitySearchProps {
  onSelectCity: (location: GeoLocation) => void;
  currentCity?: GeoLocation;
  favorites: GeoLocation[];
  onToggleFavorite: (location: GeoLocation) => void;
}

const POPULAR_CITIES: GeoLocation[] = [
  { id: 5391959, name: "San Francisco", latitude: 37.7749, longitude: -122.4194, country: "United States", admin1: "California", countryCode: "US" },
  { id: 5128581, name: "New York", latitude: 40.7128, longitude: -74.0060, country: "United States", admin1: "New York", countryCode: "US" },
  { id: 2643743, name: "London", latitude: 51.5074, longitude: -0.1278, country: "United Kingdom", admin1: "England", countryCode: "GB" },
  { id: 1850147, name: "Tokyo", latitude: 35.6762, longitude: 139.6503, country: "Japan", admin1: "Tokyo", countryCode: "JP" },
  { id: 2988507, name: "Paris", latitude: 48.8566, longitude: 2.3522, country: "France", admin1: "Île-de-France", countryCode: "FR" },
  { id: 2147714, name: "Sydney", latitude: -33.8688, longitude: 151.2093, country: "Australia", admin1: "New South Wales", countryCode: "AU" },
  { id: 292223, name: "Dubai", latitude: 25.2048, longitude: 55.2708, country: "United Arab Emirates", countryCode: "AE" }
];

export const CitySearch: React.FC<CitySearchProps> = ({
  onSelectCity,
  currentCity,
  favorites,
  onToggleFavorite
}) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<GeoLocation[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isLocating, setIsLocating] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [recentSearches, setRecentSearches] = useState<GeoLocation[]>([]);

  const dropdownRef = useRef<HTMLDivElement>(null);

  // Load recent searches from localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem('weather_recent_searches');
      if (saved) {
        setRecentSearches(JSON.parse(saved));
      }
    } catch (e) {
      console.error(e);
    }
  }, []);

  // Save to recent searches
  const saveRecent = (loc: GeoLocation) => {
    setRecentSearches(prev => {
      const filtered = prev.filter(item => item.id !== loc.id && !(item.latitude === loc.latitude && item.longitude === loc.longitude));
      const updated = [loc, ...filtered].slice(0, 5);
      localStorage.setItem('weather_recent_searches', JSON.stringify(updated));
      return updated;
    });
  };

  // Debounced city search
  useEffect(() => {
    if (!query.trim() || query.trim().length < 2) {
      setResults([]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    const timer = setTimeout(async () => {
      const cities = await searchCities(query);
      setResults(cities);
      setIsLoading(false);
      setIsOpen(true);
    }, 300);

    return () => clearTimeout(timer);
  }, [query]);

  // Click outside listener
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (loc: GeoLocation) => {
    onSelectCity(loc);
    saveRecent(loc);
    setQuery('');
    setIsOpen(false);
  };

  const handleGeolocation = () => {
    if (!navigator.geolocation) {
      alert("Geolocation is not supported by your browser.");
      return;
    }

    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        try {
          // Reverse geocode via Open-Meteo or create a location object
          const res = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${latitude.toFixed(2)},${longitude.toFixed(2)}&count=1`);
          let cityName = "Your Location";
          let country = "";
          let admin1 = "";

          if (res.ok) {
            const data = await res.json();
            if (data.results && data.results[0]) {
              cityName = data.results[0].name;
              country = data.results[0].country;
              admin1 = data.results[0].admin1;
            }
          }

          const userLoc: GeoLocation = {
            id: Date.now(),
            name: cityName,
            latitude,
            longitude,
            country,
            admin1
          };

          handleSelect(userLoc);
        } catch (err) {
          handleSelect({
            id: Date.now(),
            name: "Current Location",
            latitude,
            longitude
          });
        } finally {
          setIsLocating(false);
        }
      },
      (error) => {
        setIsLocating(false);
        console.warn("Geolocation error:", error);
        alert("Unable to retrieve your location. Please type a city name in the search box.");
      },
      { timeout: 10000, enableHighAccuracy: true }
    );
  };

  const isCurrentFavorite = currentCity && favorites.some(
    f => f.id === currentCity.id || (f.name === currentCity.name && f.country === currentCity.country)
  );

  return (
    <div className="w-full max-w-3xl mx-auto mb-6 relative" ref={dropdownRef}>
      {/* Primary Search Bar */}
      <div className="relative flex items-center bg-white dark:bg-slate-900 rounded-2xl shadow-lg border border-slate-200/80 dark:border-slate-800 transition-all focus-within:ring-2 focus-within:ring-sky-500/50 p-1.5">
        <div className="pl-3.5 text-slate-400">
          <Search className="w-5 h-5" />
        </div>

        <input
          id="city-search-input"
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          placeholder="Search city, region, or country..."
          className="w-full px-3 py-2 text-slate-800 dark:text-slate-100 placeholder-slate-400 bg-transparent text-base focus:outline-none"
        />

        {query && (
          <button
            id="clear-search-btn"
            onClick={() => {
              setQuery('');
              setResults([]);
            }}
            className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors rounded-full"
            aria-label="Clear search"
          >
            <X className="w-4 h-4" />
          </button>
        )}

        {/* GPS Button */}
        <button
          id="use-location-btn"
          onClick={handleGeolocation}
          disabled={isLocating}
          title="Use my current GPS location"
          className="flex items-center gap-1.5 px-3 py-2 ml-1 text-sm font-medium text-sky-700 dark:text-sky-300 bg-sky-50 dark:bg-sky-950/60 hover:bg-sky-100 dark:hover:bg-sky-900/80 border border-sky-200/60 dark:border-sky-800/60 rounded-xl transition-all disabled:opacity-50 whitespace-nowrap cursor-pointer"
        >
          {isLocating ? (
            <Loader2 className="w-4 h-4 animate-spin text-sky-600 dark:text-sky-400" />
          ) : (
            <Navigation className="w-4 h-4 text-sky-600 dark:text-sky-400" />
          )}
          <span className="hidden sm:inline">My Location</span>
        </button>

        {/* Favorite Toggle for Current City */}
        {currentCity && (
          <button
            id="favorite-toggle-btn"
            onClick={() => onToggleFavorite(currentCity)}
            title={isCurrentFavorite ? "Remove from favorites" : "Save as favorite city"}
            className={`p-2 ml-1 rounded-xl transition-colors cursor-pointer ${
              isCurrentFavorite
                ? 'text-amber-500 bg-amber-50 dark:bg-amber-950/40 hover:bg-amber-100'
                : 'text-slate-400 hover:text-amber-500 bg-slate-50 dark:bg-slate-800/50'
            }`}
          >
            <Star className={`w-5 h-5 ${isCurrentFavorite ? 'fill-amber-500' : ''}`} />
          </button>
        )}
      </div>

      {/* Autocomplete Dropdown */}
      {isOpen && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-800 overflow-hidden z-50 max-h-80 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
          {isLoading ? (
            <div className="flex items-center justify-center p-6 text-slate-500 text-sm gap-2">
              <Loader2 className="w-4 h-4 animate-spin text-sky-500" />
              Searching cities...
            </div>
          ) : results.length > 0 ? (
            results.map((city) => (
              <button
                key={city.id || `${city.latitude}-${city.longitude}`}
                onClick={() => handleSelect(city)}
                className="w-full text-left px-4 py-3 hover:bg-sky-50/80 dark:hover:bg-slate-800/80 transition-colors flex items-center justify-between group cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-500 group-hover:bg-sky-100 dark:group-hover:bg-sky-900 group-hover:text-sky-600 transition-colors">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="font-semibold text-slate-800 dark:text-slate-100 group-hover:text-sky-600 dark:group-hover:text-sky-400">
                      {city.name}
                    </span>
                    <span className="text-xs text-slate-500 ml-2">
                      {[city.admin1, city.country].filter(Boolean).join(', ')}
                    </span>
                  </div>
                </div>
                <span className="text-xs font-mono text-slate-400">
                  {city.latitude.toFixed(2)}°, {city.longitude.toFixed(2)}°
                </span>
              </button>
            ))
          ) : query.trim().length >= 2 ? (
            <div className="p-5 text-center text-slate-500 text-sm">
              No cities found for "{query}". Try a different spelling or larger city name.
            </div>
          ) : null}
        </div>
      )}

      {/* Quick Pills & History */}
      <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
        <span className="text-slate-400 dark:text-slate-500 font-medium flex items-center gap-1 py-1 pr-1">
          Popular:
        </span>
        {POPULAR_CITIES.map((pop) => (
          <button
            key={pop.id}
            onClick={() => handleSelect(pop)}
            className={`px-2.5 py-1 rounded-full border transition-all cursor-pointer ${
              currentCity?.name === pop.name
                ? 'bg-sky-500 text-white border-sky-500 font-semibold shadow-xs'
                : 'bg-white dark:bg-slate-800/80 border-slate-200 dark:border-slate-700/80 text-slate-600 dark:text-slate-300 hover:border-sky-300 dark:hover:border-sky-600 hover:text-sky-600'
            }`}
          >
            {pop.name}
          </button>
        ))}

        {/* Saved Favorites Quick Access */}
        {favorites.length > 0 && (
          <div className="w-full flex items-center gap-1.5 pt-1.5 border-t border-slate-200/50 dark:border-slate-800/50 overflow-x-auto">
            <span className="text-amber-500 font-medium flex items-center gap-1 whitespace-nowrap">
              <Star className="w-3.5 h-3.5 fill-amber-500" /> Favorites:
            </span>
            {favorites.map((fav) => (
              <button
                key={fav.id || fav.name}
                onClick={() => handleSelect(fav)}
                className="px-2.5 py-1 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200/60 dark:border-amber-800/50 text-amber-900 dark:text-amber-200 hover:bg-amber-100 transition-colors whitespace-nowrap cursor-pointer text-xs flex items-center gap-1"
              >
                <span>{fav.name}</span>
                {fav.countryCode && <span className="text-[10px] opacity-75">{fav.countryCode}</span>}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
