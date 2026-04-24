import { UserProfile, Recommendation, ChatMessage } from '../types';

const KEYS = {
  USER: 'health_app_user',
  RECOMMENDATIONS: 'health_app_recommendations',
  CHATS: 'health_app_chats',
};

export const storage = {
  // User Profile
  saveUser: (user: UserProfile) => {
    localStorage.setItem(KEYS.USER, JSON.stringify(user));
  },
  getUser: (): UserProfile | null => {
    const data = localStorage.getItem(KEYS.USER);
    return data ? JSON.parse(data) : null;
  },
  clearUser: () => {
    localStorage.removeItem(KEYS.USER);
  },

  // Recommendations
  addRecommendation: (rec: Recommendation) => {
    const recs = storage.getRecommendations();
    const newRec = { ...rec, id: crypto.randomUUID(), createdAt: new Date().toISOString() };
    recs.unshift(newRec);
    localStorage.setItem(KEYS.RECOMMENDATIONS, JSON.stringify(recs));
    return newRec;
  },
  getRecommendations: (): Recommendation[] => {
    const data = localStorage.getItem(KEYS.RECOMMENDATIONS);
    return data ? JSON.parse(data) : [];
  },
  updateRecommendation: (id: string, updates: Partial<Recommendation>) => {
    const recs = storage.getRecommendations();
    const index = recs.findIndex(r => r.id === id);
    if (index !== -1) {
      recs[index] = { ...recs[index], ...updates };
      localStorage.setItem(KEYS.RECOMMENDATIONS, JSON.stringify(recs));
    }
  },

  // Chats
  addChatMessage: (msg: ChatMessage) => {
    const chats = storage.getChatMessages();
    chats.push(msg);
    localStorage.setItem(KEYS.CHATS, JSON.stringify(chats));
  },
  getChatMessages: (): ChatMessage[] => {
    const data = localStorage.getItem(KEYS.CHATS);
    return data ? JSON.parse(data) : [];
  },
  clearChats: () => {
    localStorage.removeItem(KEYS.CHATS);
  }
};
