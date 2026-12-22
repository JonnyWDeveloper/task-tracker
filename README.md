# Task Tracker

A lightweight browser-based task tracker built with TypeScript, HTML, and CSS.
Tasks are saved in browser local storage, so they remain available after a page reload.

## Features

- Create, edit, and delete tasks
- Assign low, medium, or high priority
- Track tasks as To do, In progress, or Completed
- Add 15-minute time entries to started or completed tasks
- Compare estimated and spent time
- Search tasks and filter by status or priority
- Sort tasks by title or priority
- View total task counts and overall completion progress
- Use accessible forms and deletion confirmation dialogs

## Getting started

### Requirements

- Node.js
- npm

### Run locally

1. Install dependencies:

   ```bash
   npm install
   ```

2. Compile the TypeScript and watch for changes:

   ```bash
   npm run watch
   ```

3. Serve the project directory with a static file server, for example:

   ```bash
   npx serve .
   ```

4. Open the local URL shown by the server.

The application loads from `index.html` and uses `dist/main.js`, the compiled output of `src/main.ts`.

## Available scripts

| Script | Description |
| --- | --- |
| `npm run build` | Compile TypeScript into `dist/` |
| `npm run watch` | Compile TypeScript and watch for source changes |
| `npm start` | Alias for `npm run watch` |
| `npm run dev` | Alias for `npm run watch` |
| `npm run lint` | Run ESLint on the `src` directory |

## Project structure

```text
.
├── css/
│   └── style.css
├── src/
│   └── main.ts
├── dist/
│   └── main.js
├── index.html
├── package.json
└── tsconfig.json
```

## Data storage

Tasks are stored in the browser under the `task-tracker-tasks` local-storage key. Clearing that key in browser storage removes the saved tasks.

## License & Attribution

**Code:** My original contributions are licensed under the MIT License.

**Design & Educational Materials:** This project is based on an educational exercise by Lexicon. Designs, instructions, starter code, and assets owned by Lexicon are © Lexicon. All rights reserved. These materials are not covered by my chosen license.

**Third-Party Materials:** Third-party resources remain subject to their respective licenses and attribution requirements.

See [COPYRIGHT.md](COPYRIGHT.md) for details.