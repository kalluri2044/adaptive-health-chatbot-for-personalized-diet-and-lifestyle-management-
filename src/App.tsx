import React, { useState, useEffect } from 'react';
import { UserProfile, Recommendation, ChatMessage } from './types';
import { generateHealthRecommendation, chatWithAI, refreshMeal } from './lib/gemini';
import { storage } from './lib/storage';
import { 
  Activity, 
  History as HistoryIcon, 
  MessageSquare, 
  User as UserIcon, 
  LogOut, 
  Moon, 
  Sun,
  Plus,
  ChevronRight,
  Heart,
  Droplets,
  Zap,
  Scale,
  Utensils,
  RefreshCw,
  Sparkles,
  ArrowRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';
import ReactMarkdown from 'react-markdown';
import { cn } from './lib/utils';

// --- Components ---

const LoadingSpinner = () => (
  <div className="flex items-center justify-center p-8">
    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
  </div>
);

const Auth = ({ onAuthSuccess }: { onAuthSuccess: (user: UserProfile) => void }) => {
  const [isRegistering, setIsRegistering] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState('male');
  const [height, setHeight] = useState('');
  const [weight, setWeight] = useState('');
  const [dietaryPreference, setDietaryPreference] = useState('veg');
  const [healthConditions, setHealthConditions] = useState('');
  const [activityLevel, setActivityLevel] = useState('moderate');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isRegistering) {
        if (password !== confirmPassword) {
          throw new Error("Passwords do not match");
        }
        
        const profileData: UserProfile = {
          uid: crypto.randomUUID(),
          name: name,
          email: email,
          age: parseInt(age),
          gender: gender as any,
          height: parseInt(height),
          weight: parseInt(weight),
          activityLevel: activityLevel as any,
          foodPreference: dietaryPreference as any,
          medicalConditions: healthConditions.split(',').map(s => s.trim()).filter(s => s),
          createdAt: new Date().toISOString()
        };
        
        storage.saveUser(profileData);
        onAuthSuccess(profileData);
      } else {
        const existingUser = storage.getUser();
        if (existingUser && existingUser.email === email) {
          onAuthSuccess(existingUser);
        } else {
          throw new Error("Invalid credentials or user not found locally");
        }
      }
    } catch (error: any) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 dark:bg-slate-950 p-4 py-12">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-2xl w-full bg-white dark:bg-slate-900 rounded-[2.5rem] shadow-2xl p-8 md:p-12 border border-slate-200 dark:border-slate-800"
      >
        <div className="text-center mb-10">
          <div className="w-20 h-20 bg-indigo-600 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-xl shadow-indigo-500/20">
            <Heart className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-3xl font-serif italic text-slate-900 dark:text-white mb-2 leading-tight">Adaptive Health Chatbot for <br className="hidden md:block" /> Personalized Diet & Lifestyle Management</h1>
          <p className="text-slate-500 dark:text-slate-400">
            {isRegistering ? "Create your local health blueprint" : "Welcome back to your local health journey"}
          </p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/10 border border-red-100 dark:border-red-900/30 text-red-600 dark:text-red-400 text-sm rounded-2xl flex items-center gap-3">
            <Activity className="w-4 h-4 shrink-0" />
            {error}
          </div>
        )}

        <form onSubmit={handleAuth} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {isRegistering && (
              <div className="md:col-span-2 space-y-2">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-1">Full Name</label>
                <input 
                  type="text" required value={name} onChange={e => setName(e.target.value)}
                  className="w-full p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 outline-none focus:ring-2 focus:ring-indigo-500 transition-all text-slate-900 dark:text-white"
                  placeholder="Rahul Kumar"
                />
              </div>
            )}
            
            <div className={cn("space-y-2", !isRegistering && "md:col-span-2")}>
              <label className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-1">Email ID</label>
              <input 
                type="email" required value={email} onChange={e => setEmail(e.target.value)}
                className="w-full p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 outline-none focus:ring-2 focus:ring-indigo-500 transition-all text-slate-900 dark:text-white"
                placeholder="rahul@example.com"
              />
            </div>

            <div className={cn("space-y-2", !isRegistering && "md:col-span-2")}>
              <label className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-1">Password</label>
              <input 
                type="password" required value={password} onChange={e => setPassword(e.target.value)}
                className="w-full p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 outline-none focus:ring-2 focus:ring-indigo-500 transition-all text-slate-900 dark:text-white"
                placeholder="••••••••"
              />
            </div>

            {isRegistering && (
              <>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-1">Confirm Password</label>
                  <input 
                    type="password" required value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)}
                    className="w-full p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 outline-none focus:ring-2 focus:ring-indigo-500 transition-all text-slate-900 dark:text-white"
                    placeholder="••••••••"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-1">Age</label>
                  <input 
                    type="number" required value={age} onChange={e => setAge(e.target.value)}
                    className="w-full p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 outline-none focus:ring-2 focus:ring-indigo-500 transition-all text-slate-900 dark:text-white"
                    placeholder="25"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-1">Gender</label>
                  <select 
                    value={gender} onChange={e => setGender(e.target.value)}
                    className="w-full p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 outline-none focus:ring-2 focus:ring-indigo-500 transition-all text-slate-900 dark:text-white appearance-none"
                  >
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-1">Height (cm)</label>
                  <input 
                    type="number" required value={height} onChange={e => setHeight(e.target.value)}
                    className="w-full p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 outline-none focus:ring-2 focus:ring-indigo-500 transition-all text-slate-900 dark:text-white"
                    placeholder="175"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-1">Weight (kg)</label>
                  <input 
                    type="number" required value={weight} onChange={e => setWeight(e.target.value)}
                    className="w-full p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 outline-none focus:ring-2 focus:ring-indigo-500 transition-all text-slate-900 dark:text-white"
                    placeholder="70"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-1">Dietary Preference</label>
                  <select 
                    value={dietaryPreference} onChange={e => setDietaryPreference(e.target.value)}
                    className="w-full p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 outline-none focus:ring-2 focus:ring-indigo-500 transition-all text-slate-900 dark:text-white appearance-none"
                  >
                    <option value="veg">Vegetarian</option>
                    <option value="non-veg">Non-Vegetarian</option>
                    <option value="vegan">Vegan</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-1">Activity Level</label>
                  <select 
                    value={activityLevel} onChange={e => setActivityLevel(e.target.value)}
                    className="w-full p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 outline-none focus:ring-2 focus:ring-indigo-500 transition-all text-slate-900 dark:text-white appearance-none"
                  >
                    <option value="low">Low (Sedentary)</option>
                    <option value="moderate">Moderate (Normal)</option>
                    <option value="high">High (Athlete/Heavy Work)</option>
                  </select>
                </div>

                <div className="md:col-span-2 space-y-2">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-1">Health Conditions</label>
                  <input 
                    type="text" value={healthConditions} onChange={e => setHealthConditions(e.target.value)}
                    className="w-full p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 outline-none focus:ring-2 focus:ring-indigo-500 transition-all text-slate-900 dark:text-white"
                    placeholder="Diabetes, High BP, etc. (Optional)"
                  />
                </div>
              </>
            )}
          </div>

          <button
            type="submit" disabled={loading}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4 px-6 rounded-2xl transition-all shadow-xl shadow-indigo-500/20 flex items-center justify-center gap-3 active:scale-[0.98] disabled:opacity-50"
          >
            {loading ? <LoadingSpinner /> : (isRegistering ? "Create Profile" : "Sign In")}
            {!loading && <ArrowRight className="w-5 h-5" />}
          </button>
        </form>

        <p className="mt-10 text-center text-sm text-slate-500">
          {isRegistering ? "Already have an account?" : "Don't have a health profile yet?"}{" "}
          <button 
            onClick={() => { setIsRegistering(!isRegistering); setError(''); }}
            className="text-indigo-600 font-bold hover:underline"
          >
            {isRegistering ? "Sign In" : "Register Now"}
          </button>
        </p>
      </motion.div>
    </div>
  );
};

const ProfileForm = ({ profile, onSave }: { profile: UserProfile | null, onSave: (data: Partial<UserProfile>) => void }) => {
  const [formData, setFormData] = useState<Partial<UserProfile>>(profile || {
    age: 25,
    gender: 'male',
    height: 170,
    weight: 70,
    activityLevel: 'moderate',
    foodPreference: 'veg',
    allergies: [],
    medicalConditions: []
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-2xl mx-auto glass-card p-10 rounded-[2.5rem] shadow-2xl">
      <h2 className="text-3xl font-serif italic text-slate-900 dark:text-white mb-8">Edit Health Profile</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-2">
          <label className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-1">Age</label>
          <input 
            type="number" 
            value={formData.age} 
            onChange={e => setFormData({...formData, age: parseInt(e.target.value)})}
            className="w-full p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
          />
        </div>
        <div className="space-y-2">
          <label className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-1">Gender</label>
          <select 
            value={formData.gender} 
            onChange={e => setFormData({...formData, gender: e.target.value as any})}
            className="w-full p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500 transition-all appearance-none"
          >
            <option value="male">Male</option>
            <option value="female">Female</option>
            <option value="other">Other</option>
          </select>
        </div>
        <div className="space-y-2">
          <label className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-1">Height (cm)</label>
          <input 
            type="number" 
            value={formData.height} 
            onChange={e => setFormData({...formData, height: parseInt(e.target.value)})}
            className="w-full p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
          />
        </div>
        <div className="space-y-2">
          <label className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-1">Weight (kg)</label>
          <input 
            type="number" 
            value={formData.weight} 
            onChange={e => setFormData({...formData, weight: parseInt(e.target.value)})}
            className="w-full p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
          />
        </div>
        <div className="space-y-2">
          <label className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-1">Activity Level</label>
          <select 
            value={formData.activityLevel} 
            onChange={e => setFormData({...formData, activityLevel: e.target.value as any})}
            className="w-full p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500 transition-all appearance-none"
          >
            <option value="low">Low (Sedentary)</option>
            <option value="moderate">Moderate (Normal)</option>
            <option value="high">High (Athlete/Heavy Work)</option>
          </select>
        </div>
        <div className="space-y-2">
          <label className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-1">Dietary Preference</label>
          <select 
            value={formData.foodPreference} 
            onChange={e => setFormData({...formData, foodPreference: e.target.value as any})}
            className="w-full p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500 transition-all appearance-none"
          >
            <option value="veg">Vegetarian</option>
            <option value="non-veg">Non-Vegetarian</option>
            <option value="vegan">Vegan</option>
          </select>
        </div>
      </div>

      <div className="space-y-2">
        <label className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-1">Medical Conditions (Diabetes, BP, etc.)</label>
        <input 
          type="text" 
          placeholder="e.g. diabetes, hypertension"
          value={formData.medicalConditions?.join(', ')} 
          onChange={e => setFormData({...formData, medicalConditions: e.target.value.split(',').map(s => s.trim()).filter(s => s)})}
          className="w-full p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
        />
      </div>

      <button 
        type="submit"
        className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-5 px-6 rounded-2xl transition-all shadow-xl shadow-indigo-500/20 active:scale-[0.98]"
      >
        Update Health Blueprint
      </button>
    </form>
  );
};

const Dashboard = ({ profile, latestRecommendation, onNewRecommendation }: { profile: UserProfile, latestRecommendation: Recommendation | null, onNewRecommendation: () => void }) => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [symptoms, setSymptoms] = useState('');
  const [mood, setMood] = useState('normal');
  const [refreshing, setRefreshing] = useState<{ [key: string]: boolean }>({});

  const handleGenerate = async () => {
    setIsGenerating(true);
    try {
      const rec = await generateHealthRecommendation(profile, symptoms.split(',').map(s => s.trim()).filter(s => s), mood);
      storage.addRecommendation({
        ...rec,
        userId: profile.uid
      } as Recommendation);
      
      onNewRecommendation();
      setSymptoms('');
    } catch (error: any) {
      console.error("Generation Error:", error);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleRefreshMeal = async (mealType: 'breakfast' | 'lunch' | 'dinner') => {
    if (!latestRecommendation) return;
    setRefreshing(prev => ({ ...prev, [mealType]: true }));
    try {
      const newMealContent = await refreshMeal(profile, mealType, latestRecommendation.dietPlan[mealType]);
      
      const updatedDietPlan = { ...latestRecommendation.dietPlan, [mealType]: newMealContent };
      storage.updateRecommendation(latestRecommendation.id!, { dietPlan: updatedDietPlan });
      
      onNewRecommendation();
    } catch (error) {
      console.error("Refresh Error:", error);
    } finally {
      setRefreshing(prev => ({ ...prev, [mealType]: false }));
    }
  };

  return (
    <div className="space-y-12">
      {/* Header Section */}
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <motion.h1 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="text-4xl md:text-5xl font-serif italic text-slate-900 dark:text-white"
          >
            Namaste, {profile.name}
          </motion.h1>
          <p className="text-slate-500 dark:text-slate-400 mt-2 font-medium">Your personalized Indian health blueprint for today.</p>
        </div>
        <motion.div 
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="bg-indigo-600 px-6 py-3 rounded-2xl flex items-center gap-3 text-white shadow-xl shadow-indigo-500/30 cursor-default"
        >
          <Sparkles className="w-5 h-5" />
          <span className="text-sm font-bold uppercase tracking-wider">AI Coach Active</span>
        </motion.div>
      </section>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard icon={<Scale className="w-5 h-5" />} label="BMI" value={latestRecommendation?.bmi.toFixed(1) || '--'} color="indigo" />
        <StatCard icon={<Zap className="w-5 h-5" />} label="BMR" value={`${latestRecommendation?.bmr.toFixed(0) || '--'} kcal`} color="orange" />
        <StatCard icon={<Activity className="w-5 h-5" />} label="TDEE" value={`${latestRecommendation?.tdee.toFixed(0) || '--'} kcal`} color="green" />
        <StatCard icon={<Droplets className="w-5 h-5" />} label="Water Need" value="2.5 - 3.0 L" color="cyan" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Input Section */}
        <div className="lg:col-span-4 space-y-6">
          <div className="glass-card p-8 rounded-3xl sticky top-24">
            <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-6 flex items-center gap-2">
              <Plus className="w-5 h-5 text-indigo-600" />
              Daily Update
            </h3>
            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Current Symptoms</label>
                <input 
                  type="text" 
                  placeholder="e.g. headache, cold"
                  value={symptoms}
                  onChange={e => setSymptoms(e.target.value)}
                  className="w-full p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Your Mood</label>
                <div className="grid grid-cols-2 gap-2">
                  {['normal', 'happy', 'stressed', 'tired'].map((m) => (
                    <button
                      key={m}
                      onClick={() => setMood(m)}
                      className={cn(
                        "py-3 px-4 rounded-xl text-sm font-medium transition-all capitalize",
                        mood === m 
                          ? "bg-indigo-600 text-white shadow-lg shadow-indigo-500/20" 
                          : "bg-slate-50 dark:bg-slate-800/50 text-slate-600 dark:text-slate-400 hover:bg-white dark:hover:bg-slate-800"
                      )}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>
              <button 
                onClick={handleGenerate}
                disabled={isGenerating}
                className="w-full bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold py-4 px-6 rounded-2xl transition-all flex items-center justify-center gap-3 hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50"
              >
                {isGenerating ? <LoadingSpinner /> : <><Sparkles className="w-5 h-5" /> Generate Indian Plan</>}
              </button>
            </div>
          </div>
        </div>

        {/* Recommendations Section */}
        <div className="lg:col-span-8 space-y-8">
          <AnimatePresence mode="wait">
            {latestRecommendation ? (
              <motion.div 
                key={latestRecommendation.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-8"
              >
                <div className="glass-card p-8 rounded-3xl">
                  <div className="flex items-center justify-between mb-8">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-lg">
                        <Utensils className="w-6 h-6" />
                      </div>
                      <h3 className="text-2xl font-bold text-slate-900 dark:text-white">Authentic Indian Diet</h3>
                    </div>
                  </div>
                  
                  <div className="space-y-6">
                    <MealRow 
                      type="breakfast" 
                      content={latestRecommendation.dietPlan.breakfast} 
                      onRefresh={() => handleRefreshMeal('breakfast')} 
                      isRefreshing={refreshing['breakfast']}
                    />
                    <MealRow 
                      type="lunch" 
                      content={latestRecommendation.dietPlan.lunch} 
                      onRefresh={() => handleRefreshMeal('lunch')} 
                      isRefreshing={refreshing['lunch']}
                    />
                    <MealRow 
                      type="dinner" 
                      content={latestRecommendation.dietPlan.dinner} 
                      onRefresh={() => handleRefreshMeal('dinner')} 
                      isRefreshing={refreshing['dinner']}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="glass-card p-8 rounded-3xl">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="w-10 h-10 bg-orange-100 dark:bg-orange-900/30 rounded-xl flex items-center justify-center">
                        <Activity className="w-5 h-5 text-orange-600" />
                      </div>
                      <h3 className="text-xl font-bold text-slate-900 dark:text-white">Lifestyle Tips</h3>
                    </div>
                    <ul className="space-y-4">
                      {latestRecommendation.lifestyleSuggestions.map((s, i) => (
                        <li key={i} className="flex items-start gap-3">
                          <ArrowRight className="w-4 h-4 mt-1 text-orange-500 shrink-0" />
                          <span className="text-slate-700 dark:text-slate-300 text-sm leading-relaxed">{s}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="bg-indigo-600 p-8 rounded-3xl text-white shadow-2xl shadow-indigo-500/30 relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-8 opacity-10">
                      <Sparkles className="w-24 h-24" />
                    </div>
                    <h4 className="text-sm font-bold uppercase tracking-widest mb-4 opacity-80">AI Insight</h4>
                    <p className="text-lg font-serif italic leading-relaxed">
                      "{latestRecommendation.explanation}"
                    </p>
                  </div>
                </div>
              </motion.div>
            ) : (
              <NoResults message="Fill in your profile and feeling to get your first Indian diet plan." />
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

const StatCard = ({ icon, label, value, color }: { icon: React.ReactNode, label: string, value: string, color: string }) => (
  <div className="glass-card p-6 rounded-3xl group hover:scale-[1.03] transition-all duration-300">
    <div className="flex items-center gap-4 mb-3">
      <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center transition-colors", {
        "bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600": color === 'indigo',
        "bg-orange-100 dark:bg-orange-900/30 text-orange-600": color === 'orange',
        "bg-green-100 dark:bg-green-900/30 text-green-600": color === 'green',
        "bg-cyan-100 dark:bg-cyan-900/30 text-cyan-600": color === 'cyan',
      })}>
        {icon}
      </div>
      <span className="text-sm font-bold text-slate-400 uppercase tracking-widest">{label}</span>
    </div>
    <p className="text-3xl font-bold text-slate-900 dark:text-white">{value}</p>
  </div>
);

const MealRow = ({ type, content, onRefresh, isRefreshing }: { type: string, content: string, onRefresh: () => void, isRefreshing?: boolean }) => (
  <div className="group relative bg-slate-50 dark:bg-slate-800/30 p-6 rounded-2xl border border-slate-100 dark:border-slate-800 hover:border-indigo-200 dark:hover:border-indigo-900/50 transition-all">
    <div className="flex items-start justify-between gap-4">
      <div className="space-y-1 pr-12">
        <span className={cn("text-[10px] font-bold uppercase tracking-[0.2em] px-2 py-1 rounded bg-white dark:bg-slate-800 shadow-sm", {
          "text-indigo-600": type === 'breakfast',
          "text-green-600": type === 'lunch',
          "text-purple-600": type === 'dinner',
        })}>{type}</span>
        <div className="mt-2 text-slate-700 dark:text-slate-300 leading-relaxed text-sm">
          <ReactMarkdown>{content}</ReactMarkdown>
        </div>
      </div>
      <button 
        onClick={onRefresh}
        disabled={isRefreshing}
        className="shrink-0 p-3 rounded-xl bg-white dark:bg-slate-800 text-slate-400 hover:text-indigo-600 hover:scale-110 active:scale-95 shadow-sm transition-all border border-slate-100 dark:border-slate-700"
        title="Get alternate option"
      >
        <RefreshCw className={cn("w-5 h-5", isRefreshing && "animate-spin text-indigo-600")} />
      </button>
    </div>
  </div>
);

const NoResults = ({ message }: { message: string }) => (
  <div className="h-full flex flex-col items-center justify-center text-center p-16 glass-card rounded-[3rem] border-2 border-dashed">
    <div className="w-24 h-24 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mb-8">
      <Sparkles className="w-12 h-12 text-indigo-300" />
    </div>
    <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-4">Awaiting Your Daily Pulse</h3>
    <p className="text-slate-500 dark:text-slate-400 max-w-sm text-lg italic">
      "{message}"
    </p>
  </div>
);

const History = ({ recommendations }: { recommendations: Recommendation[] }) => {
  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Your Health Journey</h2>
      <div className="grid grid-cols-1 gap-4">
        {recommendations.map((rec) => (
          <motion.div 
            key={rec.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-all"
          >
            <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
              <div>
                <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                  {new Date(rec.createdAt).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                </p>
                <div className="flex gap-2 mt-1">
                  {rec.symptoms.map((s, i) => (
                    <span key={i} className="text-[10px] font-bold uppercase px-2 py-0.5 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-full">
                      {s}
                    </span>
                  ))}
                </div>
              </div>
              <div className="flex items-center gap-6">
                <div className="text-center">
                  <p className="text-xs text-slate-500 uppercase">BMI</p>
                  <p className="font-bold text-slate-900 dark:text-white">{rec.bmi.toFixed(1)}</p>
                </div>
                <div className="text-center">
                  <p className="text-xs text-slate-500 uppercase">TDEE</p>
                  <p className="font-bold text-slate-900 dark:text-white">{rec.tdee.toFixed(0)}</p>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 border-t border-slate-100 dark:border-slate-800 pt-4">
              <div>
                <p className="text-xs font-bold text-slate-400 uppercase mb-1">Breakfast</p>
                <p className="text-sm text-slate-700 dark:text-slate-300 line-clamp-2">{rec.dietPlan.breakfast}</p>
              </div>
              <div>
                <p className="text-xs font-bold text-slate-400 uppercase mb-1">Lunch</p>
                <p className="text-sm text-slate-700 dark:text-slate-300 line-clamp-2">{rec.dietPlan.lunch}</p>
              </div>
              <div>
                <p className="text-xs font-bold text-slate-400 uppercase mb-1">Dinner</p>
                <p className="text-sm text-slate-700 dark:text-slate-300 line-clamp-2">{rec.dietPlan.dinner}</p>
              </div>
            </div>
          </motion.div>
        ))}
        {recommendations.length === 0 && (
          <div className="text-center py-20 bg-slate-50 dark:bg-slate-900/50 rounded-2xl border-2 border-dashed border-slate-200 dark:border-slate-800">
            <HistoryIcon className="w-12 h-12 text-slate-300 mx-auto mb-4" />
            <p className="text-slate-500 dark:text-slate-400">No history found. Start your journey today!</p>
          </div>
        )}
      </div>
    </div>
  );
};

const Chatbot = ({ profile }: { profile: UserProfile }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const loadedChats = storage.getChatMessages();
    setMessages(loadedChats);
  }, []);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMsg: ChatMessage = {
      userId: profile.uid,
      role: 'user',
      content: input,
      createdAt: new Date().toISOString()
    };

    storage.addChatMessage(userMsg);
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const aiResponse = await chatWithAI(input, profile, messages);
      const assistantMsg: ChatMessage = {
        userId: profile.uid,
        role: 'assistant',
        content: aiResponse,
        createdAt: new Date().toISOString()
      };
      storage.addChatMessage(assistantMsg);
      setMessages(prev => [...prev, assistantMsg]);
    } catch (error: any) {
      console.error("Chat Error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-12rem)] bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
      <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center gap-3">
        <div className="w-8 h-8 bg-indigo-100 dark:bg-indigo-900/30 rounded-full flex items-center justify-center">
          <MessageSquare className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
        </div>
        <div>
          <h3 className="font-bold text-slate-900 dark:text-white">Health Assistant Chat</h3>
          <p className="text-[10px] text-green-500 font-bold uppercase">Online</p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 && (
          <div className="text-center py-8">
            <p className="text-sm text-slate-500 dark:text-slate-400">Ask me anything about your health or diet!</p>
          </div>
        )}
        {messages.map((msg, i) => (
          <div key={i} className={cn("flex", msg.role === 'user' ? "justify-end" : "justify-start")}>
            <div className={cn(
              "max-w-[80%] p-4 rounded-2xl text-sm",
              msg.role === 'user' 
                ? "bg-indigo-600 text-white rounded-tr-none" 
                : "bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-200 rounded-tl-none"
            )}>
              <div className="markdown-body prose prose-sm dark:prose-invert max-w-none">
                <ReactMarkdown>
                  {msg.content}
                </ReactMarkdown>
              </div>
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-slate-100 dark:bg-slate-800 p-4 rounded-2xl rounded-tl-none">
              <div className="flex gap-1">
                <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" />
                <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:0.2s]" />
                <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:0.4s]" />
              </div>
            </div>
          </div>
        )}
      </div>

      <form onSubmit={handleSend} className="p-4 border-t border-slate-100 dark:border-slate-800 flex gap-2">
        <input 
          type="text" 
          value={input}
          onChange={e => setInput(e.target.value)}
          placeholder="Type your question..."
          className="flex-1 p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500"
        />
        <button 
          type="submit"
          disabled={!input.trim() || isLoading}
          className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white p-3 rounded-xl transition-all"
        >
          <ChevronRight className="w-6 h-6" />
        </button>
      </form>
    </div>
  );
};

// --- Main App ---

export default function App() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'history' | 'chat' | 'profile'>('dashboard');
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const refreshData = () => {
    const recs = storage.getRecommendations();
    setRecommendations(recs);
  };

  useEffect(() => {
    const savedUser = storage.getUser();
    if (savedUser) {
      setUser(savedUser);
      setProfile(savedUser);
      refreshData();
    }
    setIsLoading(false);
  }, []);

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  const handleSaveProfile = (data: Partial<UserProfile>) => {
    if (!user) return;
    const newProfile: UserProfile = {
      ...user,
      ...data
    } as UserProfile;
    
    storage.saveUser(newProfile);
    setProfile(newProfile);
    setUser(newProfile);
    setActiveTab('dashboard');
  };

  const handleSignOut = () => {
    storage.clearUser();
    storage.clearChats();
    setUser(null);
    setProfile(null);
    setRecommendations([]);
  };

  if (isLoading) return <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950"><LoadingSpinner /></div>;
  if (!user) return <Auth onAuthSuccess={(u) => { setUser(u); setProfile(u); refreshData(); }} />;
  if (!profile && activeTab !== 'profile') {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 p-4 md:p-8">
        <ProfileForm profile={null} onSave={handleSaveProfile} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 px-4 md:px-8 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Heart className="w-6 h-6 text-indigo-600" />
            <span className="font-bold text-lg hidden md:block">Adaptive Health Chatbot</span>
          </div>
          
          <div className="flex items-center gap-1 md:gap-4">
            <button 
              onClick={() => setActiveTab('dashboard')}
              className={cn("nav-btn", activeTab === 'dashboard' ? "nav-btn-active" : "nav-btn-inactive")}
            >
              <Activity className="w-5 h-5" />
              <span className="text-sm font-bold uppercase tracking-wider hidden md:block">Dashboard</span>
            </button>
            <button 
              onClick={() => setActiveTab('history')}
              className={cn("nav-btn", activeTab === 'history' ? "nav-btn-active" : "nav-btn-inactive")}
            >
              <HistoryIcon className="w-5 h-5" />
              <span className="text-sm font-bold uppercase tracking-wider hidden md:block">History</span>
            </button>
            <button 
              onClick={() => setActiveTab('chat')}
              className={cn("nav-btn", activeTab === 'chat' ? "nav-btn-active" : "nav-btn-inactive")}
            >
              <MessageSquare className="w-5 h-5" />
              <span className="text-sm font-bold uppercase tracking-wider hidden md:block">AI Coach</span>
            </button>
            <div className="w-px h-6 bg-slate-200 dark:bg-slate-800 mx-1 md:mx-2" />
            <button 
              onClick={() => setIsDarkMode(!isDarkMode)}
              className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-all"
            >
              {isDarkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
            <button 
              onClick={() => setActiveTab('profile')}
              className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-all"
            >
              <UserIcon className="w-5 h-5" />
            </button>
            <button 
              onClick={handleSignOut}
              className="p-2 rounded-xl hover:bg-red-50 dark:hover:bg-red-900/20 text-red-500 transition-all"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto p-4 md:p-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            {activeTab === 'dashboard' && profile && (
              <Dashboard 
                profile={profile} 
                latestRecommendation={recommendations[0] || null} 
                onNewRecommendation={refreshData} 
              />
            )}
            {activeTab === 'history' && (
              <History recommendations={recommendations} />
            )}
            {activeTab === 'chat' && profile && (
              <Chatbot profile={profile} />
            )}
            {activeTab === 'profile' && (
              <ProfileForm profile={profile} onSave={handleSaveProfile} />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Footer Disclaimer */}
      <footer className="max-w-7xl mx-auto p-8 text-center border-t border-slate-200 dark:border-slate-800">
        <p className="text-xs text-slate-500 dark:text-slate-500 max-w-2xl mx-auto">
          ⚠️ <strong>Disclaimer:</strong> This application provides general health recommendations generated by AI and is not a substitute for professional medical advice, diagnosis, or treatment. Always seek the advice of your physician or other qualified health provider with any questions you may have regarding a medical condition.
        </p>
      </footer>
    </div>
  );
}
