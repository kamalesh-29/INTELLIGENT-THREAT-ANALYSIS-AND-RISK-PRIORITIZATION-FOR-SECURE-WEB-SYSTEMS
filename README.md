<p align="center">
  <img src="https://img.shields.io/badge/Python-3.12-blue?style=for-the-badge&logo=python&logoColor=white" />
  <img src="https://img.shields.io/badge/Flask-3.x-green?style=for-the-badge&logo=flask&logoColor=white" />
  <img src="https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black" />
  <img src="https://img.shields.io/badge/Vite-8-646CFF?style=for-the-badge&logo=vite&logoColor=white" />
  <img src="https://img.shields.io/badge/Machine%20Learning-Scikit--Learn-F7931E?style=for-the-badge&logo=scikit-learn&logoColor=white" />
  <img src="https://img.shields.io/badge/License-MIT-yellow?style=for-the-badge" />
</p>

# 🛡️ INTELLIGENT THREAT ANALYSIS AND RISK PRIORITIZATION FOR SECURE WEB SYSTEMS

> **A full-stack AI-powered cybersecurity platform** that performs real-time threat detection, attack classification, and automated IP blocking for web applications using Machine Learning.

---

## 📋 Table of Contents

- [Overview](#-overview)
- [Key Features](#-key-features)
- [System Architecture](#-system-architecture)
- [Tech Stack](#-tech-stack)
- [Attack Types Detected](#-attack-types-detected)
- [Project Structure](#-project-structure)
- [Getting Started](#-getting-started)
- [Screenshots](#-screenshots)
- [How It Works](#-how-it-works)
- [API Endpoints](#-api-endpoints)
- [Configuration](#-configuration)
- [Documentation](#-documentation)
- [Contributors](#-contributors)

---

## 🔍 Overview

This project implements an **Intelligent Threat Analysis and Risk Prioritization System** for secure web systems. It combines **machine learning models** with **rule-based detection** to identify, classify, and respond to cyber attacks in real-time.

The system consists of three main components:
1. **E-Commerce Web Application** — A fully functional online store that acts as the protected target system
2. **Flask Backend with ML Engine** — Processes incoming requests, detects threats using trained ML models, and manages IP blocking
3. **Security Monitoring Dashboard** — Real-time visualization of attacks, threat analytics, and admin controls

### 🎯 Problem Statement

Modern web applications face increasing cyber threats ranging from SQL Injection and Cross-Site Scripting (XSS) to Brute Force attacks and Denial of Service (DoS). Traditional rule-based firewalls often fail to detect sophisticated or obfuscated attack patterns. This project addresses these challenges by leveraging **AI/ML-powered threat detection** combined with **automated response mechanisms**.

---

## ✨ Key Features

| Feature | Description |
|---------|-------------|
| 🤖 **ML-Powered Detection** | Trained classification model identifies 7 types of cyber attacks with high accuracy |
| ⚡ **Real-Time Monitoring** | Live dashboard with auto-refreshing attack logs, charts, and statistics |
| 🔒 **Automated IP Blocking** | Malicious IPs are automatically blocked with configurable duration |
| 📊 **Interactive Analytics** | Pie charts, line graphs, and detailed attack tables with severity classification |
| 🛡️ **Three-Layer Defense** | Rule-based detection + ML classification + automated response |
| 🌐 **Full E-Commerce Platform** | Complete online store with products, cart, checkout, and payment |
| 👤 **User Authentication** | Secure login/register with brute force protection |
| 👑 **Admin Dashboard** | Manage blocked IPs, view attack logs, and monitor system health |
| 🔄 **Live Attack Feed** | Server-Sent Events (SSE) for real-time attack notifications |
| 💬 **AI Chatbot** | Integrated Gemini AI assistant for security guidance |
| 📱 **Responsive Design** | Modern, dark-themed UI optimized for all screen sizes |

---

## 🏗️ System Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│                        SYSTEM ARCHITECTURE                         │
├─────────────────────────────────────────────────────────────────────┤
│                                                                     │
│  ┌──────────────────┐    ┌──────────────────┐                      │
│  │   E-Commerce      │    │  Threat Analysis  │                     │
│  │   Frontend        │    │  Dashboard        │                     │
│  │   (React + Vite)  │    │  (React + Vite)   │                     │
│  │   Port: 5174      │    │  Port: 5173       │                     │
│  └────────┬─────────┘    └────────┬─────────┘                      │
│           │                       │                                 │
│           │      HTTP/REST API    │                                 │
│           └───────────┬───────────┘                                 │
│                       ▼                                             │
│  ┌─────────────────────────────────────────┐                       │
│  │         Flask Backend (Port: 5000)       │                       │
│  │                                          │                       │
│  │  ┌──────────┐  ┌──────────┐  ┌────────┐ │                       │
│  │  │ Rule-Based│  │ ML Model │  │  IP    │ │                       │
│  │  │ Detection │  │ Engine   │  │ Blocker│ │                       │
│  │  └──────────┘  └──────────┘  └────────┘ │                       │
│  │                                          │                       │
│  │  ┌──────────────────────────────────┐   │                       │
│  │  │     SQLite Database              │   │                       │
│  │  │  • attack_logs  • blocked_ips    │   │                       │
│  │  │  • users        • failed_logins  │   │                       │
│  │  └──────────────────────────────────┘   │                       │
│  └─────────────────────────────────────────┘                       │
│                                                                     │
└─────────────────────────────────────────────────────────────────────┘
```

---

## 🛠️ Tech Stack

### Backend
| Technology | Purpose |
|-----------|---------|
| **Python 3.12** | Core programming language |
| **Flask** | REST API framework |
| **Scikit-Learn** | Machine learning model training & inference |
| **SQLite** | Lightweight database for logs, users, and blocked IPs |
| **Joblib** | Model serialization (`.pkl` files) |
| **Flask-CORS** | Cross-Origin Resource Sharing |
| **NumPy** | Numerical computations for feature engineering |

### Frontend — E-Commerce Application
| Technology | Purpose |
|-----------|---------|
| **React 19** | UI component library |
| **Vite 8** | Build tool and dev server |
| **React Router v7** | Client-side routing |
| **Axios** | HTTP client for API calls |
| **Bootstrap 5** | UI styling framework |
| **Framer Motion** | Animations and transitions |
| **React Icons** | Icon library |

### Frontend — Threat Analysis Dashboard
| Technology | Purpose |
|-----------|---------|
| **React 19** | UI component library |
| **Vite 8** | Build tool and dev server |
| **React Router v7** | Client-side routing |
| **Recharts** | Data visualization (pie charts, line charts) |
| **Lucide React** | Modern icon library |
| **TailwindCSS 4** | Utility-first CSS framework |

---

## 🎯 Attack Types Detected

The system detects and responds to **7 major cyber attack categories**:

| # | Attack Type | Severity | Block Duration | Detection Method |
|---|------------|----------|---------------|-----------------|
| 1 | **SQL Injection** | 🔴 Critical | 1 hour | Pattern matching + ML |
| 2 | **CSRF** (Cross-Site Request Forgery) | 🔴 Critical | 1 hour | Header & bot validation |
| 3 | **Brute Force** | 🟡 Low | 15 minutes | Failed attempt counting |
| 4 | **Command Injection** | 🔴 Critical | 1 hour | ML model classification |
| 5 | **Directory Traversal** | 🔴 Critical | 1 hour | ML model classification |
| 6 | **XSS** (Cross-Site Scripting) | 🟠 Medium | 30 minutes | ML model classification |
| 7 | **DoS** (Denial of Service) | 🟠 Medium | 30 minutes | ML model + rate analysis |

### Three-Layer Defense System

```
Layer 1: Rule-Based Detection
├── SQL pattern matching (DROP, UNION SELECT, etc.)
├── Header validation (Origin, Referer)
├── Bot User-Agent detection (curl, postman, scrapy)
└── Failed login attempt tracking

Layer 2: Machine Learning Detection
├── Trained classification model
├── Feature extraction & scaling
├── Multi-class attack prediction
└── Confidence scoring

Layer 3: Automated Response
├── Real-time IP blocking
├── Forensic logging (payload, vector, metadata)
├── Admin notification via SSE
└── Auto-unblock after timeout
```

---

## 📁 Project Structure

```
Intelligence Attack/
│
├── WEB 1/                              # Core Application
│   ├── backend/                        # Flask Backend + ML Engine
│   │   ├── app.py                      # Main Flask application (2200+ lines)
│   │   ├── ecommerce_api.py            # E-commerce REST API endpoints
│   │   ├── init_ecommerce_db.py        # Database initialization
│   │   ├── generate_dataset.py         # Attack dataset generator
│   │   ├── generate_label_payloads.py  # Label payload generator
│   │   ├── train.ipynb                 # Model training notebook
│   │   ├── new_train.ipynb             # Updated training notebook
│   │   ├── attack_model.pkl            # Trained ML model
│   │   ├── scaler.pkl                  # Feature scaler
│   │   ├── label_encoder.pkl           # Label encoder
│   │   ├── attack_dataset.csv          # Training dataset
│   │   ├── attack_logs.db              # SQLite database
│   │   ├── models/                     # Additional trained models
│   │   │   ├── best_attack_model.pkl
│   │   │   ├── scaler.pkl
│   │   │   ├── label_encoder.pkl
│   │   │   ├── model_comparison.png
│   │   │   └── feature_importance.png
│   │   └── test_smoke.py               # Smoke tests
│   │
│   └── ecommerce-frontend/            # E-Commerce React App
│       ├── src/
│       │   ├── App.jsx                 # Main app with IP blocking
│       │   ├── AppWrapper.jsx          # Router wrapper with IP check
│       │   ├── pages/
│       │   │   ├── Home.jsx            # Landing page
│       │   │   ├── Products.jsx        # Product listing
│       │   │   ├── Cart.jsx            # Shopping cart
│       │   │   ├── Checkout.jsx        # Checkout process
│       │   │   ├── Login.jsx           # User authentication
│       │   │   ├── Register.jsx        # User registration
│       │   │   ├── AdminDashboard.jsx  # Admin panel
│       │   │   ├── BlockedIPs.jsx      # Blocked IPs management
│       │   │   ├── IPBlocked.jsx       # Blocked user error page
│       │   │   └── ...
│       │   ├── components/
│       │   ├── context/                # Auth & Cart context providers
│       │   ├── services/               # API & IP blocking services
│       │   └── routes/                 # App routing
│       └── package.json
│
├── Threat_attack/                      # Security Monitoring Dashboard
│   ├── src/
│   │   ├── App.jsx                     # Main dashboard app
│   │   ├── pages/
│   │   │   ├── Home.jsx                # Security landing page
│   │   │   ├── Dashboard.jsx           # Attack analytics dashboard
│   │   │   ├── LiveMonitoring.jsx      # Real-time attack feed
│   │   │   ├── AdminDashboard.jsx      # Admin controls
│   │   │   ├── BlockedIPs.jsx          # IP management
│   │   │   ├── Prevention.jsx          # Attack prevention guide
│   │   │   ├── Login.jsx               # Security portal login
│   │   │   └── Register.jsx            # Account creation
│   │   ├── components/
│   │   │   ├── Navbar.jsx              # Navigation bar
│   │   │   ├── AttackTable.jsx         # Attack log table
│   │   │   ├── Card.jsx                # Stats card component
│   │   │   ├── Chatbot.jsx             # AI chatbot (Gemini)
│   │   │   └── Filters.jsx             # Log filters
│   │   └── services/
│   │       ├── api.js                  # Backend API service
│   │       └── gemini.js               # Gemini AI integration
│   └── package.json
│
├── documents/                          # Project Documentation
│   ├── BATCH - 11.pptx                 # Project presentation
│   └── report.pdf                      # Detailed project report
│
├── 7_ATTACKS_GUIDANCE.md               # Detailed attack explanations
├── API_REFERENCE_EXAMPLES.md           # API documentation
├── IMPLEMENTATION_SUMMARY.md           # Implementation details
├── IP_BLOCKING_CONFIG.md               # IP blocking configuration
├── IP_BLOCKING_QUICK_START.md          # Quick start guide
├── requirements.txt.txt                # Python dependencies
└── README.md                           # This file
```

---

## 🚀 Getting Started

### Prerequisites

- **Python 3.12+** — [Download Python](https://www.python.org/downloads/)
- **Node.js 18+** — [Download Node.js](https://nodejs.org/)
- **Git** — [Download Git](https://git-scm.com/)

### Installation & Setup

#### 1️⃣ Clone the Repository

```bash
git clone https://github.com/kamalesh-29/INTELLIGENT-THREAT-ANALYSIS-AND-RISK-PRIORITIZATION-FOR-SECURE-WEB-SYSTEMS.git
cd INTELLIGENT-THREAT-ANALYSIS-AND-RISK-PRIORITIZATION-FOR-SECURE-WEB-SYSTEMS
```

#### 2️⃣ Start the Backend Server (Terminal 1)

```bash
cd "WEB 1/backend"
pip install flask flask-cors scikit-learn joblib numpy werkzeug
python app.py
```

> The backend will start on **http://localhost:5000**

#### 3️⃣ Start the E-Commerce Frontend (Terminal 2)

```bash
cd "WEB 1/ecommerce-frontend"
npm install
npm run dev
```

> The e-commerce app will start on **http://localhost:5174**

#### 4️⃣ Start the Threat Analysis Dashboard (Terminal 3)

```bash
cd "Threat_attack"
npm install
npm run dev
```

> The security dashboard will start on **http://localhost:5173**

### ✅ Access the Applications

| Application | URL |
|------------|-----|
| 🛒 E-Commerce Store | http://localhost:5174 |
| 🛡️ Threat Dashboard | http://localhost:5173 |
| ⚙️ Backend API | http://localhost:5000 |

---

## 📸 Screenshots

### 🏠 Security Dashboard — Home Page
- Dark-themed cyber security landing page
- Real-time system status monitoring
- Secure authentication portal (User / Admin)

### 📊 Attack Analytics Dashboard
- Live attack statistics (Total Requests, Blocked Attacks, Safe Requests)
- Attack distribution pie chart with gradient slices
- Recent attack pattern line graph
- Detailed attack log table with severity, vector, and payload info

### 🛒 E-Commerce Application
- Product browsing and search
- Shopping cart and checkout flow
- User authentication with brute force protection

### 🚫 IP Blocked Page
- Animated 404 error page for blocked users
- Auto-checking for unblock status every 3 seconds
- Support contact information

---

## ⚙️ How It Works

### Request Flow

```
User Request → Flask Backend
    │
    ├─→ Step 1: IP Check
    │     └─ Is IP in blocked_ips table? → Block (404 response)
    │
    ├─→ Step 2: Rule-Based Checks
    │     ├─ SQL Injection patterns?
    │     ├─ CSRF indicators?
    │     └─ Brute Force threshold?
    │
    ├─→ Step 3: ML Classification
    │     ├─ Extract features from payload
    │     ├─ Scale features using trained scaler
    │     ├─ Predict attack type using classifier
    │     └─ Return prediction with confidence
    │
    └─→ Step 4: Response
          ├─ Normal → Process request
          ├─ Attack → Block IP + Log + Notify
          └─ Dashboard updated in real-time via SSE
```

### Machine Learning Pipeline

```
Training Data (attack_dataset.csv)
    ↓
Feature Engineering
    ↓
Data Scaling (StandardScaler)
    ↓
Model Training (Multiple classifiers compared)
    ↓
Best Model Selected → attack_model.pkl
    ↓
Real-time Inference on incoming requests
```

---

## 🔌 API Endpoints

### Authentication
| Method | Endpoint | Description |
|--------|---------|-------------|
| POST | `/register` | Register a new user |
| POST | `/login` | User authentication |

### Threat Detection
| Method | Endpoint | Description |
|--------|---------|-------------|
| POST | `/predict` | Classify input payload using ML model |
| GET | `/logs` | Retrieve attack logs |
| GET | `/stats` | Get attack statistics |
| GET | `/stream` | SSE stream for real-time attack events |

### IP Management
| Method | Endpoint | Description |
|--------|---------|-------------|
| GET | `/check-ip-status` | Check if current IP is blocked |
| GET | `/blocked` | List all blocked IPs |
| POST | `/unblock_ip` | Admin: Unblock an IP address |
| GET | `/api/config` | Get server configuration |

### E-Commerce
| Method | Endpoint | Description |
|--------|---------|-------------|
| GET | `/products` | List all products |
| GET | `/products/<id>` | Get product details |
| GET | `/cart/<user_id>` | Get user's cart |
| POST | `/cart/add` | Add item to cart |
| POST | `/checkout` | Process checkout |

---

## ⚙️ Configuration

### Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `DEVELOPMENT_MODE` | `True` | Exempts localhost from IP blocking |
| `TRUST_PROXY` | `False` | Trust X-Forwarded-For headers |

### Production Deployment

```bash
# Set environment for production
set DEVELOPMENT_MODE=False
set TRUST_PROXY=True  # Only if behind a reverse proxy

python app.py
```

---

## 📚 Documentation

| Document | Description |
|----------|-------------|
| [7 Attacks Guidance](7_ATTACKS_GUIDANCE.md) | Detailed explanation of all 7 attack types |
| [API Reference](API_REFERENCE_EXAMPLES.md) | API documentation with examples |
| [Implementation Summary](IMPLEMENTATION_SUMMARY.md) | Technical implementation details |
| [IP Blocking Config](IP_BLOCKING_CONFIG.md) | IP blocking configuration guide |
| [IP Blocking Quick Start](IP_BLOCKING_QUICK_START.md) | Quick start testing guide |
| [Project Report](documents/report.pdf) | Full project report (PDF) |
| [Presentation](documents/BATCH%20-%2011.pptx) | Project presentation (PPTX) |

---

## 🧪 Testing Attacks

You can test the system using these example payloads:

```bash
# SQL Injection
curl -X POST http://localhost:5000/login \
  -H "Content-Type: application/json" \
  -d '{"email": "admin'\'' --", "password": "anything"}'

# Command Injection
curl -X POST http://localhost:5000/predict \
  -H "Content-Type: application/json" \
  -d '{"input": "; rm -rf /"}'

# XSS Attack
curl -X POST http://localhost:5000/predict \
  -H "Content-Type: application/json" \
  -d '{"input": "<script>alert(1)</script>"}'

# Directory Traversal
curl -X POST http://localhost:5000/predict \
  -H "Content-Type: application/json" \
  -d '{"input": "../../etc/passwd"}'

# Brute Force (run 5+ times rapidly)
curl -X POST http://localhost:5000/login \
  -H "Content-Type: application/json" \
  -d '{"email": "test@test.com", "password": "wrong"}'
```

---

## 👥 Contributors

- **Kamalesh** — Full Stack Developer & ML Engineer

---

## 📄 License

This project is developed for academic purposes as part of a final year project.

---

<p align="center">
  <b>🛡️ Built with ❤️ for a safer web 🌐</b>
</p>
