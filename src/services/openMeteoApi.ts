import { GeoLocation, WeatherData, UnitSystem, PlanningRecommendation, DailyWeather, HourlyWeather, CurrentWeather } from '../types/weather';
import { getWMOInfo, formatTemp } from '../utils/wmoCodes';

export async function searchCities(query: string): Promise<GeoLocation[]> {
  if (!query || query.trim().length < 2) return [];

  try {
    const res = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query.trim())}&count=10&language=en&format=json`
    );
    if (!res.ok) throw new Error("Failed to search cities");
    const data = await res.json();
    if (!data.results) return [];

    return data.results.map((item: any) => ({
      id: item.id,
      name: item.name,
      latitude: item.latitude,
      longitude: item.longitude,
      country: item.country,
      admin1: item.admin1,
      timezone: item.timezone || "auto",
      countryCode: item.country_code
    }));
  } catch (err) {
    console.error("City search error:", err);
    return [];
  }
}

export async function fetchWeatherData(location: GeoLocation, unitSystem: UnitSystem): Promise<WeatherData> {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${location.latitude}&longitude=${location.longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,rain,showers,snowfall,weather_code,cloud_cover,pressure_msl,surface_pressure,wind_speed_10m,wind_direction_10m,wind_gusts_10m&hourly=temperature_2m,relative_humidity_2m,precipitation_probability,weather_code,wind_speed_10m,is_day&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max,precipitation_sum,precipitation_probability_max,wind_speed_10m_max&timezone=auto`;

  const res = await fetch(url);
  if (!res.ok) throw new Error("Failed to fetch weather forecast from Open-Meteo");
  const data = await res.json();

  const currentRaw = data.current || {};
  const dailyRaw = data.daily || {};
  const hourlyRaw = data.hourly || {};

  // Extract UV Index max for today as current UV reference if available
  const todayUvMax = dailyRaw.uv_index_max?.[0] || 0;

  const current: CurrentWeather = {
    temp: currentRaw.temperature_2m ?? 0,
    apparentTemp: currentRaw.apparent_temperature ?? currentRaw.temperature_2m ?? 0,
    humidity: currentRaw.relative_humidity_2m ?? 0,
    windSpeed: currentRaw.wind_speed_10m ?? 0,
    windDirection: currentRaw.wind_direction_10m ?? 0,
    windGusts: currentRaw.wind_gusts_10m ?? 0,
    precipitation: currentRaw.precipitation ?? 0,
    rain: currentRaw.rain ?? 0,
    snowfall: currentRaw.snowfall ?? 0,
    weatherCode: currentRaw.weather_code ?? 0,
    weatherDescription: getWMOInfo(currentRaw.weather_code ?? 0, currentRaw.is_day === 1).description,
    isDay: currentRaw.is_day === 1,
    cloudCover: currentRaw.cloud_cover ?? 0,
    pressure: currentRaw.pressure_msl ?? currentRaw.surface_pressure ?? 1013,
    uvIndex: todayUvMax
  };

  // Build Hourly List (Next 24-48 hours)
  const hourlyTimes: string[] = hourlyRaw.time || [];
  const nowIndex = Math.max(0, hourlyTimes.findIndex(t => new Date(t).getTime() >= Date.now() - 3600 * 1000));
  
  const hourly: HourlyWeather[] = hourlyTimes.slice(nowIndex, nowIndex + 24).map((timeStr: string, idx: number) => {
    const realIdx = nowIndex + idx;
    const dateObj = new Date(timeStr);
    const displayTime = idx === 0 ? "Now" : dateObj.toLocaleTimeString([], { hour: 'numeric', hour12: true });

    return {
      time: timeStr,
      displayTime,
      temp: hourlyRaw.temperature_2m?.[realIdx] ?? 0,
      precipProb: hourlyRaw.precipitation_probability?.[realIdx] ?? 0,
      weatherCode: hourlyRaw.weather_code?.[realIdx] ?? 0,
      windSpeed: hourlyRaw.wind_speed_10m?.[realIdx] ?? 0,
      humidity: hourlyRaw.relative_humidity_2m?.[realIdx] ?? 0,
      isDay: hourlyRaw.is_day?.[realIdx] === 1
    };
  });

  // Build 7-day Daily List
  const dailyDates: string[] = dailyRaw.time || [];
  const daily: DailyWeather[] = dailyDates.map((dateStr: string, idx: number) => {
    const dateObj = new Date(dateStr + 'T00:00:00');
    const isToday = idx === 0;
    const dayName = isToday ? "Today" : dateObj.toLocaleDateString('en-US', { weekday: 'short' });

    // Filter hourly data matching this day date string
    const dayHourly = hourlyTimes
      .map((t, hIdx) => ({ t, hIdx }))
      .filter(item => item.t.startsWith(dateStr))
      .map(item => {
        const hIdx = item.hIdx;
        const hDate = new Date(item.t);
        return {
          time: item.t,
          displayTime: hDate.toLocaleTimeString([], { hour: 'numeric', hour12: true }),
          temp: hourlyRaw.temperature_2m?.[hIdx] ?? 0,
          precipProb: hourlyRaw.precipitation_probability?.[hIdx] ?? 0,
          weatherCode: hourlyRaw.weather_code?.[hIdx] ?? 0,
          windSpeed: hourlyRaw.wind_speed_10m?.[hIdx] ?? 0,
          humidity: hourlyRaw.relative_humidity_2m?.[hIdx] ?? 0,
          isDay: hourlyRaw.is_day?.[hIdx] === 1
        };
      });

    const wCode = dailyRaw.weather_code?.[idx] ?? 0;

    return {
      date: dateStr,
      dayName,
      tempMax: dailyRaw.temperature_2m_max?.[idx] ?? 0,
      tempMin: dailyRaw.temperature_2m_min?.[idx] ?? 0,
      weatherCode: wCode,
      weatherDescription: getWMOInfo(wCode, true).description,
      precipProb: dailyRaw.precipitation_probability_max?.[idx] ?? 0,
      precipSum: dailyRaw.precipitation_sum?.[idx] ?? 0,
      windSpeedMax: dailyRaw.wind_speed_10m_max?.[idx] ?? 0,
      uvIndexMax: dailyRaw.uv_index_max?.[idx] ?? 0,
      sunrise: dailyRaw.sunrise?.[idx] ? new Date(dailyRaw.sunrise[idx]).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) : "06:00 AM",
      sunset: dailyRaw.sunset?.[idx] ? new Date(dailyRaw.sunset[idx]).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) : "07:30 PM",
      hourlyList: dayHourly
    };
  });

  return {
    city: location,
    current,
    hourly,
    daily,
    unitSystem,
    fetchedAt: new Date()
  };
}

export async function fetchPlanningRecommendations(
  cityName: string,
  country: string | undefined,
  current: CurrentWeather,
  daily: DailyWeather[],
  unitSystem: UnitSystem
): Promise<PlanningRecommendation> {
  try {
    const formattedCurrent = {
      temp: formatTemp(current.temp, unitSystem),
      apparentTemp: formatTemp(current.apparentTemp, unitSystem),
      weatherDescription: current.weatherDescription,
      humidity: current.humidity,
      windSpeed: current.windSpeed,
      precipitation: current.precipitation,
      uvIndex: current.uvIndex
    };

    const formattedDaily = daily.map(d => ({
      date: `${d.dayName} (${d.date})`,
      tempMax: formatTemp(d.tempMax, unitSystem),
      tempMin: formatTemp(d.tempMin, unitSystem),
      weatherDescription: d.weatherDescription,
      precipProb: d.precipProb
    }));

    const response = await fetch('/api/planning', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        cityName,
        country: country || '',
        current: formattedCurrent,
        daily: formattedDaily,
        unitSystem
      })
    });

    if (!response.ok) throw new Error("Failed server recommendation API");
    return await response.json();
  } catch (err) {
    console.warn("Using fallback recommendations engine due to API network variance:", err);
    return {
      source: 'rule-engine',
      outfit: `Dressing for ${formatTemp(current.temp, unitSystem)}: layer comfortable breathable clothing.${current.precipitation > 0 ? ' Bring an umbrella or waterproof raincoat!' : ''}`,
      activities: current.precipitation > 1 ? 'Great day for indoor activities like gallery visits or cozy cafés.' : 'Ideal conditions for outdoor walks or exercise.',
      travel: current.precipitation > 2 ? 'Wet roads expected — drive carefully with extended braking distance.' : 'Good clear travel conditions expected.',
      weekStrategy: `Look out for sunny windows on ${daily.filter(d => d.precipProb < 30).slice(0, 2).map(d => d.dayName).join(' and ') || 'clear days'}.`,
      healthNotice: (current.uvIndex || 0) >= 6 ? 'High UV Index today: apply sunscreen and protect eyes.' : 'Hydrate regularly throughout your day.'
    };
  }
}
