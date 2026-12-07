# DayFlow

DayFlow is a personal daily planner with a calendar-based task list. Plan tasks
for a date, set their priority, and keep track of your progress throughout the
day.

## Features

- Browse a month at a time and select a day to see its plan.
- Add, edit, complete, and delete tasks.
- Assign high, medium, or low priority to each task.
- See task counts and completion progress for the selected day.
- Carry unfinished tasks from past dates over to today automatically.
- Save tasks in your browser with `localStorage`.

Tasks are stored locally in the current browser. There is no account, remote
backup, or synchronization between browsers or devices. Clearing the browser's
site data will remove locally saved tasks.

## Requirements

- Node.js (current LTS recommended)
- npm

## Getting started

```sh
npm install
npm run dev
```

Open the local URL printed by Vite to use DayFlow. Changes to source files are
updated automatically while the development server is running.

## Available scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the local development server. |
| `npm run build` | Type-check the project and create a production build in `dist/`. |
| `npm run preview` | Serve the production build locally. Run `npm run build` first. |
| `npm run lint` | Run Oxlint on the project. |

## Production build

```sh
npm run build
npm run preview
```

The generated static site is in `dist/` and can be deployed to any static
hosting provider that supports single-page applications.

## Project structure

```text
public/       Static assets
src/          React application and styles
  assets/     Application assets
index.html    Vite HTML entry point
```

## Built with

- React 19
- TypeScript
- Vite
- Tailwind CSS
