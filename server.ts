import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const port = process.env.PORT || 3000;

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Shared Gemini client with telemetry header
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || '',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

// Prompt enhancement endpoint
app.post('/api/ai/enhance-prompt', async (req, res) => {
  try {
    const { idea, style } = req.body;
    if (!idea) {
      return res.status(400).json({ error: 'Prompt idea is required' });
    }

    if (!process.env.GEMINI_API_KEY) {
      return res.json({
        enhancedPrompt: `${idea}, high-definition vector sticker graphic, bold outlines, vibrant streetwear aesthetic, apparel merchandise ready, isolated graphic on clean transparent background`,
        suggestions: [
          `Cyberpunk glitch edition: ${idea} with glowing neon accents`,
          `Vintage 90s distressed screenprint: ${idea} with washed halftone texture`,
          `Japanese Ukiyo-e woodblock style: ${idea} with sumi-e ink waves`,
        ],
      });
    }

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: `You are a world-class apparel graphic designer and streetwear art director.
Enhance this raw t-shirt sticker/graphic concept: "${idea}" in "${style || 'modern streetwear'}" aesthetic.
Return a JSON object with:
1. "enhancedPrompt": A descriptive, prompt optimized for generating a high-end vector apparel graphic/sticker with clean contours, suitable for DTG / DTF garment printing.
2. "suggestions": An array of 3 creative alternative stylistic directions for apparel printing.
3. "recommendedPlacement": Recommended t-shirt placement (one of: "Chest Center", "Oversized Back Graphic", "Left Chest Pocket", "Bottom Hem Badge").

Respond ONLY with valid JSON.`,
      config: {
        responseMimeType: 'application/json',
      },
    });

    const parsed = JSON.parse(response.text || '{}');
    return res.json(parsed);
  } catch (error: any) {
    console.error('Enhance prompt error:', error);
    return res.json({
      enhancedPrompt: `${req.body.idea}, crisp vector graphic sticker with clean outline, vibrant colors, premium t-shirt graphic print`,
      suggestions: [
        'Urban anime aesthetic with energetic line art',
        'Minimalist Bauhaus badge with bold geometry',
        'Distressed vintage wash with retro typography',
      ],
      recommendedPlacement: 'Chest Center',
    });
  }
});

// Generate Vector SVG Sticker / Decal Art
app.post('/api/ai/generate-sticker', async (req, res) => {
  try {
    const { prompt, style = 'Streetwear', colorMood = 'Vibrant' } = req.body;
    if (!prompt) {
      return res.status(400).json({ error: 'Design prompt is required' });
    }

    if (!process.env.GEMINI_API_KEY) {
      // Fallback procedural high quality SVG if API key is not yet set
      const fallbackSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 500" width="100%" height="100%">
        <defs>
          <linearGradient id="grad1" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#ec4899" />
            <stop offset="50%" stop-color="#8b5cf6" />
            <stop offset="100%" stop-color="#3b82f6" />
          </linearGradient>
          <filter id="stickerShadow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="8" stdDeviation="12" flood-color="#000000" flood-opacity="0.35"/>
          </filter>
        </defs>
        <g filter="url(#stickerShadow)">
          <!-- White sticker die-cut border -->
          <circle cx="250" cy="250" r="190" fill="#ffffff" />
          <circle cx="250" cy="250" r="180" fill="#0f172a" />
          <!-- Graphical elements -->
          <circle cx="250" cy="250" r="160" fill="url(#grad1)" />
          <polygon points="250,110 290,200 390,210 315,280 335,380 250,330 165,380 185,280 110,210 210,200" fill="#ffffff" opacity="0.95"/>
          <circle cx="250" cy="250" r="45" fill="#0f172a" />
          <text x="250" y="415" font-family="'Space Grotesk', Impact, sans-serif" font-weight="900" font-size="28" fill="#ffffff" text-anchor="middle" letter-spacing="4">WEAR YOUR ART</text>
        </g>
      </svg>`;

      return res.json({
        svg: fallbackSvg,
        title: `${prompt.slice(0, 24)} Badge`,
        tags: [style, colorMood, 'Custom Vector'],
        printAdvice: 'Recommended DTF heat transfer or Direct-to-Garment (DTG) print on 220+ GSM cotton.',
      });
    }

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: `You are an elite vector graphic designer and apparel print technician for a custom t-shirt brand.
Create a complete, visually striking, self-contained SVG sticker design for:
Concept: "${prompt}"
Art Style: "${style}"
Color Harmony: "${colorMood}"

CRITICAL SVG SPECIFICATIONS:
1. Return a JSON object with:
   - "svg": The complete SVG markup string starting with <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 500" width="100%" height="100%"> and ending with </svg>.
   - "title": A short punchy name for this graphic (3-5 words).
   - "tags": Array of 3 descriptive tags.
   - "printAdvice": 1 sentence technical tip for printing this on apparel (e.g. DTG vibrancy, underbase, heat press setting).
2. The SVG MUST be clean vector artwork with high visual appeal:
   - Include a white or contrasting sticker die-cut outline/halo or bold badge boundary suitable for a t-shirt sticker.
   - Use rich gradients (<linearGradient>), vibrant fills, sharp geometric or illustrative paths (<path>, <circle>, <polygon>, <text>).
   - Do NOT use external images or fonts (standard sans-serif, Impact, or path outlines).
   - Transparent outer background around the sticker outline so it drapes naturally onto the 3D t-shirt fabric.
3. Respond ONLY with valid JSON.`,
      config: {
        responseMimeType: 'application/json',
      },
    });

    const parsed = JSON.parse(response.text || '{}');
    if (!parsed.svg) {
      throw new Error('No SVG generated in response');
    }

    return res.json(parsed);
  } catch (error: any) {
    console.error('Generate sticker error:', error);
    // Provide a stylized creative vector backup
    const promptText = (req.body.prompt || 'Venture').toUpperCase();
    const fallbackSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 500" width="100%" height="100%">
      <defs>
        <linearGradient id="bgG" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#6366f1"/>
          <stop offset="50%" stop-color="#a855f7"/>
          <stop offset="100%" stop-color="#ec4899"/>
        </linearGradient>
      </defs>
      <rect x="25" y="25" width="450" height="450" rx="60" fill="#ffffff" filter="drop-shadow(0 10px 20px rgba(0,0,0,0.3))"/>
      <rect x="40" y="40" width="420" height="420" rx="48" fill="#090d16"/>
      <circle cx="250" cy="230" r="140" fill="url(#bgG)"/>
      <path d="M 180 230 Q 250 140 320 230 T 250 330 Z" fill="#ffffff" opacity="0.95"/>
      <circle cx="250" cy="230" r="40" fill="#090d16"/>
      <text x="250" y="400" font-family="'Space Grotesk', system-ui, sans-serif" font-weight="900" font-size="26" fill="#ffffff" text-anchor="middle" letter-spacing="3">${promptText.slice(0, 16)}</text>
    </svg>`;

    return res.json({
      svg: fallbackSvg,
      title: `${req.body.prompt || 'Custom'} Graphic`,
      tags: [req.body.style || 'Streetwear', 'Vector Print'],
      printAdvice: 'Perfect for DTG high-resolution print or vinyl transfer.',
    });
  }
});

// AI Fabric & Print Advisor critique
app.post('/api/ai/critique-design', async (req, res) => {
  try {
    const { modelType, material, gsm, color, printMethod } = req.body;

    if (!process.env.GEMINI_API_KEY) {
      return res.json({
        rating: 9.6,
        badge: 'Production Ready',
        feedback: `Excellent harmony: The ${gsm} GSM ${material} pairs phenomenally with the ${modelType} silhouette. The ${printMethod || 'DTG'} technique ensures sharp color rendition on this shade.`,
        fabricFeel: 'Structured drape with ultra-soft handfeel. Zero transparency.',
        recommendedWashCare: 'Cold wash inside out, tumble dry low, do not iron directly on print.',
      });
    }

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: `You are an expert textile engineer and luxury streetwear manufacturing director.
Evaluate this custom apparel configuration:
- T-Shirt Model Cut: ${modelType}
- Fabric Material: ${material}
- Fabric Weight: ${gsm} GSM
- Garment Color: ${color}
- Print Technique: ${printMethod || 'DTG Direct-to-Garment'}

Provide a structured JSON evaluation:
{
  "rating": 9.5 (number between 8.0 and 9.9),
  "badge": "e.g. Premium Streetwear Grade / Luxury Heavyweight / Elite Athleisure",
  "feedback": "2-3 sentences explaining why this material & GSM combo excels for this cut and print style.",
  "fabricFeel": "Tactile description of the drape and hand-feel.",
  "recommendedWashCare": "Wash and care instructions."
}
Respond ONLY with valid JSON.`,
      config: {
        responseMimeType: 'application/json',
      },
    });

    const parsed = JSON.parse(response.text || '{}');
    return res.json(parsed);
  } catch (error) {
    console.error('Critique error:', error);
    return res.json({
      rating: 9.4,
      badge: 'Streetwear Approved',
      feedback: 'Great fabric balance. High durability and sharp print contrast across all placements.',
      fabricFeel: 'Soft ringspun touch with satisfying boxy structure.',
      recommendedWashCare: 'Machine wash cold inside out, hang dry for maximum print longevity.',
    });
  }
});

// Setup Vite middleware in dev or static files in production
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (req, res) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  }

  app.listen(port, () => {
    console.log(`WearYourArt server running on http://0.0.0.0:${port}`);
  });
}

startServer();
