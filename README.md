# 🌤️ AetherWeather - Weather Forecast & AI Planning Advisor

A modern, responsive weather forecast application powered by **Open-Meteo API** and **Google Gemini AI**. AetherWeather delivers real-time weather metrics, interactive hourly graphs, 7-day forecasts, and AI-generated lifestyle & trip planning advice.

---

## ✨ Features

- 🔍 **Global City Search & Geolocation**: Instant city lookup with autocomplete powered by Open-Meteo Geocoding API, plus one-click GPS auto-location detection.
- 🌡️ **Comprehensive Weather Metrics**: Live temperature, feels-like temperature, humidity, wind speed & direction, atmospheric pressure, visibility, precipitation probability, and UV index.
- 🤖 **AI Smart Planning Advisor**: AI-driven recommendations powered by Gemini 2.5 for clothing & outfit picks, outdoor activity advice, commute/travel tips, weekly event timing, and UV/health precautions.
- 📊 **Interactive Forecast Visuals**: Interactive hourly temperature and precipitation graphs built with Recharts, alongside a detailed 7-day daily forecast card.
- ⭐ **Favorite Cities Management**: Save your frequent locations locally for instant access anytime.
- 🌓 **Dark/Light Mode & Unit Toggle**: Seamless switching between Dark/Light themes and Metric (°C, km/h) / Imperial (°F, mph) unit systems.

---

## 🛠️ Tech Stack

- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS v4, Motion, Lucide React
- **Data Visualization**: Recharts
- **Backend / API Server**: Express.js, `@google/genai` SDK
- **Weather API**: Open-Meteo Free Weather & Geocoding API

---

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v18 or higher recommended)
- `npm` or `bun`

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/aether-weather.git
cd aether-weather
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Environment Setup

Create a `.env` file in the root directory (you can copy `.env.example`):

```bash
cp .env.example .env
```

Add your Gemini API key (optional for basic weather, required for AI recommendations):

```env
GEMINI_API_KEY="your_gemini_api_key_here"
```

> 💡 Get a free Gemini API key at [Google AI Studio](https://aistudio.google.com/).

---

## 📜 Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Starts the development server (`server.ts` with Vite middleware) on `http://localhost:3000` |
| `npm run build` | Builds the Vite frontend and bundles `server.ts` with `esbuild` into `dist/server.cjs` |
| `npm start` | Launches the production server using `node dist/server.cjs` |
| `npm run lint` | Runs TypeScript type checking (`tsc --noEmit`) |

---

## 📂 Project Structure

```
├── src/
│   ├── components/       # UI Components (Header, CurrentWeather, Forecasts, PlanningCard, Search)
│   ├── services/         # Open-Meteo API & Gemini AI integrations
│   ├── types/            # TypeScript interfaces & types
│   ├── App.tsx           # Main application entry component
│   └── main.tsx          # React DOM render entry
├── server.ts             # Express server with Vite middleware & Gemini API endpoint
├── .env.example          # Template for environment variables
├── package.json          # Project dependencies and scripts
└── vite.config.ts        # Vite configuration
```

---

## 📄 License

This project is open-source and available under the [MIT License](LICENSE).
