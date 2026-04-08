# 🎓 EventSphere — College Event Management System

A production-ready, full-stack college event management platform with a premium Glassmorphism + Gradient UI, dark/light mode, role-based access, and real-time-like notifications.

---

## 🌟 Features

### 👤 Student
- Browse & search events with filters (category, date, keyword)
- Register for events with dynamic custom forms
- View registered events with countdown timers
- Cancel registrations
- Notification panel

### 🧑‍💼 Organizer
- Create/edit/delete events with multi-step form
- Drag-and-drop form builder (text, dropdown, radio, checkbox, etc.)
- Analytics dashboard (bar & pie charts)
- View participant list with CSV export
- Send push notifications to all registrants

### 🛡️ Admin
- Platform-wide analytics & trends
- User management (ban/activate/delete)
- Event moderation panel

---

## 🎨 UI Design

- **Glassmorphism** — frosted glass cards, backdrop-blur, glow borders
- **Dark / Light Mode** — persisted in localStorage
- **Fonts** — Syne (display) + DM Sans (body) from Google Fonts
- **Animations** — Framer Motion for page transitions, hover effects, skeleton loaders
- **Charts** — Recharts (bar, line, pie)
- **Responsive** — mobile-first, fully adaptive layouts

---

## 🧱 Tech Stack

| Layer      | Tech                             |
|------------|----------------------------------|
| Frontend   | React 18, React Router v6        |
| Styling    | Tailwind CSS + custom CSS vars   |
| Animation  | Framer Motion                    |
| Charts     | Recharts                         |
| HTTP       | Axios                            |
| Backend    | Node.js + Express                |
| Database   | MongoDB (Mongoose ODM)           |
| Auth       | JWT (jsonwebtoken + bcryptjs)    |

---

## 📁 Project Structure

```
college-event-system/
├── backend/
│   ├── config/        db.js
│   ├── controllers/   authController.js, eventController.js,
│   │                  registrationController.js, notificationController.js,
│   │                  adminController.js
│   ├── middleware/    auth.js
│   ├── models/        User.js, Event.js, Registration.js, Notification.js
│   ├── routes/        auth.js, events.js, registrations.js,
│   │                  notifications.js, admin.js
│   ├── .env.example
│   ├── package.json
│   └── server.js
│
└── frontend/
    ├── public/        index.html
    ├── src/
    │   ├── components/
    │   │   ├── events/    EventCard.js
    │   │   ├── forms/     FormBuilder.js, DynamicFormRenderer.js
    │   │   ├── layout/    Navbar.js
    │   │   └── ui/        StatCard.js, Modal.js
    │   ├── context/       AuthContext.js, ThemeContext.js
    │   ├── pages/
    │   │   ├── admin/     AdminPanel.js
    │   │   ├── organizer/ OrganizerDashboard.js, CreateEventPage.js,
    │   │   │              EditEventPage.js, EventRegistrationsPage.js
    │   │   ├── student/   StudentDashboard.js
    │   │   ├── LandingPage.js, LoginPage.js, SignupPage.js,
    │   │   │   EventsPage.js, EventDetailPage.js, NotFoundPage.js
    │   ├── styles/        globals.css
    │   ├── utils/         api.js
    │   ├── App.js
    │   └── index.js
    ├── package.json
    ├── tailwind.config.js
    └── postcss.config.js
```

---

## ⚡ Quick Start

### Prerequisites
- Node.js v18+
- MongoDB (local or MongoDB Atlas)
- npm or yarn

---

### 1. Clone / Extract

```bash
cd college-event-system
```

---

### 2. Backend Setup

```bash
cd backend
npm install
```

Create `.env` file (copy from `.env.example`):

```bash
cp .env.example .env
```

Edit `.env`:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/college-events
JWT_SECRET=your_super_secret_key_change_this_in_production
JWT_EXPIRES_IN=7d
NODE_ENV=development
CLIENT_URL=http://localhost:3000
```

Start backend:
```bash
# Development
npm run dev

# Production
npm start
```

Backend runs on: **http://localhost:5000**

---

### 3. Frontend Setup

```bash
cd ../frontend
npm install
```

Create `.env` file:
```env
REACT_APP_API_URL=http://localhost:5000/api
```

Start frontend:
```bash
npm start
```

Frontend runs on: **http://localhost:3000**

---

## 🌱 Seed Data (Optional)

Run this in MongoDB shell or Compass to create demo users:

```js
// Admin user
db.users.insertOne({
  name: "Admin User",
  email: "admin@demo.com",
  password: "$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj2NzQvl7a6.", // "demo123"
  role: "admin",
  isActive: true,
  createdAt: new Date(),
  updatedAt: new Date()
})

// Organizer
db.users.insertOne({
  name: "Event Organizer",
  email: "organizer@demo.com",
  password: "$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj2NzQvl7a6.",
  role: "organizer",
  department: "CSE",
  isActive: true,
  createdAt: new Date(),
  updatedAt: new Date()
})

// Student
db.users.insertOne({
  name: "Student User",
  email: "student@demo.com",
  password: "$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj2NzQvl7a6.",
  role: "student",
  department: "ECE",
  year: "2nd Year",
  isActive: true,
  createdAt: new Date(),
  updatedAt: new Date()
})
```

All demo passwords: **demo123**

---

## 🔌 API Reference

### Auth
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/api/auth/signup` | Public | Register new user |
| POST | `/api/auth/login` | Public | Login |
| GET | `/api/auth/me` | Private | Get current user |
| PUT | `/api/auth/profile` | Private | Update profile |

### Events
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/events` | Public | List events (paginated, filterable) |
| GET | `/api/events/:id` | Public | Get event details |
| GET | `/api/events/my-events` | Organizer | Get organizer's events |
| POST | `/api/events` | Organizer | Create event |
| PUT | `/api/events/:id` | Organizer | Update event |
| DELETE | `/api/events/:id` | Organizer | Delete event |

### Registrations
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/api/registrations` | Student | Register for event |
| GET | `/api/registrations/my-registrations` | Student | Get my registrations |
| GET | `/api/registrations/event/:eventId` | Organizer | Get event registrations |
| DELETE | `/api/registrations/:id` | Student | Cancel registration |

### Notifications
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/api/notifications` | Organizer | Send to event registrants |
| GET | `/api/notifications` | Private | Get my notifications |
| PUT | `/api/notifications/read` | Private | Mark as read |
| PUT | `/api/notifications/read-all` | Private | Mark all as read |

### Admin
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/admin/users` | Admin | List all users |
| DELETE | `/api/admin/users/:id` | Admin | Delete user |
| PUT | `/api/admin/users/:id/toggle-status` | Admin | Ban/unban user |
| GET | `/api/admin/analytics` | Admin | Platform analytics |
| GET | `/api/admin/events` | Admin | All events |

---

## 🔐 Authentication Flow

1. User signs up → password hashed with bcrypt (12 rounds)
2. JWT token issued (7d expiry) → stored in localStorage
3. Every API request → token sent in `Authorization: Bearer <token>` header
4. Backend middleware verifies token → attaches user to `req.user`
5. Role-based middleware checks `req.user.role` for protected routes
6. 401 responses → frontend auto-redirects to `/login`

---

## 🚦 Concurrency & Safety

- **Duplicate registration prevention**: MongoDB compound unique index on `{eventId, studentId}` + atomic `findOneAndUpdate` with capacity check
- **Race condition prevention**: MongoDB `$inc` operator for atomic seat counting
- **Password security**: bcryptjs with 12 salt rounds
- **Input validation**: express-validator on all POST/PUT endpoints
- **CORS**: Configured to allow only the frontend origin

---

## 🚀 Production Deployment

### Backend (Railway / Render / Heroku)
1. Set all env variables in the platform dashboard
2. Set `NODE_ENV=production`
3. Deploy from `backend/` directory

### Frontend (Vercel / Netlify)
1. Set `REACT_APP_API_URL=https://your-backend-url/api`
2. Build command: `npm run build`
3. Output directory: `build`

### MongoDB Atlas
1. Create free cluster at mongodb.com/atlas
2. Whitelist your backend IP
3. Update `MONGODB_URI` in backend env

---

## 📱 Mobile Responsiveness

All pages are mobile-first responsive:
- Navbar collapses to hamburger menu
- Event cards use auto-fill grid
- Dashboards stack vertically
- Tables become horizontally scrollable
- Modals are full-width on small screens

---

## 🛠️ Development Notes

- The `uuid` package is used in FormBuilder for field IDs. Install if needed: `npm install uuid`
- Chart library is `recharts` — no extra config needed
- All CSS variables are defined in `src/styles/globals.css`
- Dark mode is applied via `.dark` / `.light` class on `<html>`

---

## 📄 License

MIT — Free to use for educational and commercial projects.
