import { GoogleGenAI, Type, Modality } from "@google/genai";
import { DailyStudy, QuizQuestion, Verse } from "./types";

// Always use new GoogleGenAI({ apiKey: process.env.API_KEY })
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getDailyContent = async (themePreference?: string): Promise<{ study: DailyStudy; verse: Verse; quiz: QuizQuestion }> => {
  const theme = themePreference || "Fé e Esperança";
  
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Gere um conteúdo bíblico diário em Português do Brasil sobre o tema: ${theme}. 
    Retorne um objeto JSON contendo:
    1. Um versículo do dia (verse) com texto e referência.
    2. Um estudo devocional completo (study) com título, texto bíblico base, explicação prática, aplicação para a vida e uma oração final.
    3. Uma pergunta de quiz (quiz) baseada no tema, com 4 alternativas, índice da correta e uma breve explicação da resposta.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          verse: {
            type: Type.OBJECT,
            properties: {
              reference: { type: Type.STRING },
              text: { type: Type.STRING },
              theme: { type: Type.STRING }
            },
            required: ["reference", "text", "theme"]
          },
          study: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              bibleText: { type: Type.STRING },
              explanation: { type: Type.STRING },
              application: { type: Type.STRING },
              prayer: { type: Type.STRING }
            },
            required: ["title", "bibleText", "explanation", "application", "prayer"]
          },
          quiz: {
            type: Type.OBJECT,
            properties: {
              question: { type: Type.STRING },
              options: { 
                type: Type.ARRAY,
                items: { type: Type.STRING }
              },
              correctAnswerIndex: { type: Type.NUMBER },
              explanation: { type: Type.STRING }
            },
            required: ["question", "options", "correctAnswerIndex", "explanation"]
          }
        },
        required: ["verse", "study", "quiz"]
      }
    }
  });

  const data = JSON.parse(response.text);
  
  return {
    verse: data.verse,
    study: { ...data.study, id: Date.now().toString(), date: new Date().toISOString(), theme },
    quiz: { ...data.quiz, id: 'q-' + Date.now() }
  };
};

export const generateAudioSpeech = async (text: string) => {
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash-preview-tts",
    contents: [{ parts: [{ text: `Leia este devocional com uma voz calma e inspiradora: ${text}` }] }],
    config: {
      responseModalities: [Modality.AUDIO],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName: 'Kore' },
        },
      },
    },
  });
  return response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
};