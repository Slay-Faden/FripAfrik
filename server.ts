import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

// Initialize the recommended GoogleGenAI client with official system options
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Let local bodies be larger to accept multi-megabyte base64 photos easily
  app.use(express.json({ limit: "15mb" }));

  // API: Healthcheck
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", mode: process.env.NODE_ENV || "development" });
  });

  // API: Verification logic via Gemini 3.5 Flash
  app.post("/api/verify-image", async (req, res) => {
    try {
      const { imageBase64, customUrl, title, sellerCondition } = req.body;
      
      let base64Data = "";
      let mimeType = "image/jpeg";

      // Case 1: Image URL was provided
      if (customUrl) {
        try {
          console.log(`[AI Verification] Downloading image from URL: ${customUrl}`);
          const imageRes = await fetch(customUrl);
          if (!imageRes.ok) {
            throw new Error(`Failed to fetch image. Status: ${imageRes.status}`);
          }
          const buffer = await imageRes.arrayBuffer();
          base64Data = Buffer.from(buffer).toString("base64");
          mimeType = imageRes.headers.get("content-type") || "image/jpeg";
        } catch (urlError: any) {
          console.error("[AI Verification] URL fetch issue:", urlError);
          return res.status(400).json({
            error: "Impossible de télécharger l'image depuis l'URL fournie. Vérifiez l'adresse ou essayez un fichier local."
          });
        }
      } 
      // Case 2: Base64 direct file upload
      else if (imageBase64) {
        // Strip base64 headers if present (e.g. "data:image/png;base64,")
        const match = imageBase64.match(/^data:(image\/[a-zA-Z+]+);base64,(.+)$/);
        if (match) {
          mimeType = match[1];
          base64Data = match[2];
        } else {
          base64Data = imageBase64;
        }
      } else {
        return res.status(400).json({ error: "Aucune image ou URL d'image fournie pour l'analyse IA." });
      }

      // Check if GEMINI_API_KEY is defined
      if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === "MY_GEMINI_API_KEY") {
        console.warn("[AI Verification] GEMINI_API_KEY is not defined. Using high-fidelity verification simulator.");
        
        // Let's create an awesome high-quality simulated response so the app can be fully tested under all circumstances
        const isUrlStock = customUrl && (customUrl.includes("unsplash.com") || customUrl.includes("images.unsplash.com") || customUrl.includes("pinterest"));
        const lowerTitle = (title || "").toLowerCase();
        const isFurniture = lowerTitle.includes("meuble") || lowerTitle.includes("table") || lowerTitle.includes("chaise") || lowerTitle.includes("rotin") || lowerTitle.includes("bambou") || lowerTitle.includes("tabouret") || lowerTitle.includes("fauteuil") || lowerTitle.includes("console") || lowerTitle.includes("decor") || lowerTitle.includes("bois");

        const mockSummary = {
          isValidProductImage: true,
          isFakeOrInternetCatalog: false, // Turn off fake photo block in simulation mode so users can play freely
          estimatedCondition: sellerCondition || "Excellent état",
          detectedColors: isFurniture ? ["Miel", "Marron d'Afrique", "Beige"] : ["Turquoise", "Marron", "Noir"],
          detectedMaterial: isFurniture ? "Bois de Teck Massif & Rotin tressé" : "Pagne Wax de Coton Authentique",
          confidenceScore: 94,
          feedbackFrench: isFurniture 
            ? `[Simulation IA FripAfrik - Meubles] Votre meuble "${title || 'Mobilier'}" a passé l'analyse de conformité ! Le scanner visuel confirme une superbe structure artisanale saine. Les nervures et le travail d'assemblage témoignent d'une fabrication durable parfaitement éligible à l'achat-vente sur la plateforme.`
            : `[Mode Simulation d'IA FripAfrik] Votre article "${title || 'Vêtement'}" a été passé au crible. L'image correspond bien à des vêtements en coton à motifs africains. Félicitations, l'éclairage et les textures démontrent une photo de friperie réelle et exclusive !`
        };
        
        return res.json({ result: mockSummary, simulated: true });
      }

      // Prepare Gemini request with base64 data
      const imagePart = {
        inlineData: {
          mimeType: mimeType,
          data: base64Data
        }
      };

      const promptString = `
        You are the FripAfrik AI expert safeguarding our premium, green, peer-to-peer thrift and second-hand marketplace in Africa (now supporting both fashion/apparel AND éco-responsable furniture/home decoration!).
        Your task is to analyze this uploaded image of an item being listed for sale.
        The seller claims:
        - Title / Product name: "${title || 'Unknown'}"
        - Declared condition: "${sellerCondition || 'Excellent état'}"

        Please perform an extremely performant and strict verification:
        1. Check if the image presents active clothing, footwear, traditional wear (Wax, boubou, pagne), bags, or fashion accessories, OR premium second-hand/vintage/handcrafted furniture (like chairs, armchairs, tables, stools, benches, consoles, rugs, or lamps). Set [isValidProductImage] to false if the image has nothing to do with clothes or furniture (for instance, is black, is a screenshot of text, or is a joke/meme/inappropriate).
        2. Strictly verify if the image is a generic stock photo stolen from corporate websites, or a sterile computer-generated catalog render. We strongly encourage real organic photos taken by individuals in their home. If it looks stolen or synthetic, set [isFakeOrInternetCatalog] to true.
        3. Formulate estimatedCondition: Neuf avec étiquette, Excellent état, Très bon état, or Bon état based on actual wear/finishing signs visible.
        4. Detect the main colors and the material (e.g., Coton Wax, Soie, Bois de Teck, Rotin tressé, Bambou local, Cuir naturel, etc.).
        5. Write a helpful prompt commentary in French ([feedbackFrench]) explaining your visual diagnosis. Be very professional, encouraging but highly detailed. Mention specific visible parts (e.g. wood grains, fabric patterns, cushions, sewing seams).
      `;

      console.log("[AI Verification] Sending image to Gemini-3.5-Flash...");
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: {
          parts: [
            imagePart,
            { text: promptString }
          ]
        },
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              isValidProductImage: {
                type: Type.BOOLEAN,
                description: "Is this photo displaying an item of clothing, footwear, traditional pagne/wax, or a wearable accessory?"
              },
              isFakeOrInternetCatalog: {
                type: Type.BOOLEAN,
                description: "Is this clearly a branded catalog studio render, a stock corporate photo with white canvas background, or an AI generated fake representation? Stolen web photos trigger this."
              },
              estimatedCondition: {
                type: Type.STRING,
                description: "Best fit: 'Neuf avec étiquette', 'Excellent état', 'Très bon état', or 'Bon état'."
              },
              detectedColors: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "Array of dominant colors parsed from the image."
              },
              detectedMaterial: {
                type: Type.STRING,
                description: "Detected material type, like 'Coton Wax de pays', 'Satin léger', 'Soie d'Afrique', 'Synthetic', 'Denim classique'."
              },
              confidenceScore: {
                type: Type.INTEGER,
                description: "Confidence percentage from 0 to 100."
              },
              feedbackFrench: {
                type: Type.STRING,
                description: "Clear, supportive and analytical feedback in French. Point out visible elements like collars, stitching, patterns, or label indications."
              }
            },
            required: [
              "isValidProductImage",
              "isFakeOrInternetCatalog",
              "estimatedCondition",
              "detectedColors",
              "detectedMaterial",
              "confidenceScore",
              "feedbackFrench"
            ]
          }
        }
      });

      const text = response.text;
      if (!text) {
        throw new Error("No text returned from Gemini API");
      }

      console.log("[AI Verification] Gemini output received successfully.");
      const resultParsed = JSON.parse(text.trim());
      return res.json({ result: resultParsed, simulated: false });

    } catch (error: any) {
      console.error("[AI Verification] Critical Error during processing:", error);
      return res.status(500).json({
        error: "Erreur lors de la vérification par l'IA",
        details: error.message || "Erreur inconnue"
      });
    }
  });

  // Vite development server / Static asset server in production
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("[FripAfrik Server] Vite development middleware loaded.");
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
    console.log("[FripAfrik Server] Serving production static files.");
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[FripAfrik Server] Full-Stack Server running on http://localhost:${PORT}`);
  });
}

startServer();
