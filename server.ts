import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import nodemailer from "nodemailer";

// --- Email Transporter Setup ---
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || "smtp.gmail.com",
  port: parseInt(process.env.SMTP_PORT || "587"),
  secure: process.env.SMTP_SECURE === "true",
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

// --- Mock Database ---
const cropCatalog = [
  { id: 'c1', name: 'Wheat', bestMonths: [9, 10, 11], durationDays: 120, waterReq: 'Medium', profitMargin: 'High', icon: '🌾', estProfitPerAcre: '₹45,000' },
  { id: 'c2', name: 'Rice', bestMonths: [5, 6, 7], durationDays: 150, waterReq: 'High', profitMargin: 'High', icon: '🍚', estProfitPerAcre: '₹60,000' },
  { id: 'c3', name: 'Tomato', bestMonths: [0, 1, 6, 7], durationDays: 90, waterReq: 'Medium', profitMargin: 'Medium', icon: '🍅', estProfitPerAcre: '₹80,000' },
  { id: 'c4', name: 'Corn', bestMonths: [3, 4, 5], durationDays: 100, waterReq: 'Medium', profitMargin: 'High', icon: '🌽', estProfitPerAcre: '₹55,000' },
  { id: 'c5', name: 'Potato', bestMonths: [1, 2, 8, 9], durationDays: 110, waterReq: 'Low', profitMargin: 'Medium', icon: '🥔', estProfitPerAcre: '₹40,000' },
];

let userCrops: any[] = [];
let userAlerts: any[] = [];
let emailLogs: any[] = [];

// --- Real Weather Fetcher ---
async function fetchRealWeather(lat: number, lon: number) {
  try {
    const response = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,weather_code`);
    const data = await response.json();
    
    if (!data.current) throw new Error("Invalid weather data");

    const code = data.current.weather_code;
    let condition = 'Clear';
    if (code >= 1 && code <= 3) condition = 'Partly Cloudy';
    if (code >= 45 && code <= 48) condition = 'Fog';
    if (code >= 51 && code <= 67) condition = 'Rain';
    if (code >= 71 && code <= 77) condition = 'Snow';
    if (code >= 95) condition = 'Thunderstorm';

    return {
      temp: data.current.temperature_2m,
      humidity: data.current.relative_humidity_2m,
      // Simulating soil moisture based on humidity for now, as it requires complex hourly data parsing
      soilMoisture: Math.min(100, Math.max(10, data.current.relative_humidity_2m - 15)), 
      condition
    };
  } catch (e) {
    console.error("Weather fetch failed", e);
    // Fallback if API fails
    return { temp: 30, humidity: 50, soilMoisture: 40, condition: 'Unknown' };
  }
}

// --- Smart Logic Engine ---
function generateSmartAlerts(email: string, userName: string = 'Farmer', weatherState: any) {
  const currentMonth = new Date().getMonth();
  const today = new Date();
  
  const myCrops = userCrops.filter(c => c.userEmail === email);
  
  myCrops.forEach(crop => {
    const catalogInfo = cropCatalog.find(c => c.id === crop.cropId);
    if (!catalogInfo) return;

    // 1. Harvest Alert
    const harvestDate = new Date(crop.expectedHarvestDate);
    const daysToHarvest = Math.ceil((harvestDate.getTime() - today.getTime()) / (1000 * 3600 * 24));
    
    if (daysToHarvest > 0 && daysToHarvest <= 7) {
      addAlert(email, 'warning', `⏳ Hello ${userName}, harvest time is approaching for your ${catalogInfo.name} in just ${daysToHarvest} days! Ensure your equipment is ready.`);
    } else if (daysToHarvest <= 0 && crop.status !== 'Harvested') {
      addAlert(email, 'success', `✅ Good news ${userName}! It's time to harvest your ${catalogInfo.name}. Current dry weather (${weatherState.temp}°C) is ideal for harvesting.`);
      crop.status = 'Ready for Harvest';
    }

    // 2. Weather & Watering Alert
    if (weatherState.temp > 32 && weatherState.soilMoisture < 50 && catalogInfo.waterReq === 'High') {
      addAlert(email, 'warning', `⚠️ Urgent ${userName}: High temperature (${weatherState.temp}°C) and low soil moisture (${weatherState.soilMoisture}%) detected. Your ${catalogInfo.name} requires immediate heavy watering to prevent heat stress.`);
    } else if (catalogInfo.waterReq === 'High') {
      addAlert(email, 'info', `🌧️ ${userName}, regular heavy watering is needed for your ${catalogInfo.name} today to maintain optimal growth.`);
    } else if (weatherState.humidity > 65 && catalogInfo.name === 'Tomato') {
      addAlert(email, 'warning', `⚠️ ${userName}, high humidity (${weatherState.humidity}%) increases the risk of blight in your Tomato crop. Please monitor closely and consider preventive fungicide.`);
    }
  });

  // 3. Seasonal Suggestion
  const seasonalCrops = cropCatalog.filter(c => c.bestMonths.includes(currentMonth));
  if (seasonalCrops.length > 0) {
    const suggestion = seasonalCrops[0];
    addAlert(email, 'success', `🌱 Seasonal Tip for ${userName}: The current climate is perfect for planting ${suggestion.name}. Estimated profit is ${suggestion.estProfitPerAcre} per acre.`);
  }
}

function addAlert(email: string, type: string, message: string) {
  // Prevent duplicate alerts on the same day
  const todayStr = new Date().toDateString();
  const exists = userAlerts.find(a => a.userEmail === email && a.message === message && new Date(a.createdAt).toDateString() === todayStr);
  
  if (!exists) {
    userAlerts.unshift({
      id: Date.now().toString() + Math.random().toString(),
      userEmail: email,
      type,
      message,
      createdAt: new Date().toISOString(),
      isRead: false
    });
    
    // Log the automated email
    const logEntry = {
      id: Date.now().toString() + Math.random().toString(),
      from: 'alerts@agrimatrix.com',
      to: email,
      subject: "AgriMatrix Smart Alert",
      message,
      time: new Date().toISOString()
    };
    emailLogs.unshift(logEntry);
    if (emailLogs.length > 50) emailLogs.pop();

    // Send Email Notification
    sendEmailAlert(email, "AgriMatrix Smart Alert", message);
  }
}

async function sendEmailAlert(to: string, subject: string, text: string) {
  if (process.env.SMTP_USER && process.env.SMTP_PASS) {
    try {
      await transporter.sendMail({
        from: `"AgriMatrix Intelligence" <${process.env.SMTP_USER}>`,
        to,
        subject,
        text,
      });
      console.log(`✅ Smart Alert emailed to ${to}`);
    } catch (err) {
      console.error(`❌ Failed to email alert to ${to}:`, err);
    }
  }
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // --- API Endpoints ---
  
  app.get("/api/weather", async (req, res) => {
    const lat = parseFloat(req.query.lat as string);
    const lon = parseFloat(req.query.lon as string);
    
    if (isNaN(lat) || isNaN(lon)) {
      return res.status(400).json({ error: "Missing lat/lon parameters" });
    }
    
    const weather = await fetchRealWeather(lat, lon);
    res.json(weather);
  });

  app.get("/api/crops/catalog", (req, res) => {
    res.json(cropCatalog);
  });

  app.get("/api/crops/seasonal", (req, res) => {
    const currentMonth = new Date().getMonth();
    const seasonal = cropCatalog.filter(c => c.bestMonths.includes(currentMonth));
    res.json(seasonal);
  });

  app.get("/api/user/crops", (req, res) => {
    const email = req.query.email as string;
    if (!email) return res.status(400).json({ error: "Email required" });
    
    const crops = userCrops.filter(c => c.userEmail === email).map(uc => {
      const catalog = cropCatalog.find(c => c.id === uc.cropId);
      return { ...uc, ...catalog };
    });
    res.json(crops);
  });

  app.post("/api/user/crops", (req, res) => {
    const { email, cropId, plantedDate } = req.body;
    if (!email || !cropId || !plantedDate) return res.status(400).json({ error: "Missing fields" });

    const catalogInfo = cropCatalog.find(c => c.id === cropId);
    if (!catalogInfo) return res.status(404).json({ error: "Crop not found" });

    const pDate = new Date(plantedDate);
    const hDate = new Date(pDate);
    hDate.setDate(hDate.getDate() + catalogInfo.durationDays);

    const newCrop = {
      id: Date.now().toString(),
      userEmail: email,
      cropId,
      plantedDate: pDate.toISOString(),
      expectedHarvestDate: hDate.toISOString(),
      status: 'Growing'
    };

    userCrops.push(newCrop);
    
    // Check profitability warning
    const currentMonth = pDate.getMonth();
    if (!catalogInfo.bestMonths.includes(currentMonth)) {
      addAlert(email, 'warning', `⚠️ Warning: Planting ${catalogInfo.name} now may not be highly profitable due to off-season climate conditions.`);
    } else {
      addAlert(email, 'success', `✅ Great choice! ${catalogInfo.name} is highly profitable and well-suited for the current weather conditions.`);
    }

    res.json(newCrop);
  });

  app.get("/api/user/alerts", async (req, res) => {
    const email = req.query.email as string;
    const name = req.query.name as string || 'Farmer';
    const lat = parseFloat(req.query.lat as string);
    const lon = parseFloat(req.query.lon as string);
    
    if (!email) return res.status(400).json({ error: "Email required" });
    
    let weather = { temp: 30, humidity: 50, soilMoisture: 40, condition: 'Unknown' };
    if (!isNaN(lat) && !isNaN(lon)) {
      weather = await fetchRealWeather(lat, lon);
    }
    
    // Trigger logic engine before returning alerts
    generateSmartAlerts(email, name, weather);
    
    const alerts = userAlerts.filter(a => a.userEmail === email);
    res.json(alerts);
  });

  app.delete("/api/user/data", (req, res) => {
    const email = req.query.email as string;
    if (!email) return res.status(400).json({ error: "Email required" });
    
    userCrops = userCrops.filter(c => c.userEmail !== email);
    userAlerts = userAlerts.filter(a => a.userEmail !== email);
    
    res.json({ success: true, message: "User data cleared" });
  });

  app.post("/api/notifications/send", async (req, res) => {
    const { from, to, subject, message } = req.body;
    if (!to || !subject || !message) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    // Log the email
    const logEntry = {
      id: Date.now().toString(),
      from,
      to,
      subject,
      message,
      time: new Date().toISOString()
    };
    emailLogs.unshift(logEntry);
    
    // Keep only the last 50 logs
    if (emailLogs.length > 50) emailLogs.pop();

    // Send the email if SMTP is configured
    await sendEmailAlert(to, subject, message);

    res.json({ success: true, log: logEntry });
  });

  app.get("/api/notifications/logs", (req, res) => {
    res.json(emailLogs);
  });

  // Vite integration
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`AgriMatrix Server running on http://localhost:${PORT}`);
  });
}

startServer();
