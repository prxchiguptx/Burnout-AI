# Burnout AI 🚀
### AI-Powered Burnout Intelligence Platform

Burnout AI is a full-stack application that analyzes behavioral and emotional data to detect burnout risk, generate insights, and predict future emotional trends using machine learning.

---

## 🌟 Features

- 📊 Burnout score based on daily behavioral logs  
- 🧠 Sentiment analysis from journal entries  
- 🤖 ML-based emotional prediction  
- 📈 Visualization of trends and insights  
- 💡 AI-generated recommendations  
- 🔐 Secure authentication using JWT  
- 🌐 Full-stack architecture (FastAPI + Next.js)  

---

## 🛠️ Tech Stack

- **Backend:** FastAPI, Python  
- **Frontend:** Next.js, React, TypeScript  
- **Machine Learning:** Scikit-learn  
- **Database:** SQLite (SQLAlchemy ORM)  
- **Authentication:** JWT  
- **Visualization:** Charts (Recharts/Custom UI)  

---

## 📁 Project Structure
- burnout-ai/ # Backend (FastAPI)
- burnout-frontend/ # Frontend (Next.js)
- screenshots/ # UI screenshots

---

## ⚙️ Run Locally

### Backend
- cd burnout-ai
- python -m uvicorn app.main:app --reload
  
### Frontend
- cd burnout-frontend
- npm install
- npm run dev


👉 Open: http://localhost:3000

---

## 📸 Screenshots

### 🔐 Login Page
![Login](screenshots/login.png)

### 📊 Dashboard Overview
![Dashboard](screenshots/dashboard.png)

### 🤖 AI Prediction Model
![Prediction](screenshots/prediction.png)

### 📈 Emotional History
![History](screenshots/history.png)

### 📝 Daily Log & Reflection
![Form](screenshots/form.png)

---

## 🧠 How It Works

1. User logs daily behavioral data (sleep, study, focus, etc.)
2. User writes journal entries for emotional analysis  
3. System calculates burnout score using weighted metrics  
4. Sentiment analysis detects emotional trends  
5. ML model predicts future emotional state  
6. AI generates insights and recommendations  

---

## 🎯 Future Improvements

- Integrate FinBERT for advanced sentiment analysis  
- Deploy on cloud (AWS/GCP)  
- Improve ML model accuracy  
- Add real-time monitoring  

---

## 📌 Status

🚧 In Development

