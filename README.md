# ServiceBuddy 🔧

ServiceBuddy is an on-demand home services platform connecting customers with trusted service professionals for plumbing, electrical repairs, home cleaning, and more.

---

## 📁 Project Structure

```text
ServiceBuddy/
├── client/                     # Frontend Application (React + Vite)
│   ├── public/                 # Static assets
│   ├── src/
│   │   ├── components/         # Reusable UI components (Navbar, Footer)
│   │   ├── pages/              # Page views (HomePage)
│   │   ├── services/           # API communication helpers (api.js)
│   │   ├── App.jsx             # Root React component & routes
│   │   ├── main.jsx            # React DOM entry point
│   │   └── index.css           # Global CSS
│   ├── index.html              # HTML template
│   ├── package.json            # Frontend dependencies
│   └── vite.config.js          # Vite config & API reverse-proxy
│
├── server/                     # Backend Application (Node.js + Express)
│   ├── src/
│   │   ├── routes/             # Express route definitions
│   │   │   └── health.routes.js# Health check endpoint (/api/health)
│   │   └── server.js           # Express app setup and server entry point
│   ├── .env                    # Local environment variables (PORT, CLIENT_URL)
│   ├── .env.example            # Environment variable template
│   └── package.json            # Backend dependencies
│
├── .gitignore                  # Git ignore rules for node_modules & env
└── README.md                   # Project documentation
```

---

## 🚀 How to Run the Application

### 1. Prerequisites
Ensure **Node.js** (v18 or higher) and **npm** are installed on your machine.
Verify with:
```bash
node -v
npm -v
```

---

### 2. Running the Backend Server

Open a terminal and navigate to the `server` directory:

```bash
cd server
npm install
npm run dev    # or: npm start
```

The backend server will start on: **`http://localhost:5000`**
- Health check endpoint: `http://localhost:5000/api/health`

---

### 3. Running the Frontend Client

Open a second terminal window and navigate to the `client` directory:

```bash
cd client
npm install
npm run dev
```

The frontend application will start on: **`http://localhost:5173`**

Open **`http://localhost:5173`** in your browser. The homepage will automatically communicate with the backend health endpoint and display a green `Backend Connected Successfully!` badge.
