# SchoolSync

[![Tests](https://github.com/som-to/school-management-system/actions/workflows/tests.yml/badge.svg)](https://github.com/som-to/school-management-system/actions/workflows/tests.yml)

A school management system that keeps student records, attendance, grades, fees and announcements in one place. Admins, teachers, students and parents each get their own menu and permissions.

This is the web app. The API behind it is in [school-management-api](https://github.com/som-to/school-management-api).

![Admin dashboard with student and teacher totals, attendance and fee charts](docs/dashboard.webp)

*The names and figures in these screenshots are made-up sample data.*

SchoolSync is a personal project. No school uses it, and there is no public demo yet. [Read more about it on my portfolio](https://somtochukwu-portfolio-zeta.vercel.app/work/schoolsync.html).

**Built with** React 18, TypeScript, Vite, Tailwind CSS, React Router, Axios and Recharts.

## What it does

- **Dashboard:** totals and a weekly attendance chart for staff, with fee totals for admins.
- **Students, teachers and classes:** searchable lists with forms to add and edit records.
- **Attendance:** mark a whole class at once, then look at history and summaries.
- **Grades:** enter marks, with a grade point average for each student.
- **Fees:** create invoices, record payments and see what is overdue.
- **Announcements:** write a draft, then publish it.
- **Sign-in that recovers:** when a login token expires, the app gets a new one and repeats the request, so people are not signed out in the middle of a task.

![Fees page listing invoices with paid, pending and overdue amounts](docs/fees.webp)

## Run it locally

You need Node.js 20 or newer. Start the [API](https://github.com/som-to/school-management-api#run-it-locally) first, on http://localhost:3000. Its README also shows how to create the first admin.

```bash
git clone https://github.com/som-to/school-management-system.git
cd school-management-system
npm install
npm run dev
```

Then open http://localhost:5173.

If your API is somewhere else, copy `.env.example` to `.env` and change `VITE_API_BASE_URL`.

| Command | What it does |
|---|---|
| `npm run dev` | Starts the app for development |
| `npm run build` | Builds the production version into `dist/` |
| `npm run preview` | Serves the production build |
| `npm test` | Runs the tests. The API does not need to be running |
| `npm run typecheck` | Checks the TypeScript types |

The tests cover page access and menus for each role, login and sign-up, expired logins and the fees page. GitHub Actions runs them on every pull request.

## Who can see what

| Area | Admin | Teacher | Student and parent |
|---|---|---|---|
| Dashboard | Everything | No money totals | Limited |
| Students, classes | Manage | View | No |
| Teachers | Manage | No | No |
| Attendance | Mark | Mark | No |
| Grades | Enter | Enter | See known gaps |
| Fees | Manage | No | Students view their own |
| Announcements | Write | Write | Read |

Public sign-up only creates student and parent accounts. Admins add teachers in the app. The API checks permissions too, so hiding a page is not the only protection.

## Project structure

```
src/
  pages/        one folder for each screen
  components/   shared interface parts (ui/) and parts for each area
  services/     one file for each part of the API
  context/      signed-in user and pop-up messages
  lib/          API client, hooks and helpers
  types/        shared TypeScript types
```

## Known gaps

- The Grades page does not work for students yet. It asks for the class list, which only staff can load.
- The app only shows teachers the student and class lists, but the API still accepts changes to them from teachers.
- Parents see no fees or grades, because the database does not link a parent to a student yet.
- The school, student and rating figures on the landing page are placeholders, not real usage.

## Author

Chijioke Somtochukwu Franklyn: [portfolio](https://somtochukwu-portfolio-zeta.vercel.app/), [LinkedIn](https://www.linkedin.com/in/chijioke-somtochukwu-646445213/), [GitHub](https://github.com/som-to)
