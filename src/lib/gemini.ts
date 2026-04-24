import { GoogleGenAI, Type } from "@google/genai";
import { Recommendation, UserProfile } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function generateHealthRecommendation(profile: UserProfile, symptoms: string[], mood: string): Promise<Partial<Recommendation>> {
  const prompt = `
    As an Adaptive Health Chatbot, provide a personalized Indian diet and lifestyle recommendation for the following user:
    - Name: ${profile.name}
    - Age: ${profile.age}
    - Gender: ${profile.gender}
    - Height: ${profile.height}cm
    - Weight: ${profile.weight}kg
    - Activity Level: ${profile.activityLevel}
    - Food Preference: ${profile.foodPreference}
    - Allergies: ${profile.allergies?.join(", ") || "None"}
    - Medical Conditions: ${profile.medicalConditions?.join(", ") || "None"}
    - Current Symptoms: ${symptoms.join(", ") || "None"}
    - Current Mood: ${mood}

    STRICTLY provide an INDIAN diet plan with popular and nutritious Indian meals (e.g., Poha, Idli, Dal, Roti, Sabzi).
    Include short, easy-to-follow recipes or descriptions for each meal.
    
    Calculate BMI, BMR (using Mifflin-St Jeor Equation), and TDEE.
    Provide a diet plan (breakfast, lunch, dinner) and lifestyle suggestions (sleep, exercise, water intake).
    Include a clear explanation for high-protein or specific recommendations based on user data.
  `;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          bmi: { type: Type.NUMBER },
          bmr: { type: Type.NUMBER },
          tdee: { type: Type.NUMBER },
          dietPlan: {
            type: Type.OBJECT,
            properties: {
              breakfast: { type: Type.STRING },
              lunch: { type: Type.STRING },
              dinner: { type: Type.STRING }
            },
            required: ["breakfast", "lunch", "dinner"]
          },
          lifestyleSuggestions: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
          },
          explanation: { type: Type.STRING }
        },
        required: ["bmi", "bmr", "tdee", "dietPlan", "lifestyleSuggestions", "explanation"]
      }
    }
  });

  const result = JSON.parse(response.text || "{}");
  return {
    ...result,
    symptoms,
    mood,
    userId: profile.uid,
    createdAt: new Date().toISOString()
  };
}

export async function refreshMeal(profile: UserProfile, mealType: 'breakfast' | 'lunch' | 'dinner', currentMeal: string): Promise<string> {
  const prompt = `
    The user is looking for an alternate option for their ${mealType} in an Indian diet.
    Current suggestion: ${currentMeal}
    User Profile:
    - Age: ${profile.age}
    - Activity: ${profile.activityLevel}
    - Preference: ${profile.foodPreference}
    - Medical: ${profile.medicalConditions?.join(", ") || "None"}

    Provide ONE different, healthy Indian meal option for ${mealType} with a brief recipe/description.
    Respond with ONLY the meal name and description.
  `;

  const result = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt
  });

  return result.text || currentMeal;
}

export async function chatWithAI(message: string, profile: UserProfile, history: any[]): Promise<string> {
  const systemInstruction = `
    You are an Adaptive Health Chatbot specialized in Indian health and nutrition. 
    You provide helpful, empathetic, and evidence-based advice focusing on Indian dietetics, local seasonal foods, and traditional yet healthy Indian recipes.
    
    User Profile:
    - Name: ${profile.name}
    - Age: ${profile.age}
    - Conditions: ${profile.medicalConditions?.join(", ") || "None"}
    - Allergies: ${profile.allergies?.join(", ") || "None"}

    When suggesting food, prioritize Indian meals (e.g., moong dal khichdi, ragi idli, sprout salads).
    Always include this disclaimer: "This application provides general health recommendations and is not a substitute for professional medical advice."
  `;

  const chat = ai.chats.create({
    model: "gemini-3-flash-preview",
    config: {
      systemInstruction,
    }
  });

  // Send history if needed, but for simplicity we'll just send the current message
  const response = await chat.sendMessage({ message });
  return response.text || "I'm sorry, I couldn't process that request.";
}
