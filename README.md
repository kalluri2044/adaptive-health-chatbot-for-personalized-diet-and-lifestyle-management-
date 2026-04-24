# Adaptive Health Chatbot for Personalized Diet and Lifestyle Management

This is a full-stack intelligent health assistant built with **React**, **Tailwind CSS**, **Firebase**, and **Gemini AI**.

## 🚀 Features
- **Smart Auth**: Registration captures age, weight, height, activity level, and medical conditions.
- **Indian Diet Focus**: Personalized meal plans featuring authentic Indian cuisine.
- **Meal Refresh**: One-click alternate Indian meal suggestions for every time of day.
- **AI Health Coach**: Real-time chatbot for health and nutrition queries.
- **History Tracking**: Securely store and view your health recommendation history.
- **Vibrant UI**: Professional Indigo theme with smooth animations and dark mode support.

---

## 🛠️ How to Run in VS Code

### 1. Prerequisites
- Install [Node.js](https://nodejs.org/) (v18 or higher recommended).
- Install [Visual Studio Code](https://code.visualstudio.com/).

### 2. Setup
1. **Open the Project**: Open VS Code and go to `File > Open Folder...`, then select this project directory.
2. **Terminal**: Open a new terminal in VS Code (`Ctrl + ` ` or `Terminal > New Terminal`).
3. **Install Dependencies**:
   ```bash
   npm install
   ```

### 3. Environment Variables
Create a file named `.env` in the root directory and add your keys:
```env
# Required for AI features
GEMINI_API_KEY=your_gemini_api_key_here

# Firebase Config (Optional - will use default app settings if available)
# VITE_FIREBASE_API_KEY=...
```
*Note: In the AI Studio preview environment, secrets are injected automatically.*

### 4. Direct Run
Start the development server:
```bash
npm run dev
```
The app will be available at `http://localhost:3000`.

---

## 📦 Core Dependencies
- **Frontend**: React 19, Framer Motion, Recharts, Lucide Icons.
- **Styling**: Tailwind CSS 4.
- **AI Integration**: Google Generative AI (@google/genai).
- **Backend/Database**: Firebase (Auth & Firestore).
- **Bundler**: Vite.

## 📄 License
Personal Project - For educational and health-tracking purposes.
