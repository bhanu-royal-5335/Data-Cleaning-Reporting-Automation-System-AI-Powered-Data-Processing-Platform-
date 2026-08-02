# Data Cleaning & Reporting Automation System (AI-Powered Data Processing Platform)

A production-ready full-stack web application designed to automate data cleaning, preprocessing, validation, quality scoring, analytics reporting, and visualization.

---

## Technical Architecture & Microservices

```
┌────────────────────────────────────────────────────────┐
│               React TypeScript Frontend                │
│    Vite • Tailwind CSS • Glassmorphism • Recharts     │
└───────────────────────────┬────────────────────────────┘
                            │ REST API (Port 5000)
┌───────────────────────────▼────────────────────────────┐
│                Node.js Express Backend                 │
│      JWT Auth • Multer Upload • Mongoose ODM           │
└──────┬──────────────────────────────────────────┬──────┘
       │                                          │ HTTP API (Port 5001)
┌──────▼────────────────┐              ┌──────────▼───────────────┐
│     MongoDB Atlas     │              │   Python Data Service    │
│ Datasets & Audit Logs │              │ Pandas • NumPy • Flask   │
└───────────────────────┘              │ Scikit-Learn • ReportLab │
                                       └──────────────────────────┘
```

---

## Features

- **Automated Data Type Detection**: Automatically classifies columns into Currency, Email, Phone, Date, Integer, Float, Boolean, or Categorical strings.
- **Missing Value Imputation**: Automated Mean/Median for numerical skewed data, Mode for categorical columns, or custom user overrides.
- **Invalid Data Detection**: Identifies invalid emails, phone formats, negative sales/quantity values, impossible ages, and blank records.
- **Outlier Detection & Capping**: IQR (Interquartile Range $1.5\times IQR$) and Z-Score ($|z| > 3.0$) algorithms with optional capping or row filtering.
- **Standardization & Normalization**: Trims leading/trailing whitespace, converts text casing, strips special characters, normalizes location values.
- **Feature Engineering Engine**: Extracts Year, Month, Day, DayOfWeek from date fields, bins revenue into enterprise tier categories, and creates customer segments.
- **AI Recommendation Engine**: Rule-based statistical suggestions proposing column drops for high missingness and optimal imputation algorithms.
- **Multi-Format Export Reporting**: Exports cleaned datasets and formal executive reports in **PDF**, **Excel (.xlsx)**, **CSV**, and **HTML**.
- **Interactive Visualizations**: Recharts integration with missing value bar charts, category distribution pie charts, sales/profit scatter plots, and correlation matrix heatmaps.
- **Security & Protection**: JWT Authentication, bcrypt password hashing, Helmet HTTP security headers, CORS origin protection, and rate limiting.

---

## Project Folder Structure

```
Data Cleaning & Reporting Automation System/
├── sample_data/
│   └── dirty_customer_sales.csv     # Sample dirty dataset for testing
├── frontend/
│   ├── src/
│   │   ├── components/              # FileUploadZone, QualityGauge, StatCard, etc.
│   │   ├── context/                 # AuthContext, ThemeContext
│   │   ├── pages/                   # Dashboard, Datasets, UploadClean, Analytics, etc.
│   │   ├── services/                # Axios API client
│   │   └── types/                   # TypeScript interfaces
│   ├── index.html
│   ├── package.json
│   ├── tailwind.config.js
│   └── vite.config.ts
├── backend/
│   ├── config/                      # db.js Mongoose connection
│   ├── controllers/                 # authController, datasetController, cleanController, etc.
│   ├── middleware/                  # auth.js, upload.js
│   ├── models/                      # User.js, Dataset.js, AuditLog.js
│   ├── routes/                      # authRoutes, datasetRoutes, cleanRoutes, etc.
│   ├── uploads/                     # Uploaded CSV/Excel storage
│   ├── package.json
│   └── server.js
├── python/
│   ├── clean_data.py                # Core pandas data cleaning engine
│   ├── generate_report.py           # ReportLab PDF & OpenPyXL Excel report generator
│   ├── visualization.py             # Matrix stats & chart metrics visualizer
│   ├── app.py                       # Flask REST microservice
│   └── requirements.txt
└── README.md
```

---

## Installation & Local Development Setup

### 1. Prerequisites
- **Node.js**: v18.0.0 or higher
- **Python**: v3.9 or higher
- **MongoDB**: Local MongoDB server or MongoDB Atlas connection string.

---

### 2. Python AI Service Setup

```bash
cd python
python -m venv venv
# On Windows:
venv\Scripts\activate
# On macOS/Linux:
source venv/bin/activate

pip install -r requirements.txt
python app.py
```
*The Python Flask service will start on `http://localhost:5001`.*

---

### 3. Node.js Backend Setup

```bash
cd backend
npm install
npm run dev
```
*The Express backend server will start on `http://localhost:5000`.*

---

### 4. React Frontend Setup

```bash
cd frontend
npm install
npm run dev
```
*The Vite dev server will start on `http://localhost:3000`.*

---

## Quick Demo Testing Guide

1. Open `http://localhost:3000` in your web browser.
2. Log in using the default demo credentials (or click **Sign In**):
   - **Email**: `admin@platform.ai`
   - **Password**: `admin123`
3. Navigate to **Upload & Clean**.
4. Drag and drop the provided sample file: `sample_data/dirty_customer_sales.csv`.
5. Review detected column data types and AI recommendations.
6. Click **Run Automated Cleaning**.
7. Download the resulting **Clean CSV**, **Clean Excel**, or **PDF Report**!

---

## Deployment Guide

### Deployment Options Overview
- **Frontend**: Deploy to **Vercel** (`cd frontend && vercel`).
- **Backend API**: Deploy to **Render** Web Service (Node environment).
- **Python Service**: Deploy to **Render** Web Service (Python environment).
- **Database**: Host on **MongoDB Atlas**.

---

## License & Author

Developed as an AI-Powered Data Cleaning & Reporting Automation System.
