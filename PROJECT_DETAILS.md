# Agri Vision AI

Agri Vision AI is a comprehensive, full-stack, AI-powered progressive web application (PWA) designed to assist farmers and agricultural professionals with real-time agronomic insights, crop health monitoring, and data-driven recommendations.

## 🚀 Features

- **Real-Time Dashboard (`DashboardHome.tsx`)**: 
  - Integrates with Open-Meteo for real-time weather conditions, forecasts, humidity, and wind data based on geolocation.
  - Interactive NDVI (Normalized Difference Vegetation Index) trend chart using `recharts`.
  - Smart field alerts generated dynamically from live weather parameters.
  
- **Crop Disease Detection (`DiseaseDetection.tsx`)**: 
  - Allows users to upload images or capture photos using their device camera (`react-webcam`).
  - Powered by the Google Gemini API (Vision) to analyze crop images, identify diseases, pests, or nutrient deficiencies, and provide actionable treatment recommendations.

- **AI Agronomy Recommendations (`Recommendations.tsx`)**: 
  - **Crop Recommendation**: Suggests optimal crops based on soil type, average rainfall, and climate type.
  - **Fertilizer Prediction**: Calculates precise fertilizer dosages based on current crop, growth stage, and soil NPK (Nitrogen, Phosphorus, Potassium) levels.
  
- **Farming Assistant Chatbot (`ChatBot.tsx`)**: 
  - An interactive chatbot contextually aware of farming practices, powered by the Gemini 2.5 Flash model.
  
- **Activity History & Tracking (`HistoryView.tsx`)**: 
  - Automatically logs user interactions, AI diagnoses, and recommendations.
  - Persisted securely to the cloud via Firebase Firestore, with offline caching support.
  - Includes CSV export functionality and historical yield trend visualizations.

- **Immersive 3D Experience (`ThreeBackground.tsx`)**: 
  - A subtle, animated 3D background built with React Three Fiber, featuring volumetric clouds and interactive particles to elevate the user experience.

- **Progressive Web App (PWA)**: 
  - Fully installable and capable of working offline with aggressive service worker caching (`vite-plugin-pwa`).

## 🛠️ Technology Stack

**Frontend:**
- **Core**: React 18, TypeScript, Vite
- **Styling**: Tailwind CSS, Framer Motion (for fluid page transitions and micro-interactions)
- **3D Graphics**: Three.js, `@react-three/fiber`, `@react-three/drei`
- **Data Visualization**: Recharts
- **Icons**: Lucide React
- **PWA**: `vite-plugin-pwa`, `workbox`

**Backend / Services:**
- **Server**: Express.js (Node.js) custom server proxying API requests to protect API keys.
- **AI Integration**: Google Gemini API (`@google/genai`) for text generation and multimodal vision tasks.
- **Database & Auth**: Firebase Authentication & Cloud Firestore (`firebase`, `firebase-admin`).
- **External APIs**: Open-Meteo API for real-time weather data.

## 📂 Project Structure

```text
.
├── server.ts                   # Express server entry point (API routes & static serving)
├── src/
│   ├── api/                    # (Proxy definitions)
│   ├── components/             # React UI components
│   │   ├── ChatBot.tsx         # AI chat interface
│   │   ├── DashboardHome.tsx   # Weather & NDVI dashboard
│   │   ├── DiseaseDetection.tsx# Camera capture & image analysis
│   │   ├── HistoryView.tsx     # Activity log and Firebase fetching
│   │   ├── Recommendations.tsx # Crop and fertilizer forms
│   │   └── ThreeBackground.tsx # React Three Fiber 3D background
│   ├── contexts/
│   │   └── AuthContext.tsx     # Firebase Authentication provider
│   ├── lib/
│   │   ├── api.ts              # Authenticated fetch wrapper for backend calls
│   │   └── firebase.ts         # Firebase client SDK initialization
│   ├── App.tsx                 # Main application layout and routing
│   ├── main.tsx                # React root and PWA service worker registration
│   ├── index.css               # Tailwind directives and global styles
│   └── types.ts                # TypeScript interfaces
├── vite.config.ts              # Vite + PWA + Tailwind configuration
├── package.json                # Dependencies and build scripts
└── firebase-applet-config.json # Firebase connection configuration
```

## 🔒 Security Architecture

- **Server-Side AI Processing**: All calls to the Gemini API occur on the secure Express server (`server.ts`). The `GEMINI_API_KEY` is completely hidden from the browser.
- **Authenticated Endpoints**: All `/api/*` routes are protected using Firebase Admin Auth token verification.

## ⚙️ Development

The application runs using a custom bundled server flow:
1. `npm run dev`: Runs the application in development mode with `tsx server.ts`, integrating Vite middleware directly into Express.
2. `npm run build`: Bundles the React frontend into static files and compiles the backend server into a standalone CommonJS bundle (`dist/server.cjs`).
3. `npm start`: Serves the production build.
