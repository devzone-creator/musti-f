## Project info

**Use your preferred IDE**

The only requirement is having Node.js & npm installed - [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating)

Follow these steps:

```sh
# Step 1: Clone the repository using the project's Git URL.
git clone <YOUR_GIT_URL>

# Step 2: Navigate to the project directory.
cd <YOUR_PROJECT_NAME>

# Step 3: Install the necessary dependencies.
npm i

# Step 4: Start the development server with auto-reloading and an instant preview.
npm run dev
```

**Edit a file directly in GitHub**

- Navigate to the desired file(s).
- Click the "Edit" button (pencil icon) at the top right of the file view.
- Make your changes and commit the changes.

**Use GitHub Codespaces**

- Navigate to the main page of your repository.
- Click on the "Code" button (green button) near the top right.
- Select the "Codespaces" tab.
- Click on "New codespace" to launch a new Codespace environment.
- Edit files directly within the Codespace and commit and push your changes once you're done.

## What technologies are used for this project?

This project is built with:

- Vite
- TypeScript
- React
- shadcn-ui
- Tailwind CSS
```

## Backend integration (how to run with the server)

This frontend expects a backend API at the URL in the `VITE_API_URL` environment variable. By default the project includes an `.env` with the following:

```env
VITE_API_URL=http://localhost:5000/api
```

Steps to run frontend + backend locally:

1. Start the backend server (from the `server/` folder):

```powershell
cd server
npm install
copy .env.example .env
# edit .env and set CLIENT_URL or CLIENT_URLS if needed
npm run dev
```

2. Start the frontend (from the `client/` folder):

```powershell
cd client
npm install
copy .env .env.local
# confirm VITE_API_URL points to the server, e.g. http://localhost:5000/api
npm run dev
```

Notes & tips:
- The backend uses CORS and accepts `CLIENT_URL` or `CLIENT_URLS` (comma-separated) to allow requests from the frontend.
- The frontend uses `fetch` with credentials included to support httpOnly refresh token cookies. Ensure the backend and frontend run on different ports and that `VITE_API_URL` points to the server base path (including `/api`).
- Health-check: http://localhost:5000/health

If you'd like, I can add a small npm script in the repository root to start both the client and server concurrently for development.