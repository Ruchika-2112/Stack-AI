export type UnitSystem = 'metric' | 'imperial';

export interface GeoLocation {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  country?: string;
  admin1?: string;
  timezone?: string;
  countryCode?: string;
}

export interface CurrentWeather {
  temp: number;
  apparentTemp: number;
  humidity: number;
  windSpeed: number;
  windDirection: number;
  windGusts: number;
  precipitation: number;
  rain: number;
  snowfall: number;
  weatherCode: number;
  weatherDescription: string;
  isDay: boolean;
  cloudCover: number;
  pressure: number;
  uvIndex: number;
}

export interface HourlyWeather {
  time: string; // ISO string
  displayTime: string; // "3 PM"
  temp: number;
  precipProb: number;
  weatherCode: number;
  windSpeed: number;
  humidity: number;
  isDay: boolean;
}

export interface DailyWeather {
  date: string; // YYYY-MM-DD
  dayName: string; // "Monday", "Today"
  tempMax: number;
  tempMin: number;
  weatherCode: number;
  weatherDescription: string;
  precipProb: number;
  precipSum: number;
  windSpeedMax: number;
  uvIndexMax: number;
  sunrise: string;
  sunset: string;
  hourlyList?: HourlyWeather[];
}

export interface WeatherData {
  city: GeoLocation;
  current: CurrentWeather;
  hourly: HourlyWeather[];
  daily: DailyWeather[];
  unitSystem: UnitSystem;
  fetchedAt: Date;
}

export interface PlanningRecommendation {
  source: 'gemini-ai' | 'rule-engine' | 'rule-engine-fallback';
  outfit: string;
  activities: string;
  travel: string;
  weekStrategy: string;
  healthNotice: string;
}
