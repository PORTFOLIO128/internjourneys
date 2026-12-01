import type { DomainCatalogEntry } from './types';

export const SOFTWARE_AND_CLOUD_DOMAINS: DomainCatalogEntry[] = [
  {
    slug: 'full-stack-development',
    name: 'Full Stack Development',
    short_description:
      'Build real full-stack web apps step-by-step: from a live portfolio and interactive To-Do app to a Node.js/Express API, database auth, and a deployed Blog/Storefront.',
    description:
      'Go from HTML/React UI to full-stack production apps! Across 5 progressive milestones, you will launch a responsive portfolio, build an interactive React task board, create a REST API, connect a real database with user login, and deploy a complete full-stack web application.',
    level: 'Beginner',
    duration_weeks: 6,
    icon: 'code',
    color: 'amber',
    display_order: 4,
    skills: ['React / Next.js Frontend', 'Node.js & REST APIs', 'Database & Authentication'],
    tasks: [
      {
        task_number: 1,
        title: 'Project 01: Personal Portfolio Website (Quick Win)',
        slug: 'personal-portfolio-website',
        short_description:
          'Design and deploy a clean 1-page personal portfolio showcasing your bio, skills, projects, and working contact section.',
        description:
          'Every developer needs a home on the internet! In your first 2 hours, build a responsive personal portfolio page (using HTML/CSS or React/Next.js) with About, Skills, Projects, and Contact sections, and deploy it live for free on Vercel or GitHub Pages.',
        learning_objective:
          'Structure a clean responsive webpage, organize reusable sections, and publish your first live URL from GitHub.',
        prerequisites:
          'VS Code, a free GitHub account, and Node.js (or plain HTML/CSS).',
        guide: {
          overview:
            'A fast, real-world starter project that gives you an actual portfolio link you can share on LinkedIn and resumes today.',
          expected_output:
            'A live deployed portfolio URL with working navigation links, responsive mobile layout, 3 project cards, and a clean GitHub README.',
          learning_objectives: [
            'Build responsive sections using CSS Flexbox/Grid or Tailwind CSS.',
            'Add smooth anchor navigation (`#about`, `#projects`, `#contact`).',
            'Deploy code directly from GitHub to Vercel or GitHub Pages.',
          ],
          prerequisites: [
            'VS Code + GitHub account + free Vercel/Netlify account.',
          ],
          steps: [
            {
              step: 1,
              title: 'Create your project folder & structure',
              description:
                'Initialize a repo (`my-portfolio`) with either `index.html` + `style.css` OR `npx create-next-app@latest`.',
            },
            {
              step: 2,
              title: 'Build Hero, About & Skills sections',
              description:
                'Add your name, target role, 2-sentence bio, a primary "View Projects" button, and 6–8 skill badges.',
            },
            {
              step: 3,
              title: 'Add 3 Project Cards & Contact section',
              description:
                'Create 3 clean project cards (title, short description, GitHub/Demo buttons) and a simple contact section (email/LinkedIn/message form).',
            },
            {
              step: 4,
              title: 'Test mobile screen size',
              description:
                'Open Chrome DevTools (`F12` -> Toggle Device Toolbar) and verify nothing overflows horizontally on a 375px phone screen.',
            },
            {
              step: 5,
              title: 'Deploy live & push to GitHub',
              description:
                'Push to GitHub, connect the repo to Vercel (or GitHub Pages), and submit your live URL + GitHub repo.',
            },
          ],
          recommended_resources: [
            { title: 'Vercel Free Deployment Guide', url: 'https://vercel.com/docs/getting-started-with-vercel' },
            { title: 'Tailwind CSS Docs', url: 'https://tailwindcss.com/docs' },
          ],
          common_mistakes: [
            'Using fixed `width: 1200px` boxes that break on mobile screens.',
            'Leaving placeholder "Lorem ipsum" text in published cards.',
          ],
          submission_checklist: [
            'Live URL loads cleanly on desktop and mobile.',
            'All links (GitHub, LinkedIn, nav anchors) work.',
            'GitHub repo includes README with a desktop screenshot.',
          ],
        },
        tools: ['HTML / React', 'CSS / Tailwind', 'GitHub', 'Vercel'],
        deliverables: [
          'Live portfolio URL',
          'Public GitHub repository',
          'Mobile + desktop responsive check',
        ],
        evaluation_criteria: [
          { criterion: 'Visual Polish & Responsiveness', description: 'Clean spacing, readable fonts, and mobile-friendly layout.', weight: 40 },
          { criterion: 'Live Deployment', description: 'Deployed online with zero broken assets.', weight: 35 },
          { criterion: 'Code & README', description: 'Organized files and README screenshot.', weight: 25 },
        ],
        allowed_submission_types: ['live_url', 'github_url', 'text'],
        difficulty: 'Beginner',
        estimated_hours: 2,
        due_days: 3,
      },
      {
        task_number: 2,
        title: 'Project 02: Interactive Task Manager in React (CRUD + Filters)',
        slug: 'interactive-task-manager-react-crud',
        short_description:
          'Build a React task board where users can add tasks with priority & due date, mark them done, filter (`All/Active/Done`), and save to `localStorage`.',
        description:
          'Move from static pages to interactive frontend apps! Using React state and `localStorage`, build a fast Task Manager app with priority tags (`High`, `Medium`, `Low`), live search, status filtering, and instant edits.',
        learning_objective:
          'Master React components, `useState`/`useEffect`, controlled forms, and state filtering without page reloads.',
        prerequisites:
          'Completed Project 01 and Node.js installed (`node -v`).',
        guide: {
          overview:
            'Every web app relies on CRUD (Create, Read, Update, Delete). Building a crisp Task Manager teaches you component state and user-friendly form validation.',
          expected_output:
            'A deployed React/Next.js app where tasks persist across browser refreshes, support filtering + search, and display live counts (`3 Pending · 2 Completed`).',
          learning_objectives: [
            'Split UI into reusable components (`TaskForm`, `TaskList`, `TaskCard`).',
            'Implement Create, Toggle Done, Edit, and Delete cleanly.',
            'Persist state in `localStorage` so tasks stay after refreshing.',
          ],
          prerequisites: [
            'Node.js + React / Vite or Next.js.',
          ],
          steps: [
            {
              step: 1,
              title: 'Scaffold React app',
              description:
                'Run `npm create vite@latest task-manager -- --template react` (or Next.js) and clean up starter boilerplate.',
            },
            {
              step: 2,
              title: 'Build the Add Task form',
              description:
                'Add inputs for Title, Priority (`Low/Medium/High`), and Due Date. Block empty titles with a clear validation message.',
            },
            {
              step: 3,
              title: 'Render Task Cards with Toggle & Delete',
              description:
                'Map over the tasks array to show priority badges, a checkbox to mark completed, an inline Edit button, and a Delete button.',
            },
            {
              step: 4,
              title: 'Add Search, Filter Tabs & `localStorage`',
              description:
                'Add `All / Pending / Completed` tabs, a search input, and `useEffect` to load/save tasks in `localStorage`.',
            },
            {
              step: 5,
              title: 'Deploy & share',
              description:
                'Deploy to Vercel/Netlify and push code + screenshot to GitHub.',
            },
          ],
          recommended_resources: [
            { title: 'React Learn — Managing State', url: 'https://react.dev/learn/managing-state' },
          ],
          common_mistakes: [
            'Mutating state arrays directly with `.push()` instead of creating a new array `[...tasks, newTask]`.',
            'Missing unique `key` props in `.map()` lists.',
          ],
          submission_checklist: [
            'Add, complete, edit, delete, search, and filter all work.',
            'Tasks remain saved after refreshing the browser.',
            'Live URL + GitHub repo submitted.',
          ],
        },
        tools: ['React', 'JavaScript / TypeScript', 'Tailwind CSS', 'Vercel', 'GitHub'],
        deliverables: [
          'Live Task Manager URL',
          'Public GitHub repository',
          'README with feature list & screenshots',
        ],
        evaluation_criteria: [
          { criterion: 'CRUD & Persistence', description: 'All task actions and `localStorage` persistence work smoothly.', weight: 40 },
          { criterion: 'React Code Structure', description: 'Clean components and proper immutable state updates.', weight: 30 },
          { criterion: 'UX & Empty States', description: 'Helpful empty states, validation, and responsive layout.', weight: 30 },
        ],
        allowed_submission_types: ['live_url', 'github_url', 'text'],
        difficulty: 'Beginner',
        estimated_hours: 4,
        due_days: 7,
      },
      {
        task_number: 3,
        title: 'Project 03: Blog / Notes REST API Backend (Node.js + Express)',
        slug: 'blog-notes-rest-api-backend-nodejs',
        short_description:
          'Build a clean Node.js + Express REST API supporting `GET`, `POST`, `PUT`, and `DELETE` for blog posts with proper validation and HTTP status codes.',
        description:
          'Time to build the server side! Create a backend API for a Blog or Notes platform where clients can create posts, list all posts, filter by tag/search, edit a post, and delete it — returning clean JSON and helpful error messages.',
        learning_objective:
          'Build RESTful routes in Express, validate incoming JSON payloads, and test endpoints with Postman/Thunder Client.',
        prerequisites:
          'Completed Project 02 and Node.js installed.',
        guide: {
          overview:
            'Following a real modular Blog System progression, you will build the complete API layer first so any React frontend or mobile app can connect to it.',
          expected_output:
            'An Express server with `/health`, `GET /api/posts`, `POST /api/posts`, `PUT /api/posts/:id`, and `DELETE /api/posts/:id`, returning proper `200/201/400/404` status codes.',
          learning_objectives: [
            'Set up Express with `express.json()` and `cors` middleware.',
            'Validate required fields (`title`, `content`) before saving.',
            'Handle missing IDs with clean `404` JSON responses and a central error handler.',
          ],
          prerequisites: [
            'Node.js + VS Code Thunder Client (or Postman / `curl`).',
          ],
          steps: [
            {
              step: 1,
              title: 'Initialize Express project',
              description:
                'Run `npm init -y && npm install express cors dotenv` and create `server.js` (or `src/index.js`).',
            },
            {
              step: 2,
              title: 'Add `/health` and `GET /api/posts`',
              description:
                'Return server status on `/health`, and return posts (with optional `?search=` query filtering) on `GET /api/posts`.',
            },
            {
              step: 3,
              title: 'Implement `POST`, `PUT`, and `DELETE /api/posts`',
              description:
                'Validate non-empty `title` and `content` (`400 Bad Request` if missing), return `201 Created` on POST, and `404` if `:id` does not exist on PUT/DELETE.',
            },
            {
              step: 4,
              title: 'Test every endpoint with Thunder Client / Postman',
              description:
                'Test creating 2 posts, listing them, editing 1, deleting 1, and sending an invalid empty POST to verify `400`.',
            },
            {
              step: 5,
              title: 'Document endpoints in README & push',
              description:
                'Add a clean API table (Method, Endpoint, Sample JSON, Response) + screenshots to `README.md`.',
            },
          ],
          recommended_resources: [
            { title: 'Express.js Routing Guide', url: 'https://expressjs.com/en/guide/routing.html' },
          ],
          common_mistakes: [
            'Forgetting `app.use(express.json())` so `req.body` is `undefined`.',
            'Returning `200 OK` even when validation fails or an item isn’t found.',
          ],
          submission_checklist: [
            'All 4 CRUD routes + `/health` work cleanly.',
            'Invalid inputs return `400` and missing IDs return `404`.',
            'README includes endpoint examples and test screenshots.',
          ],
        },
        tools: ['Node.js', 'Express.js', 'Postman / Thunder Client', 'GitHub'],
        deliverables: [
          'Express REST API repository',
          'API documentation table in `README.md`',
          'Test screenshots showing 201/200/400/404 responses',
        ],
        evaluation_criteria: [
          { criterion: 'REST API Design', description: 'Proper HTTP methods, routes, and status codes.', weight: 40 },
          { criterion: 'Validation & Errors', description: 'Rejects bad inputs cleanly without server crashes.', weight: 30 },
          { criterion: 'Documentation', description: 'Clear setup steps and endpoint examples.', weight: 30 },
        ],
        allowed_submission_types: ['github_url', 'text'],
        difficulty: 'Intermediate',
        estimated_hours: 5,
        due_days: 12,
      },
      {
        task_number: 4,
        title: 'Project 04: Real Database + User Login & Signup (PostgreSQL / MongoDB)',
        slug: 'real-database-user-login-signup',
        short_description:
          'Upgrade your API from memory to a real database (Supabase/PostgreSQL or MongoDB) and add secure signup, password hashing, and JWT login.',
        description:
          'Data should never vanish when a server restarts! Connect your backend to a real free database (MongoDB Atlas or PostgreSQL/Supabase), hash user passwords safely with `bcryptjs`, and protect `POST/PUT/DELETE` routes so only logged-in authors can edit their own posts.',
        learning_objective:
          'Persist relational/document data in a real database and secure API routes using hashed passwords + JWT auth.',
        prerequisites:
          'Completed Project 03 and a free MongoDB Atlas or Supabase PostgreSQL database.',
        guide: {
          overview:
            'Authentication + Database persistence is the heart of every real product. You will add `users` + `posts` tables/collections and verify ownership before editing or deleting.',
          expected_output:
            'API endpoints `/api/auth/register`, `/api/auth/login`, plus database-backed `/api/posts` where only the post owner can edit/delete their post.',
          learning_objectives: [
            'Hash passwords with `bcryptjs` (never store plain-text passwords!).',
            'Issue and verify JWT tokens via an `authMiddleware`.',
            'Store and query data in MongoDB/PostgreSQL with clean `.env` credentials.',
          ],
          prerequisites: [
            'Free MongoDB Atlas (mongodb.com/atlas) or Supabase Postgres + `bcryptjs`, `jsonwebtoken`.',
          ],
          steps: [
            {
              step: 1,
              title: 'Connect your free cloud database',
              description:
                'Add `DATABASE_URL` (or `MONGO_URI`) and `JWT_SECRET` to `.env` (and `.env.example` without secrets!).',
            },
            {
              step: 2,
              title: 'Create User & Post schemas/tables',
              description:
                'Give `User` (`name`, `email` unique, `passwordHash`) and `Post` (`title`, `content`, `authorId`, `createdAt`).',
            },
            {
              step: 3,
              title: 'Build Register & Login routes',
              description:
                'Hash passwords with `bcrypt.hash(password, 10)` on signup, verify with `bcrypt.compare` on login, and return a signed JWT token.',
            },
            {
              step: 4,
              title: 'Protect Post mutations with Auth Middleware',
              description:
                'Require `Authorization: Bearer <token>` on `POST`, `PUT`, and `DELETE`, and return `403 Forbidden` if another user tries to edit someone else’s post.',
            },
            {
              step: 5,
              title: 'Test full auth flow & push',
              description:
                'Test Register -> Login -> Create Post -> Unauthenticated Error (401) -> Owner Edit, and document in README.',
            },
          ],
          recommended_resources: [
            { title: 'MongoDB Atlas Free Tier', url: 'https://www.mongodb.com/atlas' },
            { title: 'JWT Introduction', url: 'https://jwt.io/introduction' },
          ],
          common_mistakes: [
            'Pushing `.env` with your database password to GitHub.',
            'Returning the user’s `passwordHash` inside JSON responses.',
          ],
          submission_checklist: [
            'Passwords hashed with bcrypt and never returned in JSON.',
            'Protected routes reject missing/invalid JWT with `401`.',
            '`.env.example` included and `.env` ignored via `.gitignore`.',
          ],
        },
        tools: ['Node.js', 'PostgreSQL / MongoDB', 'JWT', 'bcryptjs', 'GitHub'],
        deliverables: [
          'Database-backed Auth + CRUD backend repo',
          '`.env.example` template',
          'Auth flow test screenshots in README',
        ],
        evaluation_criteria: [
          { criterion: 'Database Persistence', description: 'Data saves and queries cleanly from real DB.', weight: 35 },
          { criterion: 'Security & Auth', description: 'Hashed passwords, JWT verification, and ownership check.', weight: 40 },
          { criterion: 'Documentation', description: '`.env.example` and clear setup steps.', weight: 25 },
        ],
        allowed_submission_types: ['github_url', 'text'],
        difficulty: 'Intermediate',
        estimated_hours: 7,
        due_days: 18,
      },
      {
        task_number: 5,
        title: 'Project 05 (Capstone): Complete Full-Stack Blog or Mini Store (Deployed Live)',
        slug: 'complete-full-stack-blog-mini-store-deployed',
        short_description:
          'Connect your React/Next.js frontend to your database-backed API to ship a complete, live Blog Platform or Mini E-Commerce Storefront.',
        description:
          'Put everything together into a real, deployed full-stack product! Choose either a **Full-Stack Blog Platform** (sign up, write/edit/delete posts, comment, search) OR a **Mini Storefront** (browse products, add to cart, checkout summary, order history) and deploy both frontend and backend live.',
        learning_objective:
          'Ship a complete full-stack web app (Frontend + Backend + Database + Auth) with live hosting and polished UX.',
        prerequisites:
          'Completed Projects 01–04.',
        guide: {
          overview:
            'This is your centerpiece GitHub & resume project: a live website where a real visitor can create an account, log in, perform database actions, and refresh without losing anything.',
          expected_output:
            'A live deployed full-stack URL (Vercel + Render/Supabase) with Login/Signup, working database CRUD, loading/error states, and a clean portfolio README.',
          learning_objectives: [
            'Connect React/Next.js UI cleanly to authenticated backend APIs.',
            'Handle loading spinners, form errors, and logout/session state gracefully.',
            'Deploy full-stack apps with proper CORS and environment variables.',
          ],
          prerequisites: [
            'Vercel (frontend / Next.js full-stack) and Render/Railway/Supabase (backend & DB).',
          ],
          steps: [
            {
              step: 1,
              title: 'Wire Login/Signup UI to your backend',
              description:
                'Create Login & Register pages in React/Next.js that call your API, store the token/session safely, and redirect to the main app.',
            },
            {
              step: 2,
              title: 'Build the main workspace UI',
              description:
                'For Blog: Create Post modal, Feed with search, Detail page + Comments, Edit/Delete for owner. For Store: Product cards, Cart drawer, Checkout confirmation, My Orders.',
            },
            {
              step: 3,
              title: 'Add loading & error states',
              description:
                'Show spinners while fetching, friendly error banners if an API fails, and empty-state illustrations.',
            },
            {
              step: 4,
              title: 'Deploy live & test CORS/env vars',
              description:
                'Deploy frontend on Vercel and backend/DB on Render/Supabase, allow your Vercel origin in CORS, and test end-to-end in an incognito window.',
            },
            {
              step: 5,
              title: 'Publish portfolio README',
              description:
                'Add live URL, demo credentials (optional), tech stack badges, and 3 screenshots to GitHub README.',
            },
          ],
          recommended_resources: [
            { title: 'Next.js Full-Stack Docs', url: 'https://nextjs.org/docs' },
            { title: 'Render Free Web Service Hosting', url: 'https://render.com/docs' },
          ],
          common_mistakes: [
            'Leaving `http://localhost:5000` hardcoded in frontend `fetch()` calls after deploying.',
            'Forgetting to add the deployed frontend domain to backend CORS settings.',
          ],
          submission_checklist: [
            'Live URL loads cleanly and works end-to-end in incognito mode.',
            'Signup -> Login -> Create -> Read -> Update/Delete persists in real DB.',
            'README includes live link, GitHub code, and screenshots.',
          ],
        },
        tools: ['React / Next.js', 'Node.js / Express', 'PostgreSQL / MongoDB', 'Vercel / Render', 'GitHub'],
        deliverables: [
          'Live deployed Full-Stack Web App URL',
          'Public GitHub repo (Frontend + Backend)',
          'Portfolio README with screenshots & setup guide',
        ],
        evaluation_criteria: [
          { criterion: 'End-to-End Integration', description: 'Frontend, auth, API, and DB work together seamlessly online.', weight: 35 },
          { criterion: 'UX & Error Handling', description: 'Responsive UI with loading states and friendly error messages.', weight: 25 },
          { criterion: 'Code & Security', description: 'Clean code structure, env vars, and protected routes.', weight: 20 },
          { criterion: 'Documentation', description: 'Clear README with live demo URL and screenshots.', weight: 20 },
        ],
        allowed_submission_types: ['live_url', 'github_url', 'text'],
        difficulty: 'Advanced',
        estimated_hours: 10,
        due_days: 26,
      },
    ],
  },

  {
    slug: 'web-development',
    name: 'Web Development',
    short_description:
      'Master HTML, CSS, JavaScript, and live APIs through 5 fun web projects: Bio Page, Responsive Landing Page, Interactive Timer/To-Do, Live Weather Dashboard, and Launch.',
    description:
      'Start from zero and build 5 real websites you can open on any phone or laptop! Learn clean semantic HTML5, modern Flexbox/Grid responsive design, interactive JavaScript DOM + localStorage, live Fetch API integration, and real deployment.',
    level: 'Beginner',
    duration_weeks: 4,
    icon: 'globe',
    color: 'blue',
    display_order: 5,
    skills: ['Semantic HTML5 & Accessibility', 'Responsive CSS Grid/Flexbox', 'JavaScript & Public APIs'],
    tasks: [
      {
        task_number: 1,
        title: 'Project 01: Clean Bio & Hobby Webpage (HTML5 — Quick Win)',
        slug: 'clean-bio-hobby-webpage-html5',
        short_description:
          'Create a crisp, accessible single-page website about yourself or your favorite hobby using semantic HTML5 tags and clean styling.',
        description:
          'Your very first web page in under 2 hours! Instead of messy `<div>` tags everywhere, you will structure a real webpage using semantic HTML (`<header>`, `<nav>`, `<main>`, `<section>`, `<footer>`) with an avatar/image, skills list, and contact form.',
        learning_objective:
          'Write clean semantic HTML5 with accessible headings, image `alt` attributes, and properly labeled form fields.',
        prerequisites:
          'VS Code and any modern browser (Chrome/Edge/Firefox).',
        guide: {
          overview:
            'Semantic HTML makes your website easy for browsers, screen readers, and Google search to understand.',
          expected_output:
            'An `index.html` + `style.css` page with clean typography, working section navigation, a photo with `alt` text, and a styled contact form.',
          learning_objectives: [
            'Use `<header>`, `<nav>`, `<main>`, `<section>`, and `<footer>` correctly.',
            'Connect labels (`<label for="...">`) to form inputs properly.',
            'Apply clean basic CSS (padding, max-width, readable line-height).',
          ],
          prerequisites: [
            'VS Code (optional: Live Server extension).',
          ],
          steps: [
            {
              step: 1,
              title: 'Create `index.html` and `style.css`',
              description:
                'Make a folder `my-first-webpage` and generate the HTML5 starter using `!` + Tab in VS Code.',
            },
            {
              step: 2,
              title: 'Add Semantic Page Structure',
              description:
                'Add `<header>` with `<nav>`, `<main>` with 3 `<section>` blocks (About, Favorites/Skills, Contact), and `<footer>`.',
            },
            {
              step: 3,
              title: 'Add Image, Links & Contact Form',
              description:
                'Add a profile/hobby image with descriptive `alt` text, a table or list of top 3 hobbies, and a form with Name, Email, and Message inputs.',
            },
            {
              step: 4,
              title: 'Style neatly with CSS',
              description:
                'Center the content (`max-width: 800px; margin: auto`), pick a clean Google Font, and style buttons with a clear hover state.',
            },
            {
              step: 5,
              title: 'Push to GitHub & preview live',
              description:
                'Upload to GitHub (and turn on GitHub Pages in Repo -> Settings -> Pages!) and share your link.',
            },
          ],
          recommended_resources: [
            { title: 'MDN HTML Semantics Guide', url: 'https://developer.mozilla.org/en-US/docs/Glossary/Semantics' },
          ],
          common_mistakes: [
            'Skipping `alt` text on `<img>` tags or jumping from `<h1>` directly to `<h4>`.',
          ],
          submission_checklist: [
            'Uses semantic tags (`header`, `nav`, `main`, `section`, `footer`).',
            'Form inputs have `<label>` tags.',
            'GitHub repo (and optional GitHub Pages URL) submitted.',
          ],
        },
        tools: ['HTML5', 'CSS3', 'VS Code', 'GitHub Pages'],
        deliverables: [
          'GitHub repo with `index.html` & `style.css`',
          'Live GitHub Pages preview link (recommended)',
          'Screenshot in README',
        ],
        evaluation_criteria: [
          { criterion: 'Semantic HTML & Accessibility', description: 'Proper landmarks, headings, labels, and alt text.', weight: 45 },
          { criterion: 'Clean Visual Styling', description: 'Readable layout, spacing, and typography.', weight: 30 },
          { criterion: 'GitHub & Presentation', description: 'Organized repo and screenshot.', weight: 25 },
        ],
        allowed_submission_types: ['github_url', 'live_url', 'text'],
        difficulty: 'Beginner',
        estimated_hours: 2,
        due_days: 3,
      },
      {
        task_number: 2,
        title: 'Project 02: Responsive Café / Product Landing Page (CSS Grid & Flexbox)',
        slug: 'responsive-product-landing-page-css-grid',
        short_description:
          'Build a modern, mobile-friendly landing page (for a café, SaaS app, or fitness studio) using CSS Flexbox and Grid — no CSS framework needed!',
        description:
          'Every real website must look sharp on both a 375px phone and a 1440px laptop. You will design a modern landing page with a sticky navbar, hero banner, 3-column feature/menu Grid, pricing cards, and responsive `@media` breakpoints.',
        learning_objective:
          'Master CSS Flexbox, CSS Grid (`auto-fit` / `minmax`), custom CSS variables, and mobile-first media queries.',
        prerequisites:
          'Completed Project 01.',
        guide: {
          overview:
            'Understanding Flexbox and Grid makes every future frontend framework (Tailwind, Bootstrap, React) 10x easier to master.',
          expected_output:
            'A responsive landing page that smoothly stacks into 1 column on phones, 2 columns on tablets, and 3 columns on desktops with zero horizontal scrolling.',
          learning_objectives: [
            'Use CSS variables (`--primary`, `--bg`) for consistent colors.',
            'Align navbars with Flexbox and multi-card sections with CSS Grid.',
            'Use `@media (max-width: 768px)` cleanly for mobile layouts.',
          ],
          prerequisites: [
            'HTML5 + CSS3 + Chrome DevTools.',
          ],
          steps: [
            {
              step: 1,
              title: 'Pick a fun theme & define CSS variables',
              description:
                'Choose a theme (e.g., Coffee Shop, Coding Bootcamp, or Travel Agency) and define 4 color variables in `:root`.',
            },
            {
              step: 2,
              title: 'Build Sticky Header & Hero Section',
              description:
                'Use `display: flex; justify-content: space-between` for the navbar and a balanced 2-column Hero (headline + CTA button + photo).',
            },
            {
              step: 3,
              title: 'Create 3-Card Feature/Menu Grid',
              description:
                'Use `display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 1.5rem;` so cards adapt automatically!',
            },
            {
              step: 4,
              title: 'Add Pricing / Testimonials + Footer',
              description:
                'Add a 3-tier pricing section (highlight the middle "Popular" card) and a clean footer.',
            },
            {
              step: 5,
              title: 'Test 375px, 768px, and 1280px & deploy',
              description:
                'Verify zero horizontal scrollbar at all sizes, deploy on GitHub Pages/Vercel, and submit.',
            },
          ],
          recommended_resources: [
            { title: 'CSS-Tricks Complete Guide to Flexbox', url: 'https://css-tricks.com/snippets/css/a-guide-to-flexbox/' },
            { title: 'CSS-Tricks Complete Guide to Grid', url: 'https://css-tricks.com/snippets/css/complete-guide-grid/' },
          ],
          common_mistakes: [
            'Using fixed pixel heights (`height: 400px`) on cards so long mobile text overflows.',
          ],
          submission_checklist: [
            'Uses both Flexbox and CSS Grid.',
            'Looks clean on 375px mobile and 1280px desktop with no horizontal overflow.',
            'Live URL + GitHub repo submitted.',
          ],
        },
        tools: ['HTML5', 'CSS3 Flexbox & Grid', 'GitHub Pages / Vercel'],
        deliverables: [
          'Live deployed landing page URL',
          'GitHub repository',
          'Desktop & mobile screenshots in README',
        ],
        evaluation_criteria: [
          { criterion: 'Responsive Layout', description: 'Zero horizontal overflow across mobile, tablet, and desktop.', weight: 40 },
          { criterion: 'Modern CSS', description: 'Clean use of Flexbox, Grid, and CSS variables.', weight: 35 },
          { criterion: 'Visual Design', description: 'Good color contrast, spacing, and hierarchy.', weight: 25 },
        ],
        allowed_submission_types: ['live_url', 'github_url', 'text'],
        difficulty: 'Beginner',
        estimated_hours: 4,
        due_days: 7,
      },
      {
        task_number: 3,
        title: 'Project 03: Interactive Study Timer / Expense Tracker (Vanilla JS)',
        slug: 'interactive-study-timer-expense-tracker-js',
        short_description:
          'Bring your page to life with JavaScript: build an interactive Expense Tracker (or To-Do / Pomodoro App) that updates the page and saves data in `localStorage`.',
        description:
          'Make websites actually *do* something! Using plain JavaScript (DOM manipulation, click/submit events, array methods, and `localStorage`), build an interactive Expense Tracker or Study Planner where every item added updates totals instantly.',
        learning_objective:
          'Master JavaScript DOM events, array `.map()`/`.filter()`/`.reduce()`, form validation, and `localStorage`.',
        prerequisites:
          'Completed Project 02.',
        guide: {
          overview:
            'Before jumping into React, learning how plain JavaScript updates the DOM and saves browser state makes you a dramatically stronger developer.',
          expected_output:
            'A live interactive web app where adding/deleting expenses (or study tasks) updates totals immediately and persists across page refreshes.',
          learning_objectives: [
            'Listen to form `submit` and button `click` events with `addEventListener`.',
            'Render dynamic lists safely without broken HTML.',
            'Save and restore JSON arrays using `localStorage.setItem` / `getItem`.',
          ],
          prerequisites: [
            'HTML + CSS + Vanilla JavaScript.',
          ],
          steps: [
            {
              step: 1,
              title: 'Build the UI shell',
              description:
                'Create inputs for Item Title, Amount/Category (or Task Priority), a summary total box, and a filter dropdown.',
            },
            {
              step: 2,
              title: 'Handle Add Item in `script.js`',
              description:
                'Use `e.preventDefault()`, validate non-empty inputs and positive numbers, push the item object to an array, and clear the inputs.',
            },
            {
              step: 3,
              title: 'Render list & compute live totals',
              description:
                'Write a `render()` function that displays matching items, computes the total with `.reduce()`, and wires Delete buttons.',
            },
            {
              step: 4,
              title: 'Persist with `localStorage`',
              description:
                'Save `JSON.stringify(items)` whenever items change, and load `JSON.parse(localStorage.getItem(...))` when the page opens.',
            },
            {
              step: 5,
              title: 'Deploy live & test refresh',
              description:
                'Add 3 sample entries, refresh the browser to confirm persistence, deploy live, and submit.',
            },
          ],
          recommended_resources: [
            { title: 'MDN Window.localStorage', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage' },
          ],
          common_mistakes: [
            'Forgetting `e.preventDefault()` on form submit, causing the page to reload and wipe inputs.',
            'Treating input `.value` as a number without `Number(...)` (causing `"10" + "20" = "1020"`).',
          ],
          submission_checklist: [
            'Add, filter, delete, and live totals all work cleanly.',
            'Data persists after refreshing the browser.',
            'Live URL + GitHub repo submitted.',
          ],
        },
        tools: ['HTML5', 'CSS3', 'JavaScript (ES6+)', 'localStorage', 'GitHub'],
        deliverables: [
          'Live web app URL',
          'GitHub repo with `index.html`, `style.css`, `script.js`',
          'README with screenshots',
        ],
        evaluation_criteria: [
          { criterion: 'JavaScript Logic & DOM', description: 'Clean event handling, validation, and dynamic rendering.', weight: 40 },
          { criterion: 'Persistence & Totals', description: '`localStorage` and calculations work accurately.', weight: 35 },
          { criterion: 'UI & Mobile Polish', description: 'Clean, usable design on desktop and mobile.', weight: 25 },
        ],
        allowed_submission_types: ['live_url', 'github_url', 'text'],
        difficulty: 'Intermediate',
        estimated_hours: 5,
        due_days: 12,
      },
      {
        task_number: 4,
        title: 'Project 04: Live Weather & Forecast Dashboard (Public API)',
        slug: 'live-weather-forecast-dashboard-api',
        short_description:
          'Fetch real-time weather data for any city in the world using `fetch()`, `async/await`, loading states, and friendly error handling.',
        description:
          'Connect your webpage to live real-world data! Using the completely free Open-Meteo API (no credit card or hidden API key needed!), build a Weather Dashboard where users search any city and see temperature, wind speed, weather icon, and a 5-day forecast.',
        learning_objective:
          'Call external REST APIs with `async/await`, handle loading/error states gracefully, and display live JSON data.',
        prerequisites:
          'Completed Project 03.',
        guide: {
          overview:
            'Talking to external APIs is a must-have web skill. Open-Meteo lets you look up city coordinates and live forecasts for free with zero CORS headaches.',
          expected_output:
            'A sleek Weather Dashboard URL where typing `"Bengaluru"`, `"London"`, or `"Tokyo"` shows current temperature, condition icon, wind speed, and 5-day forecast — or `"City not found"` for typos.',
          learning_objectives: [
            'Use `async function` + `await fetch(...)` + `response.ok` checks.',
            'Show a loading indicator while waiting for the API.',
            'Handle empty searches, unknown cities, and offline network errors cleanly.',
          ],
          prerequisites: [
            'JavaScript `fetch()` + free Open-Meteo API.',
          ],
          steps: [
            {
              step: 1,
              title: 'Build the search bar & weather card UI',
              description:
                'Add a city search input, Search button, "Loading..." message, error alert box, and weather display card.',
            },
            {
              step: 2,
              title: 'Look up city coordinates',
              description:
                'Fetch `https://geocoding-api.open-meteo.com/v1/search?name=${city}&count=1` and handle when `results` is empty ("City not found!").',
            },
            {
              step: 3,
              title: 'Fetch live weather + 5-day forecast',
              description:
                'Use the returned `latitude` & `longitude` to fetch `https://api.open-meteo.com/v1/forecast?...&current_weather=true&daily=temperature_2m_max,temperature_2m_min`.',
            },
            {
              step: 4,
              title: 'Add loading spinner & recent city chips',
              description:
                'Save the last 3 searched cities in `localStorage` as quick-click chips and show a clean loading message during fetch.',
            },
            {
              step: 5,
              title: 'Deploy live & test invalid cities',
              description:
                'Test valid cities, `"zzzzz"`, and empty input, deploy on Vercel/GitHub Pages, and submit.',
            },
          ],
          recommended_resources: [
            { title: 'Open-Meteo Free Weather API', url: 'https://open-meteo.com/en/docs' },
            { title: 'MDN Using Fetch', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch' },
          ],
          common_mistakes: [
            'Not checking `if (!res.ok)` or empty `results` array before reading `data.results[0]`.',
          ],
          submission_checklist: [
            'Live city search updates current weather + multi-day forecast.',
            'Shows loading state and friendly message on invalid city.',
            'Live URL + GitHub repo submitted.',
          ],
        },
        tools: ['HTML5', 'CSS3', 'JavaScript (Async/Await)', 'Open-Meteo API', 'GitHub'],
        deliverables: [
          'Live Weather Dashboard URL',
          'GitHub repository',
          'README with screenshots',
        ],
        evaluation_criteria: [
          { criterion: 'API Integration', description: 'Clean `async/await` fetch calls and JSON parsing.', weight: 40 },
          { criterion: 'Error & Loading States', description: 'Handles invalid cities, empty inputs, and network issues nicely.', weight: 30 },
          { criterion: 'Design & Usability', description: 'Readable weather cards on mobile and desktop.', weight: 30 },
        ],
        allowed_submission_types: ['live_url', 'github_url', 'text'],
        difficulty: 'Intermediate',
        estimated_hours: 6,
        due_days: 15,
      },
      {
        task_number: 5,
        title: 'Project 05 (Capstone): Production-Ready Business Website + SEO & Lighthouse Check',
        slug: 'production-business-website-seo-lighthouse',
        short_description:
          'Build and launch a complete multi-section website (or personal developer site) with custom favicon, OpenGraph social tags, accessibility fixes, and >=90 Lighthouse score.',
        description:
          'Finish strong by shipping a truly production-grade website! Combine semantic HTML, responsive design, interactive JS (dark mode toggle, mobile drawer menu, or interactive FAQ/filter), SEO metadata, compressed WebP/PNG images, and verify it with Chrome Lighthouse.',
        learning_objective:
          'Ship a fast, accessible, SEO-ready website verified with real browser audit metrics.',
        prerequisites:
          'Completed Projects 01–04.',
        guide: {
          overview:
            'Real web developers don’t just make pages work — they make them fast, accessible, and Google-friendly.',
          expected_output:
            'A live deployed website with custom favicon, OpenGraph preview tags, interactive mobile menu & dark-mode/filter feature, plus a Lighthouse screenshot scoring >=90 in Performance, Accessibility, and SEO.',
          learning_objectives: [
            'Add `<title>`, `<meta name="description">`, OpenGraph tags, and a favicon.',
            'Run Chrome DevTools Lighthouse and fix contrast, alt-text, or image-size issues.',
            'Ship a polished multi-section site on a live public URL.',
          ],
          prerequisites: [
            'Chrome DevTools Lighthouse + GitHub + Vercel/Netlify.',
          ],
          steps: [
            {
              step: 1,
              title: 'Build your multi-section showcase website',
              description:
                'Build a polished website (Agency, SaaS Showcase, or Developer Hub) with mobile hamburger menu + at least 2 interactive JS features (e.g., Dark Mode toggle + Project/Service filter).',
            },
            {
              step: 2,
              title: 'Add SEO Meta Tags & Favicon',
              description:
                'Add `<meta name="description">`, `og:title`, `og:description`, and a real favicon `<link rel="icon">` inside `<head>`.',
            },
            {
              step: 3,
              title: 'Optimize images & keyboard accessibility',
              description:
                'Compress large images, add `width`/`height` attributes, check color contrast, and test navigating buttons with the `Tab` key.',
            },
            {
              step: 4,
              title: 'Deploy live & run Lighthouse audit',
              description:
                'Deploy on Vercel/Netlify, open the live URL in Chrome Incognito, run Lighthouse (`F12 -> Lighthouse`), and fix any warnings until Performance/Accessibility/SEO reach >=90.',
            },
            {
              step: 5,
              title: 'Add Lighthouse screenshot to README & submit',
              description:
                'Include your live URL and Lighthouse score screenshot in `README.md`.',
            },
          ],
          recommended_resources: [
            { title: 'Google Lighthouse Guide', url: 'https://developer.chrome.com/docs/lighthouse/overview/' },
          ],
          common_mistakes: [
            'Running Lighthouse in a browser with heavy extensions enabled (always run in Incognito!).',
            'Uploading giant 5MB unoptimized PNGs.',
          ],
          submission_checklist: [
            'Live URL loads fast with mobile menu & interactive JS.',
            'Includes SEO meta tags & favicon.',
            'Lighthouse screenshot in README shows >=90 scores.',
          ],
        },
        tools: ['HTML5', 'CSS3', 'JavaScript', 'Chrome Lighthouse', 'Vercel / Netlify'],
        deliverables: [
          'Live production website URL',
          'Public GitHub repository',
          'Lighthouse audit screenshot in README',
        ],
        evaluation_criteria: [
          { criterion: 'Performance & SEO', description: 'Clean meta tags, optimized assets, and strong Lighthouse scores.', weight: 35 },
          { criterion: 'Interactivity & Responsiveness', description: 'Mobile navigation and JS features work smoothly.', weight: 35 },
          { criterion: 'Accessibility & Docs', description: 'Good contrast, keyboard nav, and documented README.', weight: 30 },
        ],
        allowed_submission_types: ['live_url', 'github_url', 'text'],
        difficulty: 'Advanced',
        estimated_hours: 8,
        due_days: 22,
      },
    ],
  },

  {
    slug: 'backend-developer',
    name: 'Backend Developer',
    short_description:
      'Design real server-side systems: build a clean JSON API, add Zod validation, connect PostgreSQL, implement JWT + Role-Based Auth, and add Redis caching & Rate Limiting.',
    description:
      'Master practical backend engineering with 5 progressive Node.js + Express/Fastify projects. Start with a clean Bookmark API in 2 hours, add PostgreSQL tables & queries, secure routes with JWT + roles, prevent spam with Redis caching/rate limiting, and build a GraphQL/tested service.',
    level: 'Intermediate',
    duration_weeks: 4,
    icon: 'code',
    color: 'blue',
    display_order: 14,
    skills: ['Node.js & REST/GraphQL APIs', 'PostgreSQL & Auth Security', 'Redis Caching & Rate Limiting'],
    tasks: [
      {
        task_number: 1,
        title: 'Project 01: Bookmark Manager REST API (Quick Win)',
        slug: 'bookmark-manager-rest-api',
        short_description:
          'Build a clean Node.js + Express JSON API to save, search, edit, and delete favorite web bookmarks with standardized error responses.',
        description:
          'Get a clean backend running in under 2 hours! You will design RESTful endpoints (`/health`, `/api/bookmarks`) with clean JSON formatting, search filtering (`?tag=ai`), and proper HTTP status codes (`200`, `201`, `400`, `404`).',
        learning_objective:
          'Structure an Express backend cleanly with controllers/routes, URL validation, and consistent JSON error envelopes.',
        prerequisites:
          'Node.js 18+, VS Code, and Postman or Thunder Client.',
        guide: {
          overview:
            'Great backend engineers keep routes tidy, validate inputs early, and never return random HTML error pages from an API.',
          expected_output:
            'An Express API supporting `GET /health`, `GET /api/bookmarks?tag=...`, `POST /api/bookmarks`, `PATCH /api/bookmarks/:id`, and `DELETE /api/bookmarks/:id`.',
          learning_objectives: [
            'Separate routes from controller logic cleanly.',
            'Validate URLs and required strings before saving.',
            'Return uniform `{ success, data, error }` JSON responses.',
          ],
          prerequisites: [
            'Node.js + `express`.',
          ],
          steps: [
            {
              step: 1,
              title: 'Initialize Express project',
              description:
                'Run `npm init -y && npm install express` and organize `src/server.js` + `src/routes/bookmarks.js`.',
            },
            {
              step: 2,
              title: 'Implement `/health` and `GET /api/bookmarks`',
              description:
                'Add an uptime `/health` route and list bookmarks with optional `?tag=` and `?q=` search filters.',
            },
            {
              step: 3,
              title: 'Add `POST`, `PATCH`, `DELETE` with validation',
              description:
                'Validate `title` and `url` (must start with `http://` or `https://`), returning `400` on invalid input and `404` on unknown IDs.',
            },
            {
              step: 4,
              title: 'Add central error middleware',
              description:
                'Create a 4-argument Express error handler so unexpected errors return clean `500` JSON.',
            },
            {
              step: 5,
              title: 'Test & document in README',
              description:
                'Run `curl` or Thunder Client tests for every route and push with a clean endpoint table in `README.md`.',
            },
          ],
          recommended_resources: [
            { title: 'Express Error Handling Docs', url: 'https://expressjs.com/en/guide/error-handling.html' },
          ],
          common_mistakes: [
            'Leaving unhandled `undefined` errors when `:id` is not found.',
          ],
          submission_checklist: [
            'All 5 routes + `/health` work cleanly.',
            'Invalid URLs return `400` and missing IDs return `404`.',
            'README lists all routes with sample JSON requests/responses.',
          ],
        },
        tools: ['Node.js', 'Express.js', 'Thunder Client / Postman', 'GitHub'],
        deliverables: [
          'GitHub repo with clean Express routes',
          'API documentation table in `README.md`',
          'Test screenshots',
        ],
        evaluation_criteria: [
          { criterion: 'API Architecture', description: 'Clean routing, HTTP methods, and status codes.', weight: 40 },
          { criterion: 'Input Validation', description: 'Rejects malformed URLs/fields gracefully.', weight: 35 },
          { criterion: 'Documentation', description: 'Clear README with sample requests.', weight: 25 },
        ],
        allowed_submission_types: ['github_url', 'text'],
        difficulty: 'Beginner',
        estimated_hours: 2,
        due_days: 3,
      },
      {
        task_number: 2,
        title: 'Project 02: PostgreSQL Data Layer & Pagination',
        slug: 'postgresql-data-layer-pagination',
        short_description:
          'Connect your backend to a real PostgreSQL database (Supabase/Neon), create SQL tables with foreign keys, and add `?page=1&limit=10` pagination.',
        description:
          'In-memory arrays disappear on restart. Connect your Node.js API to a free PostgreSQL database (Supabase or Neon), design `users` and `bookmarks` tables with parameterized SQL queries (preventing SQL injection), and implement fast pagination.',
        learning_objective:
          'Model relational tables, run parameterized SQL queries (`$1, $2`), and build paginated list endpoints.',
        prerequisites:
          'Completed Project 01 and a free Neon (neon.tech) or Supabase Postgres database.',
        guide: {
          overview:
            'Every production backend needs a solid SQL foundation. Using parameterized queries (`pg` or Prisma/Drizzle) keeps your app fast and safe from SQL injection.',
          expected_output:
            'PostgreSQL-backed API with a `schema.sql` file, parameterized queries, and `GET /api/bookmarks?page=1&limit=5` returning `{ data, page, totalPages, totalItems }`.',
          learning_objectives: [
            'Write clean `CREATE TABLE` SQL with `PRIMARY KEY`, `FOREIGN KEY`, and indexes.',
            'Use parameterized queries (`pool.query(sql, [val1, val2])`) — never string concatenation!',
            'Implement `LIMIT` + `OFFSET` pagination.',
          ],
          prerequisites: [
            'Free Neon / Supabase PostgreSQL URL + `npm install pg dotenv`.',
          ],
          steps: [
            {
              step: 1,
              title: 'Set up `schema.sql` and cloud Postgres',
              description:
                'Create `users` and `bookmarks` (`user_id` foreign key + index on `tag`) and run the SQL in Neon/Supabase SQL Editor.',
            },
            {
              step: 2,
              title: 'Create `src/db.js` connection pool',
              description:
                'Connect using `new Pool({ connectionString: process.env.DATABASE_URL })` and verify connection on startup.',
            },
            {
              step: 3,
              title: 'Replace in-memory array with SQL queries',
              description:
                'Rewrite Create, Read, Update, Delete using parameterized `$1, $2` queries (`RETURNING *`).',
            },
            {
              step: 4,
              title: 'Add `?page=&limit=` pagination',
              description:
                'Calculate `offset = (page - 1) * limit`, fetch rows + `COUNT(*)`, and return pagination metadata.',
            },
            {
              step: 5,
              title: 'Verify restart persistence & push',
              description:
                'Restart the server, hit `GET /api/bookmarks`, confirm rows are still there, and push `schema.sql` + `.env.example` to GitHub.',
            },
          ],
          recommended_resources: [
            { title: 'node-postgres (pg) Parameterized Queries', url: 'https://node-postgres.com/features/queries' },
            { title: 'Neon Free Serverless Postgres', url: 'https://neon.tech/' },
          ],
          common_mistakes: [
            'Writing `` `SELECT * FROM bookmarks WHERE id = ${id}` `` instead of `$1` parameters (SQL injection risk!).',
          ],
          submission_checklist: [
            '`schema.sql` committed to repo.',
            'All SQL queries use `$1, $2` parameterization.',
            'Pagination returns `data` + `totalItems`/`page` metadata.',
          ],
        },
        tools: ['Node.js', 'PostgreSQL', 'pg', 'SQL', 'GitHub'],
        deliverables: [
          'Postgres-backed Express repo + `schema.sql`',
          '`.env.example` file',
          'Pagination response screenshot in README',
        ],
        evaluation_criteria: [
          { criterion: 'Schema & SQL Safety', description: 'Proper foreign keys, indexes, and parameterized queries.', weight: 45 },
          { criterion: 'Pagination & CRUD', description: 'Pagination math and CRUD persistence work properly.', weight: 35 },
          { criterion: 'Documentation', description: 'Includes `schema.sql` and `.env.example`.', weight: 20 },
        ],
        allowed_submission_types: ['github_url', 'text'],
        difficulty: 'Beginner',
        estimated_hours: 4,
        due_days: 7,
      },
      {
        task_number: 3,
        title: 'Project 03: Authentication & Role-Based Access Control (JWT + RBAC)',
        slug: 'authentication-role-based-access-control-jwt',
        short_description:
          'Add secure Register/Login with `bcryptjs` + JWT tokens, plus role permissions so regular users edit only their own items while admins can moderate.',
        description:
          'Security is non-negotiable in backend engineering. Implement full Signup, Login, `GET /api/auth/me`, token middleware, and role-based permissions (`user` vs `admin`) with clean `401` and `403` error codes.',
        learning_objective:
          'Implement secure password hashing, JWT authentication middleware, and ownership/role authorization checks.',
        prerequisites:
          'Completed Project 02.',
        guide: {
          overview:
            'Learn the difference between Authentication (`401`: who are you?) and Authorization (`403`: are you allowed to do this?).',
          expected_output:
            'Auth routes (`/register`, `/login`, `/me`) + middleware protecting `/api/bookmarks` so only the creator or an `admin` can update/delete.',
          learning_objectives: [
            'Hash passwords with `bcryptjs` and reject duplicate emails (`409 Conflict`).',
            'Sign JWTs with expiry (`expiresIn: "7d"`) and verify Bearer headers.',
            'Enforce `401 Unauthorized` vs `403 Forbidden` cleanly.',
          ],
          prerequisites: [
            'Install `bcryptjs` and `jsonwebtoken`.',
          ],
          steps: [
            {
              step: 1,
              title: 'Add `role` column (`user` default) to `users`',
              description:
                'Ensure `users` has `id`, `name`, `email` (unique), `password_hash`, and `role`.',
            },
            {
              step: 2,
              title: 'Build `/api/auth/register` & `/api/auth/login`',
              description:
                'Hash passwords, verify credentials, and return `{ token, user: { id, name, email, role } }` (never return `password_hash`).',
            },
            {
              step: 3,
              title: 'Write `requireAuth` and `requireRole("admin")` middlewares',
              description:
                'Parse `Authorization: Bearer <token>`, attach `req.user`, return `401` on missing/expired token, and `403` if role lacks permission.',
            },
            {
              step: 4,
              title: 'Enforce ownership on `PATCH` and `DELETE`',
              description:
                'Allow modifying a bookmark only if `bookmark.user_id === req.user.id || req.user.role === "admin"`.',
            },
            {
              step: 5,
              title: 'Test security edge cases & push',
              description:
                'Verify User B cannot delete User A’s bookmark (`403`), and missing token returns `401`.',
            },
          ],
          recommended_resources: [
            { title: 'OWASP Authentication Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html' },
          ],
          common_mistakes: [
            'Returning `401` instead of `403` when a logged-in user tries to edit another user’s resource.',
            'Logging or returning `password_hash` in API responses.',
          ],
          submission_checklist: [
            'Register, Login, and `/me` work cleanly.',
            '401 (no/bad token) and 403 (not owner/admin) tested and verified.',
            'README documents auth headers & test cases.',
          ],
        },
        tools: ['Node.js', 'PostgreSQL', 'JWT', 'bcryptjs', 'GitHub'],
        deliverables: [
          'Auth + RBAC backend repository',
          'Screenshots proving 401 and 403 protection',
        ],
        evaluation_criteria: [
          { criterion: 'Password & JWT Security', description: 'Clean hashing, expiry, and no leaked secrets/hashes.', weight: 40 },
          { criterion: 'RBAC & Ownership', description: 'Properly separates 401 vs 403 and protects user data.', weight: 40 },
          { criterion: 'Documentation', description: 'Clear curl/Postman examples.', weight: 20 },
        ],
        allowed_submission_types: ['github_url', 'text'],
        difficulty: 'Intermediate',
        estimated_hours: 6,
        due_days: 12,
      },
      {
        task_number: 4,
        title: 'Project 04: Speed & Protection — Redis Caching + Rate Limiting',
        slug: 'speed-protection-redis-caching-rate-limiting',
        short_description:
          'Make your API fast and abuse-proof by caching popular `GET` queries in Redis (with automatic cache clear on write) and adding a rate limiter.',
        description:
          'Real production APIs protect their databases from overload. Using free Upstash Redis (or local Redis), cache `GET /api/bookmarks` responses for 60 seconds, invalidate the cache automatically when someone creates/edits a bookmark, and block rapid spam with rate limiting.',
        learning_objective:
          'Implement cache-aside caching with TTL + invalidation and protect APIs against burst traffic.',
        prerequisites:
          'Completed Project 03 and a free Upstash Redis account (upstash.com).',
        guide: {
          overview:
            'Database reads are slow compared to memory! Caching drops response times from ~80ms to ~5ms, while rate limiting blocks brute-force login attempts.',
          expected_output:
            'API returning `X-Cache: HIT` vs `X-Cache: MISS` headers and `429 Too Many Requests` when exceeding e.g. 10 requests/minute on `/login`.',
          learning_objectives: [
            'Implement Cache-Aside (`check Redis -> fallback to Postgres -> save in Redis with TTL`).',
            'Invalidate stale cache keys on `POST`/`PATCH`/`DELETE`.',
            'Add per-IP rate limiting on `/api/auth/login` returning `429`.',
          ],
          prerequisites: [
            'Free Upstash Redis (`@upstash/redis`) or `ioredis` + `express-rate-limit`.',
          ],
          steps: [
            {
              step: 1,
              title: 'Connect Upstash Redis',
              description:
                'Create a free Redis DB on upstash.com, put credentials in `.env`, and verify `redis.set`/`get` works.',
            },
            {
              step: 2,
              title: 'Add caching to `GET /api/bookmarks`',
              description:
                'Check Redis first (`X-Cache: HIT`). On miss, query PostgreSQL, store JSON in Redis with `EX: 60`, and return `X-Cache: MISS`.',
            },
            {
              step: 3,
              title: 'Invalidate cache on write',
              description:
                'Clear cached list keys whenever a bookmark is created, updated, or deleted so users never see stale data.',
            },
            {
              step: 4,
              title: 'Add Rate Limiting to `/api/auth/login`',
              description:
                'Limit login attempts (e.g., max 10 requests per minute per IP) and return `429 Too Many Requests` with `Retry-After` header.',
            },
            {
              step: 5,
              title: 'Measure before/after speed & push',
              description:
                'Show response times (`MISS` vs `HIT`) and a `429` test screenshot in your README.',
            },
          ],
          recommended_resources: [
            { title: 'Upstash Redis Node Quickstart', url: 'https://upstash.com/docs/redis/quickstarts/nodejs' },
          ],
          common_mistakes: [
            'Caching `GET` results forever without clearing cache when `POST`/`DELETE` runs.',
          ],
          submission_checklist: [
            '`X-Cache: MISS` on first request and `X-Cache: HIT` on second.',
            'Cache refreshes automatically after `POST`/`PATCH`/`DELETE`.',
            'Rate limiter triggers `429` cleanly.',
          ],
        },
        tools: ['Node.js', 'Redis (Upstash)', 'PostgreSQL', 'Express.js', 'GitHub'],
        deliverables: [
          'Updated backend repo with Redis caching & rate limiting',
          'Response-time & `429` test screenshots in README',
        ],
        evaluation_criteria: [
          { criterion: 'Cache-Aside & Invalidation', description: 'Accurate hit/miss behavior and clean invalidation on writes.', weight: 45 },
          { criterion: 'Rate Limiting', description: 'Protects auth routes with `429` responses.', weight: 30 },
          { criterion: 'Benchmarks & Docs', description: 'Shows latency improvement in README.', weight: 25 },
        ],
        allowed_submission_types: ['github_url', 'text'],
        difficulty: 'Intermediate',
        estimated_hours: 6,
        due_days: 18,
      },
      {
        task_number: 5,
        title: 'Project 05 (Capstone): Tested & Deployed API Service with Swagger Docs',
        slug: 'tested-deployed-api-service-swagger-docs',
        short_description:
          'Add interactive Swagger/OpenAPI docs, automated API integration tests (`vitest`/`node:test`), and deploy your complete Backend API live.',
        description:
          'Wrap up your Backend Developer track by turning your service into a polished, documented, live API! Add Swagger UI (`/api-docs`), write automated tests covering Auth + CRUD + Rate Limiting, and deploy your backend live on Render or Railway.',
        learning_objective:
          'Ship a tested, self-documented, live production REST API with automated verification.',
        prerequisites:
          'Completed Projects 01–04.',
        guide: {
          overview:
            'Live Swagger `/api-docs` + passing automated tests + a live URL lets recruiters and frontend teammates test your backend in seconds.',
          expected_output:
            'A live backend URL with working `/health`, `/api-docs` Swagger UI, and a GitHub repo whose test suite passes cleanly.',
          learning_objectives: [
            'Document endpoints interactively with OpenAPI/Swagger (`swagger-ui-express`).',
            'Write automated integration tests with `supertest` + `vitest` / `node:test`.',
            'Deploy a Node.js + Postgres + Redis backend safely using environment variables.',
          ],
          prerequisites: [
            'Free Render / Railway account + `swagger-ui-express` + `supertest`.',
          ],
          steps: [
            {
              step: 1,
              title: 'Add Swagger UI at `/api-docs`',
              description:
                'Document your Auth and Bookmark routes in an OpenAPI JSON/YAML spec and mount `swagger-ui-express` at `/api-docs`.',
            },
            {
              step: 2,
              title: 'Write 5+ automated tests',
              description:
                'Test health check, register/login, unauthenticated `401`, create+list bookmark, and forbidden `403` deletion.',
            },
            {
              step: 3,
              title: 'Run tests locally (`npm test`)',
              description:
                'Ensure `npm test` exits with code 0 and all assertions pass.',
            },
            {
              step: 4,
              title: 'Deploy live on Render / Railway',
              description:
                'Set `DATABASE_URL`, `REDIS_URL`, `JWT_SECRET` in Render dashboard and verify `https://your-app.onrender.com/api-docs` loads cleanly.',
            },
            {
              step: 5,
              title: 'Update README & submit',
              description:
                'Add live `/api-docs` URL, test output screenshot, and architecture diagram to `README.md`.',
            },
          ],
          recommended_resources: [
            { title: 'Render Node/Express Deployment', url: 'https://render.com/docs/deploy-node-express-app' },
          ],
          common_mistakes: [
            'Hardcoding `app.listen(3000)` instead of `process.env.PORT || 3000` (required by Render/Railway!).',
          ],
          submission_checklist: [
            'Live URL `/health` and `/api-docs` respond cleanly.',
            '`npm test` passes all automated tests.',
            'README links live docs and GitHub repo.',
          ],
        },
        tools: ['Node.js', 'Swagger / OpenAPI', 'Supertest', 'PostgreSQL', 'Redis', 'Render'],
        deliverables: [
          'Live deployed API URL (`/api-docs`)',
          'GitHub repo with passing `npm test` suite',
          'Complete Backend README with architecture overview',
        ],
        evaluation_criteria: [
          { criterion: 'Live Deployment & Swagger', description: 'Live API and interactive `/api-docs` work smoothly.', weight: 35 },
          { criterion: 'Automated Tests', description: 'Covers auth, CRUD, and security assertions cleanly.', weight: 35 },
          { criterion: 'Code Quality & Docs', description: 'Clean project structure and README.', weight: 30 },
        ],
        allowed_submission_types: ['live_url', 'github_url', 'text'],
        difficulty: 'Advanced',
        estimated_hours: 8,
        due_days: 24,
      },
    ],
  },

  {
    slug: 'python-programming',
    name: 'Python Programming',
    short_description:
      'Learn Python through fun, practical projects: start with a CLI Quiz/Converter, build an Expense Tracker, master OOP, automate CSV reports with Pandas, and launch a FastAPI app.',
    description:
      'Go from Python basics to building real backend APIs! Each task builds your skills naturally: interactive terminal games/tools, file-saved trackers, clean Object-Oriented design, Pandas data automation, and a database-backed FastAPI web service.',
    level: 'Beginner',
    duration_weeks: 5,
    icon: 'terminal',
    color: 'indigo',
    display_order: 9,
    skills: ['Python Fundamentals & OOP', 'Pandas File & Data Automation', 'FastAPI & SQLite APIs'],
    tasks: [
      {
        task_number: 1,
        title: 'Project 01: Interactive Unit Converter & Quiz CLI (Quick Win)',
        slug: 'interactive-unit-converter-quiz-cli',
        short_description:
          'Build a friendly command-line Python toolkit (Unit Converter + Timed/Scored Mini Quiz) using loops, functions, dictionaries, and clean input checks.',
        description:
          'Start coding right away in under 2 hours! Build a clean Python terminal menu where users can convert Temperature/Distance/Currency OR play a 5-question Python Trivia Quiz with score tracking — without crashing if someone types letters instead of numbers.',
        learning_objective:
          'Write clean Python functions, loops, dictionaries, and safe `try/except` input validation.',
        prerequisites:
          'Python 3.10+ (or Google Colab / Replit).',
        guide: {
          overview:
            'Every Python developer needs rock-solid basics: reusable functions, dictionaries, loops, and graceful error handling on bad user input.',
          expected_output:
            'A Python script (`toolkit.py`) with a clean numbered menu, 3+ unit conversions, a 5-question dictionary-driven quiz, and zero crashes on invalid input.',
          learning_objectives: [
            'Organize code into small functions instead of one long script.',
            'Store quiz questions in a list of dictionaries.',
            'Validate numbers safely with `try/except ValueError`.',
          ],
          prerequisites: [
            'Python 3 + VS Code (or Replit.com).',
          ],
          steps: [
            {
              step: 1,
              title: 'Create `toolkit.py` with a menu loop',
              description:
                'Display a clean `while True` menu: `1) Temperature Converter`, `2) Distance Converter`, `3) Mini Quiz`, `4) Exit`.',
            },
            {
              step: 2,
              title: 'Write conversion functions',
              description:
                'Create functions `c_to_f(c)`, `km_to_miles(km)`, etc., returning rounded numbers (`round(val, 2)`).',
            },
            {
              step: 3,
              title: 'Build the 5-question quiz',
              description:
                'Store questions, choices, and answers in a list of dicts; loop through them and print final score + percentage.',
            },
            {
              step: 4,
              title: 'Protect against bad inputs',
              description:
                'Wrap `float(input(...))` in `try/except ValueError` so typing `"abc"` asks nicely again instead of crashing.',
            },
            {
              step: 5,
              title: 'Push to GitHub with output screenshot',
              description:
                'Save to GitHub with a short `README.md` showing a terminal screenshot.',
            },
          ],
          recommended_resources: [
            { title: 'Official Python Tutorial', url: 'https://docs.python.org/3/tutorial/' },
          ],
          common_mistakes: [
            'Using `if/elif` chains for 20 quiz questions instead of looping over a list of dictionaries.',
          ],
          submission_checklist: [
            'Menu, conversions, and quiz all work cleanly.',
            'Typing invalid text does not crash the program.',
            'GitHub repo includes README + screenshot.',
          ],
        },
        tools: ['Python 3', 'VS Code / Replit', 'GitHub'],
        deliverables: [
          'GitHub repo with `toolkit.py`',
          'Terminal output screenshot in README',
        ],
        evaluation_criteria: [
          { criterion: 'Python Fundamentals', description: 'Clean functions, dicts, and loops.', weight: 40 },
          { criterion: 'Input Safety', description: 'Handles invalid user inputs gracefully.', weight: 35 },
          { criterion: 'Documentation', description: 'Clear README with run command & screenshot.', weight: 25 },
        ],
        allowed_submission_types: ['github_url', 'colab_url', 'text'],
        difficulty: 'Beginner',
        estimated_hours: 2,
        due_days: 3,
      },
      {
        task_number: 2,
        title: 'Project 02: OOP Contact & Expense Manager (Saved to JSON)',
        slug: 'oop-contact-expense-manager-json',
        short_description:
          'Build a Personal Expense Tracker (or Contact Book) using Python Classes (`OOP`) that saves every entry permanently into a `data.json` file.',
        description:
          'Level up from basic scripts to Object-Oriented Programming! Design clean Python classes (`Expense` & `ExpenseTracker`), add/search/delete entries, compute category totals, and persist everything in `expenses.json` so data stays saved across runs.',
        learning_objective:
          'Apply Python Classes, `__init__`, methods, `@dataclass` (optional), and JSON file reading/writing.',
        prerequisites:
          'Completed Project 01.',
        guide: {
          overview:
            'OOP groups data and behavior together cleanly. Persisting data in `.json` makes your app genuinely useful on your own computer.',
          expected_output:
            'A CLI app where adding `"Lunch - Food - 180"` saves to `expenses.json`, closing & reopening shows saved items, and "Summary" prints spending per category.',
          learning_objectives: [
            'Define a clean `Expense` class and `ExpenseManager` class.',
            'Load and save JSON files safely using `with open(...)` and `json.load`/`dump`.',
            'Handle missing `expenses.json` gracefully on first run.',
          ],
          prerequisites: [
            'Python 3 (`json`, `pathlib`, `datetime`).',
          ],
          steps: [
            {
              step: 1,
              title: 'Create `Expense` class',
              description:
                'Give each `Expense` fields: `title`, `category`, `amount` (positive float), `date`, plus `to_dict()` / `from_dict()` methods.',
            },
            {
              step: 2,
              title: 'Create `ExpenseTracker` class',
              description:
                'Implement `load()`, `save()`, `add_expense()`, `list_by_category()`, `delete_expense()`, and `total_summary()`.',
            },
            {
              step: 3,
              title: 'Add safe JSON file handling',
              description:
                'If `expenses.json` doesn’t exist yet, start with an empty list `[]` instead of throwing `FileNotFoundError`.',
            },
            {
              step: 4,
              title: 'Write 3 simple `pytest` or `unittest` checks',
              description:
                'Test adding an expense, rejecting negative amounts, and computing category totals.',
            },
            {
              step: 5,
              title: 'Push code + sample `expenses.json`',
              description:
                'Document commands and show a summary screenshot in `README.md`.',
            },
          ],
          recommended_resources: [
            { title: 'Python Classes Documentation', url: 'https://docs.python.org/3/tutorial/classes.html' },
            { title: 'Python JSON Module', url: 'https://docs.python.org/3/library/json.html' },
          ],
          common_mistakes: [
            'Crashing on first run when `expenses.json` does not exist yet.',
          ],
          submission_checklist: [
            'Uses Python classes cleanly.',
            'Data persists in `expenses.json` across restarts.',
            'Includes basic unit tests and README.',
          ],
        },
        tools: ['Python 3', 'OOP', 'JSON', 'pytest / unittest', 'GitHub'],
        deliverables: [
          'GitHub repo with OOP classes & tests',
          'Sample `expenses.json` + README screenshot',
        ],
        evaluation_criteria: [
          { criterion: 'OOP Design', description: 'Clean separation of classes and methods.', weight: 35 },
          { criterion: 'JSON Persistence', description: 'Handles missing files and saves/reloads reliably.', weight: 35 },
          { criterion: 'Tests & Docs', description: 'Unit tests pass and README is clear.', weight: 30 },
        ],
        allowed_submission_types: ['github_url', 'text'],
        difficulty: 'Beginner',
        estimated_hours: 4,
        due_days: 7,
      },
      {
        task_number: 3,
        title: 'Project 03: Automated Sales & Attendance CSV Report Generator (Pandas)',
        slug: 'automated-sales-attendance-csv-report-pandas',
        short_description:
          'Write a Python automation script that reads a messy CSV spreadsheet, cleans it with Pandas, and outputs a neat summary Excel/CSV report + chart.',
        description:
          'Businesses love Python automation! Write a script that takes a raw sales or student attendance CSV, cleans missing/duplicate rows, calculates monthly/category KPIs, and automatically saves both `summary_report.xlsx` and a PNG bar chart.',
        learning_objective:
          'Automate spreadsheet cleaning, grouping, and Excel/chart export using Pandas.',
        prerequisites:
          'Completed Project 02.',
        guide: {
          overview:
            'Turn hours of manual Excel copying/pasting into a 1-second Python script.',
          expected_output:
            'Running `python generate_report.py raw_sales.csv` produces `output/summary_report.xlsx` (with summary sheets) and `output/top_categories.png`.',
          learning_objectives: [
            'Read CSV files and clean whitespace, duplicates, and missing numbers with Pandas.',
            'Group totals by category/month (`groupby`).',
            'Export clean multi-tab Excel reports and a Matplotlib chart.',
          ],
          prerequisites: [
            'Install `pandas`, `openpyxl`, `matplotlib`.',
          ],
          steps: [
            {
              step: 1,
              title: 'Create sample `raw_sales.csv`',
              description:
                'Include ~30 rows with intentional issues (2 duplicate rows, 2 blank prices, extra spaces).',
            },
            {
              step: 2,
              title: 'Clean data with Pandas',
              description:
                'Drop duplicates, strip strings, fill/drop bad prices, and calculate `Total = Quantity * Price`.',
            },
            {
              step: 3,
              title: 'Generate summary tables',
              description:
                'Compute Revenue by Category, Top 5 Products, and Monthly Total.',
            },
            {
              step: 4,
              title: 'Save Excel report & PNG bar chart',
              description:
                'Use `pd.ExcelWriter` to write `CleanedData` + `CategorySummary` tabs, and save a bar chart with `plt.savefig`.',
            },
            {
              step: 5,
              title: 'Push script, sample CSV & outputs',
              description:
                'Embed the generated bar chart image right inside your `README.md`.',
            },
          ],
          recommended_resources: [
            { title: 'Pandas User Guide', url: 'https://pandas.pydata.org/docs/user_guide/index.html' },
          ],
          common_mistakes: [
            'Forgetting `plt.tight_layout()` before `savefig()`, clipping chart labels.',
          ],
          submission_checklist: [
            'Script cleans raw CSV and outputs `.xlsx` + `.png`.',
            'Sample CSV and `requirements.txt` included.',
            'README displays the generated chart.',
          ],
        },
        tools: ['Python', 'Pandas', 'openpyxl', 'Matplotlib', 'GitHub'],
        deliverables: [
          'Report generator script & `requirements.txt`',
          'Sample `raw_sales.csv` + generated Excel & chart screenshot',
        ],
        evaluation_criteria: [
          { criterion: 'Cleaning & Calculations', description: 'Handles duplicates/missing data and computes accurate KPIs.', weight: 40 },
          { criterion: 'Automated Output', description: 'Generates clean Excel + chart automatically.', weight: 35 },
          { criterion: 'Documentation', description: 'Clear README with embedded chart screenshot.', weight: 25 },
        ],
        allowed_submission_types: ['github_url', 'colab_url', 'text'],
        difficulty: 'Intermediate',
        estimated_hours: 5,
        due_days: 12,
      },
      {
        task_number: 4,
        title: 'Project 04: FastAPI Notes & URL Shortener Service',
        slug: 'fastapi-notes-url-shortener-service',
        short_description:
          'Build your first fast Python web API using FastAPI with automatic interactive Swagger docs (`/docs`), Pydantic validation, and automated tests.',
        description:
          'FastAPI is Python’s most loved modern web framework. Build a clean Notes or URL Shortener API where users can create items, list/search them, update, and delete — and test everything right from FastAPI’s auto-generated `/docs` page.',
        learning_objective:
          'Build typed REST endpoints with FastAPI, Pydantic models, HTTPException errors, and `TestClient`.',
        prerequisites:
          'Completed Project 03.',
        guide: {
          overview:
            'FastAPI gives you automatic data validation and an interactive API playground out of the box.',
          expected_output:
            'A FastAPI app (`main.py`) with full CRUD routes, Pydantic validation, `/docs` UI working, and passing `pytest` tests.',
          learning_objectives: [
            'Define Pydantic request/response models.',
            'Return `201 Created`, `404 Not Found` via `HTTPException`, and `422` validation errors.',
            'Test routes automatically using FastAPI `TestClient`.',
          ],
          prerequisites: [
            '`pip install fastapi uvicorn pytest httpx`.',
          ],
          steps: [
            {
              step: 1,
              title: 'Create `app/main.py` & Pydantic schemas',
              description:
                'Define `NoteCreate` (`title: str`, `content: str`, `tag: str = "general"`) and `NoteOut`.',
            },
            {
              step: 2,
              title: 'Build CRUD endpoints',
              description:
                'Implement `POST /notes` (`201`), `GET /notes` (with `?tag=` filter), `GET /notes/{id}`, `PUT /notes/{id}`, and `DELETE /notes/{id}`.',
            },
            {
              step: 3,
              title: 'Test interactively at `/docs`',
              description:
                'Run `uvicorn app.main:app --reload`, open `http://127.0.0.1:8000/docs`, and try creating & fetching notes.',
            },
            {
              step: 4,
              title: 'Write `tests/test_notes.py`',
              description:
                'Write 4 `pytest` tests covering create, get, 404 missing ID, and validation error.',
            },
            {
              step: 5,
              title: 'Push to GitHub',
              description:
                'Include `requirements.txt`, Swagger screenshot, and `pytest` output in `README.md`.',
            },
          ],
          recommended_resources: [
            { title: 'FastAPI Official Tutorial', url: 'https://fastapi.tiangolo.com/tutorial/' },
          ],
          common_mistakes: [
            'Returning `200` with `{"error": "not found"}` instead of `raise HTTPException(status_code=404, detail="Note not found")`.',
          ],
          submission_checklist: [
            'All CRUD routes + `/docs` work cleanly.',
            '`pytest` tests pass.',
            'README includes run instructions & `/docs` screenshot.',
          ],
        },
        tools: ['Python', 'FastAPI', 'Pydantic', 'pytest', 'GitHub'],
        deliverables: [
          'FastAPI repo with `app/main.py` & `tests/`',
          'Swagger `/docs` screenshot in README',
        ],
        evaluation_criteria: [
          { criterion: 'FastAPI & Pydantic', description: 'Clean routes, schemas, and status codes.', weight: 40 },
          { criterion: 'Automated Tests', description: '`pytest` covers happy path and 404/422 errors.', weight: 35 },
          { criterion: 'Documentation', description: 'Clear README with screenshots.', weight: 25 },
        ],
        allowed_submission_types: ['github_url', 'text'],
        difficulty: 'Intermediate',
        estimated_hours: 6,
        due_days: 17,
      },
      {
        task_number: 5,
        title: 'Project 05 (Capstone): Database-Backed Python API (SQLite / PostgreSQL + Deployed)',
        slug: 'database-backed-python-api-deployed',
        short_description:
          'Connect your FastAPI service to a real SQLite/PostgreSQL database with SQLAlchemy/SQLModel and deploy your Python API live online.',
        description:
          'Complete your Python journey by connecting your Project 04 FastAPI app to a persistent SQL database (SQLite locally or PostgreSQL via Neon/Supabase) using SQLAlchemy/SQLModel, adding search/pagination, and deploying it live on Render.',
        learning_objective:
          'Build and deploy a database-backed Python web service ready for frontend or mobile apps.',
        prerequisites:
          'Completed Projects 01–04.',
        guide: {
          overview:
            'Connecting FastAPI + SQLAlchemy/SQLModel + live cloud hosting gives you a complete Python backend portfolio piece.',
          expected_output:
            'A live deployed FastAPI `/docs` URL backed by a real SQL database where created items persist across restarts.',
          learning_objectives: [
            'Define SQL tables in Python with SQLAlchemy or SQLModel.',
            'Use dependency injection (`Depends(get_db)`) cleanly per request.',
            'Deploy a Python FastAPI service live with `requirements.txt`.',
          ],
          prerequisites: [
            '`sqlalchemy` (or `sqlmodel`) + free Render account.',
          ],
          steps: [
            {
              step: 1,
              title: 'Define Database Model & Engine',
              description:
                'Configure `DATABASE_URL` (defaulting to local `sqlite:///./app.db` or cloud Postgres) and create your table model.',
            },
            {
              step: 2,
              title: 'Connect CRUD routes to DB sessions',
              description:
                'Replace the temporary Python list with real DB `add`, `commit`, `query`, and `delete` operations.',
            },
            {
              step: 3,
              title: 'Add `?search=` and `?limit=&offset=`',
              description:
                'Support filtering by keyword/tag and paginated results.',
            },
            {
              step: 4,
              title: 'Update `pytest` to use a test database',
              description:
                'Confirm all automated tests pass cleanly against an isolated test DB.',
            },
            {
              step: 5,
              title: 'Deploy live on Render & update README',
              description:
                'Deploy with start command `uvicorn app.main:app --host 0.0.0.0 --port $PORT`, verify `/docs` online, and submit.',
            },
          ],
          recommended_resources: [
            { title: 'SQLModel (FastAPI + SQL) Docs', url: 'https://sqlmodel.tiangolo.com/' },
            { title: 'Deploy FastAPI on Render', url: 'https://render.com/docs/deploy-fastapi' },
          ],
          common_mistakes: [
            'Forgetting `--host 0.0.0.0 --port $PORT` in the cloud start command.',
          ],
          submission_checklist: [
            'Data persists in SQLite/PostgreSQL across restarts.',
            'Live `/docs` URL works online (or verified tests + README).',
            'Automated tests pass cleanly.',
          ],
        },
        tools: ['Python', 'FastAPI', 'SQLAlchemy / SQLModel', 'SQLite / PostgreSQL', 'Render'],
        deliverables: [
          'Live deployed FastAPI `/docs` URL',
          'GitHub repo with DB models & passing tests',
          'Portfolio README with live link and screenshots',
        ],
        evaluation_criteria: [
          { criterion: 'Database Integration', description: 'Clean ORM models, session handling, and persistence.', weight: 35 },
          { criterion: 'Live Deployment', description: 'Accessible online with working `/docs` endpoints.', weight: 30 },
          { criterion: 'Tests & Docs', description: 'Passing tests and clear README.', weight: 35 },
        ],
        allowed_submission_types: ['live_url', 'github_url', 'text'],
        difficulty: 'Advanced',
        estimated_hours: 8,
        due_days: 24,
      },
    ],
  },

  {
    slug: 'java-programming',
    name: 'Java Programming',
    short_description:
      'Build real Java applications step-by-step: Student Grade Engine, OOP Bank Manager, Collections Task Tracker, JDBC + MySQL CRUD App, and a Spring Boot REST API.',
    description:
      'Master practical Java from scratch! Start with a 2-hour console Grade Calculator, learn OOP with a Bank Account Simulator, master Collections & Streams, connect MySQL using JDBC, and launch a real Spring Boot REST API.',
    level: 'Beginner',
    duration_weeks: 6,
    icon: 'coffee',
    color: 'rose',
    display_order: 10,
    skills: ['Core Java & OOP', 'Collections, Streams & Exceptions', 'JDBC/MySQL & Spring Boot'],
    tasks: [
      {
        task_number: 1,
        title: 'Project 01: Student Grade & CGPA Calculator (Quick Win)',
        slug: 'student-grade-cgpa-calculator-java',
        short_description:
          'Build a clean Java console app that takes student marks across subjects, calculates total, average, letter grade, and handles wrong input safely.',
        description:
          'Start Java smoothly in under 2 hours! Write a modular Java program using `Scanner`, arrays/loops, and helper methods that accepts marks (`0–100`), prints a formatted report card, and never crashes if a user enters invalid numbers.',
        learning_objective:
          'Write clean Java methods, loops, conditionals, and safe `Scanner` input validation.',
        prerequisites:
          'JDK 17+ and VS Code / IntelliJ IDEA Community.',
        guide: {
          overview:
            'Mastering clean input loops and helper methods in Java keeps every future project neat and bug-free.',
          expected_output:
            'A Java console program printing a clean Student Report Card (Subject Marks, Total, Percentage, Grade `A/B/C/Fail`, and Highest/Lowest subject).',
          learning_objectives: [
            'Validate numbers between `0` and `100` using loops and `try/catch`.',
            'Break calculation logic into clean static methods.',
            'Format console output neatly with `System.out.printf`.',
          ],
          prerequisites: [
            'JDK 17+ (`java -version`).',
          ],
          steps: [
            {
              step: 1,
              title: 'Create `GradeCalculator.java`',
              description:
                'Set up a clean `main` method and ask for student name + number of subjects.',
            },
            {
              step: 2,
              title: 'Validate mark inputs (`0–100`)',
              description:
                'Write a helper `readValidMark(Scanner sc, String subject)` that retries cleanly if the user types `< 0`, `> 100`, or text.',
            },
            {
              step: 3,
              title: 'Compute Total, Percentage, Highest & Grade',
              description:
                'Write clean methods `calculateAverage(int[] marks)` and `assignGrade(double pct)`.',
            },
            {
              step: 4,
              title: 'Print a formatted Report Card',
              description:
                'Use `printf` to print an aligned summary box in the terminal.',
            },
            {
              step: 5,
              title: 'Push to GitHub with screenshot',
              description:
                'Add `README.md` with compile/run commands (`javac` / `java`) and terminal screenshot.',
            },
          ],
          recommended_resources: [
            { title: 'Oracle Java Tutorials', url: 'https://docs.oracle.com/javase/tutorial/' },
          ],
          common_mistakes: [
            'Leaving a leftover newline in `Scanner` when mixing `nextInt()` and `nextLine()`.',
          ],
          submission_checklist: [
            'Compiles and runs cleanly.',
            'Rejects marks outside `0–100` and non-numeric inputs safely.',
            'GitHub repo includes README & terminal output screenshot.',
          ],
        },
        tools: ['Java 17+', 'VS Code / IntelliJ', 'GitHub'],
        deliverables: [
          'Java source files in GitHub repo',
          'README with terminal report card screenshot',
        ],
        evaluation_criteria: [
          { criterion: 'Java Basics & Methods', description: 'Clean modular methods and accurate calculations.', weight: 40 },
          { criterion: 'Input Validation', description: 'Handles invalid/out-of-range inputs safely.', weight: 35 },
          { criterion: 'Documentation', description: 'Clear run steps and screenshot.', weight: 25 },
        ],
        allowed_submission_types: ['github_url', 'text'],
        difficulty: 'Beginner',
        estimated_hours: 2,
        due_days: 3,
      },
      {
        task_number: 2,
        title: 'Project 02: OOP Bank Account Simulator',
        slug: 'oop-bank-account-simulator-java',
        short_description:
          'Model Savings and Checking accounts using Java Classes, Inheritance, Encapsulation (`private` balance), and custom `InsufficientBalanceException`.',
        description:
          'Java is famous for Object-Oriented Programming! Build a mini Bank System with `Account` (base class), `SavingsAccount` (adds interest), `CheckingAccount` (overdraft rule), transaction history, and clean custom exceptions.',
        learning_objective:
          'Apply encapsulation, inheritance, polymorphism, and custom exceptions in real Java classes.',
        prerequisites:
          'Completed Project 01.',
        guide: {
          overview:
            'Instead of putting everything in `Main.java`, you will design real domain classes that protect their own state.',
          expected_output:
            'Multi-file Java project (`Account.java`, `SavingsAccount.java`, `InsufficientBalanceException.java`, `BankApp.java`) supporting create account, deposit, withdraw, interest, and mini-statement.',
          learning_objectives: [
            'Protect `balance` as `private` and modify it only through validated methods.',
            'Override `withdraw()` cleanly in subclasses.',
            'Throw and catch a custom checked/unchecked exception on overdrafts.',
          ],
          prerequisites: [
            'JDK 17+.',
          ],
          steps: [
            {
              step: 1,
              title: 'Create `InsufficientBalanceException`',
              description:
                'Extend `RuntimeException` (or `Exception`) with a clear error message showing requested vs available balance.',
            },
            {
              step: 2,
              title: 'Build `Account` base class',
              description:
                'Add `accountNumber`, `holderName`, `private double balance`, `List<String> transactions`, plus `deposit()` and `withdraw()`.',
            },
            {
              step: 3,
              title: 'Add `SavingsAccount` & `CurrentAccount`',
              description:
                'Add `applyInterest()` on `SavingsAccount` and minimum-balance / overdraft logic.',
            },
            {
              step: 4,
              title: 'Build interactive `BankApp` menu',
              description:
                'Let the user deposit, withdraw (catching insufficient balance cleanly), and print transaction statement.',
            },
            {
              step: 5,
              title: 'Push multi-class repo to GitHub',
              description:
                'Document your class structure and output screenshots in `README.md`.',
            },
          ],
          recommended_resources: [
            { title: 'Java OOP Concepts (Oracle)', url: 'https://docs.oracle.com/javase/tutorial/java/concepts/' },
          ],
          common_mistakes: [
            'Making `balance` `public` instead of `private` with controlled `deposit`/`withdraw`.',
          ],
          submission_checklist: [
            'Uses inheritance + encapsulation + custom exception.',
            'Records and prints transaction history.',
            'README includes class overview & terminal screenshot.',
          ],
        },
        tools: ['Java 17+', 'OOP', 'IntelliJ / VS Code', 'GitHub'],
        deliverables: [
          'Multi-class Java repository',
          'README with class diagram/list & output screenshot',
        ],
        evaluation_criteria: [
          { criterion: 'OOP Design', description: 'Proper encapsulation, inheritance, and method overriding.', weight: 45 },
          { criterion: 'Exception Handling', description: 'Custom exception prevents negative/overdraft bugs.', weight: 30 },
          { criterion: 'Documentation', description: 'Clean README and demo output.', weight: 25 },
        ],
        allowed_submission_types: ['github_url', 'text'],
        difficulty: 'Beginner',
        estimated_hours: 4,
        due_days: 7,
      },
      {
        task_number: 3,
        title: 'Project 03: Library / Inventory Manager with Java Collections & Streams',
        slug: 'library-inventory-manager-collections-streams',
        short_description:
          'Manage books/products fast using `ArrayList`, `HashMap`, `Comparator` sorting, and Java Streams (`filter`, `map`, `groupingBy`).',
        description:
          'Java interviews always test Collections and Streams! Build a Library Book & Member Manager where `HashMap` gives instant lookup by Book ID, `Streams` filter available books or top-rated titles, and custom `Comparator` sorts by title/year.',
        learning_objective:
          'Use `List`, `Map`, `Set`, `Comparator`, and Java 8+ Streams cleanly.',
        prerequisites:
          'Completed Project 02.',
        guide: {
          overview:
            'Stop writing nested `for` loops everywhere — Collections and Streams make searching, sorting, and grouping clean and fast.',
          expected_output:
            'A Java app supporting Add Book, Search by Author/Title (Stream filter), Sort by Rating/Year (`Comparator`), Borrow/Return (`HashMap` lookup), and Category Count (`Collectors.groupingBy`).',
          learning_objectives: [
            'Pick `HashMap` for O(1) lookup by ID and `ArrayList`/`Set` where appropriate.',
            'Filter and sort lists using `.stream().filter(...).sorted(...).toList()`.',
            'Handle missing book IDs safely using `Optional<Book>`.',
          ],
          prerequisites: [
            'JDK 17+.',
          ],
          steps: [
            {
              step: 1,
              title: 'Create `Book` class with `id`, `title`, `author`, `category`, `available`',
              description:
                'Implement clean `toString()` and getters.',
            },
            {
              step: 2,
              title: 'Store books in `Map<String, Book>` (`HashMap`)',
              description:
                'Prevent duplicate Book IDs and allow instant `findById(id)` returning `Optional<Book>`.',
            },
            {
              step: 3,
              title: 'Add Stream search & sorting methods',
              description:
                'Implement `searchByTitleOrAuthor(query)`, `listAvailableSortedByTitle()`, and `countByCategory()` using Java Streams.',
            },
            {
              step: 4,
              title: 'Seed 8 sample books & build menu',
              description:
                'Preload 8 sample books so reviewers can immediately test searching, sorting, borrowing, and returning.',
            },
            {
              step: 5,
              title: 'Push to GitHub',
              description:
                'Include sample run output in `README.md`.',
            },
          ],
          recommended_resources: [
            { title: 'Oracle Java Collections Trail', url: 'https://docs.oracle.com/javase/tutorial/collections/' },
          ],
          common_mistakes: [
            'Returning `null` everywhere instead of `Optional` or clear not-found handling.',
          ],
          submission_checklist: [
            'Uses `HashMap`, `List`, `Optional`, and Java Streams.',
            'Preloaded sample items work immediately on startup.',
            'README includes screenshots of search, sort, and borrow flows.',
          ],
        },
        tools: ['Java 17+', 'Collections', 'Java Streams', 'GitHub'],
        deliverables: [
          'Java Collections & Streams repo',
          'Sample output screenshots in README',
        ],
        evaluation_criteria: [
          { criterion: 'Collections & Streams', description: 'Clean use of `HashMap`, `Optional`, `Comparator`, and Streams.', weight: 45 },
          { criterion: 'Functionality', description: 'Search, sort, borrow, and return work reliably.', weight: 30 },
          { criterion: 'Code & Docs', description: 'Clean classes and README.', weight: 25 },
        ],
        allowed_submission_types: ['github_url', 'text'],
        difficulty: 'Intermediate',
        estimated_hours: 5,
        due_days: 12,
      },
      {
        task_number: 4,
        title: 'Project 04: Student Record Manager with JDBC + MySQL/SQLite',
        slug: 'student-record-manager-jdbc-mysql',
        short_description:
          'Connect Java directly to a real SQL database (MySQL or SQLite) using JDBC `PreparedStatement` to save, read, update, and delete student records.',
        description:
          'Connect your Java skills to a real database! Using JDBC (`Connection`, `PreparedStatement`, `ResultSet`), build a Student Management app that stores records permanently in MySQL (or file-based SQLite if MySQL isn’t installed) with zero SQL injection risk.',
        learning_objective:
          'Connect Java to SQL via JDBC, use `PreparedStatement`, manage connections with try-with-resources, and execute full CRUD.',
        prerequisites:
          'Completed Project 03 + MySQL (or SQLite JDBC driver via Maven/Gradle).',
        guide: {
          overview:
            'JDBC is the foundation under every Java database framework (including Spring Data JPA). Understanding `PreparedStatement` and `try-with-resources` is essential.',
          expected_output:
            'A Maven/Gradle Java project with `schema.sql` and a `StudentDao` supporting Insert, View All, Search by ID, Update Course/GPA, and Delete.',
          learning_objectives: [
            'Use `try (Connection conn = ...; PreparedStatement ps = ...)` to close connections safely.',
            'Use `?` placeholders in `PreparedStatement` instead of string concatenation.',
            'Map `ResultSet` rows cleanly into `Student` objects.',
          ],
          prerequisites: [
            'Maven/Gradle + MySQL Connector/J (or `sqlite-jdbc`).',
          ],
          steps: [
            {
              step: 1,
              title: 'Create Maven project & `schema.sql`',
              description:
                'Add `mysql-connector-j` (or `sqlite-jdbc`) in `pom.xml`, and write `CREATE TABLE students (...)` in `schema.sql`.',
            },
            {
              step: 2,
              title: 'Build `DbConnection` helper',
              description:
                'Load DB URL, username, and password from environment variables or a gitignored `config.properties` (commit `config.example.properties`).',
            },
            {
              step: 3,
              title: 'Implement `StudentDao` CRUD with `PreparedStatement`',
              description:
                'Write `createStudent`, `getAllStudents`, `findById`, `updateStudent`, and `deleteStudent`.',
            },
            {
              step: 4,
              title: 'Test persistence across restarts',
              description:
                'Insert 3 students, exit the app, re-run it, and verify all 3 students load from the database.',
            },
            {
              step: 5,
              title: 'Push to GitHub',
              description:
                'Include `schema.sql`, `pom.xml`, and terminal + DB table screenshots in `README.md`.',
            },
          ],
          recommended_resources: [
            { title: 'Oracle JDBC PreparedStatement Guide', url: 'https://docs.oracle.com/javase/tutorial/jdbc/basics/prepared.html' },
          ],
          common_mistakes: [
            'Concatenating SQL strings (`"WHERE id = " + id`) instead of `PreparedStatement` `?` placeholders.',
            'Committing real MySQL passwords into GitHub.',
          ],
          submission_checklist: [
            'Uses `PreparedStatement` and `try-with-resources` everywhere.',
            '`schema.sql` and `pom.xml` committed; real DB passwords excluded.',
            'Full CRUD verified across program restarts.',
          ],
        },
        tools: ['Java', 'JDBC', 'MySQL / SQLite', 'Maven', 'GitHub'],
        deliverables: [
          'Maven Java JDBC repo + `schema.sql`',
          'CRUD verification screenshots in README',
        ],
        evaluation_criteria: [
          { criterion: 'JDBC & SQL Safety', description: 'Proper `PreparedStatement` and `try-with-resources`.', weight: 45 },
          { criterion: 'CRUD Persistence', description: 'All 4 DB operations work reliably.', weight: 35 },
          { criterion: 'Setup & Docs', description: 'Clean `pom.xml`, `schema.sql`, and README.', weight: 20 },
        ],
        allowed_submission_types: ['github_url', 'text'],
        difficulty: 'Intermediate',
        estimated_hours: 6,
        due_days: 18,
      },
      {
        task_number: 5,
        title: 'Project 05 (Capstone): Spring Boot REST API with Validation & H2/MySQL',
        slug: 'spring-boot-rest-api-validation-database',
        short_description:
          'Build a real enterprise-style Java backend using Spring Boot (`Controller -> Service -> Repository`), input validation, clean error handling, and Swagger docs.',
        description:
          'Spring Boot is the #1 skill in Java job postings! Generate a clean Spring Boot app (using start.spring.io) for a Course/Job/Task API with `@RestController`, Spring Data JPA, `@Valid` DTO validation, `@RestControllerAdvice` errors, and interactive Swagger UI.',
        learning_objective:
          'Build a layered Spring Boot REST API with JPA persistence, bean validation, and OpenAPI docs.',
        prerequisites:
          'Completed Projects 01–04.',
        guide: {
          overview:
            'Spring Boot handles routing, JSON conversion, and SQL queries cleanly through layered architecture (`Controller -> Service -> Repository`).',
          expected_output:
            'A Spring Boot app with `/api/tasks` (or `/api/courses`) CRUD endpoints, `@Valid` checking, clean JSON error responses on invalid input, and Swagger UI at `/swagger-ui.html`.',
          learning_objectives: [
            'Bootstrap a Spring Boot 3 project via `start.spring.io` (Web, JPA, Validation, H2/MySQL).',
            'Separate Controller, Service, Repository, and Entity/DTO classes cleanly.',
            'Handle validation & 404 errors globally with `@RestControllerAdvice`.',
          ],
          prerequisites: [
            'JDK 17+ + Spring Initializr (`start.spring.io`).',
          ],
          steps: [
            {
              step: 1,
              title: 'Generate project on `start.spring.io`',
              description:
                'Select Maven, Java 17+, and dependencies: Spring Web, Spring Data JPA, Validation, and H2 Database (or MySQL Driver).',
            },
            {
              step: 2,
              title: 'Create Entity & `JpaRepository`',
              description:
                'Create `@Entity` class (e.g., `Course` or `TaskItem`) and `interface TaskRepository extends JpaRepository<TaskItem, Long>`.',
            },
            {
              step: 3,
              title: 'Build Service & RestController',
              description:
                'Add `@GetMapping`, `@PostMapping` (`201 Created` + `@Valid`), `@PutMapping`, and `@DeleteMapping`.',
            },
            {
              step: 4,
              title: 'Add `@RestControllerAdvice` + Swagger (`springdoc`)',
              description:
                'Return clean JSON `{ status, message, errors }` for 400/404, and add `springdoc-openapi-starter-webmvc-ui` for `/swagger-ui.html`.',
            },
            {
              step: 5,
              title: 'Write MockMvc/unit test & push to GitHub',
              description:
                'Run `mvn test`, screenshot Swagger UI & Postman tests, and push to GitHub.',
            },
          ],
          recommended_resources: [
            { title: 'Spring Initializr', url: 'https://start.spring.io/' },
            { title: 'Spring Boot Building a REST Service', url: 'https://spring.io/guides/gs/rest-service' },
          ],
          common_mistakes: [
            'Putting database logic directly inside `@RestController` instead of a `@Service` layer.',
          ],
          submission_checklist: [
            'Controller -> Service -> Repository structure followed.',
            '`@Valid` validation + global error handler work cleanly.',
            'Swagger UI / Postman screenshots + `mvn test` in README.',
          ],
        },
        tools: ['Java 17+', 'Spring Boot 3', 'Spring Data JPA', 'Swagger', 'Maven', 'GitHub'],
        deliverables: [
          'Spring Boot GitHub repository',
          'Swagger UI & Postman test screenshots in README',
        ],
        evaluation_criteria: [
          { criterion: 'Layered Architecture', description: 'Clean separation of Controller, Service, Repository, and DTOs.', weight: 35 },
          { criterion: 'Validation & Error Handling', description: 'Proper `@Valid` checks and `@RestControllerAdvice` responses.', weight: 35 },
          { criterion: 'Tests & Docs', description: 'Swagger UI and tests documented clearly.', weight: 30 },
        ],
        allowed_submission_types: ['github_url', 'live_url', 'text'],
        difficulty: 'Advanced',
        estimated_hours: 9,
        due_days: 26,
      },
    ],
  },

  {
    slug: 'cloud-computing-devops',
    name: 'Cloud Computing & DevOps',
    short_description:
      'Learn Cloud & DevOps hands-on: map cloud architecture, deploy a live app with env secrets, containerize with Docker, wire Nginx + Docker Compose, and automate CI/CD.',
    description:
      'Go from beginner cloud concepts to real DevOps automation! Across 5 progressive tasks, you will design a cloud architecture blueprint, deploy an app live with safe environment variables, Dockerize an application, orchestrate App + DB + Nginx with Docker Compose, and build a GitHub Actions CI/CD pipeline.',
    level: 'Intermediate',
    duration_weeks: 6,
    icon: 'cloud',
    color: 'sky',
    display_order: 3,
    skills: ['Cloud Hosting & Linux Basics', 'Docker & Nginx Compose', 'GitHub Actions CI/CD'],
    tasks: [
      {
        task_number: 1,
        title: 'Project 01: Cloud Architecture Map & First Live Deployment (Quick Win)',
        slug: 'cloud-architecture-map-first-live-deployment',
        short_description:
          'Draw a clear cloud flow diagram (User -> DNS/HTTPS -> App Server -> Database) and deploy a small web app live with a `/health` check.',
        description:
          'Understand how the cloud actually works in 2 hours! You will deploy a tiny Node.js or Python Flask web app (with a `/` homepage and `/health` JSON endpoint) to a free cloud host (Render/Vercel) and draw a simple diagram showing what every layer does.',
        learning_objective:
          'Understand DNS, HTTPS, Ports, Environment Variables, and deploy a real cloud service with health monitoring.',
        prerequisites:
          'Free GitHub account + free Render or Vercel account.',
        guide: {
          overview:
            'Instead of memorizing cloud acronyms, you will deploy a real service online and map out how requests reach it.',
          expected_output:
            'A live public URL returning `"status": "healthy"` at `/health`, plus a GitHub README containing a simple Cloud Architecture diagram and plain-English definitions of DNS, HTTPS, Port, Env Vars, and Reverse Proxy.',
          learning_objectives: [
            'Read `PORT` and `APP_ENV` from environment variables cleanly.',
            'Add a `/health` endpoint that cloud load balancers check.',
            'Deploy from GitHub to Render/Vercel with HTTPS.',
          ],
          prerequisites: [
            'GitHub + free Render (render.com) or Vercel account.',
          ],
          steps: [
            {
              step: 1,
              title: 'Create a mini Flask or Express app',
              description:
                'Build a 25-line server with `GET /` (shows App Name & `APP_ENV` from env var) and `GET /health` (`{"status": "ok"}`).',
            },
            {
              step: 2,
              title: 'Configure `PORT` & `.env.example`',
              description:
                'Use `process.env.PORT` (or `os.environ.get("PORT")`) and add `.env` to `.gitignore`.',
            },
            {
              step: 3,
              title: 'Deploy live on Render or Vercel',
              description:
                'Push to GitHub, connect the repo, set `APP_ENV=production` in the cloud dashboard, and deploy.',
            },
            {
              step: 4,
              title: 'Draw a clean Architecture Diagram',
              description:
                'Use Excalidraw (excalidraw.com) or Mermaid to draw: `Browser -> HTTPS/DNS -> Cloud Server (:PORT) -> Env Secrets`.',
            },
            {
              step: 5,
              title: 'Add diagram + live `/health` URL to README',
              description:
                'Commit your diagram image and live URL to `README.md` and submit.',
            },
          ],
          recommended_resources: [
            { title: 'Excalidraw (Free Architecture Diagrams)', url: 'https://excalidraw.com/' },
            { title: 'Render Free Deployment Docs', url: 'https://render.com/docs' },
          ],
          common_mistakes: [
            'Hardcoding `localhost:5000` or fixed port `3000` instead of reading `PORT` from the cloud environment.',
          ],
          submission_checklist: [
            'Live URL and `/health` endpoint respond over HTTPS.',
            'Architecture diagram & 5 plain-English cloud notes in README.',
            '`.env` is NOT committed to GitHub.',
          ],
        },
        tools: ['Python / Node.js', 'Render / Vercel', 'Excalidraw', 'GitHub'],
        deliverables: [
          'Live deployed URL with working `/health` endpoint',
          'GitHub repo with Architecture Diagram in README',
        ],
        evaluation_criteria: [
          { criterion: 'Live Cloud Deployment', description: 'App runs live over HTTPS and reads env vars properly.', weight: 40 },
          { criterion: 'Architecture Clarity', description: 'Diagram and explanations are clear and accurate.', weight: 35 },
          { criterion: 'Security Hygiene', description: 'Secrets ignored properly via `.gitignore` + `.env.example`.', weight: 25 },
        ],
        allowed_submission_types: ['live_url', 'github_url', 'text'],
        difficulty: 'Beginner',
        estimated_hours: 2,
        due_days: 3,
      },
      {
        task_number: 2,
        title: 'Project 02: Linux Server Setup & Process Guide',
        slug: 'linux-server-setup-process-guide',
        short_description:
          'Practice essential Linux cloud commands (`chmod`, `ufw`, `systemctl`, `curl`, logs, env vars) and write a reusable startup script for a web app.',
        description:
          'Almost every cloud server in the world runs Linux! Using Ubuntu in WSL, a free VM, or GitHub Codespaces, you will practice real server tasks: user/file permissions, running a Python/Node service in the background, checking open ports, and writing a clean `setup.sh` script.',
        learning_objective:
          'Navigate Linux servers confidently, manage permissions & logs, and automate app startup with Bash.',
        prerequisites:
          'Completed Project 01 and access to Linux (WSL, Ubuntu VM, or free GitHub Codespaces).',
        guide: {
          overview:
            'Every DevOps interview tests Linux basics. Writing a clean `setup.sh` script shows you can configure a fresh server cleanly.',
          expected_output:
            'A GitHub repo containing `setup.sh` (installs deps, sets up non-root user/folder, starts app, checks `curl localhost/health`), plus terminal screenshots of Linux diagnostics (`ss`, `ps`, `df`, `tail` logs).',
          learning_objectives: [
            'Understand permissions (`chmod 755`, `chmod 600` for secrets).',
            'Check running processes, memory, disk, and open ports (`ps`, `free -h`, `df -h`, `ss -tulpn`).',
            'Write a safe Bash setup script (`set -euo pipefail`).',
          ],
          prerequisites: [
            'GitHub Codespaces (free in browser!) or WSL Ubuntu.',
          ],
          steps: [
            {
              step: 1,
              title: 'Open a Linux terminal (Codespaces / WSL)',
              description:
                'Run `uname -a`, `df -h`, and `free -h` to inspect your Linux environment.',
            },
            {
              step: 2,
              title: 'Create `scripts/setup.sh`',
              description:
                'Write a clean Bash script starting with `#!/usr/bin/env bash` and `set -euo pipefail` that installs dependencies, creates a `logs/` folder, and starts your Project 01 app.',
            },
            {
              step: 3,
              title: 'Set safe permissions & verify ports',
              description:
                'Run `chmod +x scripts/setup.sh`, start the app logging to `logs/app.log`, and inspect open ports with `ss -tulpn` (or `lsof -i`) + `curl localhost:.../health`.',
            },
            {
              step: 4,
              title: 'Write a 10-Command Linux DevOps Cheatsheet',
              description:
                'Document in `README.md` what each command does in plain English (`grep`, `tail -f`, `chmod`, `ufw`, `systemctl`).',
            },
            {
              step: 5,
              title: 'Push script + screenshots to GitHub',
              description:
                'Include terminal screenshots showing `setup.sh` and `curl /health` succeeding.',
            },
          ],
          recommended_resources: [
            { title: 'GitHub Codespaces (Free Linux Terminal)', url: 'https://github.com/features/codespaces' },
          ],
          common_mistakes: [
            'Running `chmod 777` everywhere instead of proper least-privilege permissions (`755` / `600`).',
          ],
          submission_checklist: [
            '`scripts/setup.sh` uses `set -euo pipefail` and is executable.',
            'Terminal screenshots show health check & log inspection.',
            'README includes plain-English Linux cheatsheet.',
          ],
        },
        tools: ['Linux / Ubuntu', 'Bash', 'curl / ss', 'GitHub Codespaces'],
        deliverables: [
          '`scripts/setup.sh` in GitHub repo',
          'Linux DevOps Cheatsheet + terminal screenshots in README',
        ],
        evaluation_criteria: [
          { criterion: 'Bash Script Quality', description: 'Clean, safe `setup.sh` with proper permissions.', weight: 40 },
          { criterion: 'Linux Diagnostics', description: 'Demonstrates process, port, and log inspection.', weight: 35 },
          { criterion: 'Documentation', description: 'Clear plain-English cheatsheet & screenshots.', weight: 25 },
        ],
        allowed_submission_types: ['github_url', 'text'],
        difficulty: 'Beginner',
        estimated_hours: 4,
        due_days: 7,
      },
      {
        task_number: 3,
        title: 'Project 03: Containerize Your App with Docker',
        slug: 'containerize-app-with-docker',
        short_description:
          'Write a clean, production-style `Dockerfile` (slim base image, non-root user, `.dockerignore`) so your web app runs identically anywhere.',
        description:
          'Docker turns your app + dependencies into a single portable container image. You will containerize your Project 01 app, optimize image size with a slim/multi-stage build, run it as a non-root user, and test it locally.',
        learning_objective:
          'Build secure, lightweight Docker images using `.dockerignore`, layer caching, and non-root execution.',
        prerequisites:
          'Completed Project 02 and Docker Desktop (or GitHub Codespaces).',
        guide: {
          overview:
            'A clean `Dockerfile` is one of the fastest ways to impress DevOps reviewers. You will measure before/after image size and verify the running container.',
          expected_output:
            'A `Dockerfile` + `.dockerignore` in GitHub, plus screenshots of `docker build`, `docker images` (showing compact size), `docker run`, and `curl /health` working.',
          learning_objectives: [
            'Write a clean `Dockerfile` with cached dependency installation.',
            'Create a `.dockerignore` so `.git` and `node_modules`/`.venv` stay out.',
            'Run container processes as a non-root `USER` for better security.',
          ],
          prerequisites: [
            'Docker Desktop or GitHub Codespaces.',
          ],
          steps: [
            {
              step: 1,
              title: 'Create `.dockerignore`',
              description:
                'Exclude `.git`, `node_modules`, `.venv`, `.env`, and `logs/` from the Docker build context.',
            },
            {
              step: 2,
              title: 'Write `Dockerfile` using a slim base',
              description:
                'Start from `node:20-alpine` or `python:3.11-slim`, copy `package*.json` / `requirements.txt` first, install deps, copy source, switch to non-root user, and set `CMD`.',
            },
            {
              step: 3,
              title: 'Build and check image size',
              description:
                'Run `docker build -t intern-app:v1 .` and compare size with `docker images`.',
            },
            {
              step: 4,
              title: 'Run container with env var & port mapping',
              description:
                'Run `docker run -d -p 8080:5000 -e APP_ENV=docker --name web1 intern-app:v1` and verify `curl http://localhost:8080/health`.',
            },
            {
              step: 5,
              title: 'Document Docker commands & screenshots',
              description:
                'Add build/run/logs commands and screenshots to `README.md`.',
            },
          ],
          recommended_resources: [
            { title: 'Docker Getting Started Guide', url: 'https://docs.docker.com/get-started/' },
          ],
          common_mistakes: [
            'Copying the whole folder (`COPY . .`) BEFORE `npm install` / `pip install`, breaking Docker’s layer cache on every code edit.',
          ],
          submission_checklist: [
            '`Dockerfile` uses slim/alpine base and non-root user.',
            '`.dockerignore` committed.',
            'Screenshots prove container runs and responds on `/health`.',
          ],
        },
        tools: ['Docker', 'Linux', 'Python / Node.js', 'GitHub'],
        deliverables: [
          '`Dockerfile` & `.dockerignore` in repo',
          'Terminal screenshots (`docker build`, `docker ps`, `curl /health`)',
        ],
        evaluation_criteria: [
          { criterion: 'Dockerfile Best Practices', description: 'Slim base, proper layer caching, `.dockerignore`, non-root user.', weight: 45 },
          { criterion: 'Working Container', description: 'Container runs cleanly and serves `/health`.', weight: 35 },
          { criterion: 'Documentation', description: 'Clear commands and screenshots in README.', weight: 20 },
        ],
        allowed_submission_types: ['github_url', 'text'],
        difficulty: 'Intermediate',
        estimated_hours: 5,
        due_days: 12,
      },
      {
        task_number: 4,
        title: 'Project 04: Multi-Container Stack with Nginx + Database (Docker Compose)',
        slug: 'multi-container-stack-nginx-docker-compose',
        short_description:
          'Connect 3 containers together with one command (`docker compose up`): an Nginx reverse proxy, your App server, and a PostgreSQL/Redis database.',
        description:
          'Real cloud apps aren’t just one container! Using `docker-compose.yml`, you will run your web app alongside a PostgreSQL (or Redis) database with persistent storage AND an **Nginx reverse proxy** sitting in front on port 80.',
        learning_objective:
          'Orchestrate multiple services, persistent volumes, internal Docker networks, healthchecks, and Nginx reverse proxying.',
        prerequisites:
          'Completed Project 03.',
        guide: {
          overview:
            'Just like real production cloud setups, visitors talk only to Nginx on port 80, Nginx forwards requests to your app container, and your database stays private inside the Docker network!',
          expected_output:
            'A `docker-compose.yml` + `nginx/default.conf` where running `docker compose up --build` starts `nginx`, `app`, and `db`, and visiting `http://localhost/health` routes through Nginx to your app + database.',
          learning_objectives: [
            'Configure an Nginx `proxy_pass` reverse proxy.',
            'Wire `depends_on` + `healthcheck` so the app waits for the database.',
            'Keep database data safe across restarts using named Docker volumes.',
          ],
          prerequisites: [
            'Docker Compose (`docker compose version`).',
          ],
          steps: [
            {
              step: 1,
              title: 'Add a DB-backed counter/visit endpoint to your app',
              description:
                'Add a tiny endpoint like `GET /visits` that increments & reads a count from Postgres or Redis so you can prove DB persistence.',
            },
            {
              step: 2,
              title: 'Write `nginx/default.conf`',
              description:
                'Configure Nginx to listen on port 80 and `proxy_pass http://app:5000;` with `X-Forwarded-For` headers.',
            },
            {
              step: 3,
              title: 'Create `docker-compose.yml`',
              description:
                'Define 3 services: `nginx` (exposes port `80:80`), `app` (no public port needed!), and `db` (with named volume + healthcheck).',
            },
            {
              step: 4,
              title: 'Test restart persistence',
              description:
                'Visit `http://localhost/visits` a few times, run `docker compose down` (without `-v`) then `docker compose up -d`, and confirm the visit count is still saved!',
            },
            {
              step: 5,
              title: 'Add architecture diagram & push',
              description:
                'Document the 3-container flow + screenshots in `README.md`.',
            },
          ],
          recommended_resources: [
            { title: 'Docker Compose Docs', url: 'https://docs.docker.com/compose/' },
            { title: 'Nginx Reverse Proxy Guide', url: 'https://docs.nginx.com/nginx/admin-guide/web-server/reverse-proxy/' },
          ],
          common_mistakes: [
            'Running `docker compose down -v` when testing persistence (`-v` deletes the volume!).',
            'Exposing the database port publicly instead of keeping it on the internal Docker network.',
          ],
          submission_checklist: [
            '`docker-compose.yml` + `nginx/default.conf` committed.',
            '`http://localhost` routes through Nginx to App -> DB.',
            'Visit count/data survives `docker compose down && docker compose up`.',
          ],
        },
        tools: ['Docker Compose', 'Nginx', 'PostgreSQL / Redis', 'GitHub'],
        deliverables: [
          '`docker-compose.yml` & `nginx/default.conf`',
          'Updated `README.md` with architecture & persistence screenshots',
        ],
        evaluation_criteria: [
          { criterion: 'Compose & Networking', description: 'Nginx, App, and DB communicate properly with healthchecks.', weight: 40 },
          { criterion: 'Volume Persistence', description: 'Data survives container recreation.', weight: 35 },
          { criterion: 'Documentation', description: 'Clear diagram and run commands.', weight: 25 },
        ],
        allowed_submission_types: ['github_url', 'text'],
        difficulty: 'Intermediate',
        estimated_hours: 6,
        due_days: 18,
      },
      {
        task_number: 5,
        title: 'Project 05 (Capstone): Automated GitHub Actions CI/CD Pipeline + Live Cloud Deploy',
        slug: 'automated-github-actions-cicd-pipeline-live-deploy',
        short_description:
          'Automate testing, Docker image builds, and live cloud deployment with GitHub Actions so every `git push` ships cleanly and safely.',
        description:
          'True DevOps means automated quality gates! Build a GitHub Actions workflow (`.github/workflows/cicd.yml`) that runs lint + unit tests, builds your Docker image, pushes/validates it, and triggers a live deployment (Render deploy hook or Vercel/GHCR) — with zero secrets exposed.',
        learning_objective:
          'Build a real CI/CD pipeline in GitHub Actions with automated tests, Docker build checks, and live deployment.',
        prerequisites:
          'Completed Projects 01–04.',
        guide: {
          overview:
            'Every time you push code, GitHub Actions becomes your automated engineer — checking tests, building Docker, and deploying live only if everything passes.',
          expected_output:
            'A green GitHub Actions workflow run in your repository Actions tab, plus a live updated production URL triggered by CI/CD.',
          learning_objectives: [
            'Write a multi-job GitHub Actions workflow (`test -> docker-build -> deploy`).',
            'Use GitHub Repository Secrets (`${{ secrets.DEPLOY_HOOK_URL }}`) safely.',
            'Confirm automated live updates when pushing a small change.',
          ],
          prerequisites: [
            'GitHub repo + free Render Deploy Hook URL (or Docker Hub / GHCR token).',
          ],
          steps: [
            {
              step: 1,
              title: 'Add 2–3 automated tests to your app',
              description:
                'Write fast unit/smoke tests verifying `/` and `/health` return `200 OK`.',
            },
            {
              step: 2,
              title: 'Create `.github/workflows/cicd.yml`',
              description:
                'Configure Job 1 (`test`: checkout, install deps, run tests), Job 2 (`docker`: `needs: test`, build Docker image), and Job 3 (`deploy`: `needs: docker` on `main`).',
            },
            {
              step: 3,
              title: 'Wire Render Deploy Hook (or GHCR push)',
              description:
                'Copy your Render Deploy Hook URL into GitHub Repo -> Settings -> Secrets -> `RENDER_DEPLOY_HOOK` and call it via `curl -X POST` in the deploy job.',
            },
            {
              step: 4,
              title: 'Push a small visible change to test CI/CD',
              description:
                'Update version/tagline to `v2.0`, push to `main`, watch the Actions tab turn green, and verify your live URL updates automatically!',
            },
            {
              step: 5,
              title: 'Polish DevOps Portfolio README',
              description:
                'Add the GitHub Actions status badge, CI/CD diagram, live URL, and screenshots.',
            },
          ],
          recommended_resources: [
            { title: 'GitHub Actions Quickstart', url: 'https://docs.github.com/en/actions/quickstart' },
            { title: 'Render Deploy Hooks', url: 'https://render.com/docs/deploy-hooks' },
          ],
          common_mistakes: [
            'Pasting a Deploy Hook URL directly into `.yml` instead of storing it in GitHub Secrets.',
          ],
          submission_checklist: [
            '`.github/workflows/cicd.yml` passes all jobs cleanly (green check in Actions).',
            'Secrets stored in GitHub Secrets, never hardcoded.',
            'Live URL + README screenshots submitted.',
          ],
        },
        tools: ['GitHub Actions', 'Docker', 'Render / GHCR', 'GitHub'],
        deliverables: [
          'GitHub repo with `.github/workflows/cicd.yml`',
          'Green CI/CD workflow run screenshot',
          'Live deployed application URL',
        ],
        evaluation_criteria: [
          { criterion: 'CI/CD Pipeline', description: 'Tests, Docker build, and deploy gates work automatically.', weight: 40 },
          { criterion: 'Secrets & Security', description: 'Uses GitHub Secrets cleanly.', weight: 25 },
          { criterion: 'Live App & Docs', description: 'Live URL updates via pipeline and README is portfolio-ready.', weight: 35 },
        ],
        allowed_submission_types: ['github_url', 'live_url', 'text'],
        difficulty: 'Advanced',
        estimated_hours: 8,
        due_days: 26,
      },
    ],
  },
];

