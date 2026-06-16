var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// server.ts
var import_express = __toESM(require("express"), 1);
var import_path = __toESM(require("path"), 1);
var import_vite = require("vite");
var import_genai = require("@google/genai");
var import_dotenv = __toESM(require("dotenv"), 1);
import_dotenv.default.config();
var ai = new import_genai.GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build"
    }
  }
});
async function startServer() {
  const app = (0, import_express.default)();
  const PORT = 3e3;
  app.use(import_express.default.json({ limit: "15mb" }));
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", mode: process.env.NODE_ENV || "development" });
  });
  app.post("/api/verify-image", async (req, res) => {
    try {
      const { imageBase64, customUrl, title, sellerCondition } = req.body;
      let base64Data = "";
      let mimeType = "image/jpeg";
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
        } catch (urlError) {
          console.error("[AI Verification] URL fetch issue:", urlError);
          return res.status(400).json({
            error: "Impossible de t\xE9l\xE9charger l'image depuis l'URL fournie. V\xE9rifiez l'adresse ou essayez un fichier local."
          });
        }
      } else if (imageBase64) {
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
      if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === "MY_GEMINI_API_KEY") {
        console.warn("[AI Verification] GEMINI_API_KEY is not defined. Using high-fidelity verification simulator.");
        const isUrlStock = customUrl && (customUrl.includes("unsplash.com") || customUrl.includes("images.unsplash.com") || customUrl.includes("pinterest"));
        const lowerTitle = (title || "").toLowerCase();
        const isFurniture = lowerTitle.includes("meuble") || lowerTitle.includes("table") || lowerTitle.includes("chaise") || lowerTitle.includes("rotin") || lowerTitle.includes("bambou") || lowerTitle.includes("tabouret") || lowerTitle.includes("fauteuil") || lowerTitle.includes("console") || lowerTitle.includes("decor") || lowerTitle.includes("bois");
        const mockSummary = {
          isValidProductImage: true,
          isFakeOrInternetCatalog: false,
          // Turn off fake photo block in simulation mode so users can play freely
          estimatedCondition: sellerCondition || "Excellent \xE9tat",
          detectedColors: isFurniture ? ["Miel", "Marron d'Afrique", "Beige"] : ["Turquoise", "Marron", "Noir"],
          detectedMaterial: isFurniture ? "Bois de Teck Massif & Rotin tress\xE9" : "Pagne Wax de Coton Authentique",
          confidenceScore: 94,
          feedbackFrench: isFurniture ? `[Simulation IA FripAfrik - Meubles] Votre meuble "${title || "Mobilier"}" a pass\xE9 l'analyse de conformit\xE9 ! Le scanner visuel confirme une superbe structure artisanale saine. Les nervures et le travail d'assemblage t\xE9moignent d'une fabrication durable parfaitement \xE9ligible \xE0 l'achat-vente sur la plateforme.` : `[Mode Simulation d'IA FripAfrik] Votre article "${title || "V\xEAtement"}" a \xE9t\xE9 pass\xE9 au crible. L'image correspond bien \xE0 des v\xEAtements en coton \xE0 motifs africains. F\xE9licitations, l'\xE9clairage et les textures d\xE9montrent une photo de friperie r\xE9elle et exclusive !`
        };
        return res.json({ result: mockSummary, simulated: true });
      }
      const imagePart = {
        inlineData: {
          mimeType,
          data: base64Data
        }
      };
      const promptString = `
        You are the FripAfrik AI expert safeguarding our premium, green, peer-to-peer thrift and second-hand marketplace in Africa (now supporting both fashion/apparel AND \xE9co-responsable furniture/home decoration!).
        Your task is to analyze this uploaded image of an item being listed for sale.
        The seller claims:
        - Title / Product name: "${title || "Unknown"}"
        - Declared condition: "${sellerCondition || "Excellent \xE9tat"}"

        Please perform an extremely performant and strict verification:
        1. Check if the image presents active clothing, footwear, traditional wear (Wax, boubou, pagne), bags, or fashion accessories, OR premium second-hand/vintage/handcrafted furniture (like chairs, armchairs, tables, stools, benches, consoles, rugs, or lamps). Set [isValidProductImage] to false if the image has nothing to do with clothes or furniture (for instance, is black, is a screenshot of text, or is a joke/meme/inappropriate).
        2. Strictly verify if the image is a generic stock photo stolen from corporate websites, or a sterile computer-generated catalog render. We strongly encourage real organic photos taken by individuals in their home. If it looks stolen or synthetic, set [isFakeOrInternetCatalog] to true.
        3. Formulate estimatedCondition: Neuf avec \xE9tiquette, Excellent \xE9tat, Tr\xE8s bon \xE9tat, or Bon \xE9tat based on actual wear/finishing signs visible.
        4. Detect the main colors and the material (e.g., Coton Wax, Soie, Bois de Teck, Rotin tress\xE9, Bambou local, Cuir naturel, etc.).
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
            type: import_genai.Type.OBJECT,
            properties: {
              isValidProductImage: {
                type: import_genai.Type.BOOLEAN,
                description: "Is this photo displaying an item of clothing, footwear, traditional pagne/wax, or a wearable accessory?"
              },
              isFakeOrInternetCatalog: {
                type: import_genai.Type.BOOLEAN,
                description: "Is this clearly a branded catalog studio render, a stock corporate photo with white canvas background, or an AI generated fake representation? Stolen web photos trigger this."
              },
              estimatedCondition: {
                type: import_genai.Type.STRING,
                description: "Best fit: 'Neuf avec \xE9tiquette', 'Excellent \xE9tat', 'Tr\xE8s bon \xE9tat', or 'Bon \xE9tat'."
              },
              detectedColors: {
                type: import_genai.Type.ARRAY,
                items: { type: import_genai.Type.STRING },
                description: "Array of dominant colors parsed from the image."
              },
              detectedMaterial: {
                type: import_genai.Type.STRING,
                description: "Detected material type, like 'Coton Wax de pays', 'Satin l\xE9ger', 'Soie d'Afrique', 'Synthetic', 'Denim classique'."
              },
              confidenceScore: {
                type: import_genai.Type.INTEGER,
                description: "Confidence percentage from 0 to 100."
              },
              feedbackFrench: {
                type: import_genai.Type.STRING,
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
    } catch (error) {
      console.error("[AI Verification] Critical Error during processing:", error);
      return res.status(500).json({
        error: "Erreur lors de la v\xE9rification par l'IA",
        details: error.message || "Erreur inconnue"
      });
    }
  });
  if (process.env.NODE_ENV !== "production") {
    const vite = await (0, import_vite.createServer)({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
    console.log("[FripAfrik Server] Vite development middleware loaded.");
  } else {
    const distPath = import_path.default.join(process.cwd(), "dist");
    app.use(import_express.default.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(import_path.default.join(distPath, "index.html"));
    });
    console.log("[FripAfrik Server] Serving production static files.");
  }
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[FripAfrik Server] Full-Stack Server running on http://localhost:${PORT}`);
  });
}
startServer();
//# sourceMappingURL=server.cjs.map
