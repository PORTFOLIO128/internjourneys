import type { DomainCatalogEntry } from './types';

export const SECURITY_DESIGN_MOBILE_DOMAINS: DomainCatalogEntry[] = [
  {
    slug: 'cybersecurity-ethical-hacking',
    name: 'Cybersecurity & Ethical Hacking',
    short_description:
      'Build real defensive & ethical security tools: Password Strength Analyzer, Website Security Header Checker, Phishing URL Detector, Secure Login App, and Audit Dashboard.',
    description:
      'Practice ethical cybersecurity safely using Python, browser/HTTP checks, and local test apps. Start in 2 hours with a Password Security Analyzer, build a Website Security Header Scanner, create a Phishing URL Detector, fix a vulnerable login system, and deliver a Security Monitoring Report.',
    level: 'Intermediate',
    duration_weeks: 6,
    icon: 'shield',
    color: 'emerald',
    display_order: 2,
    skills: ['Password & Auth Security', 'HTTP Security & Recon', 'Phishing Detection & Defense'],
    tasks: [
      {
        task_number: 1,
        title: 'Project 01: Password Strength & Leak-Pattern Analyzer (Quick Win)',
        slug: 'password-strength-leak-pattern-analyzer',
        short_description:
          'Build a Python or web tool that scores any password (0–100), spots weak patterns (like `123456`, `qwerty`, repeated chars), and suggests clear improvements.',
        description:
          'Weak passwords cause more breaches than fancy hacks! In under 2 hours, build a Password Security Analyzer that checks length, uppercase/lowercase, digits, symbols, common breached passwords, and outputs a clear Strength Rating + specific tips to make it stronger.',
        learning_objective:
          'Understand password entropy basics, common attack patterns (dictionary/brute-force), and SHA-256 hashing.',
        prerequisites:
          'Python 3 (or JavaScript/HTML) and VS Code or Google Colab.',
        guide: {
          overview:
            'Instead of a vague rule, you will build an actual security utility that scores passwords, checks against a small `common_passwords.txt` blocklist, and never stores or logs real passwords in plain text.',
          expected_output:
            'A Python CLI (or webpage) where entering `"Admin123"` outputs `Score: 25/100 (Weak) — Reason: Matches common pattern + too short. Tip: Use 12+ characters with random words`, while a strong passphrase scores `90+/100`.',
          learning_objectives: [
            'Check length, character variety, keyboard patterns (`qwerty`), and dictionary words.',
            'Hash a test password safely with `hashlib.sha256` (or `bcrypt`) to see why hashes cannot be reversed easily.',
            'Give friendly, actionable feedback to users.',
          ],
          prerequisites: [
            'Python 3 (`re`, `hashlib`) — zero external installs needed.',
          ],
          steps: [
            {
              step: 1,
              title: 'Create `common_passwords.txt` & `analyzer.py`',
              description:
                'Save 20+ common leaked passwords (`123456`, `password`, `qwerty`, `admin123`, etc.) in `common_passwords.txt`.',
            },
            {
              step: 2,
              title: 'Write scoring rules (0–100)',
              description:
                'Award points for length (>=8, >=12, >=16), lowercase, uppercase, digits, symbols; subtract points if found in `common_passwords.txt` or containing repeated characters like `"aaa"`.',
            },
            {
              step: 3,
              title: 'Add estimated crack-time & improvement tips',
              description:
                'Print a clear rating (`Weak / Fair / Strong / Very Strong`), why points were lost, and a quick tip.',
            },
            {
              step: 4,
              title: 'Show safe SHA-256 / salted hash demo',
              description:
                'Print a masked preview (`P***3`) and show how `hashlib.pbkdf2_hmac` turns a password into a salted hash so raw passwords are never stored.',
            },
            {
              step: 5,
              title: 'Test 5 sample passwords & push to GitHub',
              description:
                'Include terminal screenshots of weak vs strong password checks in `README.md`.',
            },
          ],
          recommended_resources: [
            { title: 'OWASP Password Storage Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html' },
          ],
          common_mistakes: [
            'Printing or saving real personal passwords in screenshots/GitHub.',
          ],
          submission_checklist: [
            'Scores passwords `0–100` with clear tips.',
            'Checks against a common-password blocklist.',
            'Demonstrates salted hashing (`pbkdf2_hmac` / `bcrypt`) cleanly.',
          ],
        },
        tools: ['Python 3', 'hashlib / regex', 'GitHub'],
        deliverables: [
          'GitHub repo with `analyzer.py` & `common_passwords.txt`',
          'README with screenshots of weak vs strong test cases',
        ],
        evaluation_criteria: [
          { criterion: 'Scoring Logic', description: 'Checks length, variety, common passwords, and patterns accurately.', weight: 40 },
          { criterion: 'Hashing Demo', description: 'Shows proper salted password hashing concept.', weight: 30 },
          { criterion: 'Clarity & Docs', description: 'Clear user feedback and README screenshots.', weight: 30 },
        ],
        allowed_submission_types: ['github_url', 'colab_url', 'text'],
        difficulty: 'Beginner',
        estimated_hours: 2,
        due_days: 3,
      },
      {
        task_number: 2,
        title: 'Project 02: Website Security Header & HTTPS Analyzer',
        slug: 'website-security-header-https-analyzer',
        short_description:
          'Build a defensive Python scanner that checks any authorized URL for HTTPS and missing security headers (`CSP`, `HSTS`, `X-Frame-Options`, `X-Content-Type-Options`).',
        description:
          'Websites tell browsers how to protect visitors using HTTP Security Headers. Build a beginner-friendly, completely legal passive header inspector in Python (`requests` + `ssl`) that inspects HTTP response headers on public sites (or your own localhost app) and generates a clean Security Grade (`A` to `F`).',
        learning_objective:
          'Understand HTTP security headers (`HSTS`, `CSP`, `X-Frame-Options`, `Referrer-Policy`) and SSL/TLS certificate basics.',
        prerequisites:
          'Completed Project 01 and Python `requests` (`pip install requests`).',
        guide: {
          overview:
            'Unlike aggressive port scans on targets you don’t own, reading public HTTP response headers is safe, educational, and part of every real web security audit.',
          expected_output:
            'Running `python header_check.py https://example.com` prints a clean table showing HTTPS status, certificate expiry date, Present vs Missing headers, Risk explanation for each missing header, and an overall Grade.',
          learning_objectives: [
            'Inspect HTTP response headers safely with `requests.get(url, timeout=5)`.',
            'Explain what `Strict-Transport-Security`, `Content-Security-Policy`, `X-Frame-Options`, and `X-Content-Type-Options` prevent.',
            'Check SSL certificate validity using Python’s built-in `ssl` + `socket` modules.',
          ],
          prerequisites: [
            'Python 3 + `requests`.',
          ],
          steps: [
            {
              step: 1,
              title: 'Create `header_check.py`',
              description:
                'Accept a URL from CLI input (normalize `https://`), send a safe `GET` request with `timeout=5`, and catch connection errors cleanly.',
            },
            {
              step: 2,
              title: 'Check 5 key Security Headers',
              description:
                'Check `Strict-Transport-Security`, `Content-Security-Policy`, `X-Frame-Options`, `X-Content-Type-Options`, and `Referrer-Policy` (case-insensitive!).',
            },
            {
              step: 3,
              title: 'Inspect HTTPS / SSL Certificate expiry',
              description:
                'Connect via `ssl.create_default_context()` on port 443 to read the certificate `notAfter` expiry date cleanly.',
            },
            {
              step: 4,
              title: 'Print a plain-English Audit Report & Grade',
              description:
                'Score 20 points per present header (`100 -> Grade A`, `<40 -> Grade F`), and print 1 sentence explaining how to fix each missing header.',
            },
            {
              step: 5,
              title: 'Test on 2–3 public sites (e.g., `github.com`, `example.com`) & push',
              description:
                'Save screenshots of the audit report in `README.md`.',
            },
          ],
          recommended_resources: [
            { title: 'OWASP Secure Headers Project', url: 'https://owasp.org/www-project-secure-headers/' },
          ],
          common_mistakes: [
            'Scanning unauthorized private servers with aggressive port scanners instead of safe passive HTTP header checks.',
          ],
          submission_checklist: [
            'Checks all 5 security headers case-insensitively.',
            'Reports SSL status/expiry and outputs an A–F grade + fix tips.',
            'README explains what each header protects against.',
          ],
        },
        tools: ['Python 3', 'requests', 'ssl / socket', 'OWASP Headers', 'GitHub'],
        deliverables: [
          'GitHub repo with `header_check.py`',
          'Audit report screenshots for 2+ URLs in README',
        ],
        evaluation_criteria: [
          { criterion: 'Header & TLS Checks', description: 'Accurately checks HTTPS, cert expiry, and 5 security headers.', weight: 40 },
          { criterion: 'Remediation Advice', description: 'Explains risk & fix clearly for missing headers.', weight: 35 },
          { criterion: 'Code & Docs', description: 'Clean error handling and README screenshots.', weight: 25 },
        ],
        allowed_submission_types: ['github_url', 'text'],
        difficulty: 'Beginner',
        estimated_hours: 4,
        due_days: 7,
      },
      {
        task_number: 3,
        title: 'Project 03: Phishing URL & Suspicious Link Detector',
        slug: 'phishing-url-suspicious-link-detector',
        short_description:
          'Build a smart Phishing Link Checker using URL red-flag rules + a lightweight Scikit-Learn classifier (`TF-IDF` + Logistic Regression) to spot fake links.',
        description:
          'Phishing links trick millions of people every year (`paypa1-login-verify.com`). Combine smart rule checks (IP addresses in URLs, `@` symbols, excessive dots/hyphens, suspicious keywords) with a simple Scikit-Learn text model trained on sample safe vs phishing URLs.',
        learning_objective:
          'Detect phishing indicators in URLs using both heuristic rules and basic ML classification.',
        prerequisites:
          'Completed Project 02.',
        guide: {
          overview:
            'Security teams combine clear rule-based checks with Machine Learning so obvious scams get blocked instantly and subtle lookalike URLs get flagged too.',
          expected_output:
            'A Python tool/notebook reporting Precision/Recall/F1 on a sample URL dataset AND a `check_url("http://secure-login-paypal.verify-user.ru")` helper returning `"SUSPICIOUS (High Risk)"` with exact reasons.',
          learning_objectives: [
            'Extract simple URL signals (length, `@`, raw IP, number of subdomains, `login/verify/update` keywords).',
            'Train a quick `TfidfVectorizer(analyzer="char", ngram_range=(3,5))` + `LogisticRegression` model.',
            'Evaluate false positives and false negatives with a confusion matrix.',
          ],
          prerequisites: [
            'Python + `scikit-learn` + `pandas` (in VS Code or Google Colab).',
          ],
          steps: [
            {
              step: 1,
              title: 'Create or load a Safe vs Phishing URL dataset',
              description:
                'Use a clean Kaggle/public Phishing URL CSV (or build a balanced 100+ URL sample CSV with safe domains vs realistic phishing-style fake URLs — never click unknown links!).',
            },
            {
              step: 2,
              title: 'Write heuristic URL red-flag checks',
              description:
                'Flag raw IP addresses (`http://192.168...`), `@` symbols, non-HTTPS login links, >3 dots, and brand-impersonation keywords.',
            },
            {
              step: 3,
              title: 'Train a character-ngram TF-IDF classifier',
              description:
                'Split 80/20, fit `TfidfVectorizer(analyzer="char", ngram_range=(3, 5))` + `LogisticRegression()`, and print Precision, Recall, F1, and Confusion Matrix.',
            },
            {
              step: 4,
              title: 'Combine Rules + ML into `check_url(url)`',
              description:
                'Return Risk Level (`Safe`, `Caution`, `Phishing`), ML probability, and human-readable red flags found.',
            },
            {
              step: 5,
              title: 'Test 5 safe & 5 suspicious URLs & push',
              description:
                'Add confusion matrix + sample URL check screenshots to `README.md`.',
            },
          ],
          recommended_resources: [
            { title: 'Scikit-Learn Classification Metrics', url: 'https://scikit-learn.org/stable/modules/model_evaluation.html#classification-metrics' },
          ],
          common_mistakes: [
            'Using real active malicious URLs in screenshots or clicking unknown links directly in a browser (always inspect URLs purely as text strings!).',
          ],
          submission_checklist: [
            'Combines heuristic red flags + ML classifier.',
            'Prints Confusion Matrix, Precision, Recall, and F1.',
            'Tests safe vs suspicious URL strings cleanly without making network requests to suspicious links.',
          ],
        },
        tools: ['Python', 'Scikit-Learn', 'TF-IDF', 'Pandas', 'GitHub'],
        deliverables: [
          'Phishing Detector script/notebook & sample CSV',
          'Metrics + test output screenshots in README',
        ],
        evaluation_criteria: [
          { criterion: 'Detection Logic', description: 'Combines URL heuristics and TF-IDF ML cleanly.', weight: 40 },
          { criterion: 'Metrics & Safety', description: 'Evaluates Precision/Recall/F1 and inspects URLs passively as text.', weight: 35 },
          { criterion: 'Documentation', description: 'Clear README with test results.', weight: 25 },
        ],
        allowed_submission_types: ['github_url', 'colab_url', 'text'],
        difficulty: 'Intermediate',
        estimated_hours: 6,
        due_days: 12,
      },
      {
        task_number: 4,
        title: 'Project 04: Fix & Harden a Vulnerable Login App (SQLi & XSS Defense)',
        slug: 'fix-harden-vulnerable-login-app-sqli-xss',
        short_description:
          'Run a small local Flask/Express demo app with intentional SQL Injection & XSS bugs, document how they break, and patch them cleanly.',
        description:
          'The best way to learn web security is to fix real bugs! Build (or fix) a small local Login + Notes web app with SQLite: first demonstrate how unsafe string SQL (`"SELECT * FROM users WHERE ..."`) and raw HTML rendering fail, then fix every bug with parameterized queries, `bcrypt`/PBKDF2 hashing, HttpOnly cookies, and HTML escaping.',
        learning_objective:
          'Understand and fix OWASP Top 10 vulnerabilities: SQL Injection, Cross-Site Scripting (XSS), and insecure password storage.',
        prerequisites:
          'Completed Project 03 and local Python (Flask) or Node.js (Express).',
        guide: {
          overview:
            'Always practice offensive tests ONLY on your own local demo app (`localhost`). Seeing a bug break locally and then patching it permanently teaches secure coding.',
          expected_output:
            'A GitHub repo showing `vulnerable_demo` vs `secure_app` (or Before/After git commits) with SQLi blocked, XSS `<script>` rendered safely as plain text, and hashed passwords in SQLite.',
          learning_objectives: [
            'Fix SQL Injection using parameterized `?` queries.',
            'Prevent XSS by escaping output (`Jinja2` auto-escape / `textContent`, never `innerHTML`).',
            'Lock down session cookies (`HttpOnly`, `SameSite=Lax`) and hash passwords.',
          ],
          prerequisites: [
            'Python + Flask (`pip install flask werkzeug`) or Node.js + Express.',
          ],
          steps: [
            {
              step: 1,
              title: 'Build a tiny local Login + Comment app (`SQLite`)',
              description:
                'Create a 2-page app (Login form + Note/Comment board) backed by local `app.db`.',
            },
            {
              step: 2,
              title: 'Test & fix SQL Injection',
              description:
                'Verify why string-formatted SQL is dangerous, then replace EVERY query with parameterized placeholders (`cursor.execute("SELECT ... WHERE email = ?", (email,))`).',
            },
            {
              step: 3,
              title: 'Test & fix XSS in comments',
              description:
                'Try submitting `<script>alert("XSS")</script>` as a comment locally and verify your fixed app displays it harmlessly as plain text (no popup!).',
            },
            {
              step: 4,
              title: 'Hash passwords & add security headers',
              description:
                'Use `werkzeug.security.generate_password_hash` (or `bcryptjs`), set `SESSION_COOKIE_HTTPONLY = True`, and add `X-Content-Type-Options: nosniff`.',
            },
            {
              step: 5,
              title: 'Document Before vs After fixes in README',
              description:
                'Write a clear Security Fix Report showing the vulnerable code snippet, why it was risky, and the patched secure snippet.',
            },
          ],
          recommended_resources: [
            { title: 'OWASP Top 10 Overview', url: 'https://owasp.org/www-project-top-ten/' },
          ],
          common_mistakes: [
            'Trying SQLi/XSS payloads on external websites you don’t own (ONLY test against your own `localhost` app!).',
          ],
          submission_checklist: [
            'Runs locally on `localhost` with SQLite.',
            'SQLi, XSS, and plain-text passwords are all fixed.',
            'README clearly explains Before vs After code fixes.',
          ],
        },
        tools: ['Python / Flask (or Express)', 'SQLite', 'OWASP Top 10', 'GitHub'],
        deliverables: [
          'Patched local web app repository',
          'Before vs After Security Fix Report in `README.md`',
        ],
        evaluation_criteria: [
          { criterion: 'Vulnerability Fixes', description: 'SQLi, XSS, password hashing, and cookie flags properly fixed.', weight: 45 },
          { criterion: 'Security Report', description: 'Explains risks and patches clearly in plain English.', weight: 35 },
          { criterion: 'Code Quality', description: 'Clean, runnable local app.', weight: 20 },
        ],
        allowed_submission_types: ['github_url', 'text'],
        difficulty: 'Intermediate',
        estimated_hours: 7,
        due_days: 18,
      },
      {
        task_number: 5,
        title: 'Project 05 (Capstone): Log Threat Detector & Security Incident Report',
        slug: 'log-threat-detector-security-incident-report',
        short_description:
          'Build a Mini SOC Log Analyzer that scans server access/auth logs for brute-force logins & suspicious spikes, and outputs a visual Security Report.',
        description:
          'Step into the shoes of a Blue Team / SOC Analyst! Given a realistic sample web/auth log file (`access.log` with normal traffic + simulated brute-force & `/admin` scan attempts), write a Python analyzer that detects attacker IPs, flags anomalies, and generates a clear HTML/Markdown Incident Response Report.',
        learning_objective:
          'Parse server logs, detect brute-force & scanning patterns, and write a structured Incident Response report.',
        prerequisites:
          'Completed Projects 01–04.',
        guide: {
          overview:
            'Security teams monitor logs every minute to catch attacks early. Automating log triage with Python turns thousands of noisy log lines into 3 clear alerts.',
          expected_output:
            'A Python script (`log_analyzer.py`) + sample log file that flags top attacking IPs (e.g., `>10 failed logins in 1 min`), suspicious `/admin` or `.env` probes, and generates `incident_report.md` (or HTML dashboard).',
          learning_objectives: [
            'Parse timestamps, IPs, paths, and HTTP status codes (`401`, `403`, `404`) from log lines using regex.',
            'Detect brute-force spikes and directory probing thresholds.',
            'Write a clear Incident Response summary (Timeline, Impact, Containment Steps).',
          ],
          prerequisites: [
            'Python 3 + sample log file (included in your repo).',
          ],
          steps: [
            {
              step: 1,
              title: 'Create a realistic 150-line `sample_access.log`',
              description:
                'Mix normal `200 OK` traffic with one IP sending 25 `POST /login -> 401` attempts and another scanning `/.env`, `/wp-admin`, `/config.php` (`404`).',
            },
            {
              step: 2,
              title: 'Parse log lines with Python regex',
              description:
                'Extract `ip`, `timestamp`, `method`, `path`, and `status_code` into clean dictionaries/Pandas DataFrame.',
            },
            {
              step: 3,
              title: 'Write 3 detection rules',
              description:
                'Flag: (1) Brute Force (`>=10` `401` errors from one IP), (2) Sensitive File Probing (`/.env`, `/admin`, `.git`), (3) Error Spike (`4xx/5xx` rate).',
            },
            {
              step: 4,
              title: 'Generate `incident_report.md` (or HTML chart)',
              description:
                'Automatically output flagged IPs, request counts, timestamps, and recommended actions (e.g., "Block IP / Enable Rate Limiting").',
            },
            {
              step: 5,
              title: 'Push analyzer, sample logs & report to GitHub',
              description:
                'Include report screenshots in your `README.md`.',
            },
          ],
          recommended_resources: [
            { title: 'NIST Computer Security Incident Handling Guide', url: 'https://csrc.nist.gov/publications/detail/sp/800-61/rev-2/final' },
          ],
          common_mistakes: [
            'Reporting raw IP counts without explaining what happened, when it started, and how to block/prevent it.',
          ],
          submission_checklist: [
            'Sample log file + parser + 3 detection rules included.',
            'Generates a readable Incident Report automatically.',
            'Includes containment & prevention steps.',
          ],
        },
        tools: ['Python 3', 'Regex / Pandas', 'Log Analysis', 'Incident Response', 'GitHub'],
        deliverables: [
          'GitHub repo with `log_analyzer.py` & `sample_access.log`',
          'Generated `incident_report.md` / HTML report',
          'README with report screenshots',
        ],
        evaluation_criteria: [
          { criterion: 'Detection Accuracy', description: 'Reliably catches brute-force and path-probing patterns.', weight: 40 },
          { criterion: 'Incident Report Quality', description: 'Clear timeline, severity, and actionable defense steps.', weight: 35 },
          { criterion: 'Code & Docs', description: 'Clean script and well-documented README.', weight: 25 },
        ],
        allowed_submission_types: ['github_url', 'text'],
        difficulty: 'Advanced',
        estimated_hours: 8,
        due_days: 26,
      },
    ],
  },

  {
    slug: 'ui-ux-design',
    name: 'UI/UX Design',
    short_description:
      'Learn product design the real way: pick an everyday app problem, map user flows, sketch wireframes, design polished Figma screens, and test a clickable prototype.',
    description:
      'Build a real UI/UX Case Study in Figma from scratch! Across 5 clear steps, you will interview 2 real users, draw an easy user flow, create clean low-fidelity wireframes, build a reusable Figma UI kit, and test an interactive prototype.',
    level: 'Beginner',
    duration_weeks: 4,
    icon: 'palette',
    color: 'purple',
    display_order: 8,
    skills: ['User Research & Flows', 'Wireframing & Figma UI Kits', 'Prototyping & Usability Testing'],
    tasks: [
      {
        task_number: 1,
        title: 'Project 01: App Problem Brief & 1-Page User Persona (Quick Win)',
        slug: 'app-problem-brief-user-persona',
        short_description:
          'Pick a relatable everyday problem (college canteen pickup, hostel laundry, or study planner), ask 2 friends what frustrates them, and design 1 clean Persona card in Figma.',
        description:
          'Great design starts with understanding real people — not jumping straight into colors! In 2 hours, pick one everyday student problem, ask 2 friends 4 simple questions about it, and create a neat 1-page Problem + Persona slide in Figma (or Canva/Notion).',
        learning_objective:
          'Turn real user frustrations into a clear Problem Statement and Persona before designing screens.',
        prerequisites:
          'Free Figma account (figma.com).',
        guide: {
          overview:
            'Every strong UI/UX portfolio case study begins with "Who are we helping and what frustrates them today?"',
          expected_output:
            'A shareable Figma link showing: (1) Chosen App Idea & Problem Statement, (2) Notes from 2 short friend interviews, (3) 1 clean Persona Card (Goals, Pain Points, Quote).',
          learning_objectives: [
            'Write open-ended interview questions (avoid yes/no questions).',
            'Synthesize user pain points into 3 clear app goals.',
            'Design a clean, readable Figma presentation frame.',
          ],
          prerequisites: [
            'Free Figma account (works right in the browser!).',
          ],
          steps: [
            {
              step: 1,
              title: 'Pick one simple app topic',
              description:
                'Choose one: Campus Canteen Pre-Order App, Student Expense Splitter, Local Bus Tracker, or Habit Buddy.',
            },
            {
              step: 2,
              title: 'Ask 2 friends 4 quick questions',
              description:
                'Ask: "How do you do this today?", "What takes too long?", "What annoys you most?", "What would make it 2x easier?" Write down their exact words.',
            },
            {
              step: 3,
              title: 'Write a 2-sentence Problem Statement',
              description:
                'Use the template: "[User type] needs a way to [goal] because currently [main frustration]."',
            },
            {
              step: 4,
              title: 'Create 1 Persona Card in Figma',
              description:
                'Include name/role, 3 Goals, 3 Frustrations, and 1 real quote from your chat.',
            },
            {
              step: 5,
              title: 'Set Figma sharing to "Anyone with link can view" & submit',
              description:
                'Copy your Figma file link and submit it.',
            },
          ],
          recommended_resources: [
            { title: 'Figma for Beginners (Official)', url: 'https://help.figma.com/hc/en-us/sections/4405269443991-Figma-for-beginners-tutorial-4-parts' },
          ],
          common_mistakes: [
            'Setting Figma link permissions to private so reviewers cannot open it.',
          ],
          submission_checklist: [
            'Figma link is publicly viewable ("Anyone with link can view").',
            'Includes Problem Statement, 2 user notes, and 1 Persona card.',
          ],
        },
        tools: ['Figma', 'User Interviews', 'UX Research'],
        deliverables: [
          'Publicly viewable Figma link',
          'Problem statement + interview notes + Persona card',
        ],
        evaluation_criteria: [
          { criterion: 'User Empathy & Clarity', description: 'Clear real-world problem grounded in user feedback.', weight: 45 },
          { criterion: 'Persona Presentation', description: 'Clean layout with clear goals and pain points.', weight: 35 },
          { criterion: 'Link Accessibility', description: 'Publicly viewable link.', weight: 20 },
        ],
        allowed_submission_types: ['figma_url', 'live_url', 'text'],
        difficulty: 'Beginner',
        estimated_hours: 2,
        due_days: 3,
      },
      {
        task_number: 2,
        title: 'Project 02: App Screen Map & User Flow (FigJam / Figma)',
        slug: 'app-screen-map-user-flow',
        short_description:
          'Map the exact step-by-step screens your user taps through — including what happens if something goes wrong (empty search or wrong input).',
        description:
          'Before drawing pretty buttons, plan the roads! Create a clean User Flow diagram in FigJam/Figma showing how your user gets from opening the app to completing their main task in 5–7 screens.',
        learning_objective:
          'Design logical screen-to-screen navigation flows including happy paths and error/empty states.',
        prerequisites:
          'Completed Project 01.',
        guide: {
          overview:
            'Mapping flows first prevents missing screens (like Forgot Password, Empty Cart, or Order Confirmation) later.',
          expected_output:
            'A clean FigJam/Figma flow diagram with clearly labeled screens (Boxes), decisions (Diamonds), arrows, plus at least 1 empty/error path.',
          learning_objectives: [
            'Break a user goal into 5–7 clear screen steps.',
            'Include at least one edge-case branch (e.g., "Item out of stock" or "No results").',
            'List key elements needed on each screen.',
          ],
          prerequisites: [
            'Figma / FigJam (free).',
          ],
          steps: [
            {
              step: 1,
              title: 'Define the #1 main task',
              description:
                'Example: "Order lunch before break and get pickup token" or "Split a dinner bill in 20 seconds".',
            },
            {
              step: 2,
              title: 'Map the Happy Path (5–7 steps)',
              description:
                'Draw connected boxes in FigJam/Figma: `Open App -> Browse/Search -> Select Item -> Review -> Confirm -> Success Screen`.',
            },
            {
              step: 3,
              title: 'Add 1–2 Edge Cases',
              description:
                'Add decision diamonds like `"Logged in?"` or `"Cart empty?"` showing where the user goes instead of getting stuck.',
            },
            {
              step: 4,
              title: 'List content per screen',
              description:
                'Under each box, write 3–4 bullet points of what goes on that screen (e.g., "Search bar, Filter chips, Item cards").',
            },
            {
              step: 5,
              title: 'Share public Figma/FigJam link',
              description:
                'Verify link permissions and submit.',
            },
          ],
          recommended_resources: [
            { title: 'FigJam User Flow Guide', url: 'https://www.figma.com/figjam/user-flow-diagram/' },
          ],
          common_mistakes: [
            'Drawing only the happy path and forgetting back navigation or empty states.',
          ],
          submission_checklist: [
            '5–7 screen steps connected clearly with arrows.',
            'Includes at least 1 decision branch / edge case.',
            'Public Figma/FigJam link accessible.',
          ],
        },
        tools: ['FigJam / Figma', 'Information Architecture', 'User Flows'],
        deliverables: [
          'Public FigJam/Figma user flow link',
          'Screen list with edge cases',
        ],
        evaluation_criteria: [
          { criterion: 'Flow Logic', description: 'Steps follow a smooth, intuitive sequence with no dead ends.', weight: 45 },
          { criterion: 'Edge Cases', description: 'Includes decision branches and empty/error states.', weight: 30 },
          { criterion: 'Clarity', description: 'Easy to read and well-labeled.', weight: 25 },
        ],
        allowed_submission_types: ['figma_url', 'live_url', 'text'],
        difficulty: 'Beginner',
        estimated_hours: 3,
        due_days: 7,
      },
      {
        task_number: 3,
        title: 'Project 03: Low-Fidelity Wireframes (5 Grayscale Mobile Screens)',
        slug: 'low-fidelity-wireframes-mobile-screens',
        short_description:
          'Design 5 simple black-and-white/grayscale layouts in Figma focusing purely on placement, spacing, and readable text — no fancy colors yet.',
        description:
          'Real designers test layout BEFORE colors! Using simple gray boxes, clean alignment, and realistic text (no "Lorem ipsum"), create 5 mobile frames (`390×844`) covering your app’s main flow.',
        learning_objective:
          'Focus on layout hierarchy, spacing, button placement, and thumb-friendly mobile ergonomics.',
        prerequisites:
          'Completed Project 02.',
        guide: {
          overview:
            'If a screen feels confusing in black and white, pretty colors won’t save it. Wireframes keep your focus on usability.',
          expected_output:
            '5 aligned mobile wireframe frames (`390×844`) in Figma using grayscale tones, realistic copy, clear CTA buttons, and consistent 16px/24px spacing.',
          learning_objectives: [
            'Use Figma Frames (`iPhone 14/15 — 390×844`) and basic Auto Layout.',
            'Maintain >=44px tap targets for mobile buttons.',
            'Replace "Lorem ipsum" with real sample product/user text.',
          ],
          prerequisites: [
            'Figma.',
          ],
          steps: [
            {
              step: 1,
              title: 'Create 5 iPhone Frames (`390×844`)',
              description:
                'Place 5 frames side-by-side: e.g. Onboarding/Login, Home Feed, Detail Page, Action/Checkout, Success/Confirmation.',
            },
            {
              step: 2,
              title: 'Use grayscale only (`#FFFFFF`, `#F1F5F9`, `#94A3B8`, `#0F172A`)',
              description:
                'Avoid bright brand colors for now so spacing and hierarchy stand out.',
            },
            {
              step: 3,
              title: 'Write real copy & clear buttons',
              description:
                'Use real labels like `"Add to Order · ₹120"` instead of `"Button 1"` or `"Lorem ipsum"`.',
            },
            {
              step: 4,
              title: 'Check spacing & bottom navigation',
              description:
                'Keep 16–20px side margins, clear section gaps, and consistent bottom nav icons across main screens.',
            },
            {
              step: 5,
              title: 'Share Figma link',
              description:
                'Confirm public view access and submit.',
            },
          ],
          recommended_resources: [
            { title: 'Figma Auto Layout Guide', url: 'https://help.figma.com/hc/en-us/articles/360040451373-Explore-auto-layout-properties' },
          ],
          common_mistakes: [
            'Using tiny 8px fonts or squeezing 5 tiny buttons into one row.',
          ],
          submission_checklist: [
            'At least 5 grayscale mobile screens (`390×844`).',
            'Uses realistic text (no Lorem ipsum).',
            'Consistent margins and clear primary buttons.',
          ],
        },
        tools: ['Figma', 'Wireframing', 'Auto Layout'],
        deliverables: [
          'Public Figma link with 5 grayscale mobile wireframes',
        ],
        evaluation_criteria: [
          { criterion: 'Hierarchy & Spacing', description: 'Clean alignment, breathing room, and readable sizes.', weight: 40 },
          { criterion: 'Usability', description: 'Clear CTAs, navigation, and realistic content.', weight: 35 },
          { criterion: 'Consistency', description: 'Consistent margins, headers, and bottom nav.', weight: 25 },
        ],
        allowed_submission_types: ['figma_url', 'live_url', 'text'],
        difficulty: 'Beginner',
        estimated_hours: 4,
        due_days: 11,
      },
      {
        task_number: 4,
        title: 'Project 04: Mini Design System & High-Fidelity UI Screens',
        slug: 'mini-design-system-high-fidelity-ui',
        short_description:
          'Turn your 5 grayscale wireframes into vibrant, modern mobile screens using a clean Color Palette (WCAG checked), Typography scale, and reusable Figma Components.',
        description:
          'Now bring your wireframes to life! Create a neat Style Guide frame (Primary color, Neutral grays, Success/Error colors, Heading/Body font sizes, and reusable Button + Card components) and design all 5+ screens in crisp high fidelity.',
        learning_objective:
          'Build reusable Figma Components, check text color contrast, and design polished high-fidelity UI.',
        prerequisites:
          'Completed Project 03.',
        guide: {
          overview:
            'Using Figma Components (for buttons, navbars, and cards) saves huge time and keeps every screen looking like one cohesive app.',
          expected_output:
            'A Figma page with (1) Mini Style Guide (Colors + Type + 3 Components) and (2) 5+ colorful, polished mobile screens with consistent icons and contrast.',
          learning_objectives: [
            'Create reusable Figma Components (`Create Component`) for Buttons, Input Fields, and Cards.',
            'Verify text contrast passes WCAG AA (`>= 4.5:1`) using a free Figma contrast checker or WebAIM.',
            'Use consistent icon style (e.g., Lucide / Material Icons plugin in Figma).',
          ],
          prerequisites: [
            'Figma + free Lucide/Iconify Figma plugin.',
          ],
          steps: [
            {
              step: 1,
              title: 'Create a Style Guide frame',
              description:
                'Define 1 Primary brand color, 1 Accent, Background/Surface neutrals, Success/Error colors, and 4 font sizes (H1, H2, Body, Caption) using a clean sans font like Inter or Plus Jakarta Sans.',
            },
            {
              step: 2,
              title: 'Build 3 reusable Components',
              description:
                'Turn your Primary Button, Input Box, and Item Card into Figma Components with Auto Layout.',
            },
            {
              step: 3,
              title: 'Design your 5+ High-Fidelity screens',
              description:
                'Duplicate your wireframes, apply your colors, fonts, crisp icons, and clean photos (from Unsplash Figma plugin).',
            },
            {
              step: 4,
              title: 'Check contrast & alignment',
              description:
                'Verify white text on colored buttons is bold and easy to read (check with WebAIM Contrast Checker).',
            },
            {
              step: 5,
              title: 'Share Figma link',
              description:
                'Confirm public access and submit.',
            },
          ],
          recommended_resources: [
            { title: 'WebAIM Color Contrast Checker', url: 'https://webaim.org/resources/contrastchecker/' },
            { title: 'Figma Components Guide', url: 'https://help.figma.com/hc/en-us/articles/360038662654-Guide-to-components-in-Figma' },
          ],
          common_mistakes: [
            'Mixing 4 different icon styles or light gray text on white background that’s unreadable.',
          ],
          submission_checklist: [
            'Includes Mini Style Guide (colors, typography, 3 components).',
            '5+ polished high-fidelity mobile screens.',
            'Good contrast and consistent icons.',
          ],
        },
        tools: ['Figma', 'Figma Components', 'Auto Layout', 'WebAIM Contrast'],
        deliverables: [
          'Public Figma link with Mini Design System + 5+ High-Fidelity Screens',
        ],
        evaluation_criteria: [
          { criterion: 'Visual Polish', description: 'Modern layout, balanced spacing, clean typography and imagery.', weight: 40 },
          { criterion: 'Components & System', description: 'Reuses Figma components and consistent styles.', weight: 35 },
          { criterion: 'Accessibility Contrast', description: 'Readable text and clear visual hierarchy.', weight: 25 },
        ],
        allowed_submission_types: ['figma_url', 'live_url', 'text'],
        difficulty: 'Intermediate',
        estimated_hours: 6,
        due_days: 15,
      },
      {
        task_number: 5,
        title: 'Project 05 (Capstone): Interactive Prototype, Usability Test & Case Study',
        slug: 'interactive-prototype-usability-test-case-study',
        short_description:
          'Link your Figma screens into a clickable app prototype, test it with 2–3 friends, improve 2 details from their feedback, and publish a mini UX Case Study.',
        description:
          'Complete your UI/UX portfolio piece! Wire interactive button transitions in Figma Prototype mode so anyone can click through your app on their phone/browser, watch 2–3 friends try completing a task, fix 2 friction points they noticed, and summarize the whole journey in a neat Case Study frame.',
        learning_objective:
          'Build clickable Figma prototypes, conduct real user testing, and communicate design decisions in a portfolio case study.',
        prerequisites:
          'Completed Projects 01–04.',
        guide: {
          overview:
            'What separates a UI/UX designer from someone who just draws screens is **testing with real people** and explaining **why** you changed something.',
          expected_output:
            'A Figma link with (1) Working Interactive Prototype (click-through flow + back buttons), (2) Usability Test Notes from 2–3 testers, (3) 2 Before/After screen improvements, and (4) A clean 1-page Case Study summary.',
          learning_objectives: [
            'Link screens in Figma Prototype tab (`On tap -> Navigate to -> Smart Animate / Slide`).',
            'Observe 2–3 testers trying a task without guiding them.',
            'Document Before vs After improvements in a clean Case Study.',
          ],
          prerequisites: [
            'Figma Prototype tab.',
          ],
          steps: [
            {
              step: 1,
              title: 'Wire interactive flows in Figma Prototype tab',
              description:
                'Connect buttons, cards, tabs, and Back arrows so users can complete the full flow AND go back cleanly without getting trapped.',
            },
            {
              step: 2,
              title: 'Test with 2–3 friends',
              description:
                'Send them the Prototype Preview link and ask: "Try to [complete main task]." Watch silently and note where they hesitate or tap the wrong place.',
            },
            {
              step: 3,
              title: 'Make 2 real Before/After improvements',
              description:
                'Fix 2 things testers found confusing (e.g., making a tiny link into a clear button, or clarifying a label) and show Before vs After side-by-side.',
            },
            {
              step: 4,
              title: 'Create a Portfolio Case Study summary frame',
              description:
                'Put Problem -> Persona -> Flow -> Wireframes -> Final UI -> Test Improvements on one clean presentation page.',
            },
            {
              step: 5,
              title: 'Share Prototype + Case Study link',
              description:
                'Verify both prototype & file view permissions work and submit.',
            },
          ],
          recommended_resources: [
            { title: 'Figma Prototyping Guide', url: 'https://help.figma.com/hc/en-us/articles/360040314193-Guide-to-prototyping-in-Figma' },
          ],
          common_mistakes: [
            'Leaving dead-end screens in the prototype with no Back button.',
          ],
          submission_checklist: [
            'Clickable Figma prototype flows smoothly end-to-end.',
            'Includes 2–3 user test observations + 2 Before/After fixes.',
            'Portfolio Case Study frame is publicly viewable.',
          ],
        },
        tools: ['Figma Prototyping', 'Usability Testing', 'UX Case Study'],
        deliverables: [
          'Public Figma Prototype + Case Study link',
          'Before/After usability test improvements',
        ],
        evaluation_criteria: [
          { criterion: 'Prototype Flow', description: 'Interactive links and back navigation work seamlessly.', weight: 35 },
          { criterion: 'Usability Testing & Iteration', description: 'Real tester feedback leads to clear Before/After improvements.', weight: 35 },
          { criterion: 'Case Study Storytelling', description: 'Presents the full UX journey clearly for recruiters.', weight: 30 },
        ],
        allowed_submission_types: ['figma_url', 'live_url', 'text'],
        difficulty: 'Advanced',
        estimated_hours: 6,
        due_days: 20,
      },
    ],
  },

  {
    slug: 'graphic-designing',
    name: 'Graphic Designing',
    short_description:
      'Build a real design portfolio in Canva/Figma: Brand Moodboard, Startup Logo Suite, 4-Slide Social Carousel, Event Poster, and a Complete Brand Kit PDF.',
    description:
      'Learn Graphic Design through real commercial deliverables! Invent a fresh brand (like a specialty coffee roaster, eco-sneaker store, or ed-tech club) and design its Moodboard, Logo variations, Social Media Carousel, Event Poster, and complete Brand Kit.',
    level: 'Beginner',
    duration_weeks: 4,
    icon: 'image',
    color: 'fuchsia',
    display_order: 11,
    skills: ['Color, Typography & Layout', 'Logo & Visual Identity', 'Social & Print Campaign Design'],
    tasks: [
      {
        task_number: 1,
        title: 'Project 01: Brand Concept & Color/Font Moodboard (Quick Win)',
        slug: 'brand-concept-color-font-moodboard',
        short_description:
          'Invent a brand idea and create a crisp 1-page Moodboard in Canva or Figma with 4 colors (HEX codes), 2 paired fonts, and 4 style inspiration visuals.',
        description:
          'Every real brand starts with visual direction! In 2 hours, pick a fun brand idea (e.g., an indie matcha café, student tech fest, or sustainable apparel brand) and build a 1-page Moodboard showing its personality, color palette with HEX codes, and Heading + Body font pairing.',
        learning_objective:
          'Pair complementary colors and fonts intentionally to match a brand’s mood and audience.',
        prerequisites:
          'Free Canva (canva.com) or Figma account.',
        guide: {
          overview:
            'A Moodboard stops random color picking and makes every poster or social post you design later look cohesive.',
          expected_output:
            'A shareable Canva/Figma/Drive link to a clean 1-page Moodboard containing: Brand Name & Vibe, 4 Color Swatches with HEX codes, Heading + Body Font names, and 4 inspiration images.',
          learning_objectives: [
            'Use the 60-30-10 color balance rule (Background, Primary, Accent).',
            'Pair one expressive Heading font with one super-readable Body font.',
            'Align elements neatly on a grid with breathing room.',
          ],
          prerequisites: [
            'Canva or Figma + Coolors.co (free palette generator).',
          ],
          steps: [
            {
              step: 1,
              title: 'Choose your brand & 3 vibe words',
              description:
                'Pick a brand name and 3 personality words (e.g., `"BeanCraft Coffee — Warm, Minimal, Artisanal"`).',
            },
            {
              step: 2,
              title: 'Pick a 4-color palette with HEX codes',
              description:
                'Use Coolors.co to pick 1 dark text color, 1 light background, 1 primary brand color, and 1 accent color; label every HEX code (`#1E293B`).',
            },
            {
              step: 3,
              title: 'Choose 2 paired Google/Canva Fonts',
              description:
                'Test a Heading + Body font pair (e.g., Playfair Display + Inter, or Poppins + DM Sans) with sample headline & paragraph text.',
            },
            {
              step: 4,
              title: 'Arrange 4 mood photos cleanly on a grid',
              description:
                'Add 4 matching mood/texture/product photos and align everything cleanly.',
            },
            {
              step: 5,
              title: 'Export or share public link',
              description:
                'Set Canva/Figma/Google Drive link to "Anyone with link can view" and submit.',
            },
          ],
          recommended_resources: [
            { title: 'Coolors Color Palette Generator', url: 'https://coolors.co/' },
            { title: 'Google Fonts Pairings', url: 'https://fonts.google.com/' },
          ],
          common_mistakes: [
            'Using 5 completely different fonts or forgetting to write down the HEX codes.',
          ],
          submission_checklist: [
            'Brand name + 3 vibe words included.',
            '4 color swatches with exact HEX codes.',
            '2 paired fonts + 4 aligned visuals on a clean public link.',
          ],
        },
        tools: ['Canva / Figma', 'Coolors', 'Typography'],
        deliverables: [
          'Public Canva/Figma/Drive link to 1-page Moodboard',
        ],
        evaluation_criteria: [
          { criterion: 'Color & Font Harmony', description: 'Colors and fonts fit the brand personality and stay readable.', weight: 45 },
          { criterion: 'Layout Alignment', description: 'Clean grid spacing with zero clutter.', weight: 35 },
          { criterion: 'Link Accessibility', description: 'Publicly viewable submission link.', weight: 20 },
        ],
        allowed_submission_types: ['canva_url', 'figma_url', 'drive_url', 'text'],
        difficulty: 'Beginner',
        estimated_hours: 2,
        due_days: 3,
      },
      {
        task_number: 2,
        title: 'Project 02: Startup Logo Suite (Light, Dark & Icon Variations)',
        slug: 'startup-logo-suite-variations',
        short_description:
          'Design an original logo for your brand in 3 essential versions: Full Logo (Light Background), Full Logo (Dark Background), and Square App/Profile Icon.',
        description:
          'A single logo never fits everywhere! Real brands need a light-background version, a dark-background version, and a compact square icon that stays crisp even as a tiny Instagram profile photo.',
        learning_objective:
          'Design scalable, simple logo marks that stay recognizable at small sizes and work across light and dark backgrounds.',
        prerequisites:
          'Completed Project 01.',
        guide: {
          overview:
            'Keep shapes simple and bold — the best logos (Nike, Airbnb, Stripe) look clear even at 32×32 pixels!',
          expected_output:
            'A clean presentation sheet showing: (1) Primary Logo on white, (2) Inverted Logo on dark background, (3) Square Icon Badge, and (4) Tiny 48px preview test.',
          learning_objectives: [
            'Combine a simple geometric/vector icon with balanced typography.',
            'Ensure crisp readability in monochrome/dark mode.',
            'Leave proper clear-space padding around the logo.',
          ],
          prerequisites: [
            'Figma (vector shapes/pen tool), Illustrator, or Canva.',
          ],
          steps: [
            {
              step: 1,
              title: 'Sketch 3 quick symbol ideas on paper',
              description:
                'Sketch 3 simple geometric concepts combining your brand’s initials or core object.',
            },
            {
              step: 2,
              title: 'Build your Primary Wordmark + Icon',
              description:
                'Create the vector mark + brand name using your Project 01 Heading font and Primary color.',
            },
            {
              step: 3,
              title: 'Create Dark-Mode & Square Icon versions',
              description:
                'Place a white/light version on your dark brand background, plus a standalone icon inside a square avatar frame.',
            },
            {
              step: 4,
              title: 'Run the "Tiny Favicon Test"',
              description:
                'Shrink your square icon down to ~40×40px on screen to confirm it doesn’t turn into an unreadable blur.',
            },
            {
              step: 5,
              title: 'Present all 3 versions neatly & share link',
              description:
                'Show Light, Dark, Icon, and 40px preview on 1 clean board and submit.',
            },
          ],
          recommended_resources: [
            { title: 'Figma Vector Tools Guide', url: 'https://help.figma.com/hc/en-us/articles/360040450213-Vector-networks' },
          ],
          common_mistakes: [
            'Using ultra-thin lines or complex clip-art details that disappear when shrunk down.',
          ],
          submission_checklist: [
            'Includes Light, Dark, and Square Icon versions.',
            'Uses brand colors & fonts from Project 01.',
            'Readable even at small icon size.',
          ],
        },
        tools: ['Figma / Illustrator / Canva', 'Brand Identity'],
        deliverables: [
          'Public link to Logo Suite presentation sheet (Light, Dark, Icon)',
        ],
        evaluation_criteria: [
          { criterion: 'Simplicity & Scalability', description: 'Logo stays sharp and recognizable at both large and icon sizes.', weight: 40 },
          { criterion: 'Versatility', description: 'Works cleanly on both light and dark backgrounds.', weight: 35 },
          { criterion: 'Alignment & Polish', description: 'Balanced spacing between icon and text.', weight: 25 },
        ],
        allowed_submission_types: ['canva_url', 'figma_url', 'drive_url', 'text'],
        difficulty: 'Beginner',
        estimated_hours: 4,
        due_days: 7,
      },
      {
        task_number: 3,
        title: 'Project 03: 4-Slide Instagram / LinkedIn Carousel Campaign',
        slug: 'four-slide-instagram-linkedin-carousel',
        short_description:
          'Design a cohesive 4-slide social media carousel (`1080×1350`) with a strong Hook slide, 2 value slides, and a clear Call-To-Action slide.',
        description:
          'Social media carousels are the #1 real-world freelance & agency design task! Using your brand kit, create 4 matching vertical slides (`1080×1350`) promoting a tip list or product launch with consistent margins, hierarchy, and zero walls of text.',
        learning_objective:
          'Design scroll-stopping social media layouts with strong visual hierarchy, consistent grids, and concise copy.',
        prerequisites:
          'Completed Projects 01–02.',
        guide: {
          overview:
            'People scroll fast! Great carousels use big, bold headlines, plenty of negative space, and a visual thread linking Slide 1 to Slide 4.',
          expected_output:
            '4 matching `1080×1350` slides: Slide 1 (Hook + Logo), Slide 2 (Point 1), Slide 3 (Point 2), Slide 4 (CTA / Follow / Offer).',
          learning_objectives: [
            'Keep safe margins (`>=60px`) around all edges so text never gets cropped.',
            'Maintain consistent footer/logo/page indicators (`01/04`..`04/04`) across slides.',
            'Limit each slide to 1 main idea so it’s readable in 3 seconds on a phone.',
          ],
          prerequisites: [
            'Canva or Figma (`1080×1350` frames).',
          ],
          steps: [
            {
              step: 1,
              title: 'Create 4 `1080×1350` frames side-by-side',
              description:
                'Set a 60px margin guide on every slide so headings and footers align across all 4 cards.',
            },
            {
              step: 2,
              title: 'Design Slide 1 (The Hook)',
              description:
                'Big bold headline (5–7 words max), eye-catching image or graphic, and small "Swipe ->" cue.',
            },
            {
              step: 3,
              title: 'Design Slides 2 & 3 (Value / Features)',
              description:
                'Present 1 clear benefit or tip per slide using short text, icons/visuals, and brand colors.',
            },
            {
              step: 4,
              title: 'Design Slide 4 (Call-To-Action)',
              description:
                'Include your brand logo, clear CTA button/text ("Save this post" / "Visit link in bio"), and social handle.',
            },
            {
              step: 5,
              title: 'Export or share side-by-side preview link',
              description:
                'Verify readability at phone size and submit your public link.',
            },
          ],
          recommended_resources: [
            { title: 'Canva Design School', url: 'https://www.canva.com/designschool/' },
          ],
          common_mistakes: [
            'Cramming 4 paragraphs of tiny 10pt text onto one Instagram slide.',
          ],
          submission_checklist: [
            '4 cohesive `1080×1350` slides following Project 01–02 brand colors/fonts/logo.',
            'Consistent margins, slide numbers, and readable mobile typography.',
          ],
        },
        tools: ['Canva / Figma', 'Social Media Design', 'Layout Grid'],
        deliverables: [
          'Public link to 4-slide `1080×1350` Carousel Campaign',
        ],
        evaluation_criteria: [
          { criterion: 'Visual Hierarchy & Readability', description: 'Strong hook, concise text, legible at phone size.', weight: 40 },
          { criterion: 'Brand Consistency', description: 'Colors, fonts, and logo match earlier tasks.', weight: 35 },
          { criterion: 'Grid & Spacing', description: 'Aligned margins and balanced negative space.', weight: 25 },
        ],
        allowed_submission_types: ['canva_url', 'figma_url', 'drive_url', 'text'],
        difficulty: 'Intermediate',
        estimated_hours: 4,
        due_days: 11,
      },
      {
        task_number: 4,
        title: 'Project 04: Event / Product Launch Poster (Print A4 + Digital)',
        slug: 'event-product-launch-poster-print-digital',
        short_description:
          'Design a bold promotional poster for your brand’s launch or workshop featuring clear hierarchy (Headline -> Visual -> Date/Venue -> CTA/QR).',
        description:
          'Posters test your eye for focal points! Design one high-impact A4 promotional poster (`2480×3508px` or A4 preset) that grabs attention from across a room and guides the viewer’s eye cleanly from the headline to the event details and CTA.',
        learning_objective:
          'Master focal-point hierarchy, safe print margins, high-contrast typography, and visual balance.',
        prerequisites:
          'Completed Project 03.',
        guide: {
          overview:
            'A great poster answers 4 questions in 3 seconds: What is it? Why care? When & Where? What should I do next?',
          expected_output:
            'An A4 poster design with clear 3-level type hierarchy (Hero Headline, Subheading/Visual, Date/Time/Location + QR/CTA), generous safe margins, and high contrast.',
          learning_objectives: [
            'Apply 3 clear levels of visual hierarchy (Primary, Secondary, Supporting details).',
            'Keep at least 15–20% clean breathing room so the poster never feels cramped.',
            'Include realistic details (Date, Time, Location/Link, Brand Logo).',
          ],
          prerequisites: [
            'Canva / Figma / Illustrator (A4 size).',
          ],
          steps: [
            {
              step: 1,
              title: 'Set up an A4 Canvas with safe margins',
              description:
                'Leave at least 12–15mm (or ~100px) clear margin inside the edges so print trimming never cuts text.',
            },
            {
              step: 2,
              title: 'Place 1 Hero Visual & Bold Headline',
              description:
                'Make one visual or headline the clear star of the poster (don’t let 5 graphics fight for attention!).',
            },
            {
              step: 3,
              title: 'Group Date, Time, Venue & Registration CTA cleanly',
              description:
                'Keep event details aligned in one clean info bar or card near the bottom with your brand logo and QR/URL.',
            },
            {
              step: 4,
              title: 'Check contrast & squint test',
              description:
                'Zoom out to 25% — can you immediately read the headline and spot the CTA? Fix any low-contrast text over busy photos.',
            },
            {
              step: 5,
              title: 'Share public poster link / PDF',
              description:
                'Submit your public Canva/Figma/Google Drive link.',
            },
          ],
          recommended_resources: [
            { title: 'Canva Poster Principles Guide', url: 'https://www.canva.com/learn/poster-design/' },
          ],
          common_mistakes: [
            'Putting light text directly over a bright/busy photo without a dark gradient overlay.',
          ],
          submission_checklist: [
            'A4 poster with clear headline, hero visual, date/venue, CTA, and logo.',
            'High text contrast and clean safe margins.',
          ],
        },
        tools: ['Canva / Figma / Photoshop', 'Print & Poster Design'],
        deliverables: [
          'Public link to A4 Launch/Event Poster',
        ],
        evaluation_criteria: [
          { criterion: 'Focal Point & Hierarchy', description: 'Viewer immediately sees title, visual, and key info in order.', weight: 40 },
          { criterion: 'Typography & Contrast', description: 'Text is crisp and readable over backgrounds.', weight: 35 },
          { criterion: 'Print Readiness', description: 'Safe margins and aligned info block.', weight: 25 },
        ],
        allowed_submission_types: ['canva_url', 'figma_url', 'drive_url', 'text'],
        difficulty: 'Intermediate',
        estimated_hours: 4,
        due_days: 15,
      },
      {
        task_number: 5,
        title: 'Project 05 (Capstone): Complete Brand Kit & Mockup Portfolio Deck',
        slug: 'complete-brand-kit-mockup-portfolio-deck',
        short_description:
          'Compile your Moodboard, Logo Rules, Color/Font Specs, Social Carousel, Poster, and 2 realistic Mockups into a polished 5-page Brand Kit PDF/Deck.',
        description:
          'This is how professional brand designers hand off work to clients and show it on Behance/LinkedIn! Combine all your work into one clean 5-page Brand Guidelines & Mockup presentation, adding 2 realistic mockups (like a tote bag, coffee cup, laptop screen, or phone frame using Canva/Figma Smart Mockups).',
        learning_objective:
          'Package a complete visual identity system into a client-ready Brand Book with realistic mockups.',
        prerequisites:
          'Completed Projects 01–04.',
        guide: {
          overview:
            'Seeing your logo and poster placed on real-world objects (phones, bags, packaging, or t-shirts) makes your portfolio look 10x more professional.',
          expected_output:
            'A 5–6 page Brand Book presentation (Canva/Figma/Drive PDF link): Cover -> Brand Story & Colors/Fonts -> Logo Variations & Do/Don’t Rules -> Social & Poster Showcase -> 2 Real-World Mockups.',
          learning_objectives: [
            'Write simple Logo Do & Don’t usage rules (e.g., never stretch or recolor).',
            'Present designs cleanly inside realistic product/device mockups.',
            'Create a cohesive, portfolio-ready multi-page deck.',
          ],
          prerequisites: [
            'Canva Mockups / Figma Mockup plugins.',
          ],
          steps: [
            {
              step: 1,
              title: 'Create a 5-page Presentation Deck (`1920×1080`)',
              description:
                'Page 1: Brand Cover. Page 2: Colors (HEX/RGB) & Fonts. Page 3: Logo Variations + 2 Do/Don’t examples. Page 4: Carousel + Poster showcase. Page 5: 2 Realistic Mockups.',
            },
            {
              step: 2,
              title: 'Add 2 realistic Mockups',
              description:
                'Place your logo/poster onto 2 realistic mockups (phone screen, packaging box, t-shirt, or tote bag) using Canva Mockups or a free Figma mockup plugin.',
            },
            {
              step: 3,
              title: 'Add Logo Do & Don’t examples',
              description:
                'Show 2 clear Don’ts (e.g. don’t stretch, don’t place dark logo on dark background).',
            },
            {
              step: 4,
              title: 'Review consistent page footers & typography',
              description:
                'Ensure every slide uses matching margins, page numbers, and clean alignment.',
            },
            {
              step: 5,
              title: 'Share public Deck / PDF link',
              description:
                'Test opening the link in an incognito window and submit.',
            },
          ],
          recommended_resources: [
            { title: 'Canva Smartmockups Guide', url: 'https://www.canva.com/mockups/' },
          ],
          common_mistakes: [
            'Submitting raw unorganized files instead of a clean page-by-page Brand Deck.',
          ],
          submission_checklist: [
            '5+ slide `1920×1080` Brand Kit Deck.',
            'Includes Colors, Fonts, Logo Variations + Do/Don’ts, Campaign work, and 2 Mockups.',
            'Link opens publicly without login.',
          ],
        },
        tools: ['Canva / Figma', 'Brand Guidelines', 'Mockups', 'PDF Deck'],
        deliverables: [
          'Public link to 5-page Brand Kit & Mockup Deck (PDF/Canva/Figma)',
        ],
        evaluation_criteria: [
          { criterion: 'Completeness & Structure', description: 'Includes story, colors, typography, logos, campaign pieces, and mockups.', weight: 35 },
          { criterion: 'Mockup Realism & Polish', description: 'Designs fit mockups naturally with clean lighting/proportions.', weight: 35 },
          { criterion: 'Deck Design Quality', description: 'Consistent, portfolio-ready presentation.', weight: 30 },
        ],
        allowed_submission_types: ['canva_url', 'figma_url', 'drive_url', 'text'],
        difficulty: 'Advanced',
        estimated_hours: 6,
        due_days: 20,
      },
    ],
  },

  {
    slug: 'mobile-app-development',
    name: 'Mobile App Development',
    short_description:
      'Build real cross-platform apps with Flutter or React Native: Digital Visiting Card, Multi-Screen Habit UI, Interactive Quiz/Counter, Live Quotes/Recipe API, and Offline Notes.',
    description:
      'Build real Android & iOS mobile apps step-by-step using Flutter or React Native (Expo)! Start with a 2-hour Profile Card screen, add multi-screen navigation, manage interactive state, fetch live data from a free API, and save offline notes directly on the phone.',
    level: 'Intermediate',
    duration_weeks: 6,
    icon: 'smartphone',
    color: 'teal',
    display_order: 12,
    skills: ['Flutter / React Native UI', 'Navigation & State Management', 'REST APIs & Offline Storage'],
    tasks: [
      {
        task_number: 1,
        title: 'Project 01: Digital Visiting Card / Profile Screen (Quick Win)',
        slug: 'digital-visiting-card-profile-screen',
        short_description:
          'Build your first clean mobile screen in Flutter or React Native (Expo) showing your avatar, name, role, bio, skill chips, and interactive contact buttons.',
        description:
          'Get your first mobile UI running on your own phone or browser preview in under 2 hours! Use Flutter (`dartpad.dev` / emulator) or React Native (`Expo Go` / Snack) to build a polished Developer Profile Card with clean spacing, rounded cards, icons, and a "Say Hi" alert/toast.',
        learning_objective:
          'Master core mobile layout widgets (`Column`/`Row` or `View`/`Text`), safe areas (`SafeArea`), padding, and button tap feedback.',
        prerequisites:
          'Flutter SDK (or DartPad.dev) OR React Native Expo (expo.dev / snack.expo.dev).',
        guide: {
          overview:
            'Using Expo Snack (`snack.expo.dev`) or Flutter (`dartpad.dev`), you can even preview and share your mobile screen directly in a browser without heavy Android Studio setup!',
          expected_output:
            'A clean mobile profile screen inside `SafeArea`, displaying circular avatar, name, skill badges, contact rows (Email/GitHub), and a tappable CTA button showing a confirmation dialog/snackbar.',
          learning_objectives: [
            'Use `SafeArea` so content never hides under the phone notch or status bar.',
            'Align cards cleanly with `Row`, `Column`, `Spacer`, and rounded borders.',
            'Handle tap events with a clean alert or snackbar.',
          ],
          prerequisites: [
            'Flutter or React Native (Expo Go app on your phone makes testing super fun!).',
          ],
          steps: [
            {
              step: 1,
              title: 'Create starter project (Flutter or Expo)',
              description:
                'Run `npx create-expo-app profile-card` (or `flutter create profile_card`, or start on `snack.expo.dev`).',
            },
            {
              step: 2,
              title: 'Wrap screen in `SafeArea` + ScrollView',
              description:
                'Ensure content scrolls smoothly on smaller phones without "RenderFlex overflow" errors.',
            },
            {
              step: 3,
              title: 'Build Avatar, Bio & Skill Chips',
              description:
                'Add a circular profile image, bold name, muted subtitle, and wrapped skill pill badges.',
            },
            {
              step: 4,
              title: 'Add Contact Info Card & Tappable Button',
              description:
                'Add Email/Phone/GitHub rows with icons and a button that shows an `Alert` or `SnackBar` on tap.',
            },
            {
              step: 5,
              title: 'Screenshot on phone/emulator & push to GitHub',
              description:
                'Add a phone screenshot to `README.md` and submit GitHub (or Expo Snack) link.',
            },
          ],
          recommended_resources: [
            { title: 'Expo React Native Tutorial', url: 'https://docs.expo.dev/tutorial/introduction/' },
            { title: 'Flutter Layout Basics', url: 'https://docs.flutter.dev/ui/layout' },
          ],
          common_mistakes: [
            'Forgetting `SafeArea` or `ScrollView`, causing text to clip under the top notch or overflow on small screens.',
          ],
          submission_checklist: [
            'Uses `SafeArea` and scrollable layout.',
            'Button tap triggers clear visual feedback.',
            'GitHub repo / Expo Snack includes a phone/simulator screenshot.',
          ],
        },
        tools: ['Flutter / React Native (Expo)', 'GitHub'],
        deliverables: [
          'GitHub repo (or Expo Snack link)',
          'Mobile screenshot in `README.md`',
        ],
        evaluation_criteria: [
          { criterion: 'Mobile Layout & Polish', description: 'Clean `SafeArea`, spacing, typography, and zero overflow.', weight: 45 },
          { criterion: 'Interactivity', description: 'Buttons respond cleanly on tap.', weight: 30 },
          { criterion: 'Documentation', description: 'Includes screenshot & run instructions.', weight: 25 },
        ],
        allowed_submission_types: ['github_url', 'live_url', 'text'],
        difficulty: 'Beginner',
        estimated_hours: 2,
        due_days: 3,
      },
      {
        task_number: 2,
        title: 'Project 02: Multi-Screen Habit Tracker UI & Navigation',
        slug: 'multi-screen-habit-tracker-navigation',
        short_description:
          'Build a 3-tab mobile Habit Tracker (Today, Add Habit, Progress) with smooth tab/stack navigation and clean progress cards.',
        description:
          'Real mobile apps have multiple screens! Build a 3-screen Habit or Water Tracker using Bottom Tabs + Stack navigation (Expo Router / React Navigation or Flutter `Navigator` / `BottomNavigationBar`) and pass data smoothly between screens.',
        learning_objective:
          'Implement mobile Bottom Tab + Detail Screen navigation and pass route parameters cleanly.',
        prerequisites:
          'Completed Project 01.',
        guide: {
          overview:
            'Navigation feels very different on mobile than on the web — bottom tabs keep primary views one thumb-tap away.',
          expected_output:
            'A 3-tab app (`Today`, `Explore/Add`, `Stats`) plus a Habit Detail screen when tapping any card, with clean Back navigation.',
          learning_objectives: [
            'Configure Bottom Tab Navigation with clean icons and active highlight.',
            'Push a Detail Screen (`Navigator.push` or Expo Router `/habit/[id]`) with parameters.',
            'Keep consistent header and card styling across all screens.',
          ],
          prerequisites: [
            'Expo Router / React Navigation OR Flutter Material 3.',
          ],
          steps: [
            {
              step: 1,
              title: 'Set up Bottom Tab Navigation',
              description:
                'Create 3 tabs: `Today` (habit checklist), `Add` (new habit form), and `Progress` (weekly summary).',
            },
            {
              step: 2,
              title: 'Build Habit Cards with Progress Bars',
              description:
                'Show habit name, streak count (`5 days`), and a clean horizontal progress indicator.',
            },
            {
              step: 3,
              title: 'Add a Habit Detail screen',
              description:
                'Tapping any habit card navigates to a Detail screen showing that habit’s title, goal, and a Back button.',
            },
            {
              step: 4,
              title: 'Keep consistent theme colors',
              description:
                'Define central theme colors (`primary`, `surface`, `text`) instead of repeating hex codes in every screen.',
            },
            {
              step: 5,
              title: 'Push to GitHub with screenshots of all screens',
              description:
                'Include 3–4 screen screenshots in `README.md`.',
            },
          ],
          recommended_resources: [
            { title: 'Expo Router Docs', url: 'https://docs.expo.dev/router/introduction/' },
            { title: 'Flutter Navigation Cookbook', url: 'https://docs.flutter.dev/cookbook/navigation/navigation-basics' },
          ],
          common_mistakes: [
            'Duplicating navigation bars manually on every screen instead of using the router/tab shell.',
          ],
          submission_checklist: [
            '3 bottom tabs + 1 detail screen navigate smoothly.',
            'Passes habit data cleanly to the detail screen.',
            'Screenshots of all screens included in README.',
          ],
        },
        tools: ['Flutter / React Native (Expo)', 'Mobile Navigation', 'GitHub'],
        deliverables: [
          'Multi-screen mobile app repo',
          'Screenshots of all tabs & detail screen in README',
        ],
        evaluation_criteria: [
          { criterion: 'Navigation Architecture', description: 'Clean tabs + stack detail routing with parameters.', weight: 40 },
          { criterion: 'UI Consistency', description: 'Cohesive theme, cards, and progress indicators.', weight: 35 },
          { criterion: 'Documentation', description: 'Multi-screen screenshots in README.', weight: 25 },
        ],
        allowed_submission_types: ['github_url', 'live_url', 'text'],
        difficulty: 'Beginner',
        estimated_hours: 4,
        due_days: 7,
      },
      {
        task_number: 3,
        title: 'Project 03: Interactive Quiz / Habit State App',
        slug: 'interactive-quiz-habit-state-app',
        short_description:
          'Make your mobile app interactive with clean state management: toggle habits or take a timed 5-question quiz with live score, streaks, and reset.',
        description:
          'Connect user taps to live state updates! Either upgrade your Habit Tracker so tapping habits updates your daily completion % and streak counter live — OR build an interactive 5-question Quiz App with progress bar, instant Right/Wrong feedback, and Final Score screen.',
        learning_objective:
          'Manage shared reactive mobile state cleanly (`useState`/Context/Zustand in RN or `Provider`/`Riverpod`/`ChangeNotifier` in Flutter).',
        prerequisites:
          'Completed Project 02.',
        guide: {
          overview:
            'State management makes sure that updating an item on Screen A immediately updates the summary counter on Screen B!',
          expected_output:
            'Tapping "Complete" or answering quiz questions updates progress bars and score counters instantly across screens without glitches.',
          learning_objectives: [
            'Lift state cleanly into a shared store (`Context`/`Zustand` or `Provider`/`Riverpod`).',
            'Show instant visual feedback on tap (checkmark animation/color change).',
            'Handle empty states and reset/retry flows cleanly.',
          ],
          prerequisites: [
            'React Context / Zustand OR Flutter Provider / Riverpod.',
          ],
          steps: [
            {
              step: 1,
              title: 'Create a shared State Store',
              description:
                'Separate state logic from UI widgets (e.g., `HabitProvider` / `useHabitStore` with `addHabit`, `toggleToday`, `deleteHabit`).',
            },
            {
              step: 2,
              title: 'Connect `Today` & `Progress` screens to the same store',
              description:
                'When a user adds or checks off a habit on one tab, verify the `Progress` tab percentage updates automatically.',
            },
            {
              step: 3,
              title: 'Add form validation on Add screen',
              description:
                'Show a clear inline error if the user tries submitting an empty habit title.',
            },
            {
              step: 4,
              title: 'Write 2–3 state unit tests (optional bonus) & test flows',
              description:
                'Test adding, toggling, completing 100%, and deleting items.',
            },
            {
              step: 5,
              title: 'Push to GitHub with before/after screenshots',
              description:
                'Update `README.md` showing live score/progress updates.',
            },
          ],
          recommended_resources: [
            { title: 'Flutter State Management Intro', url: 'https://docs.flutter.dev/data-and-backend/state-mgmt/intro' },
          ],
          common_mistakes: [
            'Mutating state objects directly so the mobile screen fails to re-render.',
          ],
          submission_checklist: [
            'Shared state updates reflect immediately across screens.',
            'Form validation & empty state handled nicely.',
            'README shows interactive screenshots.',
          ],
        },
        tools: ['Flutter / React Native', 'Provider / Zustand / Context', 'GitHub'],
        deliverables: [
          'State-managed mobile app repo',
          'Screenshots showing live state updates in README',
        ],
        evaluation_criteria: [
          { criterion: 'State Architecture', description: 'Clean separation of state store from UI components.', weight: 40 },
          { criterion: 'Interactivity & Feedback', description: 'Live counters, validation, and empty states work cleanly.', weight: 35 },
          { criterion: 'Documentation', description: 'Clear README with screenshots.', weight: 25 },
        ],
        allowed_submission_types: ['github_url', 'live_url', 'text'],
        difficulty: 'Intermediate',
        estimated_hours: 5,
        due_days: 12,
      },
      {
        task_number: 4,
        title: 'Project 04: Live Quotes / Recipe Explorer (REST API + Pull-to-Refresh)',
        slug: 'live-quotes-recipe-explorer-rest-api',
        short_description:
          'Fetch real data from a free public API (`DummyJSON Recipes` or `Open-Meteo` / `Quotes`) with loading spinners, search filter, pull-to-refresh, and Retry on error.',
        description:
          'Almost every mobile app loads live data over the internet! Connect your mobile app to a free public REST API (such as DummyJSON Recipes/Products or Open-Meteo), render a smooth scrolling list (`FlatList` / `ListView.builder`), add pull-to-refresh, and show a friendly Retry button if offline.',
        learning_objective:
          'Fetch async JSON APIs on mobile with smooth list performance, loading skeletons, pull-to-refresh, and network error recovery.',
        prerequisites:
          'Completed Project 03.',
        guide: {
          overview:
            'Mobile users often ride elevators or lose signal. Handling Loading, Empty, and Retry Error states gracefully makes an app feel truly native.',
          expected_output:
            'A scrolling Recipe/Product/News feed app loading live items, supporting search + detail screen + pull-to-refresh + clean offline retry screen.',
          learning_objectives: [
            'Use `FlatList` (React Native) or `ListView.builder` (Flutter) for smooth scrolling.',
            'Implement Pull-to-Refresh (`RefreshControl` / `RefreshIndicator`).',
            'Show clear Loading spinner and Error + Retry button when offline.',
          ],
          prerequisites: [
            'Free public API (e.g., `https://dummyjson.com/recipes` — zero API key required!).',
          ],
          steps: [
            {
              step: 1,
              title: 'Create an `api.ts` / `api_service.dart` helper',
              description:
                'Fetch `https://dummyjson.com/recipes` (or `/products`) inside `try/catch` and parse typed items.',
            },
            {
              step: 2,
              title: 'Render items with `FlatList` / `ListView.builder`',
              description:
                'Show recipe thumbnail, title, prep time, and rating in clean cards; tap any card to open a Recipe Detail screen.',
            },
            {
              step: 3,
              title: 'Add Search bar & Pull-to-Refresh',
              description:
                'Filter items smoothly and let users pull down to re-fetch fresh data.',
            },
            {
              step: 4,
              title: 'Test Offline / Error Retry state',
              description:
                'Turn off Wi-Fi/Airplane mode briefly to verify your app shows `"Could not load recipes"` + a working `"Retry"` button instead of a blank white screen!',
            },
            {
              step: 5,
              title: 'Push with feed, detail & error screenshots',
              description:
                'Document the API and screenshots in `README.md`.',
            },
          ],
          recommended_resources: [
            { title: 'DummyJSON Free Public Recipes API', url: 'https://dummyjson.com/docs/recipes' },
            { title: 'Flutter Fetch Data Cookbook', url: 'https://docs.flutter.dev/cookbook/networking/fetch-data' },
          ],
          common_mistakes: [
            'Using a plain `ScrollView` + `.map()` for 100 items instead of `FlatList` / `ListView.builder`.',
            'Showing an infinite spinner when the internet is disconnected.',
          ],
          submission_checklist: [
            'Loads live API data into `FlatList` / `ListView.builder`.',
            'Supports search, item detail screen, and pull-to-refresh.',
            'Graceful error screen with working Retry button.',
          ],
        },
        tools: ['Flutter / React Native', 'REST API', 'DummyJSON', 'GitHub'],
        deliverables: [
          'Live API mobile app repository',
          'Screenshots of Feed, Detail, and Offline Retry state',
        ],
        evaluation_criteria: [
          { criterion: 'API & List Performance', description: 'Clean async fetch and `FlatList`/`ListView.builder`.', weight: 40 },
          { criterion: 'Loading & Error UX', description: 'Pull-to-refresh, loading indicator, and offline Retry button.', weight: 35 },
          { criterion: 'UI & Docs', description: 'Clean detail view and README screenshots.', weight: 25 },
        ],
        allowed_submission_types: ['github_url', 'live_url', 'text'],
        difficulty: 'Intermediate',
        estimated_hours: 6,
        due_days: 18,
      },
      {
        task_number: 5,
        title: 'Project 05 (Capstone): Offline-First Pocket Notes / Expense Mobile App',
        slug: 'offline-first-pocket-notes-expense-mobile-app',
        short_description:
          'Build a complete Offline-First mobile Notes or Expense app using SQLite / `AsyncStorage` / `SharedPreferences` so all user data persists locally on the device.',
        description:
          'Finish your Mobile App track by shipping a truly useful app you can keep on your own phone! Build a Pocket Notes or Expense Tracker app with categories, search, edit/delete, dark/light theme toggle, and full local device persistence (`SQLite`, `Hive`, or `AsyncStorage`/`SharedPreferences`).',
        learning_objective:
          'Build a complete offline-capable mobile application with local CRUD persistence, search, and polished UX.',
        prerequisites:
          'Completed Projects 01–04.',
        guide: {
          overview:
            'Local storage means your app opens instantly even on an airplane or weak college Wi-Fi, with zero lost user data.',
          expected_output:
            'A complete mobile app where creating, editing, searching, and deleting notes/expenses persists after completely closing and reopening the app.',
          learning_objectives: [
            'Read/write structured data locally (`expo-sqlite` / `AsyncStorage` or `sqflite` / `shared_preferences`).',
            'Support Create, Read, Search/Filter, Edit, Delete cleanly.',
            'Polish app icon, empty states, and confirmation dialog before deleting.',
          ],
          prerequisites: [
            'Expo SQLite / AsyncStorage OR Flutter `sqflite` / `shared_preferences`.',
          ],
          steps: [
            {
              step: 1,
              title: 'Create local storage service (`storage.ts` / `db_helper.dart`)',
              description:
                'Implement `getAll()`, `insert()`, `update()`, and `remove()` cleanly against local device storage.',
            },
            {
              step: 2,
              title: 'Build Main List + Search + Category Filter',
              description:
                'Show clean cards, category badges (`Work`, `Study`, `Personal`), and live keyword search.',
            },
            {
              step: 3,
              title: 'Add Create/Edit Modal & Delete Confirmation',
              description:
                'Validate non-empty fields and ask `"Delete this item?"` before removing.',
            },
            {
              step: 4,
              title: 'Verify cold-restart persistence',
              description:
                'Add 3 items, force-close Expo Go / emulator completely, reopen, and confirm all 3 items reload cleanly.',
            },
            {
              step: 5,
              title: 'Polish README & share repo/demo',
              description:
                'Add feature list, local storage explanation, and 4 app screenshots (or short screen recording GIF) to `README.md`.',
            },
          ],
          recommended_resources: [
            { title: 'Flutter Persist Data with SQLite', url: 'https://docs.flutter.dev/cookbook/persistence/sqlite' },
            { title: 'Expo AsyncStorage & SQLite Docs', url: 'https://docs.expo.dev/versions/latest/sdk/sqlite/' },
          ],
          common_mistakes: [
            'Storing items only in React/Flutter memory so closing the app wipes everything.',
          ],
          submission_checklist: [
            'Full CRUD + search/filter works cleanly.',
            'Data persists across full app close & reopen.',
            'README includes screenshots/GIF and run guide.',
          ],
        },
        tools: ['Flutter / React Native', 'SQLite / AsyncStorage', 'GitHub'],
        deliverables: [
          'Complete offline-first mobile app repository',
          'README with feature screenshots & setup instructions',
        ],
        evaluation_criteria: [
          { criterion: 'Local Persistence & CRUD', description: 'Reliable create, edit, delete, and restart persistence.', weight: 40 },
          { criterion: 'UX & Polish', description: 'Search, filters, delete confirmation, and empty states.', weight: 35 },
          { criterion: 'Code & Docs', description: 'Clean storage abstraction and portfolio README.', weight: 25 },
        ],
        allowed_submission_types: ['github_url', 'live_url', 'text'],
        difficulty: 'Advanced',
        estimated_hours: 8,
        due_days: 26,
      },
    ],
  },

  {
    slug: 'forward-deployed-engineer',
    name: 'Forward Deployed Engineer',
    short_description:
      'Practice customer-facing engineering: write a Client Problem Plan, build a 1-day Prototype UI, connect two apps via Webhook, clean messy client CSV data, and ship a Handoff Kit.',
    description:
      'Forward Deployed Engineers turn messy real-world customer problems into working software fast! Across 5 practical tasks, you will scope a client brief, build a clickable 1-day demo, automate a live Webhook integration, reconcile messy client spreadsheets, and deliver a clean client handover guide.',
    level: 'Advanced',
    duration_weeks: 4,
    icon: 'terminal',
    color: 'emerald',
    display_order: 15,
    skills: ['Rapid Prototyping', 'API & Webhook Integrations', 'SQL/Python Data Cleanup & Client Handoff'],
    tasks: [
      {
        task_number: 1,
        title: 'Project 01: Client Problem Discovery & 1-Page Solution Plan (Quick Win)',
        slug: 'client-problem-discovery-solution-plan',
        short_description:
          'Turn a messy real-world client scenario (like a clinic automating appointment reminders or a D2C brand tracking order delays) into a crisp 1-page Solution Plan & Flow Diagram.',
        description:
          'Before writing code for a customer, a Forward Deployed Engineer clarifies what actually solves their business pain! Pick one realistic client scenario, write a clear 1-page Technical Brief (Problem, Success Metrics, Simple System Diagram, 1-Week Build Plan, and Open Questions), and push it cleanly.',
        learning_objective:
          'Translate ambiguous non-technical client needs into concrete technical requirements and system diagrams.',
        prerequisites:
          'GitHub + Excalidraw (excalidraw.com) or Markdown.',
        guide: {
          overview:
            'Clients say *"Our team wastes 2 hours a day copying leads from forms into spreadsheets and messaging customers."* Your job is to turn that into a clear buildable plan in under 2 hours.',
          expected_output:
            'A GitHub repo with `SOLUTION_PLAN.md` + a clean Architecture Diagram showing Data Sources -> Integration Script/API -> Dashboard/Alerts -> Success KPIs.',
          learning_objectives: [
            'Define measurable business goals (e.g., "Reduce manual lead follow-up from 2 hours to <2 minutes").',
            'Draw a simple, client-friendly system flow diagram.',
            'List 5 smart discovery questions you would ask the client on Day 1.',
          ],
          prerequisites: [
            'Excalidraw + Markdown.',
          ],
          steps: [
            {
              step: 1,
              title: 'Pick one realistic client scenario',
              description:
                'Choose one: (A) Clinic Appointment Reminder & No-Show Tracker, (B) E-Commerce Delayed Order Alerter, or (C) College Placement Lead Intake System.',
            },
            {
              step: 2,
              title: 'Write Problem & Measurable Success Goal',
              description:
                'Summarize current manual pain, who uses the tool, and 2 clear numbers showing success.',
            },
            {
              step: 3,
              title: 'Draw a Simple Architecture Diagram',
              description:
                'Use Excalidraw/Mermaid to map `Form/CSV Input -> Python/Node Service -> Database -> Slack/Email Alert & Dashboard`.',
            },
            {
              step: 4,
              title: 'Break into 3-day prototype milestones + 5 client questions',
              description:
                'List edge cases (e.g., missing phone numbers, duplicate submissions) and 5 questions for the client.',
            },
            {
              step: 5,
              title: 'Publish cleanly to GitHub',
              description:
                'Commit `README.md` + diagram image and submit.',
            },
          ],
          recommended_resources: [
            { title: 'Excalidraw Diagramming', url: 'https://excalidraw.com/' },
          ],
          common_mistakes: [
            'Over-engineering a giant microservices diagram instead of the simplest reliable system that solves the client problem this week.',
          ],
          submission_checklist: [
            'Clear client scenario, measurable goal, and 5 discovery questions.',
            'Simple visual architecture diagram embedded in README.',
          ],
        },
        tools: ['Systems Design', 'Excalidraw', 'Markdown', 'GitHub'],
        deliverables: [
          'GitHub repo with `README.md` / `SOLUTION_PLAN.md`',
          'Embedded Architecture Diagram',
        ],
        evaluation_criteria: [
          { criterion: 'Problem Clarity', description: 'Sharply defines client pain, scope, and measurable KPIs.', weight: 40 },
          { criterion: 'Architecture Simplicity', description: 'Practical, easy-to-understand system diagram.', weight: 35 },
          { criterion: 'Client Thinking', description: 'Thoughtful discovery questions and edge cases.', weight: 25 },
        ],
        allowed_submission_types: ['github_url', 'text'],
        difficulty: 'Beginner',
        estimated_hours: 2,
        due_days: 3,
      },
      {
        task_number: 2,
        title: 'Project 02: Rapid 1-Day Customer Prototype (Interactive Demo UI)',
        slug: 'rapid-1-day-customer-prototype-demo-ui',
        short_description:
          'Build a fast, working web prototype (React/Next.js or Streamlit) with realistic sample client data so stakeholders can click through the workflow immediately.',
        description:
          'Clients understand what they can click! Based on your Project 01 scenario, rapidly build an interactive web dashboard/intake prototype pre-loaded with 10 realistic sample records, search/status filters, and a quick action button (e.g., "Mark Contacted" or "Flag Delayed Order").',
        learning_objective:
          'Ship a convincing interactive proof-of-concept quickly using realistic domain data.',
        prerequisites:
          'Completed Project 01.',
        guide: {
          overview:
            'A working prototype in 24 hours builds huge client trust and catches wrong assumptions before backend work begins.',
          expected_output:
            'A live deployed prototype URL (Vercel or Streamlit Cloud) with realistic sample rows, filter tabs (`All / Needs Action / Resolved`), and working interactive actions.',
          learning_objectives: [
            'Populate UI with realistic domain records (never "Test 1, Test 2").',
            'Implement instant search, status badges, and interactive state changes.',
            'Deploy a live clickable preview link for stakeholders.',
          ],
          prerequisites: [
            'React/Next.js + Vercel OR Python + Streamlit Cloud.',
          ],
          steps: [
            {
              step: 1,
              title: 'Create realistic sample JSON/CSV data',
              description:
                'Include 10–12 realistic records matching your Project 01 scenario (names, dates, statuses, priority).',
            },
            {
              step: 2,
              title: 'Build KPI summary cards + interactive table',
              description:
                'Show 3 summary numbers at the top (`Total`, `Pending Action`, `Completed`) and a clean searchable table below.',
            },
            {
              step: 3,
              title: 'Add 2 real workflow buttons',
              description:
                'Let the user add a new record via a clean form AND click a button to update status (`Pending -> Resolved`) with live KPI updates.',
            },
            {
              step: 4,
              title: 'Deploy live on Vercel or Streamlit Cloud',
              description:
                'Publish a shareable demo link so anyone can test without installing code.',
            },
            {
              step: 5,
              title: 'Update GitHub README with live demo link & screenshots',
              description:
                'Submit both live URL and GitHub repo.',
            },
          ],
          recommended_resources: [
            { title: 'Vercel Quick Deploy', url: 'https://vercel.com/docs' },
            { title: 'Streamlit Docs', url: 'https://docs.streamlit.io/' },
          ],
          common_mistakes: [
            'Using fake "User 1 / Foo / Bar" placeholder data that fails to excite the client.',
          ],
          submission_checklist: [
            'Live clickable demo URL works in browser.',
            'Realistic sample data + interactive search, filter, and status updates.',
          ],
        },
        tools: ['React / Next.js or Streamlit', 'Tailwind CSS', 'Vercel', 'GitHub'],
        deliverables: [
          'Live deployed Prototype URL',
          'GitHub repo with sample dataset & screenshots',
        ],
        evaluation_criteria: [
          { criterion: 'Interactive Utility', description: 'Filters, actions, and KPI counters respond smoothly.', weight: 40 },
          { criterion: 'Domain Realism', description: 'Looks and feels tailored to the client scenario.', weight: 35 },
          { criterion: 'Live Demo & Docs', description: 'Live link works cleanly with clear README.', weight: 25 },
        ],
        allowed_submission_types: ['live_url', 'github_url', 'text'],
        difficulty: 'Beginner',
        estimated_hours: 4,
        due_days: 7,
      },
      {
        task_number: 3,
        title: 'Project 03: Live Webhook & Two-App Integration',
        slug: 'live-webhook-two-app-integration',
        short_description:
          'Connect your app to an external service using webhooks/APIs: when a new request arrives, validate it, handle retries, and forward a formatted alert to Discord/Slack/Webhook.site.',
        description:
          'Forward Deployed Engineers stitch existing systems together! Build a small Express/FastAPI integration service that receives a JSON webhook event (e.g., new order or urgent support ticket), validates fields, prevents duplicate alerts using an `event_id` check, and posts a neat formatted notification to Discord/Slack or a free `webhook.site` test endpoint.',
        learning_objective:
          'Build resilient API integrations with payload validation, duplicate prevention, and error retries.',
        prerequisites:
          'Completed Project 02.',
        guide: {
          overview:
            'Real integrations fail when networks hiccup or webhooks fire twice. Handling validation, retries, and duplicate events separates pro engineers from hobby scripts.',
          expected_output:
            'An API endpoint `POST /webhook/intake` that validates incoming JSON, ignores duplicate `event_id`s (`200 Duplicate ignored`), forwards a clean alert to a configured Webhook URL, and logs failures cleanly.',
          learning_objectives: [
            'Parse and validate webhook JSON payloads cleanly.',
            'Prevent duplicate processing by tracking seen `event_id` values.',
            'Retry failed outbound requests safely (up to 3 attempts) without crashing.',
          ],
          prerequisites: [
            'Node.js or Python + free test URL from `webhook.site` (or Discord test channel).',
          ],
          steps: [
            {
              step: 1,
              title: 'Get a free Webhook receiver URL',
              description:
                'Open `webhook.site` (or a private Discord server webhook) and put the URL in `.env` as `TARGET_WEBHOOK_URL`.',
            },
            {
              step: 2,
              title: 'Create `POST /webhook/intake`',
              description:
                'Require `event_id`, `customer_name`, `priority`, and `message`; return `400` if missing.',
            },
            {
              step: 3,
              title: 'Add Duplicate Protection (`idempotency`)',
              description:
                'Keep a set/DB table of processed `event_id`s so sending the exact same event twice doesn’t spam the client twice.',
            },
            {
              step: 4,
              title: 'Forward formatted alert with retry helper',
              description:
                'Send a clean summary message to `TARGET_WEBHOOK_URL`; if the call fails temporarily, retry up to 2–3 times with a short delay.',
            },
            {
              step: 5,
              title: 'Test & screenshot webhook delivery',
              description:
                'Trigger 1 normal event + 1 duplicate event, screenshot `webhook.site` receiving the message, and push to GitHub.',
            },
          ],
          recommended_resources: [
            { title: 'Webhook.site (Free Webhook Tester)', url: 'https://webhook.site/' },
          ],
          common_mistakes: [
            'Hardcoding Discord/Slack webhook URLs in GitHub instead of `.env`.',
          ],
          submission_checklist: [
            'Validates payload, blocks duplicates, and forwards formatted message.',
            '`.env.example` included; real webhook URL NOT committed.',
            'Screenshots show delivered alert + duplicate handling.',
          ],
        },
        tools: ['Python / Node.js', 'REST APIs', 'Webhooks', 'GitHub'],
        deliverables: [
          'Webhook integration service repo',
          'Delivery & duplicate-protection screenshots in README',
        ],
        evaluation_criteria: [
          { criterion: 'Integration Reliability', description: 'Validates input, deduplicates events, and retries gracefully.', weight: 45 },
          { criterion: 'Security & Config', description: 'Uses `.env` cleanly without committing secret URLs.', weight: 30 },
          { criterion: 'Documentation', description: 'Clear curl test instructions and screenshots.', weight: 25 },
        ],
        allowed_submission_types: ['github_url', 'text'],
        difficulty: 'Intermediate',
        estimated_hours: 5,
        due_days: 11,
      },
      {
        task_number: 4,
        title: 'Project 04: Messy Client CSV Cleanup & Audit Pipeline',
        slug: 'messy-client-csv-cleanup-audit-pipeline',
        short_description:
          'Write a Python/SQL script that ingests a messy client spreadsheet, fixes broken phone/date formats, separates bad rows into an `errors.csv`, and prints a clean audit summary.',
        description:
          'Enterprise customers ALWAYS send messy spreadsheets! Build a reliable data-ingestion script that validates an incoming client CSV, cleans valid rows into a clean output/SQLite database, isolates broken rows into `rejected_rows.csv` with clear error reasons, and prints an automatic Audit Report.',
        learning_objective:
          'Build fault-tolerant data ingestion pipelines that never silently corrupt customer records.',
        prerequisites:
          'Completed Project 03.',
        guide: {
          overview:
            'Never let 3 bad rows in a 1,000-row spreadsheet crash an entire customer import — isolate the 3 bad rows with clear reasons and import the 997 good rows cleanly!',
          expected_output:
            'Running `python ingest.py client_export.csv` outputs: `clean_records.csv` (or SQLite DB), `rejected_rows.csv` (with `error_reason` column), and `audit_summary.txt` (`Processed: 50 | Clean: 44 | Rejected: 6`).',
          learning_objectives: [
            'Validate emails, phone numbers, dates, and positive amounts row-by-row.',
            'Deduplicate records by unique ID/email.',
            'Generate an audit trail explaining every rejected row.',
          ],
          prerequisites: [
            'Python 3 + `pandas` (or standard `csv` + `sqlite3`).',
          ],
          steps: [
            {
              step: 1,
              title: 'Create a 40–50 row messy `client_export.csv`',
              description:
                'Include valid rows plus 6 intentional problems: missing email, negative amount, invalid date, duplicate ID, extra spaces.',
            },
            {
              step: 2,
              title: 'Write row validation & normalization rules',
              description:
                'Strip whitespace, normalize phone/email casing, validate required fields, and collect exact `error_reason` strings for bad rows.',
            },
            {
              step: 3,
              title: 'Save clean rows (CSV + SQLite) and `rejected_rows.csv`',
              description:
                'Write good rows to `clean_records.csv` (and optionally `client_data.db`) and bad rows to `rejected_rows.csv`.',
            },
            {
              step: 4,
              title: 'Print & save `audit_summary.txt`',
              description:
                'Output total rows, clean count, duplicate count, and breakdown of rejection reasons.',
            },
            {
              step: 5,
              title: 'Push script, sample CSV & outputs',
              description:
                'Document how the client can fix rejected rows and re-run safely.',
            },
          ],
          recommended_resources: [
            { title: 'Python CSV & SQLite Docs', url: 'https://docs.python.org/3/library/sqlite3.html' },
          ],
          common_mistakes: [
            'Silently dropping bad rows without telling the client WHICH rows failed and WHY.',
          ],
          submission_checklist: [
            'Clean rows + rejected rows with reasons + audit summary all generated.',
            'Sample messy CSV included so reviewers can run it immediately.',
          ],
        },
        tools: ['Python', 'Pandas / SQL', 'Data Validation', 'GitHub'],
        deliverables: [
          'Ingestion script + sample `client_export.csv`',
          '`rejected_rows.csv` + `audit_summary.txt` examples in README',
        ],
        evaluation_criteria: [
          { criterion: 'Validation & Isolation', description: 'Separates good and bad rows accurately with clear error reasons.', weight: 45 },
          { criterion: 'Idempotency / Deduplication', description: 'Handles duplicates cleanly.', weight: 30 },
          { criterion: 'Documentation', description: 'Clear README with sample output.', weight: 25 },
        ],
        allowed_submission_types: ['github_url', 'text'],
        difficulty: 'Intermediate',
        estimated_hours: 5,
        due_days: 15,
      },
      {
        task_number: 5,
        title: 'Project 05 (Capstone): Customer Solution Package & Operator Handover Kit',
        slug: 'customer-solution-package-operator-handover-kit',
        short_description:
          'Bundle your prototype UI, webhook/data pipeline, 1-command setup, troubleshooting runbook, and a crisp client demo guide into a turnkey delivery package.',
        description:
          'When a Forward Deployed Engineer finishes an engagement, the customer’s team must be able to run and troubleshoot it smoothly! Combine your Prototype + Integration/Pipeline into one clean GitHub package with `.env.example`, a Client User Guide ("How to operate & what to do if an error happens"), and a concise Demo Walkthrough.',
        learning_objective:
          'Deliver an end-to-end customer solution with clear operator runbooks, troubleshooting guides, and executive communication.',
        prerequisites:
          'Completed Projects 01–04.',
        guide: {
          overview:
            'Technical brilliance doesn’t stick unless the customer can operate it without you. Clear handover docs & demos are the superpower of Forward Deployed Engineers.',
          expected_output:
            'A complete repo + live demo URL containing: working solution, `OPERATOR_RUNBOOK.md` ("Daily Checklist + Common Errors & Fixes"), and a 5-step Demo Walkthrough (with screenshots or short Loom/video link).',
          learning_objectives: [
            'Package scripts/UI cleanly with a single clear README.',
            'Write a non-technical Operator Guide ("How to check if it’s healthy, how to re-run failed CSVs").',
            'Present business impact clearly alongside technical proof.',
          ],
          prerequisites: [
            'Your Projects 02–04 repositories/files.',
          ],
          steps: [
            {
              step: 1,
              title: 'Unify your solution in one clean repository',
              description:
                'Organize `frontend/` (or `dashboard/`), `integration/` (webhook + CSV pipeline), `sample_data/`, and `.env.example`.',
            },
            {
              step: 2,
              title: 'Write `OPERATOR_RUNBOOK.md`',
              description:
                'Cover: (1) 3-step startup, (2) Daily operations, (3) 4 common failures & exact fixes ("Webhook timeout -> check URL", "Rejected CSV -> fix email column").',
            },
            {
              step: 3,
              title: 'Verify live demo or local 1-command run',
              description:
                'Test following your own instructions from scratch in a fresh folder to prove nothing is missing.',
            },
            {
              step: 4,
              title: 'Write a 2-minute Executive Demo Script (or short Loom)',
              description:
                'Show Problem -> Live Dashboard -> Webhook Alert -> Clean Audit Report with clear screenshots (and optional Loom link).',
            },
            {
              step: 5,
              title: 'Submit live demo / GitHub repo',
              description:
                'Submit your complete turnkey repository + live demo link.',
            },
          ],
          recommended_resources: [
            { title: 'Write Clean Engineering Runbooks', url: 'https://www.atlassian.com/incident-management/devops/runbooks' },
          ],
          common_mistakes: [
            'Writing docs only for engineers while forgetting the non-technical operations person who will use the tool daily.',
          ],
          submission_checklist: [
            'Working prototype + pipeline + `.env.example`.',
            '`OPERATOR_RUNBOOK.md` with clear troubleshooting steps.',
            'Demo walkthrough with screenshots (or video link) + live URL.',
          ],
        },
        tools: ['Python / Node.js', 'React / Streamlit', 'Runbooks', 'GitHub'],
        deliverables: [
          'Complete customer solution GitHub repository',
          '`OPERATOR_RUNBOOK.md` & live demo URL / walkthrough',
        ],
        evaluation_criteria: [
          { criterion: 'End-to-End Solution', description: 'UI, webhook/pipeline, and sample workflow fit together cleanly.', weight: 35 },
          { criterion: 'Runbook & Handoff Quality', description: 'Clear troubleshooting and setup instructions.', weight: 35 },
          { criterion: 'Communication & Demo', description: 'Clear executive walkthrough and visual proof.', weight: 30 },
        ],
        allowed_submission_types: ['github_url', 'live_url', 'text'],
        difficulty: 'Advanced',
        estimated_hours: 6,
        due_days: 20,
      },
    ],
  },
];

