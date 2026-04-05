
import { GoogleGenAI, Type } from "@google/genai";
import { MODELS } from "../constants";

// Initializing GoogleGenAI using the named parameter as required
const getAI = () => new GoogleGenAI({ apiKey: process.env.API_KEY });

export const geminiService = {
  // Chat with Model Representation
  async chatWithAgent(message: string, history: { role: string, parts: string }[] = []) {
    const ai = getAI();
    const chat = ai.chats.create({
      model: MODELS.PRO,
      config: {
        systemInstruction: "You are the digital editorial representative for fashion model Rayaan Ker. You are professional, sophisticated, and concise. You provide stats, availability (Paris/London), and editorial insights about Rayaan's work.",
      },
    });
    // chat.sendMessage accepts the message object
    const response = await chat.sendMessage({ message });
    return response.text;
  },

  // Edit Portfolio Image using Gemini 2.5 Flash Image
  async editImage(imageBase64: string, mimeType: string, prompt: string) {
    const ai = getAI();
    const response = await ai.models.generateContent({
      model: MODELS.IMAGE,
      contents: {
        parts: [
          {
            inlineData: {
              data: imageBase64,
              mimeType: mimeType,
            },
          },
          {
            text: `As a high-end fashion editor, apply this specific creative direction to the provided image: ${prompt}. Maintain Rayaan Ker's sharp, architectural aesthetic.`,
          },
        ],
      },
    });

    // Find the generated image in the response parts
    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
      }
    }
    
    // Fallback to text if no image is returned (though unexpected for this task)
    if (response.text) {
      console.warn("AI returned text instead of image:", response.text);
    }
    
    throw new Error("Editorial synthesis failed: No image was returned from the lab.");
  },

  // Generate Video using Veo
  async generateVideo(prompt: string, imageBase64: string, aspectRatio: '16:9' | '9:16' = '9:16') {
    // Re-initialize right before use for Veo models to ensure current API key from environment
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    let operation = await ai.models.generateVideos({
      model: MODELS.VIDEO,
      prompt,
      image: {
        imageBytes: imageBase64,
        mimeType: 'image/jpeg',
      },
      config: {
        numberOfVideos: 1,
        resolution: '720p',
        aspectRatio: aspectRatio
      }
    });

    while (!operation.done) {
      await new Promise(resolve => setTimeout(resolve, 10000));
      operation = await ai.operations.getVideosOperation({ operation: operation });
    }

    const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
    if (!downloadLink) throw new Error("Video generation failed: No URI returned");

    // Fetch the MP4 bytes - must append API key for Veo assets
    const response = await fetch(`${downloadLink}&key=${process.env.API_KEY}`);
    const blob = await response.blob();
    return URL.createObjectURL(blob);
  },

  // Search Grounding for Fashion Trends
  async getFashionTrends() {
    const ai = getAI();
    const response = await ai.models.generateContent({
      model: MODELS.TEXT,
      contents: "What are the key menswear editorial trends for the upcoming Autumn/Winter season 2025?",
      config: {
        tools: [{ googleSearch: {} }],
      },
    });
    return {
      text: response.text,
      // Properly extracting grounding chunks for Search Grounding implementation
      links: response.candidates?.[0]?.groundingMetadata?.groundingChunks || []
    };
  }
};
