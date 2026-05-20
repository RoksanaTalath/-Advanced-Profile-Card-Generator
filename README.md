# ✦ ProfileForge — Advanced User Profile Card Generator

> A production-grade, full-stack web application built with React.js, Node.js, Express.js, and MongoDB. Designed as an industry-level internship project demonstrating clean architecture, REST API integration, and modern UI/UX.

---

## 📸 Screenshots

> _Add screenshots after running the project:_
> - Form + Live Preview side-by-side
> - Generated Profile Card
> - Profile History grid
> - Mobile responsive view

---

## 🎯 Project Overview

ProfileForge is a full-stack application where users fill a form to create a dynamic, downloadable developer profile card. The form data is sent to a Node.js/Express REST API via a `POST` request, validated server-side, optionally stored in MongoDB, and returned as a formatted profile that renders as a beautiful animated card in the React frontend.

**This project demonstrates:**
- Clean MVC backend architecture
- RESTful API design with proper status codes
- React controlled components and custom hooks
- Real-time form validation (client + server)
- Local storage persistence (form auto-save draft)
- Dynamic PDF/image export using html2canvas + jsPDF
- Skeleton loading UI and toast notifications
- Mobile-first responsive design

---

## ⚡ Features

### Frontend
- ✅ **Live Preview** — Card updates in real-time as you type
- ✅ **Real-time Validation** — Field-by-field error messages on blur
- ✅ **Character Counter** — Bio field shows usage (300 max)
- ✅ **Form Auto-Save** — Draft persists to localStorage across refreshes
- ✅ **Toast Notifications** — Success/error feedback via react-hot-toast
- ✅ **Skeleton Loading** — Shimmer placeholder while data loads
- ✅ **Copy Profile** — One-click copy formatted profile to clipboard
- ✅ **Download as PDF** — Exports rendered card via jsPDF
- ✅ **Download as Image** — Exports PNG via html2canvas
- ✅ **Profile History** — View and delete all saved profiles
- ✅ **Server Status Badge** — Live API health check indicator
- ✅ **Dark Professional Theme** — Custom CSS design system

### Backend
- ✅ **Express REST API** — GET, POST, DELETE endpoints
- ✅ **MVC Architecture** — Routes → Controllers → Models
- ✅ **Input Validation** — express-validator server-side rules
- ✅ **MongoDB Support** — Mongoose schema with optional DB
- ✅ **In-Memory Fallback** — Works without MongoDB for quick demos
- ✅ **Security Headers** — Helmet.js for production-safe HTTP headers
- ✅ **CORS Configured** — Controlled cross-origin access
- ✅ **Global Error Middleware** — Centralized error handling
- ✅ **Request Logging** — Morgan HTTP logger
- ✅ **Graceful Shutdown** — SIGTERM handling for cloud deployments

---

## 🛠️ Tech Stack

| Layer       | Technology                          |
|-------------|--------------------------------------|
| Frontend    | React 18, Axios, react-hot-toast     |
| Styling     | Pure CSS (design tokens, animations) |
| Backend     | Node.js, Express.js                  |
| Database    | MongoDB + Mongoose (optional)        |
| Validation  | express-validator (server), custom (client) |
| Export      | html2canvas, jsPDF                   |
| Security    | Helmet.js, CORS                      |
| Dev Tools   | nodemon, dotenv                      |
| Deployment  | Render (backend), Vercel (frontend)  |

---

## 📁 Folder Structure

```
profile-card-generator/
│
├── backend/
│   ├── config/
│   │   └── db.js                  # MongoDB connection logic
│   ├── controllers/
│   │   └── profileController.js   # Business logic (MVC Controller)
│   ├── middleware/
│   │   └── errorMiddleware.js     # Global error + 404 handler
│   ├── models/
│   │   └── Profile.js             # Mongoose schema/model
│   ├── routes/
│   │   └── profileRoutes.js       # Express route definitions + validation
│   ├── .env.example               # Environment variable template
│   ├── package.json
│   └── server.js                  # Express app entry point
│
├── frontend/
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── hooks/
│   │   │   ├── useLocalStorage.js # Persist state to localStorage
│   │   │   └── useProfile.js      # Profile API logic hook
│   │   ├── utils/
│   │   │   ├── api.js             # Axios instance + API methods
│   │   │   └── validators.js      # Client-side form validation
│   │   ├── App.js                 # Root component (all components)
│   │   ├── App.css                # Complete design system CSS
│   │   └── index.js               # React DOM entry point
│   ├── .env.example
│   └── package.json
│
└── README.md
```

---

## 🚀 Installation & Setup

### Prerequisites
- Node.js ≥ 18.x → [nodejs.org](https://nodejs.org)
- Git → [git-scm.com](https://git-scm.com)
- MongoDB (optional) → [mongodb.com](https://mongodb.com) or [MongoDB Atlas](https://cloud.mongodb.com)

---

### Step 1 — Clone or Create the Project

```bash
# If cloning from GitHub:
git clone https://github.com/yourusername/profile-card-generator.git
cd profile-card-generator

# Or create from scratch:
mkdir profile-card-generator
cd profile-card-generator
```

---

### Step 2 — Backend Setup

```bash
# Navigate to backend
cd backend

# Install dependencies
npm install

# Create your .env file from the example
cp .env.example .env

# Open .env and add your values (use any text editor)
# At minimum, you can leave defaults for a quick start

# Start backend in development mode (auto-restarts on change)
npm run dev

# OR start in production mode
npm start
```

Backend will run at: **http://localhost:5000**

---

### Step 3 — Frontend Setup

```bash
# Open a new terminal tab/window
# Navigate to frontend
cd frontend

# Install dependencies
npm install

# Create your .env file
cp .env.example .env
# The default REACT_APP_API_URL=http://localhost:5000/api works out of the box

# Start the React development server
npm start
```

Frontend will open at: **http://localhost:3000**

---

### Step 4 — MongoDB Setup (Optional)

**Option A: Local MongoDB**
```bash
# Install MongoDB Community Edition from mongodb.com/try/download/community
# Start the MongoDB service:
# macOS/Linux:
mongod --dbpath /data/db

# Windows (run as Administrator):
net start MongoDB

# In your backend .env:
MONGODB_URI=mongodb://localhost:27017/profilecarddb
```

**Option B: MongoDB Atlas (Free Cloud)**
```
1. Go to https://cloud.mongodb.com
2. Create a free cluster
3. Click "Connect" → "Drivers"
4. Copy the connection string
5. In backend/.env set:
   MONGODB_URI=mongodb+srv://<user>:<password>@cluster0.xxxxx.mongodb.net/profilecarddb
```

> **Without MongoDB:** The app still works perfectly — profiles are stored in memory (reset on server restart). Great for demos.

---

## 🔧 Environment Variables

### Backend (`backend/.env`)
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/profilecarddb
FRONTEND_URL=http://localhost:3000
```

### Frontend (`frontend/.env`)
```env
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_NAME=Profile Card Generator
```

---

## 📡 API Endpoints

Base URL: `http://localhost:5000/api`

| Method | Endpoint             | Description                   | Body Required |
|--------|----------------------|-------------------------------|---------------|
| GET    | `/`                  | Server info & endpoint list   | No            |
| GET    | `/api/health`        | Health check                  | No            |
| POST   | `/api/profiles`      | Create a new profile          | Yes (JSON)    |
| GET    | `/api/profiles`      | Get all profiles (latest 50)  | No            |
| GET    | `/api/profiles/:id`  | Get profile by UUID           | No            |
| DELETE | `/api/profiles/:id`  | Delete profile by UUID        | No            |

### POST `/api/profiles` — Request Body

```json
{
  "name": "Aarav Sharma",
  "bio": "Full-stack developer passionate about clean code.",
  "email": "aarav@example.com",
  "location": "Hyderabad, India",
  "imageUrl": "https://example.com/photo.jpg",
  "skills": ["React", "Node.js", "MongoDB"],
  "socialLinks": {
    "github": "https://github.com/username",
    "linkedin": "https://linkedin.com/in/username",
    "twitter": "https://twitter.com/username",
    "portfolio": "https://yoursite.com"
  }
}
```

### POST `/api/profiles` — Success Response (201)

```json
{
  "success": true,
  "message": "Profile created successfully! 🎉",
  "data": {
    "id": "f47ac10b-58cc-4372-a567-0e02b2c3d479",
    "name": "Aarav Sharma",
    "bio": "Full-stack developer passionate about clean code.",
    "email": "aarav@example.com",
    "location": "Hyderabad, India",
    "imageUrl": "https://example.com/photo.jpg",
    "skills": ["React", "Node.js", "MongoDB"],
    "socialLinks": { "github": "...", "linkedin": "...", "twitter": "...", "portfolio": "..." },
    "views": 0,
    "createdAt": "2025-01-15T10:30:00.000Z"
  }
}
```

### Validation Error Response (422)
```json
{
  "success": false,
  "message": "Validation failed. Please check your input.",
  "errors": [
    { "field": "email", "message": "Please provide a valid email address" }
  ]
}
```

---

## 🔄 How Data Flows (POST Request Explained)

```
1. USER fills form in React (controlled components)
          ↓
2. REACT validates client-side (validators.js)
          ↓
3. AXIOS sends POST request to http://localhost:5000/api/profiles
   with JSON body (profileAPI.create(formData))
          ↓
4. EXPRESS receives request → CORS + bodyParser middleware run
          ↓
5. ROUTE (/api/profiles) matches → runs express-validator rules
          ↓
6. CONTROLLER (profileController.js) runs:
   - Checks validation result
   - Generates UUID for profileId
   - Normalizes skills array
   - Saves to MongoDB (or memory)
   - Returns formatted JSON response
          ↓
7. AXIOS response interceptor receives the response
          ↓
8. REACT state updates → ProfileCard renders with new data
          ↓
9. Toast notification fires → "Profile created! 🎉"
```

---

## 🧪 Testing with Postman

1. Open Postman
2. **GET** `http://localhost:5000/api/health` → Should return `{"status": "healthy"}`
3. **POST** `http://localhost:5000/api/profiles`
   - Set Body → raw → JSON
   - Paste the request body example from above
   - Send → Should return 201 with profile data
4. **GET** `http://localhost:5000/api/profiles` → Returns all profiles
5. **DELETE** `http://localhost:5000/api/profiles/:id` → Use the `id` from POST response

---

## 🌐 Deployment

### Backend → Render.com (Free)
```
1. Push backend folder to a GitHub repo
2. Go to render.com → New → Web Service
3. Connect GitHub → Select backend repo
4. Build Command: npm install
5. Start Command: npm start
6. Add Environment Variables (from .env)
7. Deploy → Copy your Render URL
```

### Frontend → Vercel (Free)
```
1. Push frontend folder to a GitHub repo
2. Go to vercel.com → New Project
3. Import GitHub repo → Framework: Create React App
4. Add env variable:
   REACT_APP_API_URL = https://your-render-url.onrender.com/api
5. Deploy → Get your Vercel URL
```

---

## 📦 Git & GitHub Commands

```bash
# Initialize git in the project root
git init

# Create .gitignore
echo "node_modules/\n.env\nbuild/\n.DS_Store" > .gitignore

# Stage all files
git add .

# First commit
git commit -m "feat: initial commit — Advanced Profile Card Generator"

# Create main branch
git branch -M main

# Add your GitHub repo as remote (replace with your URL)
git remote add origin https://github.com/yourusername/profile-card-generator.git

# Push to GitHub
git push -u origin main

# Future commits workflow:
git add .
git commit -m "feat: add PDF download feature"
git push
```

---

## 🔮 Future Improvements

- [ ] JWT Authentication — login/logout to manage your own profiles
- [ ] Profile themes — choose from 5+ card color themes
- [ ] QR Code generator — share your profile via QR
- [ ] Profile analytics — views/clicks dashboard
- [ ] Image upload — upload directly instead of pasting URL
- [ ] Social meta tags — shareable Open Graph preview
- [ ] Dark/light mode toggle
- [ ] Profile embed code — HTML snippet to paste anywhere
- [ ] Rate limiting — prevent API abuse
- [ ] Unit tests — Jest + React Testing Library

---

## 💼 Interview Explanation

**"Tell me about this project":**

> "I built a full-stack profile card generator using React on the frontend and Node.js/Express on the backend. When a user fills out the form, the data is validated both on the client using custom validators and on the server using express-validator. The frontend sends a POST request via Axios to the REST API, which processes the data, stores it in MongoDB, and returns a formatted profile object. The React component then renders this as an animated profile card that can be downloaded as a PDF or image using html2canvas and jsPDF. I followed MVC architecture on the backend, used custom React hooks for API logic and localStorage persistence, and built a complete CSS design system with dark theme, animations, and mobile responsiveness."

---

## 👨‍💻 Author

**Your Name**
- GitHub: [@yourusername](https://github.com/yourusername)
- LinkedIn: [linkedin.com/in/yourprofile](https://linkedin.com/in/yourprofile)

---

## 📄 License

MIT License — free to use for learning and portfolio purposes.
