import { UnitSystem } from '../types/weather';

export interface WeatherConditionInfo {
  description: string;
  iconName: string; // Used to map Lucide icon component
  bgGradient: string;
  accentColor: string;
  badgeBg: string;
  badgeText: string;
  cardGlow: string;
}

export function getWMOInfo(code: number, isDay: boolean = true): WeatherConditionInfo {
  switch (code) {
    case 0:
      return isDay
        ? {
            description: "Clear Sky",
            iconName: "Sun",
            bgGradient: "from-amber-500/10 via-orange-500/5 to-yellow-500/10",
            accentColor: "text-amber-500",
            badgeBg: "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30",
            cardGlow: "shadow-amber-500/10",
            badgeText: "Sunny"
          }
        : {
            description: "Clear Night",
            iconName: "Moon",
            bgGradient: "from-indigo-950/20 via-slate-900/10 to-blue-950/20",
            accentColor: "text-indigo-400",
            badgeBg: "bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border-indigo-500/30",
            cardGlow: "shadow-indigo-500/10",
            badgeText: "Clear"
          };

    case 1:
      return {
        description: "Mainly Clear",
        iconName: isDay ? "SunMedium" : "MoonStar",
        bgGradient: "from-amber-500/10 via-sky-500/5 to-blue-500/10",
        accentColor: "text-sky-500",
        badgeBg: "bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-500/30",
        cardGlow: "shadow-sky-500/10",
        badgeText: "Fair"
      };

    case 2:
      return {
        description: "Partly Cloudy",
        iconName: isDay ? "CloudSun" : "CloudMoon",
        bgGradient: "from-sky-500/10 via-blue-500/5 to-slate-500/10",
        accentColor: "text-sky-500",
        badgeBg: "bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-500/30",
        cardGlow: "shadow-sky-500/10",
        badgeText: "Partly Cloudy"
      };

    case 3:
      return {
        description: "Overcast",
        iconName: "Cloud",
        bgGradient: "from-slate-600/15 via-slate-500/10 to-gray-600/15",
        accentColor: "text-slate-400",
        badgeBg: "bg-slate-500/15 text-slate-700 dark:text-slate-300 border-slate-500/30",
        cardGlow: "shadow-slate-500/10",
        badgeText: "Overcast"
      };

    case 45:
    case 48:
      return {
        description: code === 48 ? "Depositing Rime Fog" : "Foggy",
        iconName: "CloudFog",
        bgGradient: "from-slate-500/15 via-zinc-500/10 to-stone-500/15",
        accentColor: "text-zinc-400",
        badgeBg: "bg-zinc-500/15 text-zinc-700 dark:text-zinc-300 border-zinc-500/30",
        cardGlow: "shadow-zinc-500/10",
        badgeText: "Foggy"
      };

    case 51:
    case 53:
    case 55:
      return {
        description: code === 51 ? "Light Drizzle" : code === 53 ? "Moderate Drizzle" : "Dense Drizzle",
        iconName: "CloudDrizzle",
        bgGradient: "from-cyan-500/15 via-blue-500/10 to-sky-500/15",
        accentColor: "text-cyan-500",
        badgeBg: "bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border-cyan-500/30",
        cardGlow: "shadow-cyan-500/10",
        badgeText: "Drizzle"
      };

    case 56:
    case 57:
      return {
        description: "Freezing Drizzle",
        iconName: "Snowflake",
        bgGradient: "from-teal-500/15 via-cyan-500/10 to-blue-500/15",
        accentColor: "text-teal-400",
        badgeBg: "bg-teal-500/15 text-teal-700 dark:text-teal-300 border-teal-500/30",
        cardGlow: "shadow-teal-500/10",
        badgeText: "Freezing Drizzle"
      };

    case 61:
      return {
        description: "Slight Rain",
        iconName: "CloudRain",
        bgGradient: "from-blue-600/15 via-sky-600/10 to-cyan-600/15",
        accentColor: "text-blue-500",
        badgeBg: "bg-blue-500/15 text-blue-700 dark:text-blue-300 border-blue-500/30",
        cardGlow: "shadow-blue-500/10",
        badgeText: "Light Rain"
      };

    case 63:
      return {
        description: "Moderate Rain",
        iconName: "CloudRain",
        bgGradient: "from-blue-700/20 via-indigo-600/15 to-sky-700/20",
        accentColor: "text-blue-600",
        badgeBg: "bg-blue-600/20 text-blue-800 dark:text-blue-200 border-blue-600/30",
        cardGlow: "shadow-blue-600/10",
        badgeText: "Rainy"
      };

    case 65:
      return {
        description: "Heavy Rain",
        iconName: "CloudRainWind",
        bgGradient: "from-blue-800/25 via-indigo-800/20 to-slate-800/25",
        accentColor: "text-blue-500",
        badgeBg: "bg-blue-700/25 text-blue-900 dark:text-blue-100 border-blue-700/40",
        cardGlow: "shadow-blue-700/15",
        badgeText: "Heavy Rain"
      };

    case 66:
    case 67:
      return {
        description: "Freezing Rain",
        iconName: "CloudHail",
        bgGradient: "from-cyan-700/20 via-teal-700/15 to-blue-700/20",
        accentColor: "text-cyan-400",
        badgeBg: "bg-cyan-600/20 text-cyan-800 dark:text-cyan-200 border-cyan-600/30",
        cardGlow: "shadow-cyan-600/10",
        badgeText: "Freezing Rain"
      };

    case 71:
    case 73:
    case 75:
    case 77:
      return {
        description: code === 71 ? "Slight Snowfall" : code === 73 ? "Moderate Snowfall" : "Heavy Snowfall",
        iconName: "Snowflake",
        bgGradient: "from-sky-300/20 via-blue-200/15 to-slate-200/20 dark:from-sky-950/20 dark:via-blue-950/15",
        accentColor: "text-sky-400",
        badgeBg: "bg-sky-400/20 text-sky-800 dark:text-sky-200 border-sky-400/30",
        cardGlow: "shadow-sky-400/10",
        badgeText: "Snow"
      };

    case 80:
    case 81:
    case 82:
      return {
        description: "Rain Showers",
        iconName: "CloudRain",
        bgGradient: "from-indigo-600/15 via-blue-600/10 to-sky-600/15",
        accentColor: "text-indigo-500",
        badgeBg: "bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border-indigo-500/30",
        cardGlow: "shadow-indigo-500/10",
        badgeText: "Showers"
      };

    case 85:
    case 86:
      return {
        description: "Snow Showers",
        iconName: "CloudSnow",
        bgGradient: "from-blue-500/15 via-sky-400/10 to-teal-400/15",
        accentColor: "text-sky-400",
        badgeBg: "bg-sky-400/15 text-sky-800 dark:text-sky-200 border-sky-400/30",
        cardGlow: "shadow-sky-400/10",
        badgeText: "Snow Showers"
      };

    case 95:
    case 96:
    case 99:
      return {
        description: code === 95 ? "Thunderstorm" : "Thunderstorm with Hail",
        iconName: "CloudLightning",
        bgGradient: "from-purple-900/20 via-slate-900/15 to-amber-900/15",
        accentColor: "text-amber-400",
        badgeBg: "bg-purple-500/20 text-purple-800 dark:text-purple-200 border-purple-500/40",
        cardGlow: "shadow-purple-500/15",
        badgeText: "Thunderstorm"
      };

    default:
      return {
        description: "Variable Weather",
        iconName: "CloudSun",
        bgGradient: "from-slate-500/10 via-sky-500/5 to-blue-500/10",
        accentColor: "text-slate-500",
        badgeBg: "bg-slate-500/15 text-slate-700 dark:text-slate-300 border-slate-500/30",
        cardGlow: "shadow-slate-500/10",
        badgeText: "Variable"
      };
  }
}

export function celsiusToFahrenheit(c: number): number {
  return Math.round((c * 9) / 5 + 32);
}

export function fahrenheitToCelsius(f: number): number {
  return Math.round(((f - 32) * 5) / 9);
}

export function kmhToMph(kmh: number): number {
  return Math.round(kmh * 0.621371);
}

export function formatTemp(tempInC: number, unit: UnitSystem): string {
  if (unit === 'imperial') {
    return `${celsiusToFahrenheit(tempInC)}°`;
  }
  return `${Math.round(tempInC)}°`;
}

export function formatSpeed(speedInKmh: number, unit: UnitSystem): string {
  if (unit === 'imperial') {
    return `${kmhToMph(speedInKmh)} mph`;
  }
  return `${Math.round(speedInKmh)} km/h`;
}

export function getWindDirection(degrees: number): string {
  const directions = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
  const index = Math.round(degrees / 22.5) % 16;
  return directions[index];
}

export function getUVDescription(uv: number): { text: string; color: string } {
  if (uv <= 2) return { text: "Low", color: "text-emerald-500" };
  if (uv <= 5) return { text: "Moderate", color: "text-yellow-500" };
  if (uv <= 7) return { text: "High", color: "text-orange-500" };
  if (uv <= 10) return { text: "Very High", color: "text-red-500" };
  return { text: "Extreme", color: "text-purple-600" };
}
