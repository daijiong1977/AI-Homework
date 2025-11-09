
import { GoogleGenAI, Type } from '@google/genai';
import type { Question, Plan } from '../types';

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const questionsSchema = {
  type: Type.ARRAY,
  items: {
    type: Type.OBJECT,
    properties: {
      question: {
        type: Type.STRING,
        description: 'The clarifying question to ask the user.'
      },
      options: {
        type: Type.ARRAY,
        items: {
          type: Type.STRING
        },
        description: 'A list of 3-4 multiple-choice options for the user.'
      },
    },
    required: ['question', 'options']
  }
};

const planSchema = {
  type: Type.OBJECT,
  properties: {
    difficulty: { type: Type.STRING, description: 'e.g., Easy, Medium, Hard, Challenging' },
    feasibility: { type: Type.STRING, description: 'e.g., 90% Realistic, 60% Ambitious' },
    why: { type: Type.STRING, description: 'A brief explanation for the difficulty and feasibility assessment.' },
    strategy: { type: Type.STRING, description: 'A 1-2 sentence high-level summary of the plan\'s approach.' },
    weeklyPlans: {
      type: Type.ARRAY,
      description: 'The detailed plan, broken down by week.',
      items: {
        type: Type.OBJECT,
        properties: {
          week: { type: Type.INTEGER },
          title: { type: Type.STRING, description: 'A title for the week\'s focus, e.g., "Week 1: Foundational Skills"' },
          tasks: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING, description: 'A unique ID for the task, e.g. t1' },
                day: { type: Type.INTEGER },
                text: { type: Type.STRING, description: 'The specific action item for that day.' },
                completed: { type: Type.BOOLEAN, description: 'Default to false.' }
              },
              required: ['id', 'day', 'text', 'completed'],
            }
          }
        },
        required: ['week', 'title', 'tasks'],
      }
    }
  },
  required: ['difficulty', 'feasibility', 'why', 'strategy', 'weeklyPlans'],
};

export const generateQuestions = async (goal: string, deadline: string): Promise<Question[]> => {
  const prompt = `Based on the goal "${goal}" with a deadline of "${deadline}", generate 2-3 essential clarifying questions to create a personalized plan. The user's answers will help understand their current experience, available time, and resources. Return the questions as a JSON array of objects. If the goal is simple (e.g. 'pack gym bag') and requires no clarification, return an empty array.`;

  try {
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
            responseMimeType: 'application/json',
            responseSchema: questionsSchema,
        }
    });
    
    const jsonText = response.text.trim();
    return JSON.parse(jsonText) as Question[];
  } catch (error) {
    console.error("Error generating questions:", error);
    return [];
  }
};

export const generatePlan = async (goal: string, deadline: string, answers: string[]): Promise<Plan> => {
  const prompt = `
    You are "Momentum," an expert AI coach. A user has provided the following information:
    - Goal: "${goal}"
    - Deadline: "${deadline}"
    - Their answers to clarifying questions: ${answers.join(', ')}

    Your task is to generate a comprehensive, step-by-step action plan.
    Return the plan as a single JSON object. The plan should be broken down into manageable weekly tasks.
  `;
  
  const response = await ai.models.generateContent({
      model: 'gemini-2.5-pro',
      contents: prompt,
      config: {
          responseMimeType: 'application/json',
          responseSchema: planSchema,
      }
  });

  const jsonText = response.text.trim();
  return JSON.parse(jsonText) as Plan;
};
