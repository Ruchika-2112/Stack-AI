import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  app.post("/api/planning", async (req, res) => {
    try {
      const { cityName, country, current, daily, unitSystem } = req.body;

      if (!cityName || !current || !daily) {
        return res.status(400).json({ error: "Missing required weather payload" });
      }

      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        // Fallback response if API key is not configured
        return res.json({
          source: "rule-engine",
          outfit: getFallbackOutfit(current, unitSystem),
          activities: getFallbackActivities(current, unitSystem),
          travel: getFallbackTravel(current, unitSystem),
          weekStrategy: getFallbackWeekStrategy(daily, unitSystem),
          healthNotice: getFallbackHealthNotice(current, unitSystem)
        });
      }

      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      });

      const tempUnit = unitSystem === "imperial" ? "°F" : "°C";
      const speedUnit = unitSystem === "imperial" ? "mph" : "km/h";

      const prompt = `Analyze the current weather and 7-day forecast for ${cityName}${country ? `, ${country}` : ""}:
Current Temperature: ${current.temp}${tempUnit} (Feels like: ${current.apparentTemp}${tempUnit})
Weather Condition: ${current.weatherDescription}
Humidity: ${current.humidity}%
Wind: ${current.windSpeed} ${speedUnit}
Precipitation: ${current.precipitation} mm
UV Max Today: ${current.uvIndex ?? 'N/A'}

7-Day Forecast Summary:
${daily.map((d: any) => `- ${d.date}: High ${d.tempMax}${tempUnit}, Low ${d.tempMin}${tempUnit}, Weather: ${d.weatherDescription}, Rain Prob: ${d.precipProb}%`).join("\n")}

Provide concise, practical, and helpful planning recommendations. Include specific, friendly advice.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.6-flash",
        contents: prompt,
        config: {
          systemInstruction: "You are an expert meteorological personal advisor. Provide practical, accurate, and uplifting weather recommendations for dressing, outdoor activities, travel/commuting, week planning, and health/UV comfort. Output strictly valid JSON.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              outfit: {
                type: Type.STRING,
                description: "Clothing, footwear, and accessory guidance (e.g. jacket, umbrella, sunglasses, footwear)."
              },
              activities: {
                type: Type.STRING,
                description: "Outdoor vs indoor activity advice, best times of day for exercise/walking."
              },
              travel: {
                type: Type.STRING,
                description: "Commute, driving, and transit safety tips based on precipitation/wind/visibility."
              },
              weekStrategy: {
                type: Type.STRING,
                description: "Key highlight for the 7-day outlook (e.g. which day is best for outdoor plans)."
              },
              healthNotice: {
                type: Type.STRING,
                description: "UV index, hydration, joint comfort, or weather sensitivity tip."
              }
            },
            required: ["outfit", "activities", "travel", "weekStrategy", "healthNotice"]
          }
        }
      });

      const text = response.text;
      if (!text) {
        throw new Error("No response text from Gemini");
      }

      const parsed = JSON.parse(text);
      return res.json({
        source: "gemini-ai",
        ...parsed
      });
    } catch (err: any) {
      console.error("Error generating weather planning:", err?.message || err);
      // Graceful fallback response on error
      const { current, daily, unitSystem } = req.body || {};
      return res.json({
        source: "rule-engine-fallback",
        outfit: getFallbackOutfit(current, unitSystem),
        activities: getFallbackActivities(current, unitSystem),
        travel: getFallbackTravel(current, unitSystem),
        weekStrategy: getFallbackWeekStrategy(daily, unitSystem),
        healthNotice: getFallbackHealthNotice(current, unitSystem)
      });
    }
  });

  // Vite middleware for development vs static serve for production
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Weather Server running on http://0.0.0.0:${PORT}`);
  });
}

// Fallback rule generators for instant responsiveness & reliability
function getFallbackOutfit(current: any, unitSystem: string) {
  if (!current) return "Wear comfortable weather-appropriate clothing and check local forecasts.";
  const tempC = unitSystem === "imperial" ? (current.temp - 32) * (5 / 9) : current.temp;
  const precip = current.precipitation > 0;
  
  let layers = "";
  if (tempC < 5) layers = "Heavy winter coat, thermal layers, scarf, and warm gloves.";
  else if (tempC < 15) layers = "Light jacket or sweater layered over a comfortable shirt.";
  else if (tempC < 24) layers = "Comfortable long-sleeved shirt or breathable t-shirt with light layers.";
  else layers = "Lightweight, breathable summer clothes like cotton or linen.";

  if (precip) layers += " Don't forget a waterproof rain jacket or compact umbrella!";
  return layers;
}

function getFallbackActivities(current: any, unitSystem: string) {
  if (!current) return "Check current conditions before planning outdoor workouts.";
  const tempC = unitSystem === "imperial" ? (current.temp - 32) * (5 / 9) : current.temp;
  if (current.precipitation > 2) {
    return "Indoor fitness, museum visits, or cozy indoor activities are ideal today due to rain.";
  }
  if (tempC >= 15 && tempC <= 26) {
    return "Excellent weather for outdoor running, cycling, or a scenic park walk. Best in early morning or late afternoon.";
  }
  if (tempC > 26) {
    return "Warm conditions! Prefer early morning or sunset outdoor activities and stay in shaded areas.";
  }
  return "Brisk cool weather. Great for a crisp walk if wrapped up warm!";
}

function getFallbackTravel(current: any, unitSystem: string) {
  if (!current) return "Normal driving conditions.";
  if (current.windSpeed > 35) return "Caution for high winds while driving on highways or open roads.";
  if (current.precipitation > 2) return "Slippery roads expected. Allow extra braking distance and turn on headlights.";
  return "Good travel conditions expected with clear roadway visibility.";
}

function getFallbackWeekStrategy(daily: any[], unitSystem: string) {
  if (!daily || !daily.length) return "Plan outdoor events on dry, sunny days in the forecast.";
  const dryDays = daily.filter((d: any) => d.precipProb < 30);
  if (dryDays.length > 0) {
    return `Best outdoor days look to be ${dryDays.slice(0, 2).map((d: any) => d.date).join(" and ")} with low precipitation risk.`;
  }
  return "Keep umbrellas handy throughout the week as periodic shower windows occur.";
}

function getFallbackHealthNotice(current: any, unitSystem: string) {
  if (!current) return "Stay hydrated and protect skin from direct sun.";
  const uv = current.uvIndex || 0;
  if (uv >= 6) return "High UV Index today! Apply SPF 30+ sunscreen and wear sunglasses between 10 AM and 4 PM.";
  if (current.humidity > 80) return "High humidity levels today; stay well hydrated and seek air-conditioned spaces if warm.";
  return "Moderate weather conditions. Maintain regular hydration.";
}

startServer();
