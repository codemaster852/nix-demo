import { GoogleGenAI, Type, Modality } from "@google/genai";
import { MindMapNode, Source } from '../types';

if (!process.env.API_KEY) {
  // The instructions state to assume API_KEY is pre-configured.
  // This warning is for development environments where it might be missing.
  console.warn("API_KEY environment variable is not set. The application will not function correctly.");
}

// FIX: Initialize GoogleGenAI with a named apiKey parameter.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });

const fileToGenerativePart = async (file: File) => {
  const base64EncodedDataPromise = new Promise<string>((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve((reader.result as string).split(',')[1]);
    reader.readAsDataURL(file);
  });
  return {
    inlineData: {
      data: await base64EncodedDataPromise,
      mimeType: file.type,
    },
  };
};

const mindMapSchema = {
  type: Type.OBJECT,
  properties: {
    label: { type: Type.STRING, description: "The central topic of the mind map." },
    children: {
      type: Type.ARRAY,
      description: "An array of child nodes for the mind map.",
      items: {
        type: Type.OBJECT,
        properties: {
          label: { type: Type.STRING, description: "The label for a child node." },
          children: {
            type: Type.ARRAY,
            description: "An array of grandchild nodes.",
            items: {
              type: Type.OBJECT,
              properties: {
                label: { type: Type.STRING, description: "The label for a grandchild node." },
              },
            },
          },
        },
      },
    },
  },
  required: ['label']
};

export type StreamEvent = 
  | { type: 'text'; payload: string }
  | { type: 'sources'; payload: Source[] }
  | { type: 'mindMap'; payload: MindMapNode }
  | { type: 'imageUrl'; payload: string };

export async function* generateContentStream(
  prompt: string,
  file: File | null,
  language: string
): AsyncGenerator<StreamEvent> {

  const systemInstruction = `You are a helpful AI assistant named Nix. Your responses should be in ${language}. Keep your responses concise and helpful.`;

  if (prompt.startsWith('/image ')) {
    const imagePrompt = prompt.substring('/image '.length);
    try {
      // FIX: Use the 'imagen-4.0-generate-001' model for image generation.
      const response = await ai.models.generateImages({
          model: 'imagen-4.0-generate-001',
          prompt: imagePrompt,
          config: {
            numberOfImages: 1,
            outputMimeType: 'image/jpeg',
            aspectRatio: '1:1',
          },
      });
      const base64ImageBytes: string = response.generatedImages[0].image.imageBytes;
      const imageUrl = `data:image/jpeg;base64,${base64ImageBytes}`;
      yield { type: 'imageUrl', payload: imageUrl };
    } catch (error) {
        console.error("Image generation failed:", error);
        yield { type: 'text', payload: "Sorry, I was unable to generate the image. Please try a different prompt." };
    }
    return;
  }
  
  if (prompt.startsWith('/mindmap ')) {
    const mindMapPrompt = prompt.substring('/mindmap '.length);
    try {
        // FIX: Use gemini-2.5-flash and responseSchema for JSON output.
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: `Create a mind map for the following topic: ${mindMapPrompt}`,
            config: {
                systemInstruction,
                responseMimeType: 'application/json',
                responseSchema: mindMapSchema,
            },
        });

        // FIX: Extract text directly from the response object.
        const jsonText = response.text.trim();
        const mindMapData = JSON.parse(jsonText);
        yield { type: 'mindMap', payload: mindMapData };
    } catch (e) {
        console.error("Failed to parse or generate mind map:", e);
        yield { type: 'text', payload: "Sorry, I couldn't generate a valid mind map for that topic." };
    }
    return;
  }

  if (prompt.startsWith('/research ')) {
    const researchPrompt = prompt.substring('/research '.length);
    // FIX: Use googleSearch tool for research queries.
    const responseStream = await ai.models.generateContentStream({
      model: 'gemini-2.5-flash',
      contents: researchPrompt,
      config: {
        systemInstruction,
        tools: [{ googleSearch: {} }],
      },
    });

    for await (const chunk of responseStream) {
      if (chunk.text) {
        yield { type: 'text', payload: chunk.text };
      }
      // FIX: Extract URLs from groundingChunks.
      if (chunk.candidates?.[0]?.groundingMetadata?.groundingChunks) {
        const sources = chunk.candidates[0].groundingMetadata.groundingChunks
          .map((c: any) => ({
            uri: c.web?.uri || '',
            title: c.web?.title || c.web?.uri || 'Untitled',
          }))
          .filter((s: Source) => s.uri && s.uri.startsWith('http'));
        if (sources.length > 0) {
          yield { type: 'sources', payload: sources };
        }
      }
    }
    return;
  }

  const commandHandlers: Record<string, (content: string, appLanguage: string) => string> = {
    '/summarize ': () => `You are an expert summarizer. Summarize the following text concisely and accurately.`,
    '/translate ': (content: string) => {
      const match = content.match(/^to\s+([a-zA-Z\s]+):/i);
      const targetLanguage = match ? match[1].trim() : 'the specified language';
      return `You are a translation expert. Translate the following text to ${targetLanguage}. Only return the translated text.`;
    },
    '/explain ': () => `You are a teacher. Explain the following concept step-by-step in a clear and easy-to-understand manner.`,
    '/opinion ': () => `You are an AI assistant. Provide a thoughtful and balanced opinion or suggestion on the following topic. Clearly state that this is your opinion as an AI.`,
    '/math ': () => `You are a math expert. Solve the following problem and show your work step-by-step.`,
    '/email ': () => `You are an expert email writer. Write a professional and clear email based on the following prompt.`,
    '/article ': () => `You are a skilled article writer. Write a well-structured and informative article on the following topic.`,
    '/post ': () => `You are a social media expert. Write a short, engaging post for social media about the following.`,
    '/poem ': () => `You are a poet. Write a beautiful and evocative poem based on the following prompt.`,
  };

  for (const command in commandHandlers) {
    if (prompt.startsWith(command)) {
      const content = prompt.substring(command.length);
      const systemInstruction = commandHandlers[command](content, language);

      const responseStream = await ai.models.generateContentStream({
        model: 'gemini-2.5-flash',
        contents: content,
        config: { systemInstruction },
      });

      for await (const chunk of responseStream) {
        if (chunk.text) {
          yield { type: 'text', payload: chunk.text };
        }
      }
      return;
    }
  }

  if (file) {
    const imagePart = await fileToGenerativePart(file);
    const textPart = { text: prompt };
    try {
        // FIX: Use 'gemini-2.5-flash-image-preview' for image editing/queries.
        const response = await ai.models.generateContent({
          model: 'gemini-2.5-flash-image-preview',
          contents: { parts: [imagePart, textPart] },
          config: {
              systemInstruction,
              responseModalities: [Modality.IMAGE, Modality.TEXT],
          },
        });
        let hasYielded = false;
        for (const part of response.candidates[0].content.parts) {
          if (part.text) {
            yield { type: 'text', payload: part.text };
            hasYielded = true;
          } else if (part.inlineData) {
            const base64ImageBytes: string = part.inlineData.data;
            const mimeType = part.inlineData.mimeType;
            const imageUrl = `data:${mimeType};base64,${base64ImageBytes}`;
            yield { type: 'imageUrl', payload: imageUrl };
            hasYielded = true;
          }
        }
        if (!hasYielded) {
             yield { type: 'text', payload: "I've processed the image, but I don't have a specific text or image response. How else can I help?" };
        }
    } catch (error) {
        console.error("Image processing failed:", error);
        yield { type: 'text', payload: "Sorry, I couldn't process the image. This feature is experimental." };
    }
    return;
  }

  // FIX: Use 'gemini-2.5-flash' for general text tasks and stream the response.
  const responseStream = await ai.models.generateContentStream({
    model: 'gemini-2.5-flash',
    contents: prompt,
    config: { systemInstruction }
  });

  for await (const chunk of responseStream) {
    if (chunk.text) {
      yield { type: 'text', payload: chunk.text };
    }
  }
}