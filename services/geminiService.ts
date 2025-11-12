import { GoogleGenAI, Type, Chat } from '@google/genai';

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const generateColoringPageIdeas = async (theme: string, count: number): Promise<string[]> => {
  const prompt = `Based on the theme "${theme}", generate a JSON array with ${count} unique, simple, and fun subjects for a children's coloring book. The subjects should be single, distinct items or characters. For example, if the theme is "Jungle Animals", the output could be ["A friendly lion", "A monkey swinging on a vine", "A colorful toucan", "A sleepy sloth", "A baby elephant playing"].`;

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: prompt,
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.STRING,
        },
      },
    },
  });

  const ideas = JSON.parse(response.text);
  return ideas as string[];
};

export const generateImage = async (subject: string): Promise<string> => {
  const prompt = `A coloring book page for a child, featuring a cute ${subject}. The art must have thick, bold black outlines, be in black and white with absolutely no shading or color, and have a very simple, clean design on a plain white background.`;
  
  const response = await ai.models.generateImages({
    model: 'imagen-4.0-generate-001',
    prompt: prompt,
    config: {
      numberOfImages: 1,
      outputMimeType: 'image/png',
      aspectRatio: '1:1',
    },
  });

  if (!response.generatedImages || response.generatedImages.length === 0) {
    throw new Error('Image generation failed.');
  }

  return response.generatedImages[0].image.imageBytes;
};

export const generateColoringBook = async (theme: string, count: number): Promise<{ subject: string; image: string }[]> => {
  const ideas = await generateColoringPageIdeas(theme, count);
  if (!ideas || ideas.length !== count) {
    throw new Error('Failed to generate coloring page ideas.');
  }

  const pagePromises = ideas.map(async (idea) => {
    const image = await generateImage(idea);
    return { subject: idea, image };
  });

  const pages = await Promise.all(pagePromises);
  return pages;
};

// Chatbot services
export const startChat = (): Chat => {
  return ai.chats.create({
    model: 'gemini-2.5-flash',
    config: {
      systemInstruction: 'You are a friendly and enthusiastic art assistant for kids. Keep your answers short, fun, and easy to understand.',
    },
  });
};

export const sendMessageToBot = async (chat: Chat, message: string): Promise<string> => {
  const response = await chat.sendMessage({ message });
  return response.text;
};
