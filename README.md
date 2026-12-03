# Anand Nare — Full-stack Portfolio

A responsive personal portfolio built with HTML, CSS, JavaScript and Node.js/Express.

## Features
- Modern responsive layout and mobile navigation
- Dark/light theme with saved preference
- About, skills, projects, services, testimonials, resume and contact sections
- Working contact form backed by an Express API
- Contact submissions stored in `data/messages.json`
- Password-protected inbox at `/admin`
- Basic security headers and contact rate limiting

## Requirements
- Node.js 18+ (LTS recommended)
- VS Code
- Internet connection for Google Fonts and Lucide icons (optional visual dependencies)

## Run locally (Windows)
1. Extract the ZIP file.
2. Open the extracted `anand-nare-portfolio` folder in VS Code.
3. Open Terminal → New Terminal.
4. Run:
   ```powershell
   npm install
   ```
5. Copy `.env.example` and rename the copy to `.env`.
6. Open `.env` and set a strong `ADMIN_PASSWORD`.
7. Start the server:
   ```powershell
   npm start
   ```
8. Open `http://localhost:3000` in your browser.

For development with automatic restart, use `npm run dev`.

## View contact messages
Open `http://localhost:3000/admin`. Enter the `ADMIN_USER` and `ADMIN_PASSWORD` values from `.env`.
Messages are saved locally in `data/messages.json`.

## Personalise before publishing
- Replace the initials avatar in `public/index.html` with your real professional photo if you want one.
- Add your actual resume PDF at `public/assets/Anand-Nare-Resume.pdf`. The download button points to this exact filename.
- Confirm the education dates and college spelling.
- Verify every skill and remove anything you cannot confidently explain.
- Replace project cards with your real screenshots, GitHub repositories, live demo URLs, your role and measurable results.
- Keep testimonials blank until you have genuine permission-based feedback.
- Add a phone/WhatsApp number only if you want it public.

## Important deployment note
This starter stores contact messages in a local JSON file. On many free hosting services, local files may be temporary or reset after redeploy/restart. For a production deployment, connect a persistent database (for example PostgreSQL/Supabase) or durable storage and protect the admin inbox with a stronger authentication/session setup. Never commit `.env` or publish your admin password.

## Project structure
```text
anand-nare-portfolio/
├── data/
│   └── .gitkeep
├── public/
│   ├── assets/
│   ├── css/style.css
│   ├── js/main.js
│   └── index.html
├── .env.example
├── .gitignore
├── package.json
├── README.md
└── server.js
```

## Footer credit
“This website is designed by Gaurai Websolutions.”
