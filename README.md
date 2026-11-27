# Air Agents prototype

A clickable prototype of the Agents experience in Air: Home, agent detail, threads, Tools, Prior Authorizations and Claims. All data is made up and lives in the browser tab. Nothing is sent anywhere.

## Versions

Open the site with `?v=` to pick a version:

| Address | Version |
| --- | --- |
| `/` or `/?v=3` | Home with one agent per row, collapsed; the agent's work opens inside its card; Needs review and Team open a side column |
| `/?v=2` | Home with Top agents and Live activity in two columns |
| `/?v=1` | Home with the agent cards and Live activity below |
| `/?v=claims` | The Claims prototype the others started from |

Demo controls: add `&present` to hide the demo controls, `&role=manager` to start as a billing manager. In the app, Shift+M switches between biller and manager, Shift+P hides the controls.

## Run it on your computer

You need Node 18 or newer.

```
npm install
npm run dev
```

Then open the address it prints, usually http://localhost:5173.

## Put it on GitHub

1. Create an empty repository on GitHub (no README, no .gitignore).
2. In this folder:

```
git init
git add .
git commit -m "Air Agents prototype"
git branch -M main
git remote add origin https://github.com/YOUR-ACCOUNT/YOUR-REPO.git
git push -u origin main
```

Or drag the files into the repository on github.com with "Add file", then "Upload files". Do not upload `node_modules` or `dist`.

## Deploy on Vercel

1. On vercel.com, choose Add New, then Project, and import the GitHub repository.
2. Vercel detects Vite. Keep the defaults: build command `npm run build`, output directory `dist`.
3. Deploy. Every push to `main` deploys again.

## Files

- `src/prototypes/Home3.jsx`: the current prototype (`Claims_Shell_FleetHome3.jsx`)
- `src/prototypes/Home2.jsx`: `Claims_Shell_FleetHome2.jsx`
- `src/prototypes/Home1.jsx`: `Claims_Shell_FleetHome.jsx`
- `src/prototypes/ClaimsShell.jsx`: `Claims_Shell.jsx`
- `src/main.jsx`: picks the version from the address
