# Password Strength Checker

This is a full-stack project I built to practice working with a real backend, database, and authentication system. The app lets you create an account, check how strong a password is in real time, and save/manage your password records.

---

## What it does

- Register and log in with your own account
- Type any password and instantly see how strong it is (score, feedback, entropy)
- Save passwords with a label so you can track them later
- Rename or delete saved records from your dashboard
- Every password is hashed before being stored — never saved as plain text

---

## What I learned building this

- How JWT authentication actually works end to end
- How to protect API routes with middleware
- Setting up a real relational database with Prisma and PostgreSQL
- Connecting a React frontend to an Express backend
- Managing global auth state in React with Context API

---

## Tech stack

**Frontend:** React, React Router, Axios, zxcvbn

**Backend:** Node.js, Express, JWT, bcryptjs

**Database:** PostgreSQL, Prisma ORM

---

## How to run it locally

You'll need Node.js and PostgreSQL installed.

### Backend
```bash
cd backend
npm install
```

Create a `.env` file inside the `backend/` folder:
```env
PORT=5000
JWT_SECRET=your_secret_key_here
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/password_checker"
```
```bash
npx prisma migrate dev --name init
npm run dev
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

---

## Project structure
```
password-checker/
├── backend/
│   ├── prisma/
│   │   └── schema.prisma        # database tables
│   ├── src/
│   │   ├── middleware/
│   │   │   └── auth.js          # JWT verification
│   │   ├── routes/
│   │   │   ├── auth.js          # register & login
│   │   │   └── passwords.js     # CRUD routes
│   │   ├── prisma.js            # database client
│   │   └── index.js             # server entry point
└── frontend/
    └── src/
        ├── context/
        │   └── AuthContext.jsx  # global auth state
        ├── pages/
        │   ├── Login.jsx
        │   ├── Register.jsx
        │   ├── Dashboard.jsx
        │   └── Checker.jsx
        ├── api.js               # axios instance
        └── App.jsx              # routes & protected pages
```

---

## API

| Method | Endpoint | Protected | Description |
|--------|----------|-----------|-------------|
| POST | `/auth/register` | No | Create account |
| POST | `/auth/login` | No | Login and get token |
| GET | `/passwords` | Yes | Get all saved records |
| POST | `/passwords` | Yes | Save a new record |
| PUT | `/passwords/:id` | Yes | Rename a record |
| DELETE | `/passwords/:id` | Yes | Delete a record |

---

## Things I'd add with more time

- Password generator
- Strength history chart per account
- Mobile responsive layout
- Deploy frontend to Vercel and backend to Railway

---

## Author

Made by Gorast Paloski — feel free to reach out on [LinkedIn](https://www.linkedin.com/in/gorast-paloski-05853b2a5/) or check out my other projects on [GitHub](https://github.com/Goki223).