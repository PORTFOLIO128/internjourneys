import type { Task } from '@/lib/types';

export interface TaskTutorialVideo {
  videoId: string;
  title: string;
  channel: string;
  duration: string;
  published: string;
  domainLabel: string;
}

export const TASK_TUTORIAL_VIDEOS: Record<string, TaskTutorialVideo> = {
  // Task 0
  'download-and-share-offer-letter': {
    videoId: 'PrxrQ7XHBNU',
    title: 'How To Post Internship Offer Letter On LinkedIn - Full Guide',
    channel: 'MrHowTo',
    duration: '2:42',
    published: 'Recent guide',
    domainLabel: 'Internship Onboarding',
  },

  // 1. Generative AI
  'document-intelligence-smart-summarizer': {
    videoId: '6YszcPW1Cf8',
    title: 'Gemini API Python Tutorial: PDFs, Images, JSON Output & GenAI SDK',
    channel: 'Simple Code HUB',
    duration: '13:13',
    published: '2026',
    domainLabel: 'Generative AI',
  },
  'ai-meeting-action-item-extractor-excel': {
    videoId: 'iZqK0Z2kqWs',
    title: 'Structured Responses with Gemini AI and Python (JSON Output)',
    channel: 'StatLearn Tech',
    duration: '8:34',
    published: '2025',
    domainLabel: 'Generative AI',
  },
  'smart-faq-search-embeddings': {
    videoId: 'N4C8CI67HCU',
    title: 'Getting Started with Embeddings in RAG Using Python | Semantic Search',
    channel: 'StatLearn Tech',
    duration: '15:29',
    published: '2026',
    domainLabel: 'Generative AI',
  },
  'citation-backed-pdf-qa-chatbot-rag': {
    videoId: 'TxtK6NUUklQ',
    title: 'Build a Modular RAG PDF Chatbot with FastAPI, Streamlit & Vector DB',
    channel: 'sn dev',
    duration: '1:29:55',
    published: '2025',
    domainLabel: 'Generative AI',
  },
  'deployed-ai-study-career-copilot': {
    videoId: '8PK12OcexQ4',
    title: 'Build Your First AI App with Python & Streamlit (Deploy Free)',
    channel: 'PracticAI',
    duration: '29:22',
    published: '2026',
    domainLabel: 'Generative AI',
  },

  // 2. Data Science
  'titanic-movie-dataset-first-look': {
    videoId: '4P4UxXK7WE8',
    title: 'Exploratory Data Analysis (EDA) with Python & Pandas | Complete Tutorial',
    channel: 'Binary Study',
    duration: '58:55',
    published: '2025',
    domainLabel: 'Data Science',
  },
  'dirty-data-cleaning-prep-pipeline': {
    videoId: 'bDhvCp3_lYw',
    title: 'Data Cleaning in Pandas | Python Pandas Tutorials',
    channel: 'Alex The Analyst',
    duration: '38:37',
    published: 'Popular Guide',
    domainLabel: 'Data Science',
  },
  'retail-sales-revenue-visual-dashboard': {
    videoId: 'VX6kCjwdNPw',
    title: 'Python For Data Analysis Project (NumPy, Pandas, Matplotlib, Seaborn)',
    channel: 'Saad Qureshi Official',
    duration: '56:20',
    published: '2024',
    domainLabel: 'Data Science',
  },
  'customer-segmentation-kmeans-clustering': {
    videoId: '-LGwdrajMZ0',
    title: 'Customer Segmentation Using K-Means Clustering — Full Python Project',
    channel: 'Onur Baltaci',
    duration: '45:50',
    published: '2025',
    domainLabel: 'Data Science',
  },
  'sales-forecast-executive-insights-case-study': {
    videoId: 'faKy2fTPgdI',
    title: 'Build a Sales Forecast Model Using AI & Python Step-by-Step',
    channel: 'Techcanvass',
    duration: '11:18',
    published: '2025',
    domainLabel: 'Data Science',
  },

  // 3. AI & Machine Learning
  'first-ml-model-iris-flower-classifier': {
    videoId: 'SIEaLBXr0rk',
    title: 'Scikit-Learn Full Crash Course — Python Machine Learning',
    channel: 'NeuralNine',
    duration: '1:33:56',
    published: '2025',
    domainLabel: 'AI & Machine Learning',
  },
  'house-price-predictor-regression': {
    videoId: 'Wqmtf9SA_kk',
    title: 'House Price Prediction in Python — Full Machine Learning Project',
    channel: 'NeuralNine',
    duration: '40:40',
    published: 'Classic Guide',
    domainLabel: 'AI & Machine Learning',
  },
  'sms-spam-movie-review-classifier': {
    videoId: 'QqnTcmFCkYk',
    title: 'SMS Spam Detection with Machine Learning | NLP (TF-IDF + Naive Bayes)',
    channel: 'The Neural Network',
    duration: '37:09',
    published: '2026',
    domainLabel: 'AI & Machine Learning',
  },
  'customer-churn-risk-predictor-tuning': {
    videoId: 'HdlDYng8g9s',
    title: 'Machine Learning Tutorial Python — Hyperparameter Tuning (GridSearchCV)',
    channel: 'codebasics',
    duration: '16:30',
    published: 'Essential Guide',
    domainLabel: 'AI & Machine Learning',
  },
  'live-ml-prediction-web-app': {
    videoId: 'TArTKSwGYTE',
    title: 'Deploying a Machine Learning Model in a Streamlit App',
    channel: 'Yiannis Pitsillides',
    duration: '13:47',
    published: '2024',
    domainLabel: 'AI & Machine Learning',
  },

  // 4. Deep Learning
  'handwritten-digit-recognizer-first-neural-network': {
    videoId: 'bte8Er0QhDg',
    title: 'Neural Network Python Project — Handwritten Digit Recognition',
    channel: 'NeuralNine',
    duration: '22:48',
    published: 'Essential Guide',
    domainLabel: 'Deep Learning',
  },
  'everyday-object-fashion-image-classifier-cnn': {
    videoId: 'cJpwQJp9flU',
    title: 'Image Classification Using PyTorch and Convolutional Neural Network',
    channel: 'Code With Aarohi',
    duration: '21:29',
    published: '2024',
    domainLabel: 'Deep Learning',
  },
  'movie-review-sentiment-sequence-model': {
    videoId: 'szczpgOEdXs',
    title: 'Sentiment Analysis with Neural Network and Python',
    channel: 'Nicholas Renotte',
    duration: '31:56',
    published: 'Popular Guide',
    domainLabel: 'Deep Learning',
  },
  'smart-image-classifier-transfer-learning': {
    videoId: 'E7nvnDBcU4E',
    title: 'PyTorch Tutorial: Transfer Learning with ResNet',
    channel: 'NoteBookLearnings',
    duration: '18:48',
    published: '2026',
    domainLabel: 'Deep Learning',
  },
  'shareable-transformer-vision-app-huggingface': {
    videoId: '7Ftc0GRY_y0',
    title: 'Deploy Gradio App on Hugging Face Spaces for Free (Step-by-Step)',
    channel: 'Tech with Kumaresan',
    duration: '5:03',
    published: '2025',
    domainLabel: 'Deep Learning',
  },

  // 5. MLOps
  'clean-training-script-saved-model-package': {
    videoId: 'KfnhNlD8WZI',
    title: 'Save & Load Machine Learning Model Using Joblib and Pickle',
    channel: 'codebasics',
    duration: '8:21',
    published: 'Essential Guide',
    domainLabel: 'MLOps',
  },
  'experiment-tracking-dashboard-mlflow': {
    videoId: 'YN0DcOwJgAk',
    title: 'MLflow Tutorial | Experiment Tracking Complete MLOps Guide',
    channel: 'Vivek Pol',
    duration: '25:49',
    published: '2026',
    domainLabel: 'MLOps',
  },
  'fastapi-model-serving-microservice': {
    videoId: 'b5F667g1yCk',
    title: 'Deploy Machine Learning Models Using FastAPI',
    channel: 'Krish Naik',
    duration: '18:58',
    published: 'Popular Guide',
    domainLabel: 'MLOps',
  },
  'containerize-model-api-docker': {
    videoId: 'CzAyaSolZjY',
    title: 'Dockerize FastAPI Project Step-by-Step',
    channel: 'Stackless Tech',
    duration: '7:22',
    published: '2024',
    domainLabel: 'MLOps',
  },
  'automated-ml-testing-ci-live-cloud-api': {
    videoId: 'ciqWMIf7Pz0',
    title: 'MLOps GitHub Actions with CI/CD Pipeline Tutorial',
    channel: 'Krish Naik',
    duration: '1:08:33',
    published: '2024',
    domainLabel: 'MLOps',
  },

  // 6. Cybersecurity & Ethical Hacking
  'password-strength-leak-pattern-analyzer': {
    videoId: 'iJ01q-sRJAw',
    title: 'Password Strength Checker in Python',
    channel: 'NeuralNine',
    duration: '16:05',
    published: 'Popular Guide',
    domainLabel: 'Cybersecurity & Ethical Hacking',
  },
  'website-security-header-https-analyzer': {
    videoId: 'ES82kgVf7-4',
    title: 'Python Requests Library: Inspecting HTTP Headers & Errors',
    channel: 'Tech With Rathan',
    duration: '16:56',
    published: '2025',
    domainLabel: 'Cybersecurity & Ethical Hacking',
  },
  'phishing-url-suspicious-link-detector': {
    videoId: 'hbkzxXbiHCM',
    title: 'Malicious and Phishing URL Detection Using Python',
    channel: 'JP INFOTECH PROJECTS',
    duration: '29:54',
    published: '2026',
    domainLabel: 'Cybersecurity & Ethical Hacking',
  },
  'fix-harden-vulnerable-login-app-sqli-xss': {
    videoId: 'RBTo7thoseM',
    title: 'SQL Injection Explained with Python: Break and Fix Safely',
    channel: 'Turtle Code',
    duration: '4:16',
    published: '2026',
    domainLabel: 'Cybersecurity & Ethical Hacking',
  },
  'log-threat-detector-security-incident-report': {
    videoId: 'A6nDJG_YCDk',
    title: 'Log Analyzer & Security Threat Detector — Python Project',
    channel: 'The Techie Wizard',
    duration: '4:16',
    published: '2026',
    domainLabel: 'Cybersecurity & Ethical Hacking',
  },

  // 7. UI/UX Design
  'app-problem-brief-user-persona': {
    videoId: 'Fmg9_YDVFD0',
    title: 'How to Create User Personas in Figma | UX Design Guide',
    channel: 'Coursera',
    duration: '6:57',
    published: '2025',
    domainLabel: 'UI/UX Design',
  },
  'app-screen-map-user-flow': {
    videoId: 'wLqjwTN16oM',
    title: 'Figma 101: Create a User Flow Diagram in FigJam',
    channel: 'Codédex',
    duration: '14:24',
    published: '2026',
    domainLabel: 'UI/UX Design',
  },
  'low-fidelity-wireframes-mobile-screens': {
    videoId: 'iyrEStiTZh0',
    title: 'Figma Wireframe Tutorial for Beginners',
    channel: 'Aliena Cai',
    duration: '5:45',
    published: '2025',
    domainLabel: 'UI/UX Design',
  },
  'mini-design-system-high-fidelity-ui': {
    videoId: 'rgbnAsmPaZk',
    title: 'Figma Tutorial: Master Auto Layout & Design Systems',
    channel: 'DesignWithArash',
    duration: '39:08',
    published: '2025',
    domainLabel: 'UI/UX Design',
  },
  'interactive-prototype-usability-test-case-study': {
    videoId: '5Lva36R24aM',
    title: 'Figma Usability Testing — Create & Analyze Prototype Tests',
    channel: 'UXArmy',
    duration: '2:49',
    published: '2025',
    domainLabel: 'UI/UX Design',
  },

  // 8. Graphic Designing
  'brand-concept-color-font-moodboard': {
    videoId: 'uhcklYEuzmg',
    title: 'How to Build a Brand Moodboard for a Real Client Project',
    channel: 'Will Paterson',
    duration: '16:09',
    published: '2025',
    domainLabel: 'Graphic Designing',
  },
  'startup-logo-suite-variations': {
    videoId: '2RO44hoGdlE',
    title: 'Complete Logo Design Guide (Variations & Scalability)',
    channel: 'Satori Graphics',
    duration: '9:28',
    published: '2025',
    domainLabel: 'Graphic Designing',
  },
  'four-slide-instagram-linkedin-carousel': {
    videoId: '-EcZKxwdAyU',
    title: 'Design Carousel Posts in Figma Fast: 9-Minute Workflow',
    channel: 'Mavi Design',
    duration: '9:37',
    published: 'Popular Guide',
    domainLabel: 'Graphic Designing',
  },
  'event-product-launch-poster-print-digital': {
    videoId: '0O7wh92y32Y',
    title: 'Visual Hierarchy in Graphic & Poster Design',
    channel: 'Canva',
    duration: '4:57',
    published: 'Official Canva',
    domainLabel: 'Graphic Designing',
  },
  'complete-brand-kit-mockup-portfolio-deck': {
    videoId: '9jmOg0i5Jwo',
    title: 'How To Build A Brand Identity Presentation & Mockups',
    channel: 'Jack Watson',
    duration: '14:53',
    published: '2024',
    domainLabel: 'Graphic Designing',
  },

  // 9. Mobile App Development
  'digital-visiting-card-profile-screen': {
    videoId: '2wXYLWz3YEQ',
    title: 'Expo UI & Modern Mobile Screen Design Tutorial',
    channel: 'Expo',
    duration: '20:55',
    published: '2025',
    domainLabel: 'Mobile App Development',
  },
  'multi-screen-habit-tracker-navigation': {
    videoId: '8336fcFV_T4',
    title: 'Multi-Screen App Navigation with Expo Router',
    channel: 'Expo',
    duration: '16:58',
    published: '2024',
    domainLabel: 'Mobile App Development',
  },
  'interactive-quiz-habit-state-app': {
    videoId: 'U2Hg-MAAz_M',
    title: 'State Management Tutorial for Beginners in React Native',
    channel: 'Pradip Debnath',
    duration: '11:30',
    published: '2025',
    domainLabel: 'Mobile App Development',
  },
  'live-quotes-recipe-explorer-rest-api': {
    videoId: 'lYgiIlLIFGs',
    title: 'React Native FlatList & Live Data Display Tutorial',
    channel: 'Codevolution',
    duration: '6:59',
    published: 'Popular Guide',
    domainLabel: 'Mobile App Development',
  },
  'offline-first-pocket-notes-expense-mobile-app': {
    videoId: '2OoiL3rBzLc',
    title: 'React Native AsyncStorage Offline Persistence Tutorial',
    channel: 'HeroDev',
    duration: '18:28',
    published: '2025',
    domainLabel: 'Mobile App Development',
  },

  // 10. Forward Deployed Engineer
  'client-problem-discovery-solution-plan': {
    videoId: 'AHbqU7GYhYA',
    title: 'Solution Architecture Document & Technical Design Guide',
    channel: 'iLyas Bakouch',
    duration: '6:53',
    published: 'Popular Guide',
    domainLabel: 'Forward Deployed Engineer',
  },
  'rapid-1-day-customer-prototype-demo-ui': {
    videoId: '-IGpzjRs_5A',
    title: 'Build a Modern Prototype Dashboard with React & Tailwind CSS',
    channel: 'The Abhishek Codes',
    duration: '2:41:58',
    published: '2026',
    domainLabel: 'Forward Deployed Engineer',
  },
  'live-webhook-two-app-integration': {
    videoId: 'oQaJn6RdA3g',
    title: 'How Webhooks Work | Two-App Integration Explained',
    channel: 'ByteMonk',
    duration: '7:43',
    published: 'Popular Guide',
    domainLabel: 'Forward Deployed Engineer',
  },
  'messy-client-csv-cleanup-audit-pipeline': {
    videoId: 'bDhvCp3_lYw',
    title: 'Data Cleaning & CSV Pipeline in Python Pandas',
    channel: 'Alex The Analyst',
    duration: '38:37',
    published: 'Popular Guide',
    domainLabel: 'Forward Deployed Engineer',
  },
  'customer-solution-package-operator-handover-kit': {
    videoId: '2qlcY9LkFik',
    title: 'Software Planning, Runbooks & Technical Documentation',
    channel: 'AltexSoft',
    duration: '10:49',
    published: 'Essential Guide',
    domainLabel: 'Forward Deployed Engineer',
  },

  // 11. Full Stack Development
  'personal-portfolio-website': {
    videoId: 'uTPO6fKtBvM',
    title: 'Build a Responsive Personal Portfolio Website (HTML, CSS & JS)',
    channel: 'How to Web Dev',
    duration: '48:58',
    published: '2024',
    domainLabel: 'Full Stack Development',
  },
  'interactive-task-manager-react-crud': {
    videoId: '9zcMnJI3B7M',
    title: 'Build a Todo / Task App with React Hooks (CRUD & State)',
    channel: 'CodeBucks',
    duration: '18:52',
    published: 'Popular Guide',
    domainLabel: 'Full Stack Development',
  },
  'blog-notes-rest-api-backend-nodejs': {
    videoId: '_7UQPve99r4',
    title: 'CRUD API Tutorial — Node.js & Express',
    channel: 'freeCodeCamp.org',
    duration: '1:33:14',
    published: '2024',
    domainLabel: 'Full Stack Development',
  },
  'real-database-user-login-signup': {
    videoId: 'g09PoiCob4Y',
    title: 'Backend Course: Node.js, Express, JWT Auth & PostgreSQL',
    channel: 'PedroTech',
    duration: '3:02:37',
    published: '2025',
    domainLabel: 'Full Stack Development',
  },
  'complete-full-stack-blog-mini-store-deployed': {
    videoId: 'adoYtqIYc9o',
    title: 'How To Deploy Full Stack React & Node App on Vercel and Render',
    channel: 'WebX Learner',
    duration: '11:21',
    published: '2025',
    domainLabel: 'Full Stack Development',
  },

  // 12. Web Development
  'clean-bio-hobby-webpage-html5': {
    videoId: 'kX3TfdUqpuU',
    title: 'Semantic HTML Tags | HTML5 Semantic Elements Tutorial',
    channel: 'Dave Gray',
    duration: '24:38',
    published: 'Popular Guide',
    domainLabel: 'Web Development',
  },
  'responsive-product-landing-page-css-grid': {
    videoId: 'aEj6k-gi9-s',
    title: 'CSS Flexbox & Grid — Responsive Layout Guide',
    channel: 'Coding2GO',
    duration: '8:01',
    published: '2025',
    domainLabel: 'Web Development',
  },
  'interactive-study-timer-expense-tracker-js': {
    videoId: 'ua-PzD6m46Y',
    title: 'Build an Expense Tracker from Scratch (Vanilla JavaScript)',
    channel: 'Codynn Learns',
    duration: '2:55:28',
    published: '2026',
    domainLabel: 'Web Development',
  },
  'live-weather-forecast-dashboard-api': {
    videoId: '44w1o2aDuiU',
    title: 'JavaScript Weather App with Fetch API & Async/Await',
    channel: 'Future Coding Stars',
    duration: '20:10',
    published: '2026',
    domainLabel: 'Web Development',
  },
  'production-business-website-seo-lighthouse': {
    videoId: '_eM7hmORXZA',
    title: 'Use Google Lighthouse to Audit SEO & Speed Up Your Website',
    channel: 'WPDev',
    duration: '5:45',
    published: '2025',
    domainLabel: 'Web Development',
  },

  // 13. Backend Developer
  'bookmark-manager-rest-api': {
    videoId: 'O0OkcpfkflQ',
    title: 'Input Validation in Node.js & Express with Zod',
    channel: 'Ben Swordfire',
    duration: '4:39',
    published: '2026',
    domainLabel: 'Backend Developer',
  },
  'postgresql-data-layer-pagination': {
    videoId: '9Obf8CF8qB8',
    title: 'Implement Pagination in REST API with Node.js and PostgreSQL',
    channel: 'Pawan Deore',
    duration: '19:54',
    published: '2025',
    domainLabel: 'Backend Developer',
  },
  'authentication-role-based-access-control-jwt': {
    videoId: 'H9GjaeQHIGQ',
    title: 'Node.js Permissions & RBAC with Express Middleware',
    channel: 'Alex Rusin',
    duration: '16:05',
    published: '2026',
    domainLabel: 'Backend Developer',
  },
  'speed-protection-redis-caching-rate-limiting': {
    videoId: 'k0_DK4bzHiU',
    title: 'Redis Caching in Node.js & Express Complete Guide',
    channel: 'Eric Tech',
    duration: '8:16',
    published: '2025',
    domainLabel: 'Backend Developer',
  },
  'tested-deployed-api-service-swagger-docs': {
    videoId: 'd5N20863NdI',
    title: 'Swagger OpenAPI Docs & Backend Testing in Node.js',
    channel: 'Tanuj Malode',
    duration: '27:14',
    published: '2025',
    domainLabel: 'Backend Developer',
  },

  // 14. Python Programming
  'interactive-unit-converter-quiz-cli': {
    videoId: 'u-OmVr_fT4s',
    title: 'Python Functions & CLI Logic for Beginners',
    channel: 'Programming with Mosh',
    duration: '30:34',
    published: 'Popular Guide',
    domainLabel: 'Python Programming',
  },
  'oop-contact-expense-manager-json': {
    videoId: 'btO18OMIRJo',
    title: 'Python Object-Oriented Programming (OOP) Made Easy',
    channel: 'Data with Baraa',
    duration: '32:12',
    published: '2026',
    domainLabel: 'Python Programming',
  },
  'automated-sales-attendance-csv-report-pandas': {
    videoId: 'vmEHCJofslg',
    title: 'Complete Python Pandas Tutorial (CSV Automation & GroupBy)',
    channel: 'Keith Galli',
    duration: '1:00:27',
    published: 'Essential Guide',
    domainLabel: 'Python Programming',
  },
  'fastapi-notes-url-shortener-service': {
    videoId: '7aKbdpkMVnU',
    title: 'FastAPI with Python from Scratch — Beginner Crash Course',
    channel: 'AI with Thiru',
    duration: '35:09',
    published: '2026',
    domainLabel: 'Python Programming',
  },
  'database-backed-python-api-deployed': {
    videoId: '9aUKYmPXv-g',
    title: 'FastAPI + SQL Database CRUD, Filtering & Deployment',
    channel: 'DevWayMahab',
    duration: '2:01:35',
    published: '2026',
    domainLabel: 'Python Programming',
  },

  // 15. Java Programming
  'student-grade-cgpa-calculator-java': {
    videoId: 'I3sSL3Wz0Do',
    title: 'Create a GPA Calculator in Java — Full Step-by-Step Tutorial',
    channel: 'Coding with John',
    duration: '34:10',
    published: 'Popular Guide',
    domainLabel: 'Java Programming',
  },
  'oop-bank-account-simulator-java': {
    videoId: 'wY0fUVH-8TE',
    title: 'Build a Bank Management System in Java (OOP Concepts)',
    channel: 'Dev Portal',
    duration: '26:30',
    published: '2024',
    domainLabel: 'Java Programming',
  },
  'library-inventory-manager-collections-streams': {
    videoId: 'nEno48RpDR4',
    title: 'Collections & Streams in Java Complete Tutorial',
    channel: 'Concept && Coding',
    duration: '1:15:10',
    published: 'Popular Guide',
    domainLabel: 'Java Programming',
  },
  'student-record-manager-jdbc-mysql': {
    videoId: 'IbCHISQOMUA',
    title: 'JDBC in Java from Scratch — CRUD Operations with MySQL',
    channel: 'Coder Army',
    duration: '1:32:39',
    published: '2026',
    domainLabel: 'Java Programming',
  },
  'spring-boot-rest-api-validation-database': {
    videoId: 'GbV1nsqI2-w',
    title: 'Spring Boot REST API with JPA & Swagger Documentation',
    channel: 'Engineer Talks With Bhushan',
    duration: '8:22',
    published: 'Essential Guide',
    domainLabel: 'Java Programming',
  },

  // 16. Cloud Computing & DevOps
  'cloud-architecture-map-first-live-deployment': {
    videoId: 'A2VoUyZZMCw',
    title: 'Deploy Backend App to Cloud Hosting Free (Render Guide)',
    channel: 'The Adiga',
    duration: '2:08',
    published: '2025',
    domainLabel: 'Cloud Computing & DevOps',
  },
  'linux-server-setup-process-guide': {
    videoId: 'Jm7Zx7DIw1E',
    title: 'DevOps Linux & Bash Scripting for Beginners in Ubuntu',
    channel: 'The Techzeen',
    duration: '32:01',
    published: '2025',
    domainLabel: 'Cloud Computing & DevOps',
  },
  'containerize-app-with-docker': {
    videoId: 'N0EUVY6EPcA',
    title: 'Docker Crash Course for Beginners — Images & Dockerfiles',
    channel: 'Vishakha Sadhwani',
    duration: '16:00',
    published: '2026',
    domainLabel: 'Cloud Computing & DevOps',
  },
  'multi-container-stack-nginx-docker-compose': {
    videoId: 'mZbLvGQqEvY',
    title: 'Multi-Container Apps with Docker Compose & Reverse Proxy',
    channel: 'Andrew Schmelyun',
    duration: '8:35',
    published: 'Popular Guide',
    domainLabel: 'Cloud Computing & DevOps',
  },
  'automated-github-actions-cicd-pipeline-live-deploy': {
    videoId: 'R8_veQiYBjI',
    title: 'GitHub Actions Tutorial — Automated CI/CD Pipeline with Docker',
    channel: 'TechWorld with Nana',
    duration: '32:31',
    published: 'Essential Guide',
    domainLabel: 'Cloud Computing & DevOps',
  },
};

export const DOMAIN_FALLBACK_VIDEOS: Record<string, TaskTutorialVideo> = {
  'generative-ai': TASK_TUTORIAL_VIDEOS['document-intelligence-smart-summarizer'],
  'data-science': TASK_TUTORIAL_VIDEOS['titanic-movie-dataset-first-look'],
  'ai & machine learning': TASK_TUTORIAL_VIDEOS['first-ml-model-iris-flower-classifier'],
  'ai-machine-learning': TASK_TUTORIAL_VIDEOS['first-ml-model-iris-flower-classifier'],
  'deep learning': TASK_TUTORIAL_VIDEOS['handwritten-digit-recognizer-first-neural-network'],
  'deep-learning': TASK_TUTORIAL_VIDEOS['handwritten-digit-recognizer-first-neural-network'],
  mlops: TASK_TUTORIAL_VIDEOS['experiment-tracking-dashboard-mlflow'],
  'cybersecurity & ethical hacking': TASK_TUTORIAL_VIDEOS['password-strength-leak-pattern-analyzer'],
  'cybersecurity-ethical-hacking': TASK_TUTORIAL_VIDEOS['password-strength-leak-pattern-analyzer'],
  'ui/ux design': TASK_TUTORIAL_VIDEOS['low-fidelity-wireframes-mobile-screens'],
  'ui-ux-design': TASK_TUTORIAL_VIDEOS['low-fidelity-wireframes-mobile-screens'],
  'graphic designing': TASK_TUTORIAL_VIDEOS['brand-concept-color-font-moodboard'],
  'graphic-designing': TASK_TUTORIAL_VIDEOS['brand-concept-color-font-moodboard'],
  'mobile app development': TASK_TUTORIAL_VIDEOS['digital-visiting-card-profile-screen'],
  'mobile-app-development': TASK_TUTORIAL_VIDEOS['digital-visiting-card-profile-screen'],
  'forward deployed engineer': TASK_TUTORIAL_VIDEOS['client-problem-discovery-solution-plan'],
  'forward-deployed-engineer': TASK_TUTORIAL_VIDEOS['client-problem-discovery-solution-plan'],
  'full stack development': TASK_TUTORIAL_VIDEOS['personal-portfolio-website'],
  'full-stack-development': TASK_TUTORIAL_VIDEOS['personal-portfolio-website'],
  'web development': TASK_TUTORIAL_VIDEOS['clean-bio-hobby-webpage-html5'],
  'web-development': TASK_TUTORIAL_VIDEOS['clean-bio-hobby-webpage-html5'],
  'backend developer': TASK_TUTORIAL_VIDEOS['bookmark-manager-rest-api'],
  'backend-developer': TASK_TUTORIAL_VIDEOS['bookmark-manager-rest-api'],
  'python programming': TASK_TUTORIAL_VIDEOS['interactive-unit-converter-quiz-cli'],
  'python-programming': TASK_TUTORIAL_VIDEOS['interactive-unit-converter-quiz-cli'],
  'java programming': TASK_TUTORIAL_VIDEOS['student-grade-cgpa-calculator-java'],
  'java-programming': TASK_TUTORIAL_VIDEOS['student-grade-cgpa-calculator-java'],
  'cloud computing & devops': TASK_TUTORIAL_VIDEOS['containerize-app-with-docker'],
  'cloud-computing-devops': TASK_TUTORIAL_VIDEOS['containerize-app-with-docker'],
  'generative ai': TASK_TUTORIAL_VIDEOS['document-intelligence-smart-summarizer'],
  'data science': TASK_TUTORIAL_VIDEOS['titanic-movie-dataset-first-look'],
};

const KEYWORD_VIDEO_FALLBACKS: Array<{ match: RegExp; video: TaskTutorialVideo }> = [
  { match: /offer letter|linkedin/i, video: TASK_TUTORIAL_VIDEOS['download-and-share-offer-letter'] },
  { match: /\brag\b|pdf q&a|embedding|gemini|llm|copilot/i, video: TASK_TUTORIAL_VIDEOS['document-intelligence-smart-summarizer'] },
  { match: /mlflow/i, video: TASK_TUTORIAL_VIDEOS['experiment-tracking-dashboard-mlflow'] },
  { match: /docker|container/i, video: TASK_TUTORIAL_VIDEOS['containerize-app-with-docker'] },
  { match: /github actions|ci\/cd/i, video: TASK_TUTORIAL_VIDEOS['automated-github-actions-cicd-pipeline-live-deploy'] },
  { match: /fastapi/i, video: TASK_TUTORIAL_VIDEOS['fastapi-notes-url-shortener-service'] },
  { match: /spring boot|jdbc|java/i, video: TASK_TUTORIAL_VIDEOS['spring-boot-rest-api-validation-database'] },
  { match: /figma|wireframe|prototype|persona|user flow/i, video: TASK_TUTORIAL_VIDEOS['low-fidelity-wireframes-mobile-screens'] },
  { match: /react native|expo|mobile/i, video: TASK_TUTORIAL_VIDEOS['digital-visiting-card-profile-screen'] },
  { match: /react|node\.js|express|rest api|jwt/i, video: TASK_TUTORIAL_VIDEOS['blog-notes-rest-api-backend-nodejs'] },
  { match: /html|css|javascript|weather/i, video: TASK_TUTORIAL_VIDEOS['responsive-product-landing-page-css-grid'] },
  { match: /phishing|sql injection|password|security|log threat/i, video: TASK_TUTORIAL_VIDEOS['password-strength-leak-pattern-analyzer'] },
  { match: /pandas|titanic|k-means|sales|data cleaning/i, video: TASK_TUTORIAL_VIDEOS['titanic-movie-dataset-first-look'] },
  { match: /pytorch|cnn|neural|digit|transfer learning/i, video: TASK_TUTORIAL_VIDEOS['handwritten-digit-recognizer-first-neural-network'] },
  { match: /scikit-learn|regression|classifier|churn|house price/i, video: TASK_TUTORIAL_VIDEOS['first-ml-model-iris-flower-classifier'] },
];

export function resolveTaskTutorialVideo(task: Task, domainName?: string): TaskTutorialVideo {
  const slug = task.taskSlug?.trim().toLowerCase() || '';
  if (slug && TASK_TUTORIAL_VIDEOS[slug]) {
    return TASK_TUTORIAL_VIDEOS[slug];
  }

  const domainKey = (task.domainSlug || task.domainName || domainName || '').trim().toLowerCase();
  if (domainKey && DOMAIN_FALLBACK_VIDEOS[domainKey]) {
    return DOMAIN_FALLBACK_VIDEOS[domainKey];
  }

  const searchableText = `${task.title} ${task.shortDescription || ''} ${task.description || ''} ${(task.tools || []).join(' ')}`;
  for (const candidate of KEYWORD_VIDEO_FALLBACKS) {
    if (candidate.match.test(searchableText)) {
      return candidate.video;
    }
  }

  return TASK_TUTORIAL_VIDEOS['personal-portfolio-website'];
}

export function buildChatGptTaskPrompt(task: Task, domainName?: string): string {
  const effectiveDomain = (task.domainName || domainName || 'Software Engineering').trim();

  if (task.taskSlug === 'download-and-share-offer-letter') {
    return [
      `I just started my "${effectiveDomain}" virtual internship at InternJourneys and downloaded my Offer Letter.`,
      `Please write 3 short, authentic, professional LinkedIn post options I can customize to announce this milestone, including clear hashtags.`,
    ].join('\n\n');
  }

  const goal = (task.shortDescription || task.description || '').replace(/\s+/g, ' ').trim();
  const requirements = (task.keyFeatures && task.keyFeatures.length > 0
    ? task.keyFeatures
    : (task.guide?.steps || []).map((step) => step.title)
  )
    .slice(0, 4)
    .map((item, idx) => `${idx + 1}. ${item.replace(/\s+/g, ' ').trim()}`);
  const tools = (task.tools || []).slice(0, 6).join(', ');
  const expectedOutput = (task.guide?.expected_output || '').replace(/\s+/g, ' ').trim();

  const lines = [
    `I am a beginner intern working on the "${effectiveDomain}" track on InternJourneys.`,
    `Help me complete this exact task:`,
    `Task: ${task.title}`,
    goal ? `Objective: ${goal}` : '',
    requirements.length ? `Key Requirements:\n${requirements.join('\n')}` : '',
    tools ? `Tools/Stack: ${tools}` : '',
    expectedOutput ? `Expected Outcome: ${expectedOutput}` : '',
    `Please explain how to build this step-by-step from scratch in simple beginner language: give me the folder structure, complete commented starter code (or design workflow if non-coding), exact commands to test locally, and a checklist before pushing to GitHub.`,
  ].filter(Boolean);

  const fullPrompt = lines.join('\n\n');
  // Keep URL query length safely below browser/server query limits (~1800 encoded chars).
  if (encodeURIComponent(fullPrompt).length <= 1800) {
    return fullPrompt;
  }

  const compactLines = [
    `I am a beginner intern in "${effectiveDomain}" on InternJourneys.`,
    `Task: ${task.title}`,
    goal ? `Objective: ${goal.slice(0, 220)}` : '',
    tools ? `Tools: ${tools}` : '',
    expectedOutput ? `Expected Outcome: ${expectedOutput.slice(0, 180)}` : '',
    `Please give me a beginner-friendly step-by-step guide, folder structure, starter code, and test steps to complete and submit this project.`,
  ].filter(Boolean);

  return compactLines.join('\n\n');
}

export function buildChatGptHelpUrl(task: Task, domainName?: string): string {
  const prompt = buildChatGptTaskPrompt(task, domainName);
  return `https://chatgpt.com/?q=${encodeURIComponent(prompt)}`;
}
