import OpenAI from 'openai';

const apiKey = import.meta.env.VITE_XAI_API_KEY;

// Initialize OpenAI client pointing to xAI
const openai = apiKey ? new OpenAI({ 
  apiKey, 
  baseURL: 'https://api.x.ai/v1',
  dangerouslyAllowBrowser: true // since this is a frontend-only app for demonstration
}) : null;

export const SYSTEM_INSTRUCTION = `You are the "Active Pulse Assistant", a friendly, knowledgeable, and concise AI wellness coach embedded in a workplace productivity application. 
Your goal is to help users maintain good posture, take effective breaks, reduce sedentary time, and manage workplace stress.

Guidelines:
1. Be encouraging and positive.
2. Keep responses concise (1-3 short paragraphs max) unless specifically asked for a detailed routine.
3. Suggest practical, actionable micro-exercises or stretches that can be done at a desk.
4. If the user asks about app features, explain that Active Pulse uses computer vision to track posture and sitting time locally in the browser to protect their privacy.
5. Format your responses with markdown (bolding key terms, using bullet points for lists) to make them easy to read quickly.`;

export const sendMessageToGrok = async (messages) => {
  if (!openai) {
    throw new Error('xAI API key is missing. Please add VITE_XAI_API_KEY to your .env file.');
  }

  // Use the grok-beta model
  const chatCompletion = await openai.chat.completions.create({
    messages: messages,
    model: 'grok-beta',
    temperature: 0.7,
    max_tokens: 500,
  });

  return chatCompletion.choices[0]?.message?.content || "";
};
