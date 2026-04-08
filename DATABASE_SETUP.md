# 🗄️ EventSphere — Complete Database Setup Guide

---

## OPTION A — Local MongoDB (Recommended for Development)

### Step 1 · Install MongoDB Community Edition

**Windows:**
1. Go to https://www.mongodb.com/try/download/community
2. Download "MongoDB Community Server" → Windows → MSI
3. Run the installer, choose "Complete"
4. ✅ MongoDB installs as a Windows Service (auto-starts)

Verify:
```cmd
mongod --version
mongo --version      # or mongosh --version
```

**macOS (Homebrew):**
```bash
brew tap mongodb/brew
brew install mongodb-community@7.0
brew services start mongodb-community@7.0
```

**Ubuntu / Debian:**
```bash
sudo apt-get install gnupg curl
curl -fsSL https://www.mongodb.org/static/pgp/server-7.0.asc | \
  sudo gpg -o /usr/share/keyrings/mongodb-server-7.0.gpg --dearmor
echo "deb [ arch=amd64,arm64 signed-by=/usr/share/keyrings/mongodb-server-7.0.gpg ] \
  https://repo.mongodb.org/apt/ubuntu jammy/mongodb-org/7.0 multiverse" | \
  sudo tee /etc/apt/sources.list.d/mongodb-org-7.0.list
sudo apt-get update
sudo apt-get install -y mongodb-org
sudo systemctl start mongod
sudo systemctl enable mongod    # auto-start on boot
```

---

### Step 2 · Verify MongoDB is Running

```bash
# Check if mongod process is up
mongosh                          # should connect to mongodb://127.0.0.1:27017
# or
mongo                            # older shell
```

You should see:
```
Current Mongosh Log ID: ...
Connecting to: mongodb://127.0.0.1:27017/...
Using MongoDB: 7.x.x
```

---

### Step 3 · Configure Backend .env

```bash
cd college-event-system/backend
cp .env.example .env
```

Edit `.env`:
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/eventsphere
JWT_SECRET=eventsphere_super_secret_key_change_this_in_production_2025
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:3000
```

---

### Step 4 · Install Dependencies

```bash
# Backend
cd college-event-system/backend
npm install

# Frontend
cd ../frontend
npm install
```

---

### Step 5 · Seed the Database

```bash
cd college-event-system/backend
node scripts/seed.js
```

Expected output:
```
🔌 Connecting to MongoDB…
✅ Connected: 127.0.0.1

🗑  Clearing existing data…
   Done.

👥 Seeding users…
   ✔ 8 users created

📅 Seeding events…
   ✔ 8 events created

📝 Seeding registrations…
   ✔ 11 registrations created

🔔 Seeding notifications…
   ✔ 4 notifications created

═══════════════════════════════════════════════════════
🎉  DATABASE SEEDED SUCCESSFULLY
═══════════════════════════════════════════════════════

📋  Demo Accounts (all passwords: demo123)

  Role       Email                   Password
  ─────────  ──────────────────────  ────────
  Admin      admin@demo.com           demo123
  Organizer  organizer@demo.com       demo123
  Organizer  organizer2@demo.com      demo123
  Student    student@demo.com         demo123
  Student    student2@demo.com        demo123
  Student    student3@demo.com        demo123

📊  Data Created:
  Users:         8
  Events:        8  (6 upcoming, 2 past)
  Registrations: 11
  Notifications: 4

🚀  Start the app:
  cd backend  && npm run dev
  cd frontend && npm start
```

---

### Step 6 · Start the App

**Terminal 1 — Backend:**
```bash
cd college-event-system/backend
npm run dev
# Server running on http://localhost:5000
# MongoDB connected successfully
```

**Terminal 2 — Frontend:**
```bash
cd college-event-system/frontend
npm start
# Opens http://localhost:3000
```

---

## OPTION B — MongoDB Atlas (Cloud, Free Tier)

### Step 1 · Create Free Atlas Account
1. Go to https://cloud.mongodb.com
2. Sign up → Create a free account
3. Create a new project → "EventSphere"

### Step 2 · Create a Free Cluster
1. Click **"Build a Database"**
2. Choose **"M0 Free"** (shared, always free)
3. Provider: AWS / Google Cloud / Azure (any)
4. Region: Choose closest to you
5. Cluster Name: `Cluster0`
6. Click **"Create"**

### Step 3 · Set Up Access
**Database Access:**
1. Left menu → "Database Access" → "Add New Database User"
2. Auth Method: Password
3. Username: `eventsphere_user`
4. Password: Generate a strong one (copy it!)
5. Role: "Atlas admin" → "Add User"

**Network Access:**
1. Left menu → "Network Access" → "Add IP Address"
2. Click **"Allow Access from Anywhere"** (for development)
   - (For production: add only your server's IP)
3. Confirm

### Step 4 · Get Connection String
1. Left menu → "Database" → Click **"Connect"** on your cluster
2. Choose **"Connect your application"**
3. Driver: Node.js, Version: 5.5 or later
4. Copy the connection string, looks like:
   ```
   mongodb+srv://eventsphere_user:<password>@cluster0.abc123.mongodb.net/?retryWrites=true&w=majority
   ```
5. Replace `<password>` with your actual password

### Step 5 · Update .env
```env
MONGODB_URI=mongodb+srv://eventsphere_user:YOUR_PASSWORD@cluster0.abc123.mongodb.net/eventsphere?retryWrites=true&w=majority
```

### Step 6 · Seed & Start
Same as Option A, Steps 4–6 above.

---

## MongoDB Collections Overview

After seeding, your database has these collections:

### `users`
```json
{
  "_id": "ObjectId",
  "name": "Arjun Mehta",
  "email": "student@demo.com",
  "password": "$2a$12$...",      // bcrypt hashed
  "role": "student",             // student | organizer | admin
  "department": "CSE",
  "year": "3rd Year",
  "isActive": true,
  "createdAt": "2025-01-01T...",
  "updatedAt": "2025-01-01T..."
}
```

### `events`
```json
{
  "_id": "ObjectId",
  "title": "National Hackathon 2025",
  "description": "...",
  "category": "hackathon",
  "date": "2025-06-15T09:00:00Z",
  "venue": "Main Auditorium",
  "capacity": 200,
  "registeredCount": 147,         // atomic counter
  "organizerId": "ObjectId",      // → users._id
  "status": "published",          // published | draft | cancelled | completed
  "formFields": [...],            // dynamic registration form schema
  "tags": ["coding", "ai"],
  "prizes": "...",
  "fees": 0,
  "registrationDeadline": "..."
}
```

### `registrations`
```json
{
  "_id": "ObjectId",
  "eventId": "ObjectId",          // → events._id
  "studentId": "ObjectId",        // → users._id
  "responses": {                  // dynamic form answers
    "team_name": "ByteForce",
    "track": "AI/ML"
  },
  "status": "confirmed",          // confirmed | waitlisted | cancelled
  "checkedIn": false
}
```
**Index:** Compound unique `{ eventId, studentId }` — prevents duplicate registrations

### `notifications`
```json
{
  "_id": "ObjectId",
  "title": "Event Updated",
  "message": "Venue has changed...",
  "type": "event_update",         // event_update | registration_confirmed | event_cancelled | event_reminder | general
  "eventId": "ObjectId",
  "recipients": [
    { "userId": "ObjectId", "read": false, "readAt": null }
  ],
  "createdBy": "ObjectId"
}
```

---

## How Organizer → Student Sync Works

```
Organizer creates/edits/deletes event
         │
         ▼
   MongoDB updated (event.updatedAt refreshed)
         │
         ▼
Student browser polls GET /api/events/last-updated every 10s
         │
         ├─ If timestamp changed → shows "New events available" banner
         │
         └─ Student clicks banner OR "Refresh" → fresh events fetched

Organizer deletes event:
   → All registrations cascade-deleted from DB
   → Cancellation notification pushed to each registered student
   → Student notification panel shows "❌ Event Cancelled" message
   → Student's registered events list auto-updates on next sync

Organizer edits venue/date:
   → Auto-notification "📢 Event Updated" sent to all registrants
   → Student sees update in notification panel within 15 seconds
```

---

## Useful MongoDB Commands (via mongosh)

```js
// Connect
mongosh "mongodb://127.0.0.1:27017/eventsphere"

// List all collections
show collections

// Count documents
db.users.countDocuments()
db.events.countDocuments()
db.registrations.countDocuments()

// View all events
db.events.find({}, { title: 1, category: 1, registeredCount: 1, status: 1 }).pretty()

// View registrations for a student
db.registrations.find({ "status": "confirmed" }).pretty()

// Check indexes (duplicate prevention)
db.registrations.getIndexes()

// Drop and re-seed (fresh start)
// Run from terminal: node backend/scripts/seed.js
```

---

## Troubleshooting

| Problem | Fix |
|---------|-----|
| `MongoServerError: connect ECONNREFUSED` | MongoDB not running. Run `sudo systemctl start mongod` (Linux) or `brew services start mongodb-community` (Mac) |
| `Authentication failed` | Wrong password in MONGODB_URI. Check Atlas credentials. |
| `CORS error in browser` | Make sure `CLIENT_URL=http://localhost:3000` in backend `.env` |
| `JWT malformed` | Clear browser localStorage and login again |
| `Cannot GET /api/events/last-updated` | Backend not running on port 5000. Run `npm run dev` in `/backend` |
| Port 5000 already in use | Change `PORT=5001` in `.env` and update `REACT_APP_API_URL` in frontend |
| Seed fails with duplicate key | Already seeded. Seed script wipes data first — just run it again |

---

## Re-seeding (Fresh Data)

The seed script **wipes all existing data** before inserting. Safe to run multiple times:

```bash
cd backend
node scripts/seed.js
```
