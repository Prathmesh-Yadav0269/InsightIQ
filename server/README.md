# InsightIQ Backend Server – Phase 2

This directory contains the Node.js, Express, and MongoDB backend foundation for **InsightIQ – AI Operations Consultant**.

---

## Tech Stack
- **Framework**: Express.js
- **Database**: MongoDB (via Mongoose ODM)
- **Authentication**: JSON Web Token (JWT)
- **Hashing**: bcryptjs
- **Request Validation**: express-validator

---

## File Structure
```
server/
├── src/
│   ├── config/
│   │   └── db.js            # MongoDB database connection
│   ├── controllers/
│   │   ├── authController.js # Auth APIs logic (login, register, me)
│   │   └── userController.js # User profile actions placeholder
│   ├── middleware/
│   │   ├── authMiddleware.js # JWT verification filter
│   │   ├── errorMiddleware.js # Centralized error formatter
│   │   └── validateRequest.js# captures validation checks
│   ├── models/
│   │   └── User.js          # User database schema rules
│   ├── routes/
│   │   ├── authRoutes.js    # Auth paths definitions
│   │   └── userRoutes.js    # User paths definitions
│   ├── utils/
│   │   ├── generateToken.js # Generates JWT signatures
│   │   └── apiResponse.js   # Standardized JSON envelopes
│   ├── app.js               # Express application settings
│   └── server.js            # HTTP server spinner & database start
├── .env.example             # Template for variables
└── package.json             # NPM package scripts & packages
```

---

## Environment Variables (.env)
Create a `.env` file in the root of the `server/` directory and populate it with:
```
PORT=5000
MONGO_URI=mongodb://localhost:27017/insightiq
JWT_SECRET=your_super_secret_jwt_key
CLIENT_URL=http://localhost:5173
```

---

## Scripts
- **Start Production**: `npm start`
- **Start Development (Auto-Reload)**: `npm run dev`

---

## Authentication APIs

| Route | Method | Access | Request Body | Description |
| :--- | :--- | :--- | :--- | :--- |
| `/api/auth/register` | `POST` | Public | `{ fullName, email, password }` | Register a new user profile. Returns JWT. |
| `/api/auth/login` | `POST` | Public | `{ email, password }` | Authenticate email/password. Returns JWT. |
| `/api/auth/me` | `GET` | Protected | *(Bearer token in header)* | Returns currently logged-in user details. |

