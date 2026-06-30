# TaskSphere - Full-Stack Task Management Web Application

TaskSphere is a lightweight full-stack project tracker built with React (Vite), Node.js (Express), and MongoDB (Mongoose). It provides secure user authentication, personal task management (CRUD) with status/priority filtering, and a public real-time activity feed that logs actions across all users.

---

## 🚀 Key Features

- **JWT-Based Authentication**: Secure registration and login with bcrypt password hashing.
- **Personal Task CRUD**: Users can create, read, update, and delete their own tasks.
- **Metadata Fields**: Tasks contain title, description, status (`To Do`, `In Progress`, `Done`), priority (`Low`, `Medium`, `High`), and due date.
- **Search & Filtering**: Live search by keyword (title/description) and filter by status and priority.
- **Public Activity Feed**: A sidebar panel showing the latest 10 task actions (creation, update, deletion) across all users.
- **Visual Statistics**: Real-time counter widgets tracking total, to do, in progress, and completed tasks.
- **Premium Responsive Design**: Dark-themed, glassmorphic layout using modern typography (`Outfit` and `Inter`) and micro-animations.
- **Zero-Setup Database Fallback**: Spins up `mongodb-memory-server` automatically if no database URI is configured!

---

## 🛠️ Technology Stack

- **Frontend**: React 19 (Vite), React Router v6, Axios, Context API, Vanilla CSS.
- **Backend**: Node.js, Express.js, MongoDB (Mongoose ODM).
- **Testing**: Jest, Supertest, MongoDB Memory Server.
- **DevOps**: Docker, Docker Compose, Nginx.

---

## 📂 Project Structure

```text
├── backend/
│   ├── config/          # Database connection configuration
│   ├── controllers/     # Controller logic (Auth, Tasks, Feed)
│   ├── middleware/      # Authentication middleware (JWT validation)
│   ├── models/          # Mongoose schemas (User, Task, Activity)
│   ├── routes/          # API route definitions
│   ├── tests/           # Jest/Supertest suite
│   ├── Dockerfile       # Container setup for production Express API
│   ├── server.js        # Express server entrypoint
│   └── package.json     # Backend script and dependency config
│
├── frontend/
│   ├── src/
│   │   ├── api/         # Axios instance configurations
│   │   ├── components/  # Reusable UI parts (Navbar, Cards, Modals)
│   │   ├── context/     # Auth and Task React state providers
│   │   ├── pages/       # Login, Register, and Dashboard layout pages
│   │   ├── App.jsx      # Page router and layout wraps
│   │   ├── index.css    # Typography, dark variables, glassmorphism CSS
│   │   └── main.jsx     # Frontend DOM mounting
│   ├── nginx.conf       # Custom SPA routing config for production
│   ├── Dockerfile       # Multi-stage production Nginx serve setup
│   └── package.json     # Frontend script and package config
│
├── docker-compose.yml   # Multi-container startup config
└── README.md            # Project guide and documentation
```

---

## ⚙️ Environment Variables

### Backend Configuration (`backend/.env`)

Create a `.env` file in the `backend/` directory with the following variables:

```ini
PORT=5000
JWT_SECRET=supersecretjwtkey123456
MONGO_URI=
```

> [!NOTE]
> If `MONGO_URI` is left blank, the application will automatically spin up an in-memory MongoDB database instance (`mongodb-memory-server`). This makes local testing and evaluation completely plug-and-play!

---

## 🏃 Local Setup & Development

Make sure you have [Node.js](https://nodejs.org/) installed (v20+ recommended).

### 1. Run the Backend API

1. Navigate to the backend folder:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run the development server (auto-reloads on save):
   ```bash
   npm run dev
   ```
   *The backend will run on `http://localhost:5000`.*

### 2. Run the Frontend App

1. In a new terminal tab, navigate to the frontend folder:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run the development server:
   ```bash
   npm run dev
   ```
   *The React app will launch on `http://localhost:5173`.*

---

## 🐳 Docker Deployment

To launch the entire application stack (MongoDB, Backend Node API, Nginx Frontend) in containerized mode, execute the following command in the root directory:

```bash
docker-compose up --build
```

- **Frontend**: accessible on `http://localhost`
- **Backend API**: accessible on `http://localhost:5000`
- **MongoDB**: accessible on `http://localhost:27017`

---

## 🧪 Running Unit Tests

Backend integration tests are written using Jest and Supertest. They cover register/login, token authentication, task CRUD, and the public activity feed.

To run the test suite, navigate to the `backend/` folder and execute:

```bash
npm test
```

*Tests run in isolation against a local, in-memory MongoDB database and clean up automatically.*

---

## 📝 API Endpoints Documentation

### Authentication (Public)
| Method | Endpoint | Description | Request Body |
|---|---|---|---|
| `POST` | `/api/auth/register` | Register a new user | `{ username, email, password }` |
| `POST` | `/api/auth/login` | Log in and receive a JWT token | `{ email, password }` |

### Tasks (Private - Require Header `Authorization: Bearer <token>`)
| Method | Endpoint | Description | Query Parameters | Request Body |
|---|---|---|---|---|
| `GET` | `/api/tasks` | Get all tasks for the logged user | `status`, `priority`, `search` (keyword) | |
| `POST` | `/api/tasks` | Create a new task | | `{ title, description, status, priority, dueDate }` |
| `GET` | `/api/tasks/:id` | Get a single task by ID | | |
| `PUT` | `/api/tasks/:id` | Update an existing task | | `{ title, description, status, priority, dueDate }` |
| `DELETE` | `/api/tasks/:id` | Delete a task | | |

### Activity Feed (Public)
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/feed` | Get the latest 10 task activity logs across all users |
