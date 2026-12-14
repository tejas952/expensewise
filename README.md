# ExpenseWise

A TypeScript expense and budget tracker with category charts, a monthly budget bar, and CSV export. Data persists in `localStorage`.

## Features

- 💸 Add expenses with note, amount, category, and date
- 📊 Automatic spending-by-category chart
- 🎯 Monthly budget with a progress bar that turns red when exceeded
- 📄 Export all expenses to CSV
- 🗑️ Delete entries with one click
- 🧠 Written in TypeScript with strict type checking

## Run locally

The compiled JS is committed in `dist/`, so just open `index.html` (or serve the folder with `python3 -m http.server`) — no install needed.

To modify the source and rebuild:

```bash
npm install
npm run build   # compiles src/app.ts -> dist/app.js
```

## Project structure

```
src/app.ts      TypeScript source
dist/app.js     Compiled output used by index.html
index.html      UI
styles.css      Styles
```

## License

MIT © Tejas Garad
