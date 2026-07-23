import React, { useState } from 'react';
import { Clock, LayoutGrid, LineChart, Umbrella, Wind } from 'lucide-react';
import { HourlyWeather, UnitSystem } from '../types/weather';
import { WeatherIcon } from './WeatherIcon';
import { getWMOInfo, formatTemp, formatSpeed } from '../utils/wmoCodes';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid
} from 'recharts';

interface HourlyForecastProps {
  hourlyList: HourlyWeather[];
  unitSystem: UnitSystem;
}

export const HourlyForecast: React.FC<HourlyForecastProps> = ({
  hourlyList,
  unitSystem
}) => {
  const [viewMode, setViewMode] = useState<'scroll' | 'chart'>('scroll');

  if (!hourlyList || hourlyList.length === 0) return null;

  // Format data for Recharts
  const chartData = hourlyList.map((h) => ({
    time: h.displayTime,
    temp: unitSystem === 'imperial' ? Math.round((h.temp * 9) / 5 + 32) : Math.round(h.temp),
    precipProb: h.precipProb,
    humidity: h.humidity,
    windSpeed: unitSystem === 'imperial' ? Math.round(h.windSpeed * 0.621371) : Math.round(h.windSpeed)
  }));

  const tempUnit = unitSystem === 'imperial' ? '°F' : '°C';
  const speedUnit = unitSystem === 'imperial' ? 'mph' : 'km/h';

  return (
    <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xl p-6 sm:p-7 mb-8 transition-all">
      {/* Header with View Toggle */}
      <div className="flex items-center justify-between mb-5 pb-3 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-sky-50 dark:bg-sky-950/60 text-sky-600 dark:text-sky-400">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              Hourly Forecast
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Next 24 Hours Breakdown
            </p>
          </div>
        </div>

        {/* View Mode Switcher */}
        <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
          <button
            onClick={() => setViewMode('scroll')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              viewMode === 'scroll'
                ? 'bg-white dark:bg-slate-700 text-sky-600 dark:text-sky-300 shadow-xs'
                : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            <span>Cards</span>
          </button>
          <button
            onClick={() => setViewMode('chart')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              viewMode === 'chart'
                ? 'bg-white dark:bg-slate-700 text-sky-600 dark:text-sky-300 shadow-xs'
                : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <LineChart className="w-3.5 h-3.5" />
            <span>Graph</span>
          </button>
        </div>
      </div>

      {/* View 1: Horizontal Scrollable Cards */}
      {viewMode === 'scroll' ? (
        <div className="flex gap-3 overflow-x-auto pb-4 pt-1 snap-x scrollbar-thin scrollbar-thumb-slate-200 dark:scrollbar-thumb-slate-800">
          {hourlyList.map((hour, idx) => {
            const wmo = getWMOInfo(hour.weatherCode, hour.isDay);
            const isNow = idx === 0;

            return (
              <div
                key={hour.time || idx}
                className={`flex-shrink-0 w-28 p-4 rounded-2xl snap-start flex flex-col items-center justify-between transition-all duration-200 border cursor-default ${
                  isNow
                    ? 'bg-gradient-to-b from-sky-500/15 to-blue-500/5 border-sky-500/40 shadow-md ring-1 ring-sky-500/20'
                    : 'bg-slate-50/80 dark:bg-slate-800/40 border-slate-200/60 dark:border-slate-800 hover:border-sky-300 dark:hover:border-sky-700 hover:bg-slate-100/80 dark:hover:bg-slate-800/80'
                }`}
              >
                <span className={`text-xs font-semibold ${isNow ? 'text-sky-600 dark:text-sky-400 font-bold' : 'text-slate-500 dark:text-slate-400'}`}>
                  {hour.displayTime}
                </span>

                <div className="my-3 text-slate-700 dark:text-slate-200">
                  <WeatherIcon iconName={wmo.iconName} className="w-8 h-8" />
                </div>

                <div className="text-lg font-bold text-slate-900 dark:text-white">
                  {formatTemp(hour.temp, unitSystem)}
                </div>

                {/* Rain Probability Badge if > 0 */}
                <div className="mt-2.5 w-full flex items-center justify-center gap-1 text-[11px] font-medium">
                  {hour.precipProb > 5 ? (
                    <span className="inline-flex items-center gap-1 text-sky-600 dark:text-sky-400 font-semibold bg-sky-100 dark:bg-sky-950/80 px-2 py-0.5 rounded-full">
                      <Umbrella className="w-3 h-3" />
                      {hour.precipProb}%
                    </span>
                  ) : (
                    <span className="text-slate-400 dark:text-slate-500 flex items-center gap-1">
                      <Wind className="w-3 h-3" />
                      {formatSpeed(hour.windSpeed, unitSystem)}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* View 2: Recharts Temperature & Rain Curve */
        <div className="h-64 sm:h-72 w-full pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="tempGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0284c7" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#0284c7" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" opacity={0.15} />
              <XAxis dataKey="time" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} domain={['dataMin - 3', 'dataMax + 3']} />
              <Tooltip
                content={({ active, payload, label }) => {
                  if (active && payload && payload.length) {
                    const data = payload[0].payload;
                    return (
                      <div className="bg-slate-900 text-white text-xs p-3 rounded-xl shadow-xl border border-slate-700">
                        <div className="font-bold text-sky-300 border-b border-slate-800 pb-1 mb-1.5">
                          {label}
                        </div>
                        <div className="space-y-1">
                          <p>Temperature: <span className="font-bold">{data.temp}{tempUnit}</span></p>
                          <p>Rain Likelihood: <span className="font-bold text-sky-400">{data.precipProb}%</span></p>
                          <p>Wind: <span className="font-bold">{data.windSpeed} {speedUnit}</span></p>
                        </div>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Area
                type="monotone"
                dataKey="temp"
                stroke="#0284c7"
                strokeWidth={3}
                fillOpacity={1}
                fill="url(#tempGradient)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
};
