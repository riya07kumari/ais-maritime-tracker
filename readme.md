🛰️ AIS Maritime Intelligence Dashboard

> Real-time vessel tracking and dark vessel anomaly detection system built using live AIS data from NIOT Chennai

![Dashboard Preview](preview.png)

## 📌 Overview

This project processes real **AIS (Automatic Identification System)** data collected at **National Institute of Ocean Technology (NIOT), Chennai** to build a maritime intelligence platform that tracks ships, detects anomalies, and visualizes vessel movement on an interactive map.

## 🚨 Problem Statement

- Hundreds of ships broadcast AIS signals near Chennai coast every second
- Manual monitoring is impossible at scale
- Ships that turn off AIS (Dark Vessels) are a major security/smuggling concern
- Raw NMEA data is unreadable without a processing pipeline

## ✅ What This System Does

- Decodes **40,000+ raw NMEA sentences** from `.log` files
- Stores **26,447 vessel position records** in SQLite database
- Detects **64 dark vessel events** (signal gap > 10 minutes)
- Visualizes all ships on an **interactive Leaflet.js map**
- Shows **route trails** for any vessel on click
- Alerts panel for all suspicious vessels sorted by signal gap

## 🏗️ System Architecture

Raw NMEA Log → Python Decoder → SQLite DB → Node.js API → Leaflet Dashboard

## 🔧 Tech Stack

| Layer        | Technology                |
| ------------ | ------------------------- |
| Data Decoder | Python, pyais             |
| Database     | SQLite                    |
| Backend API  | Node.js, Express.js       |
| Frontend     | HTML, CSS, JavaScript     |
| Map          | Leaflet.js, CartoDB tiles |
| Real-time    | REST API                  |

## 📁 Project Structure

ais-maritime-tracker/
├── decode.py # NMEA decoder + DB pipeline
├── server.js # Express REST API
├── index.html # Dashboard frontend
├── ais_raw.log # Raw AIS data (NIOT)
├── ais_data.db # SQLite database
└── package.json

## 🚀 How to Run

### 1. Decode raw data

```bash
py decode.py
```

### 2. Start backend server

```bash
npm install
node server.js
```

### 3. Open dashboard

Open `index.html` with Live Server in VS Code

## 📊 API Endpoints

| Endpoint                       | Description                          |
| ------------------------------ | ------------------------------------ |
| `GET /api/ships`               | All vessels with last known position |
| `GET /api/ships/:mmsi/history` | Full position history of a vessel    |
| `GET /api/alerts`              | Dark vessel alerts with signal gap   |
| `GET /api/ships/:mmsi/trail`   | Route trail coordinates              |

## 📈 Key Results

- **84 unique vessels** tracked
- **52 vessels** actively moving
- **64 dark vessel alerts** detected
- **2590 minutes** longest signal gap recorded
- Data covers **Chennai coast** (Bay of Bengal)

## 🌊 Data Source

Live AIS data collected at **NIOT Chennai** coastal receiver station under the **Ministry of Earth Sciences, Government of India**

## 👩‍💻 Author

**Riya Kumari** — Research Intern, NIOT Chennai  
[GitHub](https://github.com/riya07kumari) • [LinkedIn](https://www.linkedin.com/in/riya-kumari-766403292)
