import React from 'react';
import {
  Droplets,
  Wind,
  Compass,
  Sun,
  Eye,
  Gauge,
  Cloud,
  CloudRain,
  Thermometer,
  Zap,
  ArrowUp,
  ArrowDown
} from 'lucide-react';
import { WeatherData, UnitSystem } from '../types/weather';
import { WeatherIcon } from './WeatherIcon';
import {
  getWMOInfo,
  formatTemp,
  formatSpeed,
  getWindDirection,
  getUVDescription
} from '../utils/wmoCodes';

interface CurrentWeatherCardProps {
  weatherData: WeatherData;
  unitSystem: UnitSystem;
}

export const CurrentWeatherCard: React.FC<CurrentWeatherCardProps> = ({
  weatherData,
  unitSystem
}) => {
  const { city, current, daily, fetchedAt } = weatherData;
  const wmoInfo = getWMOInfo(current.weatherCode, current.isDay);

  const today = daily[0] || { tempMax: current.temp + 3, tempMin: current.temp - 3 };
  const uvInfo = getUVDescription(current.uvIndex);

  return (
    <div className={`relative overflow-hidden rounded-3xl bg-gradient-to-br ${wmoInfo.bgGradient} bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xl p-6 sm:p-8 mb-8 transition-all`}>
      {/* Decorative ambient background glow */}
      <div className={`absolute -top-24 -right-24 w-72 h-72 rounded-full blur-3xl opacity-30 pointer-events-none bg-current ${wmoInfo.accentColor}`} />

      {/* Main Top Header Section */}
      <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-slate-200/60 dark:border-slate-800/80">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${wmoInfo.badgeBg}`}>
              <WeatherIcon iconName={wmoInfo.iconName} className="w-3.5 h-3.5" />
              {wmoInfo.badgeText}
            </span>
            <span className="text-xs text-slate-400 dark:text-slate-500 font-mono">
              Updated {fetchedAt.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}
            </span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            {city.name}
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-0.5 font-medium">
            {[city.admin1, city.country].filter(Boolean).join(', ')}
          </p>
        </div>

        {/* Temperature & High/Low */}
        <div className="flex items-end gap-5">
          <div className="flex items-baseline gap-1">
            <span className="text-6xl sm:text-7xl font-black text-slate-900 dark:text-white tracking-tight">
              {formatTemp(current.temp, unitSystem)}
            </span>
            <span className="text-2xl font-bold text-slate-400 dark:text-slate-500">
              {unitSystem === 'imperial' ? '°F' : '°C'}
            </span>
          </div>

          <div className="flex flex-col text-sm border-l border-slate-200 dark:border-slate-800 pl-4 py-1">
            <span className="text-slate-500 dark:text-slate-400 font-medium">
              Feels like <span className="text-slate-800 dark:text-slate-200 font-bold">{formatTemp(current.apparentTemp, unitSystem)}</span>
            </span>
            <div className="flex items-center gap-3 mt-1 text-xs">
              <span className="text-emerald-600 dark:text-emerald-400 font-semibold flex items-center">
                <ArrowUp className="w-3 h-3 mr-0.5" /> {formatTemp(today.tempMax, unitSystem)}
              </span>
              <span className="text-sky-600 dark:text-sky-400 font-semibold flex items-center">
                <ArrowDown className="w-3 h-3 mr-0.5" /> {formatTemp(today.tempMin, unitSystem)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Weather Metrics Grid */}
      <div className="relative z-10 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5 mt-6">
        {/* Humidity */}
        <div className="bg-white/70 dark:bg-slate-800/60 backdrop-blur-md rounded-2xl p-4 border border-slate-200/60 dark:border-slate-700/50 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400 dark:text-slate-500 text-xs font-semibold">
            <span>Humidity</span>
            <Droplets className="w-4 h-4 text-sky-500" />
          </div>
          <div className="mt-2">
            <div className="text-xl font-bold text-slate-800 dark:text-slate-100">
              {current.humidity}%
            </div>
            <div className="w-full bg-slate-200 dark:bg-slate-700 h-1.5 rounded-full mt-2 overflow-hidden">
              <div
                className="bg-sky-500 h-full rounded-full transition-all duration-500"
                style={{ width: `${Math.min(100, current.humidity)}%` }}
              />
            </div>
          </div>
        </div>

        {/* Wind */}
        <div className="bg-white/70 dark:bg-slate-800/60 backdrop-blur-md rounded-2xl p-4 border border-slate-200/60 dark:border-slate-700/50 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400 dark:text-slate-500 text-xs font-semibold">
            <span>Wind</span>
            <Wind className="w-4 h-4 text-teal-500" />
          </div>
          <div className="mt-2">
            <div className="text-xl font-bold text-slate-800 dark:text-slate-100">
              {formatSpeed(current.windSpeed, unitSystem)}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-1">
              <Compass
                className="w-3.5 h-3.5 text-teal-500 transition-transform duration-500"
                style={{ transform: `rotate(${current.windDirection}deg)` }}
              />
              <span>{getWindDirection(current.windDirection)} ({current.windDirection}°)</span>
            </div>
          </div>
        </div>

        {/* UV Index */}
        <div className="bg-white/70 dark:bg-slate-800/60 backdrop-blur-md rounded-2xl p-4 border border-slate-200/60 dark:border-slate-700/50 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400 dark:text-slate-500 text-xs font-semibold">
            <span>UV Index</span>
            <Sun className="w-4 h-4 text-amber-500" />
          </div>
          <div className="mt-2">
            <div className="text-xl font-bold text-slate-800 dark:text-slate-100 flex items-baseline gap-1.5">
              <span>{current.uvIndex}</span>
              <span className={`text-xs font-semibold ${uvInfo.color}`}>
                {uvInfo.text}
              </span>
            </div>
            <div className="w-full bg-slate-200 dark:bg-slate-700 h-1.5 rounded-full mt-2 overflow-hidden">
              <div
                className="bg-gradient-to-r from-emerald-500 via-amber-500 to-red-500 h-full rounded-full transition-all duration-500"
                style={{ width: `${Math.min(100, (current.uvIndex / 11) * 100)}%` }}
              />
            </div>
          </div>
        </div>

        {/* Precipitation */}
        <div className="bg-white/70 dark:bg-slate-800/60 backdrop-blur-md rounded-2xl p-4 border border-slate-200/60 dark:border-slate-700/50 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400 dark:text-slate-500 text-xs font-semibold">
            <span>Precipitation</span>
            <CloudRain className="w-4 h-4 text-blue-500" />
          </div>
          <div className="mt-2">
            <div className="text-xl font-bold text-slate-800 dark:text-slate-100">
              {current.precipitation} <span className="text-xs font-normal text-slate-500">mm</span>
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Rain: {current.rain}mm | Snow: {current.snowfall}cm
            </div>
          </div>
        </div>

        {/* Cloud Cover */}
        <div className="bg-white/70 dark:bg-slate-800/60 backdrop-blur-md rounded-2xl p-4 border border-slate-200/60 dark:border-slate-700/50 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400 dark:text-slate-500 text-xs font-semibold">
            <span>Cloud Cover</span>
            <Cloud className="w-4 h-4 text-slate-500" />
          </div>
          <div className="mt-2">
            <div className="text-xl font-bold text-slate-800 dark:text-slate-100">
              {current.cloudCover}%
            </div>
            <div className="w-full bg-slate-200 dark:bg-slate-700 h-1.5 rounded-full mt-2 overflow-hidden">
              <div
                className="bg-slate-500 h-full rounded-full transition-all duration-500"
                style={{ width: `${Math.min(100, current.cloudCover)}%` }}
              />
            </div>
          </div>
        </div>

        {/* Pressure */}
        <div className="bg-white/70 dark:bg-slate-800/60 backdrop-blur-md rounded-2xl p-4 border border-slate-200/60 dark:border-slate-700/50 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400 dark:text-slate-500 text-xs font-semibold">
            <span>Air Pressure</span>
            <Gauge className="w-4 h-4 text-purple-500" />
          </div>
          <div className="mt-2">
            <div className="text-xl font-bold text-slate-800 dark:text-slate-100">
              {Math.round(current.pressure)} <span className="text-xs font-normal text-slate-500">hPa</span>
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {current.pressure >= 1013 ? 'Normal/High' : 'Low Pressure'}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
