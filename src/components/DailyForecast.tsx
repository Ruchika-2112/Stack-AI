import React, { useState } from 'react';
import {
  CalendarDays,
  ChevronDown,
  ChevronUp,
  Sun,
  Sunrise,
  Sunset,
  Umbrella,
  Wind,
  BarChart3,
  ListFilter
} from 'lucide-react';
import { DailyWeather, UnitSystem } from '../types/weather';
import { WeatherIcon } from './WeatherIcon';
import { getWMOInfo, formatTemp, formatSpeed, getUVDescription } from '../utils/wmoCodes';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid
} from 'recharts';

interface DailyForecastProps {
  dailyList: DailyWeather[];
  unitSystem: UnitSystem;
}

export const DailyForecast: React.FC<DailyForecastProps> = ({
  dailyList,
  unitSystem
}) => {
  const [expandedDate, setExpandedDate] = useState<string | null>(dailyList[0]?.date || null);
  const [viewMode, setViewMode] = useState<'list' | 'chart'>('list');

  if (!dailyList || dailyList.length === 0) return null;

  // Global min/max temps across the 7 days for temperature bar ratio calculation
  const allMaxs = dailyList.map(d => d.tempMax);
  const allMins = dailyList.map(d => d.tempMin);
  const weekMaxTemp = Math.max(...allMaxs);
  const weekMinTemp = Math.min(...allMins);
  const range = Math.max(1, weekMaxTemp - weekMinTemp);

  // Prepare chart data
  const chartData = dailyList.map(d => ({
    day: d.dayName,
    maxTemp: unitSystem === 'imperial' ? Math.round((d.tempMax * 9) / 5 + 32) : Math.round(d.tempMax),
    minTemp: unitSystem === 'imperial' ? Math.round((d.tempMin * 9) / 5 + 32) : Math.round(d.tempMin),
    rainProb: d.precipProb,
    weather: d.weatherDescription
  }));

  const tempUnit = unitSystem === 'imperial' ? '°F' : '°C';

  return (
    <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xl p-6 sm:p-7 mb-8 transition-all">
      {/* Header with View Switcher */}
      <div className="flex items-center justify-between mb-5 pb-3 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400">
            <CalendarDays className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              7-Day Forecast
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Weekly Weather Outlook & Daily Details
            </p>
          </div>
        </div>

        <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
          <button
            onClick={() => setViewMode('list')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              viewMode === 'list'
                ? 'bg-white dark:bg-slate-700 text-amber-600 dark:text-amber-300 shadow-xs'
                : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <ListFilter className="w-3.5 h-3.5" />
            <span>List</span>
          </button>
          <button
            onClick={() => setViewMode('chart')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              viewMode === 'chart'
                ? 'bg-white dark:bg-slate-700 text-amber-600 dark:text-amber-300 shadow-xs'
                : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5" />
            <span>Chart</span>
          </button>
        </div>
      </div>

      {/* View 1: Detailed List */}
      {viewMode === 'list' ? (
        <div className="space-y-3">
          {dailyList.map((day) => {
            const wmo = getWMOInfo(day.weatherCode, true);
            const isExpanded = expandedDate === day.date;

            // Bar fill calculation
            const leftOffsetPercent = Math.max(0, ((day.tempMin - weekMinTemp) / range) * 100);
            const barWidthPercent = Math.max(10, ((day.tempMax - day.tempMin) / range) * 100);

            const uv = getUVDescription(day.uvIndexMax);

            return (
              <div
                key={day.date}
                className={`rounded-2xl border transition-all duration-200 overflow-hidden ${
                  isExpanded
                    ? 'bg-slate-50/90 dark:bg-slate-800/80 border-sky-300 dark:border-sky-700/80 shadow-md ring-1 ring-sky-500/20'
                    : 'bg-slate-50/40 dark:bg-slate-800/30 border-slate-200/60 dark:border-slate-800 hover:bg-slate-100/60 dark:hover:bg-slate-800/60'
                }`}
              >
                {/* Main Row */}
                <button
                  onClick={() => setExpandedDate(isExpanded ? null : day.date)}
                  className="w-full text-left p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 cursor-pointer"
                >
                  {/* Left: Date & Condition */}
                  <div className="flex items-center gap-3.5 min-w-[200px]">
                    <div className="p-2.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 shadow-2xs text-slate-700 dark:text-slate-200">
                      <WeatherIcon iconName={wmo.iconName} className="w-6 h-6" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900 dark:text-white text-base">
                          {day.dayName}
                        </span>
                        <span className="text-xs font-mono text-slate-400">
                          {new Date(day.date + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                        </span>
                      </div>
                      <span className="text-xs text-slate-500 dark:text-slate-400 block font-medium mt-0.5">
                        {day.weatherDescription}
                      </span>
                    </div>
                  </div>

                  {/* Middle: Rain & Wind Info */}
                  <div className="flex items-center gap-4 text-xs font-medium text-slate-600 dark:text-slate-300">
                    {day.precipProb > 10 ? (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-sky-100/80 dark:bg-sky-950/80 text-sky-700 dark:text-sky-300 font-semibold">
                        <Umbrella className="w-3.5 h-3.5" />
                        {day.precipProb}% ({day.precipSum}mm)
                      </span>
                    ) : (
                      <span className="text-slate-400 dark:text-slate-500 flex items-center gap-1">
                        <Umbrella className="w-3.5 h-3.5" />
                        Dry
                      </span>
                    )}

                    <span className="hidden md:flex items-center gap-1 text-slate-500">
                      <Wind className="w-3.5 h-3.5" />
                      {formatSpeed(day.windSpeedMax, unitSystem)}
                    </span>
                  </div>

                  {/* Right: Min - Max Temperature Bar Visualizer */}
                  <div className="flex items-center gap-3 min-w-[180px] justify-end">
                    <span className="text-xs font-semibold text-sky-600 dark:text-sky-400 w-10 text-right">
                      {formatTemp(day.tempMin, unitSystem)}
                    </span>

                    {/* Bar Visualizer */}
                    <div className="relative w-24 sm:w-28 h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                      <div
                        className="absolute h-full rounded-full bg-gradient-to-r from-sky-400 via-amber-400 to-orange-500"
                        style={{
                          left: `${leftOffsetPercent}%`,
                          width: `${barWidthPercent}%`
                        }}
                      />
                    </div>

                    <span className="text-xs font-bold text-slate-900 dark:text-white w-10 text-left">
                      {formatTemp(day.tempMax, unitSystem)}
                    </span>

                    <div className="ml-1 text-slate-400">
                      {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </div>
                  </div>
                </button>

                {/* Expanded Drawer Details */}
                {isExpanded && (
                  <div className="px-5 pb-5 pt-2 border-t border-slate-200/60 dark:border-slate-700/60 bg-white/60 dark:bg-slate-900/60">
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4 text-xs">
                      <div className="p-3 rounded-xl bg-slate-100/70 dark:bg-slate-800/60 flex items-center gap-2">
                        <Sunrise className="w-4 h-4 text-amber-500" />
                        <div>
                          <span className="text-slate-400 block text-[10px]">Sunrise</span>
                          <span className="font-bold text-slate-800 dark:text-slate-200">{day.sunrise}</span>
                        </div>
                      </div>

                      <div className="p-3 rounded-xl bg-slate-100/70 dark:bg-slate-800/60 flex items-center gap-2">
                        <Sunset className="w-4 h-4 text-orange-500" />
                        <div>
                          <span className="text-slate-400 block text-[10px]">Sunset</span>
                          <span className="font-bold text-slate-800 dark:text-slate-200">{day.sunset}</span>
                        </div>
                      </div>

                      <div className="p-3 rounded-xl bg-slate-100/70 dark:bg-slate-800/60 flex items-center gap-2">
                        <Sun className="w-4 h-4 text-yellow-500" />
                        <div>
                          <span className="text-slate-400 block text-[10px]">Max UV Index</span>
                          <span className={`font-bold ${uv.color}`}>{day.uvIndexMax} ({uv.text})</span>
                        </div>
                      </div>

                      <div className="p-3 rounded-xl bg-slate-100/70 dark:bg-slate-800/60 flex items-center gap-2">
                        <Wind className="w-4 h-4 text-teal-500" />
                        <div>
                          <span className="text-slate-400 block text-[10px]">Max Wind Gusts</span>
                          <span className="font-bold text-slate-800 dark:text-slate-200">{formatSpeed(day.windSpeedMax, unitSystem)}</span>
                        </div>
                      </div>
                    </div>

                    {/* Hourly timeline for this expanded day */}
                    {day.hourlyList && day.hourlyList.length > 0 && (
                      <div>
                        <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 block mb-2">
                          Day Breakdown Highlights:
                        </span>
                        <div className="flex gap-2 overflow-x-auto pb-1">
                          {day.hourlyList.filter((_, i) => i % 3 === 0).map((h, hIdx) => {
                            const hWmo = getWMOInfo(h.weatherCode, h.isDay);
                            return (
                              <div
                                key={hIdx}
                                className="flex-shrink-0 px-3 py-2 rounded-xl bg-slate-100/80 dark:bg-slate-800/80 border border-slate-200/50 dark:border-slate-700/50 text-center text-xs min-w-[70px]"
                              >
                                <span className="text-[10px] text-slate-400 block font-medium">{h.displayTime}</span>
                                <div className="my-1 flex justify-center text-slate-700 dark:text-slate-200">
                                  <WeatherIcon iconName={hWmo.iconName} className="w-4 h-4" />
                                </div>
                                <span className="font-bold text-slate-800 dark:text-slate-100 block">{formatTemp(h.temp, unitSystem)}</span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        /* View 2: Recharts Weekly Temperature Comparison */
        <div className="h-72 sm:h-80 w-full pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" opacity={0.15} />
              <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
              <Tooltip
                content={({ active, payload, label }) => {
                  if (active && payload && payload.length) {
                    const data = payload[0].payload;
                    return (
                      <div className="bg-slate-900 text-white text-xs p-3 rounded-xl shadow-xl border border-slate-700">
                        <div className="font-bold text-amber-400 border-b border-slate-800 pb-1 mb-1.5">
                          {label} ({data.weather})
                        </div>
                        <div className="space-y-1">
                          <p>Max Temp: <span className="font-bold text-amber-400">{data.maxTemp}{tempUnit}</span></p>
                          <p>Min Temp: <span className="font-bold text-sky-400">{data.minTemp}{tempUnit}</span></p>
                          <p>Rain Chance: <span className="font-bold text-blue-400">{data.rainProb}%</span></p>
                        </div>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Legend wrapperStyle={{ fontSize: '12px' }} />
              <Bar dataKey="maxTemp" name={`High (${tempUnit})`} fill="#f59e0b" radius={[6, 6, 0, 0]} />
              <Bar dataKey="minTemp" name={`Low (${tempUnit})`} fill="#0284c7" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
};
