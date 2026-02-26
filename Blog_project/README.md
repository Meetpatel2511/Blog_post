# 🚀 BlogVerse — Multi-User Blog System

A full-stack blog web application built with **Node.js**, **Express**, **MongoDB (Mongoose)**, and **EJS** templating engine. Features JWT authentication using cookies, role-based access control, multi-user support, article management, and comments.

---

## 📸 Features

- 🔐 **JWT Authentication** — Register, Login, Logout with HTTP-only cookies
- 🛡️ **Role-Based Access** — Admin and User roles with different permissions
- 📝 **Article CRUD** — Create, Read, Update, Delete articles
- 💬 **Comments System** — Add and delete comments on articles
- 👥 **Multi-User** — Users see only their articles; Admin sees all
- 🎨 **Premium Dark Theme** — Modern gradient UI with animations
- 📱 **Responsive Design** — Works beautifully on all devices
- 🔗 **Population** — Mongoose populate for related data display

---

## 🛠️ Tech Stack

| Technology    | Purpose                  |
|---------------|--------------------------|
| Node.js       | Runtime Environment      |
| Express.js    | Web Framework            |
| MongoDB       | Database                 |
| Mongoose      | ODM Library              |
| EJS           | Templating Engine        |
| JWT           | Authentication           |
| bcryptjs      | Password Hashing         |
| cookie-parser | Cookie Management        |
| method-override | PUT/DELETE support     |

---

## 📁 Project Structure

```
meet/
├── controllers/
│   ├── authController.js       # Auth logic (register, login, logout)
│   ├── articleController.js    # Article CRUD operations
│   └── commentController.js    # Comment operations
├── middleware/
│   ├── auth.js                 # JWT verification, role check, user attach
│   └── flash.js                # Flash message middleware
├── models/
│   ├── User.js                 # User schema with bcrypt
│   ├── Article.js              # Article schema
│   └── Comment.js              # Comment schema
├── public/
│   └── css/
│       └── style.css           # Premium dark theme CSS
├── routes/
│   ├── authRoutes.js           # Auth routes
│   ├── articleRoutes.js        # Article routes
│   └── commentRoutes.js        # Comment routes
├── views/
│   ├── partials/
│   │   └── navbar.ejs          # Navigation bar
│   ├── layout.ejs              # Main layout template
│   ├── login.ejs               # Login page
│   ├── register.ejs            # Register page
│   ├── articleList.ejs         # All articles
│   ├── myArticles.ejs          # User's articles
│   ├── articleForm.ejs         # Create/Edit form
│   ├── articleItem.ejs         # Article detail
│   └── error.ejs               # Error page
├── .env                        # Environment variables
├── seed.js                     # Sample data seeder
├── server.js                   # Express server entry
└── package.json
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** (v18+)
- **MongoDB** (running locally on port 27017 or MongoDB Atlas)

### Installation

```bash
# 1. Install dependencies
npm install

# 2. Seed the database with sample data
npm run seed

# 3. Start the development server
npm run dev
```

The app will be running at **http://localhost:3000**

---

## 🔑 Sample Login Credentials

| Role  | Email                   | Password  |
|-------|-------------------------|-----------|
| Admin | admin@blogverse.com     | admin123  |
| User  | john@example.com        | john123   |
| User  | jane@example.com        | jane123   |
| User  | alex@example.com        | alex123   |

---

## 📌 API Routes

### Auth Routes
| Method | Route       | Description      |
|--------|-------------|------------------|
| GET    | /register   | Register page    |
| POST   | /register   | Create account   |
| GET    | /login      | Login page       |
| POST   | /login      | Authenticate     |
| GET    | /logout     | Logout           |

### Article Routes
| Method | Route               | Description         | Auth  |
|--------|---------------------|---------------------|-------|
| GET    | /articles           | List all articles   | No    |
| GET    | /articles/new       | Create form         | Yes   |
| POST   | /articles           | Create article      | Yes   |
| GET    | /articles/:id       | View article        | No    |
| GET    | /articles/:id/edit  | Edit form           | Yes   |
| PUT    | /articles/:id       | Update article      | Yes   |
| DELETE | /articles/:id       | Delete article      | Yes   |
| GET    | /my-articles        | User's articles     | Yes   |

### Comment Routes
| Method | Route                       | Description      | Auth  |
|--------|-----------------------------|------------------|-------|
| POST   | /articles/:id/comments      | Add comment      | Yes   |
| DELETE | /comments/:id               | Delete comment   | Yes   |

---

## 📝 License

ISC
