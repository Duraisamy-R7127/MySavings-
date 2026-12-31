# SAVEBOX — Ultimate Multicolor Indian Savings Tracker

A full-stack personal money-saving web application built exclusively for India (**INR ₹**, Indian numbering format, `DD MMM YYYY` dates, and `Asia/Kolkata` IST timezone).

## Tech Stack
- **Frontend:** React + Vite, Tailwind CSS v4, Lucide Icons, Recharts, Framer Motion
- **Backend:** Node.js, Express.js, Mongoose, MongoDB Atlas

## Setup & Run

### 1. Configure MongoDB
Update `backend/.env` with your MongoDB Atlas connection string:
```env
PORT=5000
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/savebox?retryWrites=true&w=majority
CLIENT_URL=http://localhost:5173
```

### 2. Start the Backend
```bash
cd backend
npm install
npm run dev
```

### 3. Start the Frontend
```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.
