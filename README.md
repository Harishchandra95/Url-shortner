# URL Shortener API 🚀

[![Build](https://img.shields.io/badge/build-passing-brightgreen)](https://github.com/Harishchandra95/Url-shortner/actions)
[![Coverage](https://img.shields.io/badge/coverage-100%25-blue)](https://github.com/Harishchandra95/Url-shortner/actions)
[![Node Version](https://img.shields.io/badge/node-v24.x-green)](https://nodejs.org/)
[![License](https://img.shields.io/badge/license-MIT-orange)](LICENSE)

A simple and efficient **URL Shortener API** built with **NestJS**.  
Shorten long URLs, redirect users, and count clicks using RESTful endpoints.

---

## 🌟 Features

- Shorten long URLs into compact short URLs
- Optional custom slug / code
- Redirect to original URL
- Tracks click count per URL
- Easy to extend & integrate into other projects

---

## 🛠️ Tech Stack

- **NestJS** (API framework)
- **Database:** (e.g., PostgreSQL / MongoDB / any SQL/NoSQL)
- **Testing:** Jest
- **Documentation:** Swagger (optional)

---

## 🚀 Installation & Setup

### 1. Clone the repository

```bash
git clone https://github.com/Harishchandra95/Url-shortner.git
cd Url-shortner
```

### 2. Install dependencies
```bash
npm install
```

### 3.Environment variables

Create a .env file in the root:

```bash
DATABASE_URL=<your_database_connection_string>
PORT=3000
BASE_URL=http://localhost:3000
```

BASE_URL – domain where your short links will be served from.

---

## 🌐 Running the App

To start the development server:
```bash
npm run start:dev
```

Your API will be available at:
```bash
http://localhost:3000
```
---

## 🧪 Running Tests
#### Unit tests
```bash 
 npm run test
```
#### End‑to‑end tests
```bash
 npm run test:e2e
```

---

## 📜 API Endpoints
| Method | Endpoint       | Description                  |
| ------ | -------------- | ---------------------------- |
| POST   | `/shorten`     | Shorten a new URL            |
| GET    | `/:code`       | Redirect to original URL     |

---

### TODO
| GET    | `/stats/:code` | Get click stats for the code |
| GET    | `/urls`        | List all shortened URLs      |

---

## 📌 Example: Shorten a URL
Request:
```bash
POST /shorten
Content-Type: application/json

{
  "longUrl": "https://example.com/very/long/url"
   "strategy": "db" or "nanoid"
}
```

Response:
```bash
{
  "shortUrl": "http://localhost:3000/abc123"
}
```

---

## 🗂️ Project Structure

| File / Folder            | Description                   |
|---------------------------|-------------------------------|
| `src/main.ts`             | Application entry point       |
| `src/app.module.ts`       | Root module                   |
| `src/url/url.controller.ts` | API routes for URL operations |
| `src/url/url.service.ts`  | Business logic for URL handling |
| `src/url/url.module.ts`   | Module definition for URL     |
| `src/url/url.entity.ts`   | Database schema / model       |

---

## 🚧 Future Improvements
Add user authentication (JWT / OAuth)
Custom URL expiration
Dashboard with analytics
Rate limiting
Swagger API docs

---

## 🤝 Contributing
Contributions are welcome!
Feel free to open issues or submit pull requests.

---

## ⚖️ License

MIT License © Harishchandra95


---

## 📌 Notes

- This README is tailored especially for a **NestJS‑based URL shortener** like yours.
- It includes badges (build, coverage, license) that you can later link to real URLs.
- You can customize **database type** and **swagger docs** based on your code.
- Once you paste it into your repository, it should render nicely on GitHub.

---



