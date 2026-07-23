import React from 'react';
import { CloudSun, Star, RefreshCw, Moon, Sun, Globe } from 'lucide-react';
import { UnitSystem, GeoLocation } from '../types/weather';

interface HeaderProps {
  unitSystem: UnitSystem;
  onToggleUnit: (unit: UnitSystem) => void;
  favoritesCount: number;
  onOpenFavorites: () => void;
  onRefresh: () => void;
  isRefreshing: boolean;
  darkTheme: boolean;
  onToggleDarkTheme: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  unitSystem,
  onToggleUnit,
  favoritesCount,
  onOpenFavorites,
  onRefresh,
  isRefreshing,
  darkTheme,
  onToggleDarkTheme
}) => {
  return (
    <header className="w-full max-w-6xl mx-auto pt-6 pb-4 px-4 sm:px-6 flex items-center justify-between">
      {/* Brand Logo & Name */}
      <div className="flex items-center gap-3">
        <div className="p-2.5 rounded-2xl bg-gradient-to-tr from-sky-500 via-blue-600 to-indigo-600 text-white shadow-lg shadow-sky-500/20">
          <CloudSun className="w-7 h-7" />
        </div>
        <div>
          <span className="font-black text-xl sm:text-2xl text-slate-900 dark:text-white tracking-tight block">
            Aether<span className="text-sky-500">Weather</span>
          </span>
          <span className="text-[11px] font-medium text-slate-400 block -mt-1">
            Open-Meteo & AI Trip Planner
          </span>
        </div>
      </div>

      {/* Control Buttons */}
      <div className="flex items-center gap-2">
        {/* Refresh Data */}
        <button
          onClick={onRefresh}
          disabled={isRefreshing}
          title="Refresh current weather data"
          className="p-2.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:text-sky-600 dark:hover:text-sky-400 hover:border-sky-300 transition-all cursor-pointer shadow-xs"
        >
          <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin text-sky-500' : ''}`} />
        </button>

        {/* Favorites Modal Trigger */}
        <button
          onClick={onOpenFavorites}
          title="View saved favorite cities"
          className="relative p-2.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:text-amber-500 dark:hover:text-amber-400 hover:border-amber-300 transition-all cursor-pointer shadow-xs flex items-center gap-1.5"
        >
          <Star className="w-4 h-4 text-amber-500 fill-amber-500/20" />
          <span className="text-xs font-bold text-slate-800 dark:text-slate-200 hidden sm:inline">Favorites</span>
          {favoritesCount > 0 && (
            <span className="bg-amber-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">
              {favoritesCount}
            </span>
          )}
        </button>

        {/* Dark Mode Switcher */}
        <button
          onClick={onToggleDarkTheme}
          title={darkTheme ? "Switch to light theme" : "Switch to dark theme"}
          className="p-2.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:text-sky-600 dark:hover:text-sky-400 transition-all cursor-pointer shadow-xs"
        >
          {darkTheme ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-700" />}
        </button>

        {/* Metric / Imperial Segmented Toggle */}
        <div className="flex items-center bg-slate-200/80 dark:bg-slate-800/80 p-1 rounded-2xl border border-slate-300/50 dark:border-slate-700/50 ml-1">
          <button
            onClick={() => onToggleUnit('metric')}
            className={`px-2.5 py-1 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
              unitSystem === 'metric'
                ? 'bg-sky-500 text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            °C
          </button>
          <button
            onClick={() => onToggleUnit('imperial')}
            className={`px-2.5 py-1 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
              unitSystem === 'imperial'
                ? 'bg-sky-500 text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            °F
          </button>
        </div>
      </div>
    </header>
  );
};
