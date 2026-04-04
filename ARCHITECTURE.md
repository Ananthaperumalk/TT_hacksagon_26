# AgriMatrix – Smart Agriculture Intelligence Platform

## 1. Full System Architecture
- **Frontend:** React 19 + Vite + Tailwind CSS (Single Page Application)
- **Backend:** Node.js + Express (RESTful API)
- **Database:** In-Memory Mock DB for MVP (Easily swappable to MySQL/PostgreSQL)
- **Email Service:** Nodemailer (SMTP)
- **Authentication:** Local simulated auth (Email-based session)

## 2. UI Design Structure
- **Login Page:** Simple email-based entry.
- **Dashboard (Overview):**
  - **Seasonal Recommendations:** Top crops to plant *this month*.
  - **Profitability Insights:** Estimated ROI cards.
  - **Active Alerts:** Urgent notifications (Watering, Harvest).
- **My Crops:**
  - List of currently planted crops.
  - Timeline progress (Sowing -> Growing -> Harvest).
  - "Add Crop" modal/form.
- **Alerts & Notifications:**
  - History of all smart alerts.
  - Email notification logs.

## 3. Database Schema (Logical)
**Users Table:**
- `id` (UUID)
- `email` (String)
- `name` (String)

**Crops Catalog Table:**
- `id` (String)
- `name` (String)
- `bestMonths` (Array of Integers)
- `durationDays` (Integer)
- `waterRequirement` (String)
- `profitMargin` (String)

**UserCrops Table:**
- `id` (UUID)
- `userEmail` (String)
- `cropId` (String)
- `plantedDate` (Date)
- `expectedHarvestDate` (Date)
- `status` (String: 'Growing', 'Ready for Harvest', 'Harvested')

**Alerts Table:**
- `id` (UUID)
- `userEmail` (String)
- `type` (String: 'warning', 'info', 'success')
- `message` (String)
- `createdAt` (Date)
- `isRead` (Boolean)

## 4. API Endpoints
- `POST /api/auth/login` - Authenticate user
- `GET /api/crops/catalog` - Get all available crops
- `GET /api/crops/seasonal` - Get recommended crops for current month
- `GET /api/user/crops` - Get user's planted crops
- `POST /api/user/crops` - Add a new crop for the user
- `GET /api/user/alerts` - Get user's smart alerts
- `POST /api/user/alerts/generate` - Trigger smart logic engine

## 5. Smart Logic Engine (Rule-Based)
1. **Seasonal Check:** If current month is in `crop.bestMonths`, flag as "Highly Profitable".
2. **Harvest Countdown:** If `expectedHarvestDate` - `currentDate` < 7 days, generate "Harvest time approaching" alert.
3. **Watering Schedule:** Generate daily/bi-daily "Water your crops" alerts based on `waterRequirement`.
4. **Profitability Warning:** If user plants a crop outside its `bestMonths`, generate "Crop may not be profitable this season" warning.

## 6. Implementation Plan (Fast Build)
1. **Backend Setup:** Scaffold Express routes, in-memory arrays for DB, and smart logic functions.
2. **Frontend Routing:** Setup Dashboard, My Crops, and Alerts pages.
3. **UI Components:** Build reusable cards for Crops, Alerts, and Recommendations using Tailwind.
4. **Integration:** Connect React frontend to Express API endpoints.
5. **Email Automation:** Hook Nodemailer into the Smart Logic Engine to send emails when critical alerts are generated.
