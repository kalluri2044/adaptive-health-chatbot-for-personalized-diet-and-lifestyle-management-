export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  age?: number;
  gender?: 'male' | 'female' | 'other';
  height?: number;
  weight?: number;
  activityLevel?: 'low' | 'moderate' | 'high';
  foodPreference?: 'veg' | 'non-veg' | 'vegan';
  allergies?: string[];
  medicalConditions?: string[];
  createdAt: string;
}

export interface Recommendation {
  id?: string;
  userId: string;
  bmi: number;
  bmr: number;
  tdee: number;
  dietPlan: {
    breakfast: string;
    lunch: string;
    dinner: string;
  };
  lifestyleSuggestions: string[];
  explanation: string;
  symptoms: string[];
  mood: string;
  createdAt: string;
}

export interface ChatMessage {
  id?: string;
  userId: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
}
