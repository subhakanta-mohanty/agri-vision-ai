import express from 'express';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import { initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '50mb' }));

// Load Firebase Config
let firebaseConfig: any = {};
try {
  const configStr = fs.readFileSync(path.join(process.cwd(), 'firebase-applet-config.json'), 'utf-8');
  firebaseConfig = JSON.parse(configStr);
} catch (e) {
  console.warn('Could not load firebase config, offline mode may be active.');
}

// Initialize Firebase Admin for Auth verification
try {
  initializeApp({
    projectId: firebaseConfig.projectId
  });
} catch (e) {
  console.warn('Firebase Admin already initialized or missing config');
}

// Expose Firebase config to frontend
app.get('/api/firebase-config', (req, res) => {
  res.json(firebaseConfig);
});

// Middleware for Auth
const requireAuth = async (req: express.Request, res: express.Response, next: express.NextFunction) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }
  const token = authHeader.split('Bearer ')[1];
  try {
    const decoded = await getAuth().verifyIdToken(token);
    (req as any).user = decoded;
    next();
  } catch (err) {
    res.status(401).json({ error: 'Unauthorized token' });
  }
};

// Initialize Gemini
let ai: GoogleGenAI;
try {
  if (process.env.GEMINI_API_KEY) {
    ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  } else {
    console.warn('GEMINI_API_KEY not found in environment variables.');
  }
} catch (error) {
  console.error('Failed to initialize Gemini:', error);
}

// Ensure AI is ready
const requireAI = (req: express.Request, res: express.Response, next: express.NextFunction) => {
  if (!ai) {
    res.status(503).json({ error: 'AI service not configured. Please add GEMINI_API_KEY.' });
    return;
  }
  next();
};

app.post('/api/chat', requireAuth, requireAI, async (req, res) => {
  try {
    const { message, history } = req.body;
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: [
        {
          role: 'user',
          parts: [{ text: "You are Agri Vision AI, a helpful decision assistant for farmers. Provide practical, accurate, and easy-to-understand advice about farming, crops, weather, and pest control. Keep responses concise." }]
        },
        ...(history || []),
        { role: 'user', parts: [{ text: message }] }
      ]
    });
    res.json({ reply: response.text });
  } catch (error) {
    console.error('Chat error:', error);
    res.status(500).json({ error: 'Failed to generate response' });
  }
});

app.post('/api/analyze-disease', requireAuth, requireAI, async (req, res) => {
  try {
    const { imageBase64 } = req.body; // Expecting data URL format
    if (!imageBase64) {
      res.status(400).json({ error: 'No image provided' });
      return;
    }
    
    // Strip data url prefix if present
    const base64Data = imageBase64.replace(/^data:image\/(png|jpeg|jpg);base64,/, "");

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: [
        {
          role: 'user',
          parts: [
            { text: "Analyze this crop image. Identify the crop, any visible diseases, pests, or nutrient deficiencies. Provide a clear diagnosis, confidence level, and actionable recommendations for treatment." },
            {
              inlineData: {
                data: base64Data,
                mimeType: imageBase64.match(/^data:(image\/(png|jpeg|jpg));base64,/)?.[1] || 'image/jpeg'
              }
            }
          ]
        }
      ]
    });
    res.json({ analysis: response.text });
  } catch (error) {
    console.error('Disease analysis error:', error);
    res.status(500).json({ error: 'Failed to analyze image' });
  }
});

app.post('/api/recommend', requireAuth, requireAI, async (req, res) => {
  try {
    const { data, type } = req.body; 
    let prompt = "";
    
    if (type === 'crop') {
      prompt = `Based on the following data: Soil Type: ${data.soilType}, Rainfall: ${data.rainfall}mm, Climate: ${data.climate}, recommend 3 suitable crops to grow, and explain why.`;
    } else if (type === 'fertilizer') {
      prompt = `For a crop of ${data.crop} at growth stage ${data.stage} with soil NPK levels (${data.nitrogen}, ${data.phosphorus}, ${data.potassium}), predict yield potential and recommend a precise fertilizer dosage and timing to avoid overuse.`;
    }

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: [{ role: 'user', parts: [{ text: prompt }] }]
    });

    res.json({ recommendation: response.text });
  } catch (error) {
    console.error('Recommendation error:', error);
    res.status(500).json({ error: 'Failed to generate recommendation' });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
