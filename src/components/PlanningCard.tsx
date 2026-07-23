import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  Shirt,
  Activity,
  Car,
  CalendarCheck,
  HeartPulse,
  RefreshCw,
  Check,
  Copy,
  Zap,
  Info
} from 'lucide-react';
import { WeatherData, UnitSystem, PlanningRecommendation } from '../types/weather';
import { fetchPlanningRecommendations } from '../services/openMeteoApi';

interface PlanningCardProps {
  weatherData: WeatherData;
  unitSystem: UnitSystem;
}

export const PlanningCard: React.FC<PlanningCardProps> = ({
  weatherData,
  unitSystem
}) => {
  const [recommendation, setRecommendation] = useState<PlanningRecommendation | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'all' | 'outfit' | 'activities' | 'travel' | 'strategy'>('all');

  const loadRecommendations = async () => {
    setLoading(true);
    try {
      const rec = await fetchPlanningRecommendations(
        weatherData.city.name,
        weatherData.city.country,
        weatherData.current,
        weatherData.daily,
        unitSystem
      );
      setRecommendation(rec);
    } catch (err) {
      console.error("Failed to load planning advice:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRecommendations();
  }, [weatherData.city.name, weatherData.unitSystem]);

  const copyToClipboard = () => {
    if (!recommendation) return;
    const text = `🌤️ Weather Planning Advice for ${weatherData.city.name}:
👕 Outfit: ${recommendation.outfit}
🚴 Activities: ${recommendation.activities}
🚗 Travel: ${recommendation.travel}
📅 7-Day Strategy: ${recommendation.weekStrategy}
🌿 Health & Comfort: ${recommendation.healthNotice}`;

    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-gradient-to-br from-indigo-900/10 via-purple-900/5 to-sky-900/10 dark:from-indigo-950/40 dark:to-sky-950/40 bg-white dark:bg-slate-900 rounded-3xl border border-indigo-200/80 dark:border-indigo-900/50 shadow-xl p-6 sm:p-8 mb-8 transition-all">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-indigo-100 dark:border-indigo-900/50">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-gradient-to-tr from-indigo-500 to-sky-500 text-white shadow-md shadow-indigo-500/20">
            <Sparkles className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                Planning Recommendations
              </h2>
              {recommendation?.source === 'gemini-ai' && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-indigo-100 dark:bg-indigo-950/80 text-indigo-700 dark:text-indigo-300 border border-indigo-300/60 dark:border-indigo-800/80">
                  <Zap className="w-3 h-3 fill-indigo-500 text-indigo-500" />
                  Gemini AI
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 font-medium">
              Smart attire, travel, and activity suggestions for {weatherData.city.name}
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button
            onClick={copyToClipboard}
            disabled={!recommendation}
            title="Copy recommendations to clipboard"
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700/80 transition-all cursor-pointer shadow-2xs"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4 text-slate-500" />}
            <span>{copied ? 'Copied' : 'Share'}</span>
          </button>

          <button
            onClick={loadRecommendations}
            disabled={loading}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-indigo-600 to-sky-600 hover:from-indigo-500 hover:to-sky-500 transition-all shadow-md shadow-indigo-500/20 disabled:opacity-50 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>{loading ? 'Analyzing...' : 'Refresh AI'}</span>
          </button>
        </div>
      </div>

      {/* Main Recommendations Grid */}
      {loading ? (
        <div className="py-12 text-center flex flex-col items-center justify-center gap-3 text-slate-500">
          <div className="p-4 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 animate-bounce">
            <Sparkles className="w-8 h-8" />
          </div>
          <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
            Analyzing meteorology patterns and generating recommendations...
          </p>
          <p className="text-xs text-slate-400 max-w-sm">
            Cross-referencing temperature, precipitation probability, wind speed, and UV index.
          </p>
        </div>
      ) : recommendation ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {/* Card 1: Outfit & Apparel */}
          <div className="p-5 rounded-2xl bg-white/80 dark:bg-slate-800/60 backdrop-blur-md border border-indigo-100 dark:border-indigo-950 shadow-xs flex flex-col justify-between group hover:border-indigo-300 dark:hover:border-indigo-700 transition-all">
            <div>
              <div className="flex items-center gap-2.5 mb-3">
                <div className="p-2.5 rounded-xl bg-amber-100 dark:bg-amber-950/80 text-amber-600 dark:text-amber-300 font-bold">
                  <Shirt className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-slate-900 dark:text-white text-base">
                  What to Wear
                </h3>
              </div>
              <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed">
                {recommendation.outfit}
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-700/60 flex items-center justify-between text-[11px] text-slate-400 font-medium">
              <span>Attire & Outerwear</span>
              <span className="text-amber-500 font-semibold">Clothing</span>
            </div>
          </div>

          {/* Card 2: Outdoor Activities */}
          <div className="p-5 rounded-2xl bg-white/80 dark:bg-slate-800/60 backdrop-blur-md border border-indigo-100 dark:border-indigo-950 shadow-xs flex flex-col justify-between group hover:border-indigo-300 dark:hover:border-indigo-700 transition-all">
            <div>
              <div className="flex items-center gap-2.5 mb-3">
                <div className="p-2.5 rounded-xl bg-emerald-100 dark:bg-emerald-950/80 text-emerald-600 dark:text-emerald-300 font-bold">
                  <Activity className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-slate-900 dark:text-white text-base">
                  Activities & Workouts
                </h3>
              </div>
              <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed">
                {recommendation.activities}
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-700/60 flex items-center justify-between text-[11px] text-slate-400 font-medium">
              <span>Exercise & Leisure</span>
              <span className="text-emerald-500 font-semibold">Outings</span>
            </div>
          </div>

          {/* Card 3: Commute & Travel */}
          <div className="p-5 rounded-2xl bg-white/80 dark:bg-slate-800/60 backdrop-blur-md border border-indigo-100 dark:border-indigo-950 shadow-xs flex flex-col justify-between group hover:border-indigo-300 dark:hover:border-indigo-700 transition-all">
            <div>
              <div className="flex items-center gap-2.5 mb-3">
                <div className="p-2.5 rounded-xl bg-blue-100 dark:bg-blue-950/80 text-blue-600 dark:text-blue-300 font-bold">
                  <Car className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-slate-900 dark:text-white text-base">
                  Commute & Travel
                </h3>
              </div>
              <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed">
                {recommendation.travel}
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-700/60 flex items-center justify-between text-[11px] text-slate-400 font-medium">
              <span>Road & Transit Safety</span>
              <span className="text-blue-500 font-semibold">Transit</span>
            </div>
          </div>

          {/* Card 4: 7-Day Strategy */}
          <div className="p-5 rounded-2xl bg-white/80 dark:bg-slate-800/60 backdrop-blur-md border border-indigo-100 dark:border-indigo-950 shadow-xs flex flex-col justify-between group hover:border-indigo-300 dark:hover:border-indigo-700 transition-all md:col-span-2 lg:col-span-2">
            <div>
              <div className="flex items-center gap-2.5 mb-3">
                <div className="p-2.5 rounded-xl bg-purple-100 dark:bg-purple-950/80 text-purple-600 dark:text-purple-300 font-bold">
                  <CalendarCheck className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-slate-900 dark:text-white text-base">
                  Weekly Plan & Strategy
                </h3>
              </div>
              <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed">
                {recommendation.weekStrategy}
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-700/60 flex items-center justify-between text-[11px] text-slate-400 font-medium">
              <span>7-Day Event Timing</span>
              <span className="text-purple-500 font-semibold">Strategy</span>
            </div>
          </div>

          {/* Card 5: Health & Comfort */}
          <div className="p-5 rounded-2xl bg-white/80 dark:bg-slate-800/60 backdrop-blur-md border border-indigo-100 dark:border-indigo-950 shadow-xs flex flex-col justify-between group hover:border-indigo-300 dark:hover:border-indigo-700 transition-all">
            <div>
              <div className="flex items-center gap-2.5 mb-3">
                <div className="p-2.5 rounded-xl bg-rose-100 dark:bg-rose-950/80 text-rose-600 dark:text-rose-300 font-bold">
                  <HeartPulse className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-slate-900 dark:text-white text-base">
                  Health & UV Safety
                </h3>
              </div>
              <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed">
                {recommendation.healthNotice}
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-700/60 flex items-center justify-between text-[11px] text-slate-400 font-medium">
              <span>UV & Hydration</span>
              <span className="text-rose-500 font-semibold">Comfort</span>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
};
