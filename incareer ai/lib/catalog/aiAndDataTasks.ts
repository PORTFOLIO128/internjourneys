import type { DomainCatalogEntry } from './types';

export const AI_AND_DATA_DOMAINS: DomainCatalogEntry[] = [
  {
    slug: 'generative-ai',
    name: 'Generative AI',
    short_description:
      'Build real Generative AI tools step-by-step: from a Document Intelligence Extractor and Meeting Notes Summarizer to a PDF Q&A Chatbot and deployed AI app.',
    description:
      'Go from beginner to confident AI builder with 5 progressive, hands-on projects. Start with a 2-hour Document & Resume Extractor, build a Meeting Action-Item to Excel converter, add smart search with embeddings, create a PDF Q&A chatbot, and launch your own AI web app.',
    level: 'Intermediate',
    duration_weeks: 6,
    icon: 'sparkles',
    color: 'indigo',
    display_order: 1,
    skills: ['Prompt Engineering & LLM APIs', 'Document Intelligence & RAG', 'AI Agents & Streamlit/FastAPI'],
    tasks: [
      {
        task_number: 1,
        title: 'Project 01: Document Intelligence & Smart Summarizer (Quick Win)',
        slug: 'document-intelligence-smart-summarizer',
        short_description:
          'Build a simple Python script or Colab notebook that reads a text/PDF document and extracts a clean summary, key skills, and 5 bullet points using an AI API.',
        description:
          'Start your Generative AI internship with a fast, practical win! You will build a Document Intelligence tool where anyone can paste a resume, article, or class notes (or load a `.txt`/`.pdf` file) and get back a structured summary in clean JSON and bullet points.',
        learning_objective:
          'Learn how to call a free LLM API (Google Gemini or Groq/OpenAI), write a clear system prompt, and return structured output instead of messy paragraphs.',
        prerequisites:
          'A free Google account (for Google Colab & Gemini API key) or Python 3.10+ installed on your laptop.',
        guide: {
          overview:
            'Companies use AI every day to turn long PDFs and resumes into clean summaries. In this 2-hour starter project, you will write a beginner-friendly Python script that sends text from a sample file to an LLM API and prints structured key points.',
          expected_output:
            'A working Google Colab notebook or GitHub repo where running the script on `sample_notes.txt` prints: (1) 3-line summary, (2) 5 key takeaways, and (3) a clean JSON object with `title`, `topics`, and `difficulty`.',
          learning_objectives: [
            'Get and safely use a free LLM API key using environment variables (never hardcode keys!).',
            'Design a structured prompt that forces consistent JSON + bullet-point output.',
            'Read text from a local `.txt` or `.pdf` file in Python using `pypdf`.',
          ],
          prerequisites: [
            'Free Google Colab account (colab.research.google.com) — no GPU or paid plan needed.',
            'Free Gemini API key from Google AI Studio (aistudio.google.com) or Groq free API key.',
          ],
          steps: [
            {
              step: 1,
              title: 'Create your notebook or project folder',
              description:
                'Open Google Colab (or create a folder `genai-doc-extractor` in VS Code). Create a sample file named `sample_notes.txt` with 15–20 lines of text from a resume or textbook chapter.',
            },
            {
              step: 2,
              title: 'Install the helper packages',
              description:
                'Run `pip install google-genai pypdf python-dotenv` (or `openai` if using Groq/OpenAI). Verify `import pypdf` runs without errors.',
            },
            {
              step: 3,
              title: 'Store your API key safely',
              description:
                'In Colab, click the Key icon (Secrets) and add `GEMINI_API_KEY`. Locally, put `GEMINI_API_KEY=your_key` in `.env` and add `.env` to `.gitignore` so your secret key is never uploaded to GitHub.',
            },
            {
              step: 4,
              title: 'Write the extraction prompt and call the AI',
              description:
                'Read the text from `sample_notes.txt` (or a 1-page PDF with `PdfReader`), send it to the model with instructions: "Return JSON with keys: summary, key_points (5 items), and action_items (3 items)." Print the formatted result.',
            },
            {
              step: 5,
              title: 'Save screenshots & push to GitHub',
              description:
                'Save your notebook/code to a public GitHub repo with a `README.md` showing your input text and a screenshot of the output JSON.',
            },
          ],
          recommended_resources: [
            { title: 'Google AI Studio (Free Gemini API)', url: 'https://aistudio.google.com/' },
            { title: 'Google GenAI Python SDK Docs', url: 'https://ai.google.dev/gemini-api/docs' },
            { title: 'Google Colab', url: 'https://colab.research.google.com/' },
          ],
          common_mistakes: [
            'Pasting your real API key directly into code and pushing it to GitHub.',
            'Sending an empty string when the PDF is a scanned image instead of selectable text.',
          ],
          submission_checklist: [
            'Code runs cleanly from top to bottom on a sample `.txt` or `.pdf` file.',
            'API key is loaded via environment variable / Colab Secrets (not hardcoded).',
            'README includes setup steps and a screenshot or pasted example of the output.',
          ],
        },
        tools: ['Python', 'Google Colab', 'Gemini / LLM API', 'pypdf', 'GitHub'],
        deliverables: [
          'Public GitHub repo or Google Colab link',
          'Sample input document (`sample_notes.txt` or `.pdf`)',
          'README with output screenshot and how-to-run steps',
        ],
        evaluation_criteria: [
          { criterion: 'Working AI Extraction', description: 'Script successfully reads a document and outputs structured summary + key points.', weight: 35 },
          { criterion: 'Prompt Quality', description: 'Prompt produces clean, consistent JSON/bullet output.', weight: 25 },
          { criterion: 'Security & Setup', description: 'API key is hidden in `.env` or Colab Secrets, not hardcoded.', weight: 20 },
          { criterion: 'Documentation', description: 'Clear README with sample output screenshot.', weight: 20 },
        ],
        allowed_submission_types: ['github_url', 'colab_url', 'text'],
        difficulty: 'Beginner',
        estimated_hours: 2,
        due_days: 3,
      },
      {
        task_number: 2,
        title: 'Project 02: AI Meeting Action-Item Extractor & Excel Exporter',
        slug: 'ai-meeting-action-item-extractor-excel',
        short_description:
          'Turn messy meeting transcripts into an organized table of Tasks, Owners, and Deadlines, and export them automatically to an Excel (`.xlsx`) file.',
        description:
          'Teams waste hours writing meeting minutes. In this project, you will take a sample meeting conversation, use an AI prompt to pull out every action item (Who does What by When), and save it straight into an Excel spreadsheet using Pandas.',
        learning_objective:
          'Combine LLM structured JSON extraction with Python `pandas` and `openpyxl` to automate a real business workflow.',
        prerequisites:
          'Completed Project 01 (or basic Python + free LLM API key).',
        guide: {
          overview:
            'Inspired by real AI productivity tools, you will feed a 1-page team call transcript into your script and automatically generate a clean `meeting_actions.xlsx` file ready to share with a manager.',
          expected_output:
            'An Excel sheet (`meeting_actions.xlsx`) with columns: `Task`, `Owner`, `Deadline`, `Priority`, and `Status`, generated automatically from a raw meeting transcript.',
          learning_objectives: [
            'Force an LLM to reply in valid JSON arrays without extra markdown text.',
            'Parse JSON in Python with `json.loads()` and handle formatting errors safely.',
            'Convert Python dictionaries into a styled `.xlsx` spreadsheet with Pandas.',
          ],
          prerequisites: [
            'Python + `pandas` and `openpyxl` installed (`pip install pandas openpyxl`).',
            'A 15–25 line sample meeting transcript (`meeting.txt`) with 3–4 speakers.',
          ],
          steps: [
            {
              step: 1,
              title: 'Create a realistic sample transcript',
              description:
                'Write `meeting.txt` with a short team chat, e.g., "Riya: I will finish the login page by Friday. Arjun: I will fix the database bug by Wednesday." Include at least 5 action items.',
            },
            {
              step: 2,
              title: 'Write a strict JSON extraction prompt',
              description:
                'Ask the LLM: "Extract all tasks from this transcript as a JSON list where each item has keys: task, owner, deadline, priority (High/Medium/Low). If no deadline is mentioned, write Not Specified."',
            },
            {
              step: 3,
              title: 'Parse and validate the JSON safely',
              description:
                'Strip any ```json fences if present, parse with `json.loads()`, and wrap in a `try/except` block so invalid responses show a helpful message instead of crashing.',
            },
            {
              step: 4,
              title: 'Export to Excel using Pandas',
              description:
                'Load the parsed list into `pd.DataFrame(items)` and save it using `df.to_excel("meeting_actions.xlsx", index=False)`. Open the `.xlsx` file to confirm all columns look neat.',
            },
            {
              step: 5,
              title: 'Add a simple web UI (Optional Bonus) & upload',
              description:
                'Optionally add a 20-line Streamlit UI (`st.text_area` + `st.download_button`), then push code, sample transcript, and generated `.xlsx` screenshot to GitHub.',
            },
          ],
          recommended_resources: [
            { title: 'Pandas to_excel Documentation', url: 'https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.to_excel.html' },
            { title: 'Streamlit Quickstart (Optional UI)', url: 'https://docs.streamlit.io/get-started' },
          ],
          common_mistakes: [
            'Letting markdown backticks (```json ... ```) break `json.loads()`.',
            'Forgetting to install `openpyxl`, which Pandas needs to write `.xlsx` files.',
          ],
          submission_checklist: [
            'Sample `meeting.txt` and generated `meeting_actions.xlsx` are included or shown in README.',
            'Missing deadlines/owners are handled gracefully (e.g. `"Not Specified"`).',
            'GitHub README explains how to install requirements and run the script.',
          ],
        },
        tools: ['Python', 'LLM API', 'Pandas', 'openpyxl', 'GitHub'],
        deliverables: [
          'GitHub repository with Python script & `requirements.txt`',
          'Sample `meeting.txt` and output `meeting_actions.xlsx`',
          'README with screenshot of the Excel output',
        ],
        evaluation_criteria: [
          { criterion: 'Accuracy of Extraction', description: 'Correctly identifies tasks, owners, and deadlines from text.', weight: 35 },
          { criterion: 'Excel Export Quality', description: 'Clean `.xlsx` output with proper column headers.', weight: 25 },
          { criterion: 'Error Handling', description: 'Handles JSON parsing edge cases cleanly.', weight: 20 },
          { criterion: 'Documentation', description: 'Clear README with output screenshot.', weight: 20 },
        ],
        allowed_submission_types: ['github_url', 'colab_url', 'text'],
        difficulty: 'Beginner',
        estimated_hours: 4,
        due_days: 7,
      },
      {
        task_number: 3,
        title: 'Project 03: Smart FAQ Search Using Embeddings',
        slug: 'smart-faq-search-embeddings',
        short_description:
          'Build a search engine that understands meaning — not just exact keywords — so "forgot my login code" still matches "How to reset your password".',
        description:
          'Keyword search fails when users type different words with the same meaning. You will turn 15–20 FAQ items (for a college, shop, or InternJourneys) into vector embeddings and find the top 3 closest answers using cosine similarity.',
        learning_objective:
          'Understand what text embeddings are and how semantic search finds relevant information by meaning.',
        prerequisites:
          'Completed Project 01–02 and basic familiarity with Python lists and NumPy.',
        guide: {
          overview:
            'Embeddings convert sentences into lists of numbers so similar ideas sit close together. This is the core building block behind every modern AI search bar and RAG chatbot.',
          expected_output:
            'A script or interactive notebook where typing a question like *"Can I get my certificate without paying?"* returns the top 3 matching FAQs with similarity scores (e.g., `0.86`, `0.71`, `0.54`).',
          learning_objectives: [
            'Generate text embeddings using a free embedding model (`sentence-transformers` or Gemini embeddings).',
            'Compute cosine similarity between a user query and stored documents.',
            'Return ranked search results with confidence scores.',
          ],
          prerequisites: [
            'Google Colab or local Python environment.',
            'Install `sentence-transformers` (runs 100% free locally/in Colab without API limits!) or Gemini Embedding API.',
          ],
          steps: [
            {
              step: 1,
              title: 'Create a mini FAQ dataset',
              description:
                'Create `faqs.json` with 15–20 realistic Question & Answer pairs (for example: college admission FAQs, e-commerce return policy, or internship rules).',
            },
            {
              step: 2,
              title: 'Load a lightweight embedding model',
              description:
                'Install `pip install sentence-transformers scikit-learn` and load `all-MiniLM-L6-v2` (small, fast, free).',
            },
            {
              step: 3,
              title: 'Convert all FAQs into vectors',
              description:
                'Run `model.encode(questions)` once to get an embedding matrix for all your FAQs, and save the shape/count to understand the output.',
            },
            {
              step: 4,
              title: 'Build the search function',
              description:
                'Take a user question, encode it, calculate `cosine_similarity(query_vec, faq_vecs)`, sort descending, and print the top 3 matches with their scores.',
            },
            {
              step: 5,
              title: 'Test with tricky synonyms',
              description:
                'Test 5 queries that do NOT share exact words with the FAQ (e.g., `"cost"` vs `"price"`, `"pwd"` vs `"password"`) and screenshot the results in your README.',
            },
          ],
          recommended_resources: [
            { title: 'Sentence-Transformers Quickstart', url: 'https://www.sbert.net/docs/quickstart.html' },
            { title: 'Scikit-Learn Cosine Similarity', url: 'https://scikit-learn.org/stable/modules/generated/sklearn.metrics.pairwise.cosine_similarity.html' },
          ],
          common_mistakes: [
            'Re-computing all FAQ embeddings on every single user query instead of encoding the FAQ list once.',
            'Not testing synonym queries to prove semantic search actually works.',
          ],
          submission_checklist: [
            '`faqs.json` has at least 15 Q&A items.',
            'Search prints top 3 results with similarity scores.',
            'README shows 3+ synonym test examples with screenshots.',
          ],
        },
        tools: ['Python', 'Sentence-Transformers', 'Scikit-Learn', 'Google Colab', 'GitHub'],
        deliverables: [
          'GitHub repo or Colab notebook',
          '`faqs.json` dataset + search script',
          'README comparing keyword search vs your semantic search',
        ],
        evaluation_criteria: [
          { criterion: 'Semantic Retrieval', description: 'Top matches accurately reflect meaning even without exact keyword overlap.', weight: 35 },
          { criterion: 'Code Clarity', description: 'Clean functions for loading data, embedding, and ranking.', weight: 25 },
          { criterion: 'Testing', description: 'Includes multiple synonym test queries and scores.', weight: 20 },
          { criterion: 'Documentation', description: 'Clear README explaining how embeddings work in simple words.', weight: 20 },
        ],
        allowed_submission_types: ['github_url', 'colab_url', 'text'],
        difficulty: 'Intermediate',
        estimated_hours: 5,
        due_days: 12,
      },
      {
        task_number: 4,
        title: 'Project 04: Citation-Backed PDF Q&A Chatbot (RAG App)',
        slug: 'citation-backed-pdf-qa-chatbot-rag',
        short_description:
          'Build a chatbot that reads your uploaded PDF, finds the exact matching paragraphs, and answers questions while citing which page/chunk the answer came from.',
        description:
          'Normal chatbots sometimes make up facts ("hallucinations"). In this project, you will connect your semantic search from Project 03 to an LLM so the AI answers ONLY from your uploaded PDF and shows the source snippet below every answer.',
        learning_objective:
          'Build a complete Retrieval-Augmented Generation (RAG) pipeline from scratch without hiding behind black-box magic.',
        prerequisites:
          'Completed Project 03 (Embeddings) and Project 01 (LLM API).',
        guide: {
          overview:
            'RAG (Retrieval-Augmented Generation) is the #1 skill companies ask for in Generative AI interviews. Here you will split a PDF into chunks, retrieve the top 3 relevant chunks, and feed only those chunks to the LLM.',
          expected_output:
            'A Streamlit or CLI chatbot where uploading a PDF (like a college handbook or product manual) and asking a question prints a clear answer + "Sources Used: Chunk #4, Chunk #7", and replies "I could not find that in the document" for unrelated questions.',
          learning_objectives: [
            'Split long PDF text into overlapping chunks (e.g., 500 characters with 100 overlap).',
            'Retrieve top-k chunks with embeddings or FAISS/Chroma.',
            'Ground the LLM prompt so it refuses to guess outside the retrieved context.',
          ],
          prerequisites: [
            'Python packages: `pypdf`, `sentence-transformers`, `faiss-cpu` (or `numpy`), `google-genai` / `openai`, `streamlit`.',
          ],
          steps: [
            {
              step: 1,
              title: 'Extract and chunk the PDF text',
              description:
                'Use `pypdf` to read text page-by-page. Write a simple `chunk_text(text, size=500, overlap=100)` function and keep track of each chunk’s page number.',
            },
            {
              step: 2,
              title: 'Index chunks with embeddings',
              description:
                'Encode all chunks using `all-MiniLM-L6-v2` and store them in memory (or FAISS/ChromaDB) so you can quickly find the top 3 matching chunks for any question.',
            },
            {
              step: 3,
              title: 'Build the grounded RAG prompt',
              description:
                'Send the top 3 chunks + user question to the LLM with: "Answer ONLY using the Context below. Cite the page number. If the answer is not in the Context, say I don\'t know based on the uploaded PDF."',
            },
            {
              step: 4,
              title: 'Add a simple chat interface with Streamlit',
              description:
                'Add a file uploader (`st.file_uploader`) and chat box (`st.chat_input`) so users can upload any PDF and ask questions visually.',
            },
            {
              step: 5,
              title: 'Test both valid and out-of-scope questions',
              description:
                'Ask 3 questions that ARE in the PDF and 1 question that is NOT in the PDF (e.g., "Who won the World Cup?") to prove it does not hallucinate.',
            },
          ],
          recommended_resources: [
            { title: 'FAISS Getting Started', url: 'https://github.com/facebookresearch/faiss/wiki/Getting-started' },
            { title: 'Streamlit Chat Elements', url: 'https://docs.streamlit.io/develop/api-reference/chat' },
          ],
          common_mistakes: [
            'Making chunks too tiny (50 chars) so sentences get cut in half, or too huge (5000 chars) so retrieval becomes noisy.',
            'Forgetting to test an unrelated question to verify anti-hallucination behavior.',
          ],
          submission_checklist: [
            'PDF upload + chunking + retrieval + LLM answer all work end-to-end.',
            'Answers cite page/chunk references.',
            'README has screenshots of an answered PDF question and a refused out-of-scope question.',
          ],
        },
        tools: ['Python', 'pypdf', 'Sentence-Transformers', 'FAISS / Chroma', 'Streamlit', 'LLM API'],
        deliverables: [
          'GitHub repo with RAG app code & `requirements.txt`',
          'Sample PDF used for testing',
          'README with architecture diagram and chat screenshots',
        ],
        evaluation_criteria: [
          { criterion: 'RAG Pipeline', description: 'Chunking, embedding retrieval, and grounded LLM generation work smoothly.', weight: 35 },
          { criterion: 'Citations & Grounding', description: 'Refuses unrelated questions and cites matching source chunks.', weight: 25 },
          { criterion: 'User Interface', description: 'Clean Streamlit or CLI experience.', weight: 20 },
          { criterion: 'Documentation', description: 'Clear README explaining setup and test cases.', weight: 20 },
        ],
        allowed_submission_types: ['github_url', 'live_url', 'text'],
        difficulty: 'Intermediate',
        estimated_hours: 7,
        due_days: 18,
      },
      {
        task_number: 5,
        title: 'Project 05 (Capstone): Deployed AI Study & Career Copilot',
        slug: 'deployed-ai-study-career-copilot',
        short_description:
          'Combine everything you learned into one deployed AI web app (Study Buddy, Mock Interviewer, or Career Copilot) with tool-calling and a live public URL.',
        description:
          'Your flagship portfolio project! Build and deploy a live AI web application that helps students — for example, an AI Study & Interview Copilot that can summarize uploaded notes, generate an interactive 5-question quiz, and give feedback on user answers — hosted live on Streamlit Community Cloud or Hugging Face Spaces.',
        learning_objective:
          'Ship a real, publicly accessible Generative AI product from idea to live deployment with clean UX and error handling.',
        prerequisites:
          'Completed Projects 01–04.',
        guide: {
          overview:
            'A live URL you can drop into your resume and LinkedIn makes you stand out immediately. You will build a multi-mode AI copilot (Summarize Notes + Generate Quiz + Chat Q&A) and deploy it online for free.',
          expected_output:
            'A live web URL (Streamlit Cloud / Hugging Face / Vercel) where anyone can paste notes or upload a PDF, switch between "Summarize", "Q&A", and "Practice Quiz" modes, and download their study guide.',
          learning_objectives: [
            'Combine prompt templates, PDF/text parsing, and session state in one cohesive app.',
            'Use simple tool/mode routing (Summarize vs Quiz vs Q&A).',
            'Deploy a Python AI app publicly with Secrets configured safely.',
          ],
          prerequisites: [
            'Free Streamlit Community Cloud account (share.streamlit.io) or Hugging Face account.',
          ],
          steps: [
            {
              step: 1,
              title: 'Choose your app modes & sketch layout',
              description:
                'Build a 3-tab Streamlit (or Next.js/FastAPI) app: Tab 1 = Upload Notes & Summary, Tab 2 = Ask Questions (RAG), Tab 3 = Auto-Generate 5 MCQs with score checker.',
            },
            {
              step: 2,
              title: 'Add clean error handling & loading spinners',
              description:
                'Show `st.spinner("Thinking...")`, catch API/network errors cleanly, and show helpful sample buttons ("Load Sample Notes") so recruiters can test in 1 click!',
            },
            {
              step: 3,
              title: 'Add export/download feature',
              description:
                'Let users download their generated summary or quiz as a `.txt` or `.md` file using `st.download_button`.',
            },
            {
              step: 4,
              title: 'Deploy live for free',
              description:
                'Push to GitHub, connect the repo on Streamlit Community Cloud (or Hugging Face Spaces), add your `GEMINI_API_KEY` in App Secrets, and click Deploy.',
            },
            {
              step: 5,
              title: 'Polish README & share your live link',
              description:
                'Add live demo URL, feature list, and screenshots to your GitHub README, then submit your live URL + GitHub repo.',
            },
          ],
          recommended_resources: [
            { title: 'Deploy Free on Streamlit Cloud', url: 'https://docs.streamlit.io/deploy/streamlit-community-cloud' },
            { title: 'Hugging Face Spaces Guide', url: 'https://huggingface.co/docs/hub/spaces' },
          ],
          common_mistakes: [
            'Forgetting to put all packages in `requirements.txt`, causing deployment to fail.',
            'Not adding a "Try with Sample Input" option for reviewers testing the live app.',
          ],
          submission_checklist: [
            'Live URL loads without errors in an incognito browser tab.',
            'At least 2–3 interactive AI features work cleanly.',
            'GitHub repo includes `requirements.txt` and polished README with live link.',
          ],
        },
        tools: ['Python', 'Streamlit / Next.js', 'LLM API', 'RAG', 'GitHub'],
        deliverables: [
          'Live deployed app URL',
          'Public GitHub repository with `requirements.txt`',
          'README with screenshots and architecture overview',
        ],
        evaluation_criteria: [
          { criterion: 'Live Deployment & Reliability', description: 'App loads online cleanly and handles invalid inputs gracefully.', weight: 30 },
          { criterion: 'AI Features & Utility', description: 'Multiple useful modes work accurately and provide real value.', weight: 30 },
          { criterion: 'UI & User Experience', description: 'Clear labels, loading states, and easy 1-click testing.', weight: 20 },
          { criterion: 'Documentation', description: 'Portfolio-ready README with screenshots and demo link.', weight: 20 },
        ],
        allowed_submission_types: ['live_url', 'github_url', 'text'],
        difficulty: 'Advanced',
        estimated_hours: 10,
        due_days: 26,
      },
    ],
  },

  {
    slug: 'data-science',
    name: 'Data Science',
    short_description:
      'Analyze real datasets with Python & Pandas: clean messy data, explore cricket/Titanic stats, build visual KPI dashboards, group customers, and present insights.',
    description:
      'Master practical Data Science with 5 fun, beginner-friendly projects using Google Colab and real datasets. Move from cleaning messy CSVs and exploring cricket/movie trends to building visual sales dashboards, customer segments, and business reports.',
    level: 'Beginner',
    duration_weeks: 6,
    icon: 'database',
    color: 'cyan',
    display_order: 6,
    skills: ['Python & Pandas Cleaning', 'Exploratory Data Analysis (EDA)', 'Data Visualization & Storytelling'],
    tasks: [
      {
        task_number: 1,
        title: 'Project 01: Titanic / Movie Dataset First Look (Quick Win)',
        slug: 'titanic-movie-dataset-first-look',
        short_description:
          'Load a real CSV dataset in Google Colab with Pandas and answer 5 interesting questions using simple sorting, grouping, and counts.',
        description:
          'Your first 2-hour Data Science win! Open Google Colab (no installation required), load the famous Titanic or Netflix Movies dataset, and uncover 5 surprising facts using basic Pandas commands.',
        learning_objective:
          'Load a CSV file with Pandas, inspect rows/columns, and answer real questions with `value_counts()`, `groupby()`, and `mean()`.',
        prerequisites:
          'Free Google account (for Google Colab) and basic familiarity with Python variables.',
        guide: {
          overview:
            'Every data scientist starts by exploring a new table of data. You will load a CSV directly from a public URL and answer 5 plain-English questions in under 2 hours.',
          expected_output:
            'A clean Google Colab notebook answering 5 questions (e.g., survival rate by passenger class/gender, average ticket fare, or top 5 movie genres) with 2 simple charts.',
          learning_objectives: [
            'Load a dataset with `pd.read_csv()` and inspect it with `.head()`, `.info()`, and `.describe()`.',
            'Filter rows and compute averages using `.groupby()`.',
            'Plot 2 basic bar charts with Matplotlib or Seaborn.',
          ],
          prerequisites: [
            'Google Colab (colab.research.google.com).',
          ],
          steps: [
            {
              step: 1,
              title: 'Open Colab and load the dataset',
              description:
                'Create a new Colab notebook named `01_dataset_exploration.ipynb`. Load the Titanic CSV using `sns.load_dataset("titanic")` (built right into Seaborn — zero file upload needed!).',
            },
            {
              step: 2,
              title: 'Inspect shape and columns',
              description:
                'Run `df.shape`, `df.head(5)`, and `df.info()` to see how many rows, columns, and missing values exist.',
            },
            {
              step: 3,
              title: 'Answer 5 clear questions',
              description:
                'Use Pandas to answer: (1) Overall survival rate, (2) Survival rate by `sex`, (3) Survival rate by `class`, (4) Average `age` and `fare`, (5) Most common embarkation town.',
            },
            {
              step: 4,
              title: 'Create 2 simple charts',
              description:
                'Plot a bar chart of survival by class and a histogram of passenger ages using `sns.barplot` and `sns.histplot` with clear titles.',
            },
            {
              step: 5,
              title: 'Write a 3-line summary & share',
              description:
                'Add a Markdown cell summarizing what you discovered, then export/upload the `.ipynb` notebook to GitHub (or share your public Colab link).',
            },
          ],
          recommended_resources: [
            { title: 'Pandas 10-Minute Guide', url: 'https://pandas.pydata.org/docs/user_guide/10min.html' },
            { title: 'Seaborn Built-In Datasets', url: 'https://seaborn.pydata.org/generated/seaborn.load_dataset.html' },
          ],
          common_mistakes: [
            'Printing raw code outputs without adding titles or short written answers to explain what the numbers mean.',
            'Forgetting to set Colab sharing to "Anyone with the link can view" when submitting a Colab URL.',
          ],
          submission_checklist: [
            'Notebook runs cleanly without errors from top to bottom.',
            'All 5 questions have both code + short plain-English takeaway.',
            'At least 2 labeled charts are included.',
          ],
        },
        tools: ['Python', 'Google Colab', 'Pandas', 'Seaborn', 'GitHub'],
        deliverables: [
          'Google Colab or GitHub `.ipynb` notebook',
          '5 answered data questions + 2 titled charts',
          'Short 3-line takeaway summary',
        ],
        evaluation_criteria: [
          { criterion: 'Correct Pandas Queries', description: 'Grouping, filtering, and averages are computed accurately.', weight: 40 },
          { criterion: 'Chart Clarity', description: 'Charts include titles and readable axis labels.', weight: 30 },
          { criterion: 'Insights & Presentation', description: 'Written takeaways clearly explain what the data shows.', weight: 30 },
        ],
        allowed_submission_types: ['github_url', 'colab_url', 'text'],
        difficulty: 'Beginner',
        estimated_hours: 2,
        due_days: 3,
      },
      {
        task_number: 2,
        title: 'Project 02: Dirty Data Cleaning & Cricket/Sales Prep Pipeline',
        slug: 'dirty-data-cleaning-prep-pipeline',
        short_description:
          'Take a messy dataset with missing cells, duplicates, and broken date strings, and turn it into a spotless, analysis-ready CSV.',
        description:
          'Real-world data is 80% messy! Using a retail sales or cricket player stats dataset (with intentionally added/real missing values and duplicates), you will write a clean Python preprocessing pipeline and report exact "Before vs After" quality stats.',
        learning_objective:
          'Master practical data cleaning: missing value imputation, duplicate removal, type fixing, and creating helpful new columns.',
        prerequisites:
          'Completed Project 01.',
        guide: {
          overview:
            'Before any dashboard or AI model can work, messy data must be cleaned. You will inspect missing values, standardize text/dates, remove duplicates, and export `cleaned_data.csv`.',
          expected_output:
            'A notebook showing a Before/After summary table (e.g., `Missing values: 177 -> 0`, `Duplicates: 12 -> 0`, `Fixed date column`) plus an exported `cleaned_data.csv`.',
          learning_objectives: [
            'Detect missing values (`isnull().sum()`) and duplicates (`duplicated().sum()`).',
            'Choose whether to fill missing values (median/mode) or drop corrupted rows, and explain why.',
            'Parse dates with `pd.to_datetime()` and extract Month/Year columns.',
          ],
          prerequisites: [
            'Google Colab + Pandas.',
          ],
          steps: [
            {
              step: 1,
              title: 'Load a messy CSV dataset',
              description:
                'Download a retail sales, IPL/cricket stats, or Kaggle messy dataset (or create a 200-row messy copy of a sample dataset with blanks, extra spaces, and duplicate rows).',
            },
            {
              step: 2,
              title: 'Create a "Before Cleaning" audit',
              description:
                'Print total rows, `df.isnull().sum()`, `df.duplicated().sum()`, and `df.dtypes` so you have exact starting numbers.',
            },
            {
              step: 3,
              title: 'Fix duplicates, text casing, and types',
              description:
                'Run `df.drop_duplicates()`, strip extra spaces (`str.strip()`), standardize city/category names, and convert price/date strings using `pd.to_numeric` and `pd.to_datetime`.',
            },
            {
              step: 4,
              title: 'Handle missing values thoughtfully',
              description:
                'Fill numeric gaps with median/mean (or category `"Unknown"`) and write a 1-line comment explaining why you chose each rule.',
            },
            {
              step: 5,
              title: 'Export `cleaned_data.csv` & print "After" audit',
              description:
                'Save with `df.to_csv("cleaned_data.csv", index=False)`, print the Before vs After comparison, and push to GitHub.',
            },
          ],
          recommended_resources: [
            { title: 'Pandas Working with Missing Data', url: 'https://pandas.pydata.org/docs/user_guide/missing_data.html' },
            { title: 'Kaggle Public Datasets', url: 'https://www.kaggle.com/datasets' },
          ],
          common_mistakes: [
            'Dropping half the dataset with `dropna()` instead of filling simple missing columns.',
            'Forgetting `inplace=False` / assignment so changes don’t actually save to `df`.',
          ],
          submission_checklist: [
            'Before vs After row & missing-value counts are clearly printed.',
            'Dates, numbers, and text formatting are fixed.',
            'Cleaned CSV or notebook is pushed to GitHub / shared via Colab.',
          ],
        },
        tools: ['Python', 'Pandas', 'NumPy', 'Google Colab', 'GitHub'],
        deliverables: [
          'Cleaning notebook (`.ipynb`) or Python script',
          'Before vs After data quality summary',
          'Exported `cleaned_data.csv`',
        ],
        evaluation_criteria: [
          { criterion: 'Completeness of Cleaning', description: 'Duplicates, types, whitespace, and missing values are properly handled.', weight: 40 },
          { criterion: 'Reasoning', description: 'Explains why each imputation or drop decision was made.', weight: 30 },
          { criterion: 'Reproducibility', description: 'Runs end-to-end and outputs a clean CSV.', weight: 30 },
        ],
        allowed_submission_types: ['github_url', 'colab_url', 'text'],
        difficulty: 'Beginner',
        estimated_hours: 4,
        due_days: 7,
      },
      {
        task_number: 3,
        title: 'Project 03: Retail Sales & Revenue Visual Dashboard',
        slug: 'retail-sales-revenue-visual-dashboard',
        short_description:
          'Create 5 clear, colorful business charts (monthly revenue trend, top products, regional split, weekday patterns) and uncover what drives sales.',
        description:
          'Managers don’t want raw tables — they want visual answers! Using a clean retail or e-commerce dataset, you will create a multi-chart dashboard in Python (Matplotlib/Seaborn/Plotly) or Power BI showing trends, top performers, and hidden bottlenecks.',
        learning_objective:
          'Pick the right chart type for each business question and design clean, readable visualizations.',
        prerequisites:
          'Completed Project 02.',
        guide: {
          overview:
            'Turn numbers into a visual story. You will build 5 distinct charts — line trend, horizontal bar, heatmap/grouped bar, box/violin or distribution, and correlation view — each with a 2-line business insight.',
          expected_output:
            'A notebook (or Power BI/Plotly HTML export) containing 5 clearly titled charts and a written insight below each chart (e.g., *"Electronics generates 42% of revenue, peaking in November"*).',
          learning_objectives: [
            'Choose appropriate charts for time trends, rankings, proportions, and correlations.',
            'Format currency/percentage labels, legends, and figure sizes so text never overlaps.',
            'Write concise, decision-focused insights under every chart.',
          ],
          prerequisites: [
            'Sample Retail/Superstore CSV + Matplotlib/Seaborn/Plotly (or Power BI Desktop).',
          ],
          steps: [
            {
              step: 1,
              title: 'Define 5 business questions',
              description:
                'List 5 questions: (1) How did monthly revenue change over time? (2) Which 10 products earn the most? (3) Which region/city performs best? (4) How do order sizes distribute? (5) Does discount affect profit?',
            },
            {
              step: 2,
              title: 'Build Chart 1 & 2 (Trend + Top Ranking)',
              description:
                'Plot a monthly revenue line chart and a sorted horizontal bar chart for top 10 products/categories.',
            },
            {
              step: 3,
              title: 'Build Chart 3 & 4 (Comparison + Distribution)',
              description:
                'Create a grouped bar chart comparing regions/categories and a histogram/boxplot of order totals.',
            },
            {
              step: 4,
              title: 'Build Chart 5 (Correlation / Discount vs Profit)',
              description:
                'Plot a scatter plot or correlation heatmap showing relationships between price, discount, quantity, and profit.',
            },
            {
              step: 5,
              title: 'Add takeaways & export screenshots',
              description:
                'Write a 2-sentence takeaway under each chart, save chart images to an `images/` folder, and show them in your GitHub README.',
            },
          ],
          recommended_resources: [
            { title: 'Seaborn Gallery & Examples', url: 'https://seaborn.pydata.org/examples/index.html' },
            { title: 'Plotly Express Python Docs', url: 'https://plotly.com/python/plotly-express/' },
          ],
          common_mistakes: [
            'Using pie charts with 15 tiny unreadable slices instead of a clean horizontal bar chart.',
            'Leaving overlapping x-axis date labels (`plt.xticks(rotation=45)` fixes this!).',
          ],
          submission_checklist: [
            'All 5 charts have clear titles, axis labels, and readable legends.',
            'Each chart includes a plain-English takeaway.',
            'Screenshots are visible directly in GitHub README or Colab.',
          ],
        },
        tools: ['Python', 'Matplotlib', 'Seaborn / Plotly', 'Pandas', 'GitHub'],
        deliverables: [
          'Notebook / Dashboard file with 5 charts',
          'Chart screenshots in README',
          'Written business takeaways for each chart',
        ],
        evaluation_criteria: [
          { criterion: 'Visual Design', description: 'Charts are clean, legible, properly labeled, and uncluttered.', weight: 35 },
          { criterion: 'Variety & Fit', description: 'Uses appropriate chart types for time series, rankings, and relationships.', weight: 30 },
          { criterion: 'Storytelling', description: 'Insights highlight real patterns useful to a business.', weight: 35 },
        ],
        allowed_submission_types: ['github_url', 'colab_url', 'live_url', 'text'],
        difficulty: 'Intermediate',
        estimated_hours: 6,
        due_days: 12,
      },
      {
        task_number: 4,
        title: 'Project 04: Customer Segmentation Using K-Means Clustering',
        slug: 'customer-segmentation-kmeans-clustering',
        short_description:
          'Group mall or e-commerce shoppers into clear customer personas (like "Budget Shoppers", "VIP Big Spenders") using K-Means.',
        description:
          'Marketing teams can’t send the same offer to everyone. You will take customer spending and income/frequency data, group shoppers automatically using K-Means clustering, and name each customer persona with a custom marketing idea.',
        learning_objective:
          'Understand unsupervised clustering, feature scaling, picking the right number of groups with the Elbow Method, and naming business personas.',
        prerequisites:
          'Completed Project 03.',
        guide: {
          overview:
            'K-Means finds natural groups in customer data without needing pre-existing labels. You will scale features, find the best `k` using an Elbow plot, visualize clusters, and profile each group.',
          expected_output:
            'An Elbow curve + 2D color-coded cluster scatter plot showing 4–5 distinct customer groups, plus a summary table naming each group and suggesting a marketing action.',
          learning_objectives: [
            'Scale numbers fairly using `StandardScaler` so large values don’t dominate.',
            'Use the Elbow Method to select an optimal number of clusters (`k`).',
            'Translate cluster averages into human-friendly customer personas.',
          ],
          prerequisites: [
            'Google Colab + `scikit-learn` (use the classic Mall Customers dataset or RFM retail data).',
          ],
          steps: [
            {
              step: 1,
              title: 'Load and inspect customer features',
              description:
                'Load customer data (e.g., Age, Annual Income, Spending Score — or Recency, Frequency, Monetary value). Check distributions first.',
            },
            {
              step: 2,
              title: 'Scale the numeric columns',
              description:
                'Apply `StandardScaler()` from `sklearn.preprocessing` on your chosen clustering columns.',
            },
            {
              step: 3,
              title: 'Plot the Elbow curve (`k = 1 to 10`)',
              description:
                'Loop `KMeans(n_clusters=k)` for `k` from 1 to 10, store `kmeans.inertia_`, and plot the line chart to pick the clear bend ("elbow") — usually `k = 4` or `5`.',
            },
            {
              step: 4,
              title: 'Fit final K-Means and plot clusters',
              description:
                'Fit `KMeans` with your chosen `k`, attach `df["Cluster"] = labels`, and draw a color-coded scatter plot with cluster centers marked.',
            },
            {
              step: 5,
              title: 'Name your personas & write recommendations',
              description:
                'Run `df.groupby("Cluster").mean()`, give each cluster a catchy name (e.g., "Loyal VIPs", "Deal Hunters"), and suggest 1 offer per group.',
            },
          ],
          recommended_resources: [
            { title: 'Scikit-Learn KMeans Docs', url: 'https://scikit-learn.org/stable/modules/generated/sklearn.cluster.KMeans.html' },
            { title: 'StandardScaler Guide', url: 'https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.StandardScaler.html' },
          ],
          common_mistakes: [
            'Forgetting to scale features before running K-Means.',
            'Stopping at cluster numbers (`0, 1, 2`) without explaining who those customers actually are.',
          ],
          submission_checklist: [
            'Includes Elbow plot + colored cluster scatter plot.',
            'Includes a `groupby("Cluster").mean()` summary table.',
            'Every cluster has a persona name and 1 practical marketing recommendation.',
          ],
        },
        tools: ['Python', 'Scikit-Learn', 'Pandas', 'Matplotlib / Seaborn', 'GitHub'],
        deliverables: [
          'Segmentation notebook (`.ipynb`)',
          'Elbow & Cluster visualization screenshots',
          'Persona table + marketing recommendations',
        ],
        evaluation_criteria: [
          { criterion: 'Clustering Technique', description: 'Proper scaling, Elbow method justification, and clean K-Means execution.', weight: 35 },
          { criterion: 'Visual Clarity', description: 'Clusters and centroids are easy to distinguish visually.', weight: 30 },
          { criterion: 'Business Personas', description: 'Each group is meaningfully interpreted with actionable ideas.', weight: 35 },
        ],
        allowed_submission_types: ['github_url', 'colab_url', 'text'],
        difficulty: 'Intermediate',
        estimated_hours: 6,
        due_days: 18,
      },
      {
        task_number: 5,
        title: 'Project 05 (Capstone): Sales Forecast & Executive Insights Case Study',
        slug: 'sales-forecast-executive-insights-case-study',
        short_description:
          'Combine EDA, a simple predictive model, and an executive PDF/README report that answers a real business problem from end to end.',
        description:
          'Bring together cleaning, charts, and simple prediction into a portfolio-ready Data Science Case Study! Pick a business dataset (e-commerce sales, telecom churn, or bike rentals), predict a target metric, measure accuracy, and publish a clear decision report for non-technical leaders.',
        learning_objective:
          'Deliver an end-to-end Data Science project that links data cleaning, visualization, modeling, and business recommendations.',
        prerequisites:
          'Completed Projects 01–04.',
        guide: {
          overview:
            'Recruiters love seeing a complete case study on GitHub that reads like a real analyst report — not just raw code cells. You will clean data, train a baseline predictor, compare it with a second model, and summarize top recommendations.',
          expected_output:
            'A polished GitHub repository containing your clean notebook, a `README.md` written as a 1-page Executive Case Study (Problem -> Key Charts -> Model Accuracy -> Top 3 Business Actions), and reproducible steps.',
          learning_objectives: [
            'Split data properly into train and test sets (`train_test_split`).',
            'Compare a baseline model vs an improved model using simple error/accuracy scores.',
            'Write an executive summary understandable by anyone, even non-coders.',
          ],
          prerequisites: [
            'Google Colab / Jupyter + Pandas + Scikit-Learn.',
          ],
          steps: [
            {
              step: 1,
              title: 'Pick a real business question',
              description:
                'Choose one dataset and define your goal clearly (e.g., "Predict which telecom customers might cancel next month" or "Predict daily store sales").',
            },
            {
              step: 2,
              title: 'Clean & explore top drivers',
              description:
                'Clean missing values, engineer 2–3 helpful features, and create 3 high-impact charts showing what affects your target most.',
            },
            {
              step: 3,
              title: 'Train & compare 2 models',
              description:
                'Use `train_test_split(test_size=0.2, random_state=42)`. Train a simple model (Linear/Logistic Regression) and a tree model (Random Forest) and compare their test scores.',
            },
            {
              step: 4,
              title: 'Plot top feature importances',
              description:
                'Show a bar chart of the top 5 factors driving the prediction (e.g., Contract Type, Monthly Charges, or Season).',
            },
            {
              step: 5,
              title: 'Publish your Case Study README',
              description:
                'Write a structured GitHub README with Problem, Data Summary, 3 Visuals, Model Comparison Table, and 3 Clear Recommendations.',
            },
          ],
          recommended_resources: [
            { title: 'Scikit-Learn Model Evaluation Guide', url: 'https://scikit-learn.org/stable/modules/model_evaluation.html' },
          ],
          common_mistakes: [
            'Evaluating accuracy on training data instead of unseen test data.',
            'Writing a giant wall of code with no README summary for hiring managers.',
          ],
          submission_checklist: [
            'Train/test split and 2-model comparison included.',
            'Top feature drivers are visualized clearly.',
            'GitHub README reads like a crisp portfolio case study with embedded charts.',
          ],
        },
        tools: ['Python', 'Pandas', 'Scikit-Learn', 'Matplotlib / Seaborn', 'GitHub'],
        deliverables: [
          'End-to-end Jupyter/Colab notebook',
          'Portfolio Case Study `README.md` with embedded charts',
          '3 actionable business recommendations backed by numbers',
        ],
        evaluation_criteria: [
          { criterion: 'End-to-End Workflow', description: 'Cleaning, EDA, feature prep, and train/test validation are sound.', weight: 30 },
          { criterion: 'Model Comparison', description: 'Compares 2 models fairly using proper test metrics.', weight: 25 },
          { criterion: 'Visualizations', description: 'Charts clearly explain drivers and results.', weight: 20 },
          { criterion: 'Executive Storytelling', description: 'README clearly communicates business value.', weight: 25 },
        ],
        allowed_submission_types: ['github_url', 'colab_url', 'text'],
        difficulty: 'Advanced',
        estimated_hours: 9,
        due_days: 26,
      },
    ],
  },

  {
    slug: 'ai-machine-learning',
    name: 'AI & Machine Learning',
    short_description:
      'Learn Machine Learning step-by-step: start with your first Iris classifier, predict house prices, detect spam/churn, inspect model errors, and launch a live ML web app.',
    description:
      'Build real ML models from scratch in Python using Google Colab and Scikit-Learn. Start with a 2-hour starter notebook, progress through regression and classification with ROC/confusion-matrix checks, and finish by deploying a live prediction web app.',
    level: 'Intermediate',
    duration_weeks: 6,
    icon: 'cpu',
    color: 'pink',
    display_order: 7,
    skills: ['Python & NumPy/Pandas', 'Regression & Classification', 'Model Evaluation & Deployment'],
    tasks: [
      {
        task_number: 1,
        title: 'Project 01: Your First ML Model — Iris Flower Classifier (Quick Win)',
        slug: 'first-ml-model-iris-flower-classifier',
        short_description:
          'Write your first 25 lines of Machine Learning in Google Colab to predict flower species and measure accuracy on unseen test data.',
        description:
          'Machine Learning doesn’t have to be intimidating! In under 2 hours, you will load the built-in Iris dataset, split it into training and testing parts, train a Decision Tree / KNN classifier, and see it predict new flower measurements accurately.',
        learning_objective:
          'Understand the core ML workflow: Load Data -> Split Train/Test -> Fit Model -> Predict -> Check Accuracy.',
        prerequisites:
          'Free Google account (Google Colab) and basic Python.',
        guide: {
          overview:
            'Every supervised ML project follows the same 5-step loop. Mastering that loop on a clean, fast dataset gives you instant confidence for bigger models.',
          expected_output:
            'A Colab notebook showing test accuracy (e.g., `96.7%`), a small confusion matrix plot, and predictions on 3 custom flower measurements you typed in.',
          learning_objectives: [
            'Separate features (`X`) from target labels (`y`).',
            'Use `train_test_split` so you never test on data the model memorized.',
            'Predict on brand-new custom input arrays.',
          ],
          prerequisites: [
            'Google Colab (zero local setup required).',
          ],
          steps: [
            {
              step: 1,
              title: 'Load the Iris dataset from Scikit-Learn',
              description:
                'Import `load_iris` from `sklearn.datasets`, create a Pandas DataFrame of petal/sepal measurements, and print the first 5 rows.',
            },
            {
              step: 2,
              title: 'Split into Train (80%) and Test (20%)',
              description:
                'Call `train_test_split(X, y, test_size=0.2, random_state=42)` and print the shapes of `X_train` and `X_test`.',
            },
            {
              step: 3,
              title: 'Train a simple classifier',
              description:
                'Create `model = DecisionTreeClassifier(random_state=42)` (or `KNeighborsClassifier`), call `model.fit(X_train, y_train)`, and predict `y_pred = model.predict(X_test)`.',
            },
            {
              step: 4,
              title: 'Check accuracy and plot Confusion Matrix',
              description:
                'Print `accuracy_score(y_test, y_pred)` and display `ConfusionMatrixDisplay.from_predictions(y_test, y_pred)`.',
            },
            {
              step: 5,
              title: 'Test 3 custom inputs & share',
              description:
                'Pass 3 custom `[sepal_len, sepal_wid, petal_len, petal_wid]` lists to `model.predict(...)`, print the predicted species names, and upload to GitHub.',
            },
          ],
          recommended_resources: [
            { title: 'Scikit-Learn Getting Started', url: 'https://scikit-learn.org/stable/getting_started.html' },
            { title: 'Google Colab', url: 'https://colab.research.google.com/' },
          ],
          common_mistakes: [
            'Checking accuracy on `X_train` instead of `X_test`.',
            'Forgetting `random_state=42`, making results change randomly on every run.',
          ],
          submission_checklist: [
            'Uses `train_test_split` properly.',
            'Includes accuracy score and confusion matrix visual.',
            'Tests at least 3 custom inputs and saves notebook to GitHub/Colab.',
          ],
        },
        tools: ['Python', 'Scikit-Learn', 'Pandas', 'Google Colab', 'GitHub'],
        deliverables: [
          'Colab/GitHub notebook',
          'Accuracy score + Confusion Matrix screenshot',
          'Custom prediction test examples',
        ],
        evaluation_criteria: [
          { criterion: 'ML Workflow', description: 'Clean train/test split, fitting, and evaluation.', weight: 40 },
          { criterion: 'Custom Testing', description: 'Predicts new custom inputs clearly.', weight: 30 },
          { criterion: 'Clarity & Notes', description: 'Simple explanations in markdown cells/README.', weight: 30 },
        ],
        allowed_submission_types: ['github_url', 'colab_url', 'text'],
        difficulty: 'Beginner',
        estimated_hours: 2,
        due_days: 3,
      },
      {
        task_number: 2,
        title: 'Project 02: House Price Predictor (Regression)',
        slug: 'house-price-predictor-regression',
        short_description:
          'Predict real-world housing prices from size, rooms, and location features, and compare Linear Regression against Random Forest.',
        description:
          'Regression predicts continuous numbers like prices, salaries, or temperatures. Using the California Housing (built into Scikit-Learn) or a House Prices CSV, you will build a clean preprocessing + regression pipeline and measure how close your predictions are in real dollars.',
        learning_objective:
          'Train regression models, encode/scale features cleanly, and interpret MAE and RMSE error metrics.',
        prerequisites:
          'Completed Project 01.',
        guide: {
          overview:
            'Learn how to predict numbers accurately and check which model makes smaller mistakes using MAE (average error) and R² score.',
          expected_output:
            'A notebook comparing Linear Regression vs RandomForestRegressor with a "Predicted vs Actual Price" scatter plot and MAE/RMSE scores.',
          learning_objectives: [
            'Understand regression error metrics: MAE, RMSE, and R².',
            'Use a Scikit-Learn `Pipeline` + `StandardScaler` to prevent data leakage.',
            'Visualize Predicted vs Actual prices to spot big errors.',
          ],
          prerequisites: [
            'Google Colab + `scikit-learn`.',
          ],
          steps: [
            {
              step: 1,
              title: 'Load the housing dataset',
              description:
                'Use `fetch_california_housing(as_frame=True)` from `sklearn.datasets` (or a clean Kaggle House Price CSV) and inspect correlations with price.',
            },
            {
              step: 2,
              title: 'Split and build a clean Pipeline',
              description:
                'Split 80/20. Create a `Pipeline([("scaler", StandardScaler()), ("model", LinearRegression())])` and fit it on training data.',
            },
            {
              step: 3,
              title: 'Train a second model (Random Forest)',
              description:
                'Fit `RandomForestRegressor(n_estimators=100, random_state=42)` on the same split.',
            },
            {
              step: 4,
              title: 'Compare MAE, RMSE, and R²',
              description:
                'Print a clean comparison table showing MAE, RMSE, and R² on `X_test` for both models, and explain which won and why.',
            },
            {
              step: 5,
              title: 'Plot Predicted vs Actual & save model',
              description:
                'Draw a scatter plot of actual vs predicted prices with a diagonal reference line, and save the winning model using `joblib.dump(...)`.',
            },
          ],
          recommended_resources: [
            { title: 'Scikit-Learn Pipelines Guide', url: 'https://scikit-learn.org/stable/modules/compose.html' },
            { title: 'California Housing Dataset Docs', url: 'https://scikit-learn.org/stable/modules/generated/sklearn.datasets.fetch_california_housing.html' },
          ],
          common_mistakes: [
            'Calling `scaler.fit_transform()` on the entire dataset before splitting (causes data leakage!).',
            'Reporting only R² without showing MAE in real price units.',
          ],
          submission_checklist: [
            'Two regression models compared fairly on the same test set.',
            'Shows MAE, RMSE, and R² scores.',
            'Includes Predicted vs Actual scatter plot and saved `.joblib` model.',
          ],
        },
        tools: ['Python', 'Scikit-Learn', 'Pandas', 'Joblib', 'GitHub'],
        deliverables: [
          'Regression notebook (`.ipynb`)',
          'Model comparison table + Predicted vs Actual chart',
          'Exported `.joblib` model file',
        ],
        evaluation_criteria: [
          { criterion: 'No Data Leakage', description: 'Scaling/preprocessing fits only on training data.', weight: 35 },
          { criterion: 'Model Comparison', description: 'Compares Linear Regression and Random Forest with MAE/RMSE/R².', weight: 35 },
          { criterion: 'Visualization & Notes', description: 'Clear scatter plot and plain-English explanation.', weight: 30 },
        ],
        allowed_submission_types: ['github_url', 'colab_url', 'text'],
        difficulty: 'Beginner',
        estimated_hours: 4,
        due_days: 7,
      },
      {
        task_number: 3,
        title: 'Project 03: SMS Spam / Movie Review Classifier (NLP + ML)',
        slug: 'sms-spam-movie-review-classifier',
        short_description:
          'Turn raw text messages into numbers with TF-IDF and train a smart classifier that flags Spam vs Safe messages (with ROC-AUC & F1 scores).',
        description:
          'Computers can’t read English words directly. In this practical NLP project, you will convert real SMS or review text into TF-IDF vectors, train Naive Bayes and Logistic Regression classifiers, and test them on your own custom text messages.',
        learning_objective:
          'Transform text data using `TfidfVectorizer` and evaluate classifiers using Precision, Recall, F1-score, and ROC-AUC.',
        prerequisites:
          'Completed Project 02.',
        guide: {
          overview:
            'Spam filtering is one of the most relatable ML applications ever. You will learn why Accuracy alone can lie on imbalanced data and how Precision/Recall keep false alarms low.',
          expected_output:
            'A trained TF-IDF + Logistic Regression pipeline with Confusion Matrix, ROC curve, F1 score, and a helper function `check_message("Win a free iPhone now!")` returning `"SPAM (98% confidence)"`.',
          learning_objectives: [
            'Clean text and vectorize sentences using `TfidfVectorizer`.',
            'Read a `classification_report` (Precision, Recall, F1) and ROC curve.',
            'Build a reusable prediction function for live text input.',
          ],
          prerequisites: [
            'Google Colab + SMS Spam Collection CSV (or IMDB/Movie Reviews dataset).',
          ],
          steps: [
            {
              step: 1,
              title: 'Load and inspect text dataset',
              description:
                'Load an SMS Spam dataset (or sample spam/ham CSV), check class balance (`value_counts()`), and convert labels (`ham -> 0`, `spam -> 1`).',
            },
            {
              step: 2,
              title: 'Build TF-IDF + Classifier Pipeline',
              description:
                'Combine `TfidfVectorizer(stop_words="english")` with `MultinomialNB()` and `LogisticRegression()` in two separate `Pipeline` objects.',
            },
            {
              step: 3,
              title: 'Evaluate with Confusion Matrix & ROC Curve',
              description:
                'Print `classification_report` and plot `RocCurveDisplay.from_estimator(...)` for both models.',
            },
            {
              step: 4,
              title: 'Write a live `predict_text()` helper',
              description:
                'Write a Python function taking any string, returning the label (`Spam` / `Not Spam`) and `predict_proba` percentage.',
            },
            {
              step: 5,
              title: 'Test 5 tricky messages & save pipeline',
              description:
                'Test 3 spammy messages and 2 normal messages, inspect any wrong predictions, and save the best pipeline with `joblib`.',
            },
          ],
          recommended_resources: [
            { title: 'Scikit-Learn Text Feature Extraction', url: 'https://scikit-learn.org/stable/modules/feature_extraction.html#text-feature-extraction' },
            { title: 'ROC Curve Display Docs', url: 'https://scikit-learn.org/stable/modules/generated/sklearn.metrics.RocCurveDisplay.html' },
          ],
          common_mistakes: [
            'Fitting `TfidfVectorizer` before `train_test_split`.',
            'Judging imbalanced spam datasets solely by Accuracy.',
          ],
          submission_checklist: [
            'Uses `Pipeline` with `TfidfVectorizer` + classifier.',
            'Includes Confusion Matrix, Precision/Recall/F1, and ROC-AUC plot.',
            'Tests 5 custom messages with confidence percentages.',
          ],
        },
        tools: ['Python', 'Scikit-Learn', 'TF-IDF', 'Joblib', 'GitHub'],
        deliverables: [
          'Text Classification notebook',
          'Classification report + ROC curve screenshot',
          'Saved `spam_classifier.joblib` pipeline',
        ],
        evaluation_criteria: [
          { criterion: 'NLP Pipeline', description: 'Clean TF-IDF + classifier pipeline without leakage.', weight: 35 },
          { criterion: 'Metrics & ROC', description: 'Properly evaluates Precision, Recall, F1, and ROC-AUC.', weight: 35 },
          { criterion: 'Live Testing', description: 'Demonstrates accurate predictions on custom messages.', weight: 30 },
        ],
        allowed_submission_types: ['github_url', 'colab_url', 'text'],
        difficulty: 'Intermediate',
        estimated_hours: 6,
        due_days: 12,
      },
      {
        task_number: 4,
        title: 'Project 04: Customer Churn / Heart Risk Predictor with Model Tuning',
        slug: 'customer-churn-risk-predictor-tuning',
        short_description:
          'Handle mixed text + numeric columns using `ColumnTransformer`, tune model settings with Cross-Validation, and explain what causes churn/risk.',
        description:
          'Real tables mix numbers (Age, Monthly Fee) and categories (City, Plan Type). You will build a production-style `ColumnTransformer` pipeline on a Telecom Churn or Health Risk dataset, tune hyperparameters with `GridSearchCV`, and visualize top risk factors.',
        learning_objective:
          'Handle mixed data types professionally (`OneHotEncoder` + `SimpleImputer` + `StandardScaler`) and tune models using cross-validation.',
        prerequisites:
          'Completed Project 03.',
        guide: {
          overview:
            'This is the exact preprocessing pattern used by ML engineers in production so that raw forms/CSVs go cleanly into a trained model with one `.predict()` call.',
          expected_output:
            'A complete `ColumnTransformer` + tuned Random Forest / Gradient Boosting pipeline with cross-validation score, feature importance chart, and saved `.joblib` artifact.',
          learning_objectives: [
            'Process numeric and categorical columns separately using `ColumnTransformer`.',
            'Use `GridSearchCV` (3–5 folds) to find better model parameters safely.',
            'Interpret top drivers using feature importance plots.',
          ],
          prerequisites: [
            'Google Colab + `scikit-learn`.',
          ],
          steps: [
            {
              step: 1,
              title: 'Load a mixed-column dataset',
              description:
                'Load a Customer Churn or Heart Disease dataset and list which columns are numeric vs categorical.',
            },
            {
              step: 2,
              title: 'Create numeric & categorical transformers',
              description:
                'Build `num_pipe = Pipeline([imputer, scaler])` and `cat_pipe = Pipeline([imputer, OneHotEncoder(handle_unknown="ignore")])`, and combine them inside `ColumnTransformer`.',
            },
            {
              step: 3,
              title: 'Run `GridSearchCV` to tune your model',
              description:
                'Wrap the preprocessor + `RandomForestClassifier` in a Pipeline and test 4–6 parameter combinations (`n_estimators`, `max_depth`) with `cv=3`.',
            },
            {
              step: 4,
              title: 'Check test metrics & feature importance',
              description:
                'Evaluate the `best_estimator_` on `X_test` and plot the top 8 most important features.',
            },
            {
              step: 5,
              title: 'Save full end-to-end pipeline',
              description:
                'Save the entire `best_estimator_` (including preprocessing!) with `joblib.dump(..., "churn_pipeline.joblib")` so it’s ready for Project 05.',
            },
          ],
          recommended_resources: [
            { title: 'ColumnTransformer Official Example', url: 'https://scikit-learn.org/stable/auto_examples/compose/plot_column_transformer_mixed_types.html' },
            { title: 'GridSearchCV Docs', url: 'https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.GridSearchCV.html' },
          ],
          common_mistakes: [
            'Forgetting `handle_unknown="ignore"` in `OneHotEncoder`, causing crashes when a new category appears.',
            'Saving only the model without saving the scaler/encoder.',
          ],
          submission_checklist: [
            '`ColumnTransformer` handles both numeric and categorical columns.',
            'Shows `GridSearchCV` best parameters and test-set metrics.',
            'Saved `.joblib` pipeline works on a single raw dictionary/DataFrame row.',
          ],
        },
        tools: ['Python', 'Scikit-Learn', 'ColumnTransformer', 'Joblib', 'GitHub'],
        deliverables: [
          'ML Tuning & Pipeline notebook',
          'Feature importance chart + CV comparison',
          'Exported `churn_pipeline.joblib`',
        ],
        evaluation_criteria: [
          { criterion: 'Pipeline Architecture', description: 'Proper use of `ColumnTransformer` and `OneHotEncoder`.', weight: 35 },
          { criterion: 'Tuning & Validation', description: 'Uses cross-validation (`GridSearchCV`) and evaluates on held-out test data.', weight: 35 },
          { criterion: 'Explainability', description: 'Plots and explains top feature importances.', weight: 30 },
        ],
        allowed_submission_types: ['github_url', 'colab_url', 'text'],
        difficulty: 'Intermediate',
        estimated_hours: 7,
        due_days: 18,
      },
      {
        task_number: 5,
        title: 'Project 05 (Capstone): Live ML Prediction Web App (Streamlit / FastAPI)',
        slug: 'live-ml-prediction-web-app',
        short_description:
          'Turn your saved `.joblib` model into a real interactive web app where anyone can enter values and get instant ML predictions online.',
        description:
          'Models stuck inside notebooks never reach users! Take one of your saved `.joblib` models (House Price, Spam Detector, or Churn Predictor) and build a sleek web interface using Streamlit (or FastAPI + HTML) deployed live online.',
        learning_objective:
          'Bridge Machine Learning and real software engineering by serving predictions through a live, user-friendly web interface.',
        prerequisites:
          'Completed Projects 02–04 (saved `.joblib` model).',
        guide: {
          overview:
            'Load your saved `.joblib` file once when the app starts, build clean sliders/inputs for the user, show the prediction + confidence score, and host it live for free on Streamlit Cloud.',
          expected_output:
            'A working public URL where anyone can enter values (or click "Try Sample Input"), click "Predict", and immediately see the model’s result.',
          learning_objectives: [
            'Load a serialized `.joblib` pipeline cleanly inside a web app.',
            'Validate user inputs and display friendly probability/prediction cards.',
            'Deploy a Python ML web app publicly from GitHub.',
          ],
          prerequisites: [
            'Free Streamlit Community Cloud account + GitHub repo with `app.py`, `requirements.txt`, and `model.joblib`.',
          ],
          steps: [
            {
              step: 1,
              title: 'Create `app.py` and load your `.joblib` pipeline',
              description:
                'Use `@st.cache_resource` in Streamlit (or startup load in FastAPI) to load your saved pipeline once without reloading on every click.',
            },
            {
              step: 2,
              title: 'Build a clean input form',
              description:
                'Add clear inputs (`st.number_input`, `st.selectbox`, or `st.text_area`) matching the exact column names your pipeline expects.',
            },
            {
              step: 3,
              title: 'Display prediction & confidence nicely',
              description:
                'Format the inputs into a 1-row DataFrame, run `pipeline.predict(df)` (and `predict_proba`), and display a styled success/warning card.',
            },
            {
              step: 4,
              title: 'Create `requirements.txt` with exact libraries',
              description:
                'List `streamlit`, `scikit-learn`, `pandas`, `joblib` (matching the Scikit-Learn version you trained with!) so cloud deployment installs smoothly.',
            },
            {
              step: 5,
              title: 'Deploy live & document in README',
              description:
                'Deploy on Streamlit Community Cloud (or Render/Hugging Face Spaces), test in incognito mode, and submit the live URL + GitHub repo.',
            },
          ],
          recommended_resources: [
            { title: 'Streamlit Caching & Deployment', url: 'https://docs.streamlit.io/deploy/streamlit-community-cloud' },
            { title: 'FastAPI First Steps', url: 'https://fastapi.tiangolo.com/tutorial/first-steps/' },
          ],
          common_mistakes: [
            'Training with Scikit-Learn 1.5 in Colab and deploying with a mismatched older version in `requirements.txt`.',
            'Passing raw arrays with mismatched column names to a `ColumnTransformer` that expects a DataFrame.',
          ],
          submission_checklist: [
            'Live URL loads and returns predictions cleanly.',
            'Handles edge-case/empty inputs without crashing.',
            'README includes live demo link, screenshots, and model accuracy summary.',
          ],
        },
        tools: ['Python', 'Streamlit / FastAPI', 'Scikit-Learn', 'Joblib', 'GitHub'],
        deliverables: [
          'Live deployed ML web app URL',
          'GitHub repository (`app.py`, `requirements.txt`, `.joblib` model)',
          'README with live link and screenshots',
        ],
        evaluation_criteria: [
          { criterion: 'Live Deployment', description: 'App runs cleanly online and makes real-time predictions.', weight: 35 },
          { criterion: 'Code & Reliability', description: 'Proper model caching, input formatting, and error handling.', weight: 25 },
          { criterion: 'User Experience', description: 'Clear labels, sample inputs, and understandable prediction display.', weight: 20 },
          { criterion: 'Documentation', description: 'Complete README with screenshots and instructions.', weight: 20 },
        ],
        allowed_submission_types: ['live_url', 'github_url', 'text'],
        difficulty: 'Advanced',
        estimated_hours: 8,
        due_days: 26,
      },
    ],
  },

  {
    slug: 'deep-learning',
    name: 'Deep Learning',
    short_description:
      'Build real neural networks in Google Colab: recognize handwritten digits, classify photos with CNNs, detect review sentiment, use Transfer Learning, and launch a live Gradio demo.',
    description:
      'Learn Deep Learning clearly without getting lost in heavy math. Across 5 guided Colab projects using PyTorch or TensorFlow/Keras, you will build digit recognizers, image classifiers, text sentiment models, transfer-learning detectors, and a shareable AI demo.',
    level: 'Advanced',
    duration_weeks: 6,
    icon: 'cpu',
    color: 'purple',
    display_order: 13,
    skills: ['PyTorch / Keras Fundamentals', 'CNNs & Transfer Learning', 'Transformers & Gradio Demos'],
    tasks: [
      {
        task_number: 1,
        title: 'Project 01: Handwritten Digit Recognizer (First Neural Network — Quick Win)',
        slug: 'handwritten-digit-recognizer-first-neural-network',
        short_description:
          'Build your very first neural network in Google Colab to recognize handwritten digits (0–9) from the MNIST dataset and visualize its predictions.',
        description:
          'Demystify neural networks in 2 hours! Using free Google Colab GPU/CPU, you will load 28×28 pixel handwritten digits (`0–9`), build a simple 3-layer neural network, watch training loss drop epoch by epoch, and inspect real predicted digits.',
        learning_objective:
          'Understand layers, activation functions (`ReLU`, `Softmax`), epochs, loss, and accuracy in a working neural network.',
        prerequisites:
          'Free Google Colab account and basic Python.',
        guide: {
          overview:
            'MNIST is the "Hello World" of Deep Learning. Seeing a neural network correctly read messy handwritten numbers in minutes makes deep learning click immediately.',
          expected_output:
            'A Colab notebook achieving >=95% test accuracy on MNIST digits, with a plot of Training vs Validation Loss and a 3×3 grid of test images showing Predicted vs Actual labels.',
          learning_objectives: [
            'Normalize image pixel values from `0–255` down to `0–1`.',
            'Build a 3-layer neural network (`Flatten -> Linear/Dense -> ReLU -> Output`).',
            'Plot training vs validation curves to verify learning.',
          ],
          prerequisites: [
            'Google Colab with PyTorch or TensorFlow/Keras.',
          ],
          steps: [
            {
              step: 1,
              title: 'Load the MNIST dataset',
              description:
                'Load MNIST using `torchvision.datasets.MNIST` or `tf.keras.datasets.mnist.load_data()` and display 6 sample digits with `plt.imshow`.',
            },
            {
              step: 2,
              title: 'Normalize pixel values',
              description:
                'Divide pixel arrays by `255.0` so numbers sit between `0` and `1` (neural networks train much faster this way!).',
            },
            {
              step: 3,
              title: 'Define a simple 3-layer neural network',
              description:
                'Flatten the `28×28` image into `784` inputs, add one hidden layer of `128` neurons (`ReLU`), and an output layer of `10` classes.',
            },
            {
              step: 4,
              title: 'Train for 5–10 epochs & plot curves',
              description:
                'Train using Adam optimizer and CrossEntropy loss, then plot Accuracy & Loss per epoch.',
            },
            {
              step: 5,
              title: 'Display sample predictions & save',
              description:
                'Show 9 test images with `"Pred: 7 | True: 7"` titles and upload the notebook to GitHub.',
            },
          ],
          recommended_resources: [
            { title: 'PyTorch Quickstart Tutorial', url: 'https://pytorch.org/tutorials/beginner/basics/quickstart_tutorial.html' },
            { title: 'Keras MNIST Guide', url: 'https://keras.io/examples/vision/mnist_convnet/' },
          ],
          common_mistakes: [
            'Forgetting to normalize pixels (`0–255`), causing slow or unstable training.',
            'Mismatching input shapes (`28×28` vs flattened `784`).',
          ],
          submission_checklist: [
            'Test accuracy >= 95% clearly printed.',
            'Loss/accuracy curve plot included.',
            'Sample grid of predicted digit images shown.',
          ],
        },
        tools: ['Python', 'PyTorch / TensorFlow', 'Google Colab', 'Matplotlib', 'GitHub'],
        deliverables: [
          'Colab/GitHub notebook',
          'Loss & accuracy curve screenshot',
          '3×3 predicted digit grid screenshot',
        ],
        evaluation_criteria: [
          { criterion: 'Model Training', description: 'Data normalized, model trains cleanly and reaches >=95% accuracy.', weight: 40 },
          { criterion: 'Visual Diagnostics', description: 'Includes training curve + visual prediction grid.', weight: 35 },
          { criterion: 'Clarity', description: 'Beginner-friendly notes explaining layers and epochs.', weight: 25 },
        ],
        allowed_submission_types: ['github_url', 'colab_url', 'text'],
        difficulty: 'Beginner',
        estimated_hours: 2,
        due_days: 3,
      },
      {
        task_number: 2,
        title: 'Project 02: Everyday Object / Fashion Image Classifier (CNN)',
        slug: 'everyday-object-fashion-image-classifier-cnn',
        short_description:
          'Upgrade from flat networks to a Convolutional Neural Network (CNN) to classify clothing items or CIFAR-10 photos (cars, planes, cats, dogs).',
        description:
          'Flat neural networks lose 2D image shapes. Here you will build a Convolutional Neural Network (CNN) using `Conv2D`, `MaxPooling`, and `Dropout` on CIFAR-10 or Fashion-MNIST, and compare how much better CNNs see edges and textures!',
        learning_objective:
          'Build a multi-layer CNN, add Dropout to reduce overfitting, and inspect which classes get confused.',
        prerequisites:
          'Completed Project 01 (Turn on free T4 GPU in Colab: Runtime -> Change runtime type -> T4 GPU).',
        guide: {
          overview:
            'CNNs scan small patches across an image to spot shapes regardless of position. You will build a compact CNN, compare Train vs Val accuracy, and inspect misclassified images.',
          expected_output:
            'A Colab notebook with CNN architecture summary, Train/Val accuracy curves, Confusion Matrix across 10 classes, and 5 misclassified examples inspected.',
          learning_objectives: [
            'Stack `Conv2D -> ReLU -> MaxPool` blocks cleanly.',
            'Spot overfitting when Train accuracy climbs far above Validation accuracy, and reduce it with `Dropout` / data augmentation.',
            'Inspect real misclassified images to understand why the model got confused.',
          ],
          prerequisites: [
            'Google Colab with free GPU enabled.',
          ],
          steps: [
            {
              step: 1,
              title: 'Enable Colab GPU and load CIFAR-10 or Fashion-MNIST',
              description:
                'Verify `torch.cuda.is_available()` (or TF GPU), load CIFAR-10 (`10` everyday classes), and visualize 10 labeled samples.',
            },
            {
              step: 2,
              title: 'Add light Data Augmentation',
              description:
                'Apply random horizontal flips (`RandomHorizontalFlip`) on training images so the model generalizes better.',
            },
            {
              step: 3,
              title: 'Build a 2–3 block CNN',
              description:
                'Create 2–3 Conv + ReLU + MaxPool blocks followed by `Dropout(0.3)` and a final 10-class linear layer.',
            },
            {
              step: 4,
              title: 'Train and compare Train vs Val curves',
              description:
                'Train for 10–15 epochs, plot loss/accuracy curves, and print test accuracy.',
            },
            {
              step: 5,
              title: 'Inspect 5 mistakes & document',
              description:
                'Display 5 test images the CNN predicted wrong (e.g. cat mistaken for dog) and note what happened in your README.',
            },
          ],
          recommended_resources: [
            { title: 'PyTorch CIFAR-10 Classifier Tutorial', url: 'https://pytorch.org/tutorials/beginner/blitz/cifar10_tutorial.html' },
          ],
          common_mistakes: [
            'Applying random augmentation to the validation/test set too (only augment training data!).',
            'Training on CPU for 20 epochs instead of switching Colab to free T4 GPU.',
          ],
          submission_checklist: [
            'CNN trains with GPU and logs train vs validation metrics.',
            'Uses Dropout or augmentation.',
            'Shows confusion matrix + 5 inspected mistakes.',
          ],
        },
        tools: ['Python', 'PyTorch / Keras', 'CNN', 'Google Colab GPU', 'GitHub'],
        deliverables: [
          'CNN notebook (`.ipynb`)',
          'Train/Val curve + Confusion Matrix screenshots',
          'Error analysis of 5 misclassified samples',
        ],
        evaluation_criteria: [
          { criterion: 'CNN Architecture', description: 'Correct Conv/Pool/Dropout setup and augmentation.', weight: 35 },
          { criterion: 'Evaluation', description: 'Tracks train vs val curves and confusion matrix.', weight: 35 },
          { criterion: 'Error Analysis', description: 'Inspects wrong predictions thoughtfully.', weight: 30 },
        ],
        allowed_submission_types: ['github_url', 'colab_url', 'text'],
        difficulty: 'Beginner',
        estimated_hours: 4,
        due_days: 7,
      },
      {
        task_number: 3,
        title: 'Project 03: Movie Review Sentiment Neural Net (Text Sequence Model)',
        slug: 'movie-review-sentiment-sequence-model',
        short_description:
          'Build a neural network with word embeddings + LSTM/GRU (or 1D CNN) that reads a movie review and tells if the viewer loved or hated it.',
        description:
          'Images aren’t the only thing Deep Learning handles — text sequences matter too! Using the IMDB movie review dataset, you will turn words into numeric token sequences, pad them to equal length, and train an Embedding + LSTM/GRU model.',
        learning_objective:
          'Understand tokenization, sequence padding, `Embedding` layers, and sequence models (`LSTM` / `GRU`).',
        prerequisites:
          'Completed Project 02.',
        guide: {
          overview:
            'Word order matters: *"not good"* means the opposite of *"good"*. An Embedding + LSTM/GRU layer learns context across words in a sentence.',
          expected_output:
            'A Colab notebook reaching >=82% accuracy on IMDB sentiment, plus a custom test cell where typing 4 of your own movie reviews outputs `"Positive (94%)"` or `"Negative (89%)"`.',
          learning_objectives: [
            'Tokenize sentences into word IDs and pad/truncate sequences to a fixed max length (e.g., 200 words).',
            'Use an `Embedding` layer + `LSTM`/`GRU` for sequence classification.',
            'Predict sentiment on brand-new English sentences.',
          ],
          prerequisites: [
            'Google Colab GPU + Keras/PyTorch.',
          ],
          steps: [
            {
              step: 1,
              title: 'Load the IMDB dataset',
              description:
                'Load IMDB reviews (`num_words=10000`) in Keras or Hugging Face `datasets` (`imdb`) and print 2 decoded sample reviews with labels (`0=Negative, 1=Positive`).',
            },
            {
              step: 2,
              title: 'Pad sequences to fixed length',
              description:
                'Pad/truncate reviews to `maxlen=200` so every batch has an identical shape.',
            },
            {
              step: 3,
              title: 'Build Embedding + Bi-LSTM/GRU model',
              description:
                'Create `Embedding(10000, 64) -> Bidirectional(LSTM(64)) / GRU -> Dropout(0.3) -> Dense(1, sigmoid)`.',
            },
            {
              step: 4,
              title: 'Train and evaluate',
              description:
                'Train for 5 epochs with binary cross-entropy loss, plot train/val accuracy, and report test accuracy.',
            },
            {
              step: 5,
              title: 'Test with your own custom reviews',
              description:
                'Write a helper function `analyze_review(text)` and test 4 custom reviews (including a sarcastic or mixed review!).',
            },
          ],
          recommended_resources: [
            { title: 'TensorFlow Text Classification Tutorial', url: 'https://www.tensorflow.org/text/tutorials/text_classification_rnn' },
          ],
          common_mistakes: [
            'Leaving out padding, causing batch tensor shape errors.',
            'Forgetting to map unseen words to an `<UNK>` token when testing custom reviews.',
          ],
          submission_checklist: [
            'Tokenization and padding work cleanly.',
            'Test accuracy >= 82% on held-out reviews.',
            'Includes 4 custom review predictions with confidence scores.',
          ],
        },
        tools: ['Python', 'PyTorch / TensorFlow', 'LSTM / GRU', 'Google Colab', 'GitHub'],
        deliverables: [
          'Sentiment sequence model notebook',
          'Train/Val accuracy curves',
          'Custom review test outputs',
        ],
        evaluation_criteria: [
          { criterion: 'Text Preprocessing', description: 'Clean tokenization, vocabulary cap, and sequence padding.', weight: 30 },
          { criterion: 'Model & Training', description: 'Embedding + LSTM/GRU trains stably without NaN losses.', weight: 40 },
          { criterion: 'Live Inference', description: 'Custom reviews produce accurate sentiment predictions.', weight: 30 },
        ],
        allowed_submission_types: ['github_url', 'colab_url', 'text'],
        difficulty: 'Intermediate',
        estimated_hours: 6,
        due_days: 12,
      },
      {
        task_number: 4,
        title: 'Project 04: Smart Image Classifier with Transfer Learning (ResNet / MobileNet)',
        slug: 'smart-image-classifier-transfer-learning',
        short_description:
          'Reuse a pre-trained world-class vision model (`ResNet18` / `MobileNetV2`) to classify custom photos (like plant leaves, snacks, or sports) with high accuracy in minutes.',
        description:
          'You don’t need 1 million photos to train a great AI! In real companies, engineers use **Transfer Learning**: taking a model already trained on ImageNet and fine-tuning just the final layer on a small custom dataset.',
        learning_objective:
          'Fine-tune a pre-trained vision backbone (`ResNet` or `MobileNet`) on a small multi-class image dataset and save the weights.',
        prerequisites:
          'Completed Project 02.',
        guide: {
          overview:
            'By freezing a pre-trained vision backbone and training only a new classification head, you can reach 90%+ accuracy on small datasets in just 3–5 minutes on Colab GPU.',
          expected_output:
            'A Colab notebook comparing a scratch CNN vs Transfer Learning on a small dataset (e.g., Oxford Flowers, Rock-Paper-Scissors, or Plant Village subset), with saved weights.',
          learning_objectives: [
            'Load a pre-trained `ResNet18` or `MobileNetV2` with ImageNet weights.',
            'Freeze backbone weights and replace the final classification head for your number of classes.',
            'Match the exact preprocessing normalization expected by ImageNet models.',
          ],
          prerequisites: [
            'Google Colab GPU + PyTorch (`torchvision`) or TensorFlow Hub/Keras Applications.',
          ],
          steps: [
            {
              step: 1,
              title: 'Pick a fun 3–5 class image dataset',
              description:
                'Use `tfds` / `torchvision` / Kaggle (e.g., Rock-Paper-Scissors, Cats vs Dogs, or 5 Flower Types) with clean train/val folders.',
            },
            {
              step: 2,
              title: 'Apply ImageNet resizing & normalization',
              description:
                'Resize images to `224×224` and apply the standard ImageNet mean/std transforms.',
            },
            {
              step: 3,
              title: 'Load `MobileNetV2` or `ResNet18` and freeze layers',
              description:
                'Set `param.requires_grad = False` (or `base_model.trainable = False`) and attach a new output head matching your class count.',
            },
            {
              step: 4,
              title: 'Train for 5–8 epochs',
              description:
                'Train only the new head first, record accuracy, and optionally unfreeze the last block with a tiny learning rate (`1e-4`) for extra accuracy.',
            },
            {
              step: 5,
              title: 'Save model weights & test 3 real photos',
              description:
                'Save the weights (`.pth` / `.keras`) and run inference on 3 fresh photos from the web/phone.',
            },
          ],
          recommended_resources: [
            { title: 'PyTorch Transfer Learning Tutorial', url: 'https://pytorch.org/tutorials/beginner/transfer_learning_tutorial.html' },
            { title: 'Keras Transfer Learning Guide', url: 'https://keras.io/guides/transfer_learning/' },
          ],
          common_mistakes: [
            'Using a huge learning rate (`1e-2`) when fine-tuning, which destroys the pre-trained weights.',
            'Forgetting `224×224` resize and ImageNet normalization.',
          ],
          submission_checklist: [
            'Pre-trained backbone loaded and frozen properly.',
            'Validation accuracy and confusion matrix documented.',
            'Tests 3 new sample images and saves model file.',
          ],
        },
        tools: ['Python', 'PyTorch / Keras', 'ResNet / MobileNet', 'Colab GPU', 'GitHub'],
        deliverables: [
          'Transfer Learning notebook (`.ipynb`)',
          'Before/after accuracy notes + confusion matrix',
          'Saved model weights file (or download link)',
        ],
        evaluation_criteria: [
          { criterion: 'Transfer Learning Setup', description: 'Correct backbone freezing, input transforms, and custom head.', weight: 35 },
          { criterion: 'Accuracy & Metrics', description: 'Strong validation performance and clear confusion matrix.', weight: 35 },
          { criterion: 'Real Image Testing', description: 'Shows predictions on unseen sample photos.', weight: 30 },
        ],
        allowed_submission_types: ['github_url', 'colab_url', 'text'],
        difficulty: 'Intermediate',
        estimated_hours: 7,
        due_days: 18,
      },
      {
        task_number: 5,
        title: 'Project 05 (Capstone): Shareable Transformer / Vision App on Hugging Face Spaces',
        slug: 'shareable-transformer-vision-app-huggingface',
        short_description:
          'Wrap your Deep Learning model (or a fine-tuned Hugging Face Transformer) into an interactive Gradio web demo anyone can test with 1 click.',
        description:
          'Turn your deep learning skills into a live, interactive demo! Using Hugging Face `transformers` + `gradio` (just ~30 lines of UI code), deploy either your Project 04 image classifier OR a fine-tuned DistilBERT text classifier to Hugging Face Spaces with a public URL.',
        learning_objective:
          'Package a deep learning model into an interactive Gradio UI and deploy it live on Hugging Face Spaces.',
        prerequisites:
          'Completed Projects 01–04 and a free Hugging Face account (huggingface.co).',
        guide: {
          overview:
            'Recruiters and non-technical users can’t run PyTorch notebooks—but they WILL click a live Gradio Space! You will create `app.py` with `gradio` and host your model live for free.',
          expected_output:
            'A live Hugging Face Space URL (e.g. `https://huggingface.co/spaces/yourname/...`) where uploading a photo or typing a sentence immediately shows top-3 predicted labels with confidence bars.',
          learning_objectives: [
            'Build an interactive upload/text UI using `gradio` (`gr.Interface`).',
            'Include clickable example inputs (`examples=[...]`) so visitors test immediately.',
            'Host a live ML/DL demo on Hugging Face Spaces.',
          ],
          prerequisites: [
            'Free Hugging Face account + `gradio` (`pip install gradio`).',
          ],
          steps: [
            {
              step: 1,
              title: 'Choose your model to showcase',
              description:
                'Use either your saved Project 04 image classifier OR fine-tune/wrap a compact Hugging Face Transformer (like DistilBERT for emotion/news classification).',
            },
            {
              step: 2,
              title: 'Write a clean `predict()` function',
              description:
                'Take an image or text input, run preprocessing + `model` inside `torch.no_grad()`, and return a dictionary `{label: probability}`.',
            },
            {
              step: 3,
              title: 'Create the Gradio UI in `app.py`',
              description:
                'Wrap `predict` in `gr.Interface(fn=predict, inputs=..., outputs=gr.Label(num_top_classes=3), examples=...)` and test locally/in Colab first (`demo.launch(share=True)`).',
            },
            {
              step: 4,
              title: 'Deploy to Hugging Face Spaces',
              description:
                'Create a new Gradio Space on huggingface.co, upload `app.py`, `requirements.txt`, and your model/example files (or sync with GitHub).',
            },
            {
              step: 5,
              title: 'Polish README & submit live Space URL',
              description:
                'Verify the Space builds cleanly and responds to test inputs, then submit the live Space URL + GitHub repo.',
            },
          ],
          recommended_resources: [
            { title: 'Gradio Quickstart', url: 'https://www.gradio.app/guides/quickstart' },
            { title: 'Hugging Face Spaces Overview', url: 'https://huggingface.co/docs/hub/spaces-overview' },
          ],
          common_mistakes: [
            'Uploading a huge model file without Git LFS (or forgetting `requirements.txt`).',
            'Leaving out clickable `examples=` so visitors don’t know what to upload/type.',
          ],
          submission_checklist: [
            'Live Hugging Face Space URL opens and runs predictions cleanly.',
            'Includes 3+ clickable example inputs.',
            'GitHub repo / Space README documents model accuracy and how it works.',
          ],
        },
        tools: ['Python', 'PyTorch / Transformers', 'Gradio', 'Hugging Face Spaces', 'GitHub'],
        deliverables: [
          'Live Hugging Face Spaces URL',
          'GitHub repo (`app.py`, `requirements.txt`, training notebook)',
          'README with screenshots and model details',
        ],
        evaluation_criteria: [
          { criterion: 'Live Demo Quality', description: 'Hugging Face Space loads and predicts accurately.', weight: 35 },
          { criterion: 'Model Integration', description: 'Clean inference pipeline with `no_grad()` and confidence scores.', weight: 25 },
          { criterion: 'UX & Examples', description: 'Includes helpful title, description, and clickable examples.', weight: 20 },
          { criterion: 'Documentation', description: 'Clear README linking training notebook and live demo.', weight: 20 },
        ],
        allowed_submission_types: ['live_url', 'github_url', 'text'],
        difficulty: 'Advanced',
        estimated_hours: 9,
        due_days: 26,
      },
    ],
  },

  {
    slug: 'mlops',
    name: 'MLOps',
    short_description:
      'Learn how AI models go from notebooks to reliable production: package a model file, track experiments with MLflow, build a FastAPI server, Dockerize it, and automate tests.',
    description:
      'Most ML models never leave Jupyter Notebooks. In these 5 clear, beginner-friendly MLOps tasks, you will learn how engineers save reproducible models, track experiment scores with MLflow, serve predictions over FastAPI, containerize with Docker, and add GitHub Actions tests.',
    level: 'Advanced',
    duration_weeks: 6,
    icon: 'cloud',
    color: 'cyan',
    display_order: 16,
    skills: ['Model Packaging & MLflow', 'FastAPI Model Serving', 'Docker & CI/CD Testing'],
    tasks: [
      {
        task_number: 1,
        title: 'Project 01: Clean Training Script & Saved Model Package (Quick Win)',
        slug: 'clean-training-script-saved-model-package',
        short_description:
          'Convert a messy notebook into two clean Python files: `train.py` (saves `model.joblib` + `metrics.json`) and `predict.py` (loads & predicts).',
        description:
          'Step 1 of MLOps is separating training from prediction! Instead of re-running a whole notebook every time, you will write a tidy `train.py` script that trains a Scikit-Learn model, saves `model.joblib` + `metrics.json`, and a separate `predict.py` script that loads it instantly.',
        learning_objective:
          'Turn interactive notebook code into repeatable Python scripts with saved artifacts and metrics.',
        prerequisites:
          'Python 3.10+ and `scikit-learn`, `joblib`, `pandas`.',
        guide: {
          overview:
            'In production, your API shouldn’t re-train a model every time a user clicks Predict. Separating `train.py` and `predict.py` solves that in under 2 hours.',
          expected_output:
            'A GitHub repo where running `python train.py` generates `artifacts/model.joblib` and `artifacts/metrics.json`, and running `python predict.py` prints a sample prediction in <1 second.',
          learning_objectives: [
            'Pin exact package versions in `requirements.txt`.',
            'Save both the model artifact and evaluation metrics (`accuracy`/`RMSE`) cleanly to disk.',
            'Run standalone inference from `predict.py` without touching training data.',
          ],
          prerequisites: [
            'VS Code or terminal + Python (`pip install scikit-learn pandas joblib`).',
          ],
          steps: [
            {
              step: 1,
              title: 'Set up a clean folder layout',
              description:
                'Create `src/train.py`, `src/predict.py`, `artifacts/`, and `requirements.txt`.',
            },
            {
              step: 2,
              title: 'Write `train.py` with a fixed random seed',
              description:
                'Load a dataset (e.g., Iris, Wine, or Titanic), split train/test with `random_state=42`, fit a `Pipeline`, compute test accuracy/F1, and save `artifacts/model.joblib` + `artifacts/metrics.json`.',
            },
            {
              step: 3,
              title: 'Write `predict.py` to load & predict',
              description:
                'Load `artifacts/model.joblib` once, pass a sample input dictionary/DataFrame, and print the predicted class + probability.',
            },
            {
              step: 4,
              title: 'Pin dependencies in `requirements.txt`',
              description:
                'Add exact versions (`scikit-learn==...`, `joblib==...`) so anyone else gets the exact same behavior.',
            },
            {
              step: 5,
              title: 'Push to GitHub with clear commands',
              description:
                'Include terminal commands and a screenshot of `train.py` + `predict.py` running in your `README.md`.',
            },
          ],
          recommended_resources: [
            { title: 'Scikit-Learn Model Persistence (Joblib)', url: 'https://scikit-learn.org/stable/model_persistence.html' },
          ],
          common_mistakes: [
            'Saving the model with a relative path that breaks when run from the repo root.',
            'Forgetting to put `requirements.txt` in the repo.',
          ],
          submission_checklist: [
            '`python src/train.py` generates model + metrics JSON cleanly.',
            '`python src/predict.py` loads the saved model and outputs a prediction.',
            '`requirements.txt` and `README.md` are included.',
          ],
        },
        tools: ['Python', 'Scikit-Learn', 'Joblib', 'GitHub'],
        deliverables: [
          'GitHub repo with `src/train.py` and `src/predict.py`',
          '`artifacts/metrics.json` & `requirements.txt`',
          'README with terminal output screenshot',
        ],
        evaluation_criteria: [
          { criterion: 'Separation of Concerns', description: 'Training and inference are cleanly separated into scripts.', weight: 35 },
          { criterion: 'Reproducibility', description: 'Fixed seeds, pinned `requirements.txt`, and saved `metrics.json`.', weight: 35 },
          { criterion: 'Documentation', description: 'Clear run instructions and output screenshot.', weight: 30 },
        ],
        allowed_submission_types: ['github_url', 'text'],
        difficulty: 'Beginner',
        estimated_hours: 2,
        due_days: 3,
      },
      {
        task_number: 2,
        title: 'Project 02: Experiment Tracking Dashboard with MLflow',
        slug: 'experiment-tracking-dashboard-mlflow',
        short_description:
          'Log 5 model training runs (different parameters/models) into MLflow and compare accuracy, speed, and saved models in MLflow’s visual UI.',
        description:
          'Ever changed a setting, got a great score, and forgot what setting gave you that score? **MLflow** solves that forever! You will add 10 lines of `mlflow` tracking to your training script, run 5 experiments, and compare them side-by-side in the MLflow dashboard.',
        learning_objective:
          'Track parameters, metrics, and model artifacts systematically using MLflow.',
        prerequisites:
          'Completed Project 01.',
        guide: {
          overview:
            'MLflow creates a visual scoreboard for your ML experiments. You will run 5 variations (e.g., Logistic Regression vs Decision Tree vs 3 Random Forest depths) and pick the best run inside the UI.',
          expected_output:
            'Updated `train.py` with `mlflow.log_param`, `mlflow.log_metric`, and `mlflow.sklearn.log_model`, plus a screenshot of the local `mlflow ui` table showing 5 compared runs.',
          learning_objectives: [
            'Start an MLflow experiment and log parameters + metrics for each run.',
            'Launch `mlflow ui` and compare multiple models visually.',
            'Register or identify the best-performing run cleanly.',
          ],
          prerequisites: [
            'Install MLflow: `pip install mlflow`.',
          ],
          steps: [
            {
              step: 1,
              title: 'Install MLflow and set an experiment name',
              description:
                'Add `mlflow` to `requirements.txt` and add `mlflow.set_experiment("internjourneys-mlops")` in `train.py`.',
            },
            {
              step: 2,
              title: 'Wrap training inside `with mlflow.start_run():`',
              description:
                'Accept simple CLI arguments (like `--model rf --max_depth 5` using `argparse`) and log each setting with `mlflow.log_param(...)`.',
            },
            {
              step: 3,
              title: 'Log metrics and model artifact',
              description:
                'Log `accuracy`, `f1_score` via `mlflow.log_metric(...)`, and save the trained model with `mlflow.sklearn.log_model(...)`.',
            },
            {
              step: 4,
              title: 'Run 5 distinct experiments',
              description:
                'Run `train.py` 5 times comparing at least 2 algorithms and 3 hyperparameter settings.',
            },
            {
              step: 5,
              title: 'Open `mlflow ui` and screenshot comparison',
              description:
                'Run `mlflow ui` in terminal, open `http://127.0.0.1:5000`, sort runs by F1/Accuracy, screenshot the comparison table, and add it to your README (exclude `mlruns/` in `.gitignore`).',
            },
          ],
          recommended_resources: [
            { title: 'MLflow Tracking Quickstart', url: 'https://mlflow.org/docs/latest/getting-started/intro-quickstart/' },
          ],
          common_mistakes: [
            'Pushing the huge `mlruns/` folder to GitHub instead of ignoring it in `.gitignore` and sharing screenshots.',
          ],
          submission_checklist: [
            '`train.py` accepts parameters and logs params, metrics, and models to MLflow.',
            'At least 5 runs compared in MLflow UI screenshot inside README.',
            '`mlruns/` added to `.gitignore`.',
          ],
        },
        tools: ['Python', 'MLflow', 'Scikit-Learn', 'GitHub'],
        deliverables: [
          'Updated `train.py` with MLflow tracking',
          'MLflow UI comparison screenshot in `README.md`',
          'Summary of which experiment won and why',
        ],
        evaluation_criteria: [
          { criterion: 'MLflow Integration', description: 'Logs params, metrics, and models properly across 5 runs.', weight: 40 },
          { criterion: 'Experiment Variety', description: 'Compares meaningful model/parameter variations.', weight: 30 },
          { criterion: 'Documentation', description: 'Includes MLflow UI screenshot and winner analysis.', weight: 30 },
        ],
        allowed_submission_types: ['github_url', 'text'],
        difficulty: 'Beginner',
        estimated_hours: 4,
        due_days: 7,
      },
      {
        task_number: 3,
        title: 'Project 03: FastAPI Model Serving Microservice',
        slug: 'fastapi-model-serving-microservice',
        short_description:
          'Expose your saved `.joblib` model as a fast REST API (`/health` and `/predict`) with automatic Swagger docs and input validation.',
        description:
          'Mobile apps and websites talk to ML models through APIs. Using FastAPI and Pydantic, you will build a clean prediction server that checks incoming JSON fields, rejects bad inputs with clear errors, and returns predictions in milliseconds.',
        learning_objective:
          'Serve an ML model through FastAPI with Pydantic request/response schemas and `/health` monitoring.',
        prerequisites:
          'Completed Project 01–02.',
        guide: {
          overview:
            'FastAPI automatically creates a live interactive test page at `/docs` so anyone can test your ML API right in the browser without writing frontend code.',
          expected_output:
            'A FastAPI app (`app/main.py`) with `GET /health` and `POST /predict`, returning JSON predictions + confidence scores, with screenshots of Swagger `/docs` working.',
          learning_objectives: [
            'Load the model once on startup (never inside the `/predict` route!).',
            'Validate input types and ranges with Pydantic `BaseModel`.',
            'Return structured JSON predictions with model version metadata.',
          ],
          prerequisites: [
            'Install `fastapi` and `uvicorn`: `pip install fastapi uvicorn`.',
          ],
          steps: [
            {
              step: 1,
              title: 'Define Pydantic input & output schemas',
              description:
                'Create `PredictionRequest` (with realistic field types and example values) and `PredictionResponse` (`prediction`, `confidence`, `model_version`).',
            },
            {
              step: 2,
              title: 'Load `model.joblib` once at app startup',
              description:
                'Load the artifact when the FastAPI app initializes so requests run fast.',
            },
            {
              step: 3,
              title: 'Implement `GET /health` and `POST /predict`',
              description:
                '`/health` returns `{"status": "ok", "model_loaded": true}`. `/predict` converts the Pydantic payload to a DataFrame and returns the model prediction.',
            },
            {
              step: 4,
              title: 'Test with Swagger UI (`/docs`)',
              description:
                'Run `uvicorn app.main:app --reload`, open `http://127.0.0.1:8000/docs`, try a valid request AND an invalid request (e.g., negative/missing field) to see 422 validation.',
            },
            {
              step: 5,
              title: 'Save screenshots & push',
              description:
                'Add Swagger `/docs` + `curl` response screenshots to `README.md` and push.',
            },
          ],
          recommended_resources: [
            { title: 'FastAPI Tutorial', url: 'https://fastapi.tiangolo.com/tutorial/' },
            { title: 'Pydantic Models Docs', url: 'https://docs.pydantic.dev/latest/' },
          ],
          common_mistakes: [
            'Calling `joblib.load()` inside the `/predict` function, slowing down every single request.',
          ],
          submission_checklist: [
            '`GET /health` and `POST /predict` work cleanly.',
            'Pydantic rejects invalid inputs with helpful 422 messages.',
            'README includes run command and `/docs` screenshot.',
          ],
        },
        tools: ['Python', 'FastAPI', 'Pydantic', 'Uvicorn', 'GitHub'],
        deliverables: [
          'FastAPI microservice code (`app/main.py`)',
          'Updated `requirements.txt`',
          'Swagger `/docs` test screenshots in README',
        ],
        evaluation_criteria: [
          { criterion: 'API Implementation', description: 'Startup model load, `/health`, and `/predict` work properly.', weight: 40 },
          { criterion: 'Input Validation', description: 'Pydantic validates types and constraints cleanly.', weight: 30 },
          { criterion: 'Documentation', description: 'Clear run steps and `/docs` screenshots.', weight: 30 },
        ],
        allowed_submission_types: ['github_url', 'text'],
        difficulty: 'Intermediate',
        estimated_hours: 6,
        due_days: 12,
      },
      {
        task_number: 4,
        title: 'Project 04: Containerize Your Model API with Docker',
        slug: 'containerize-model-api-docker',
        short_description:
          'Package your FastAPI ML service and saved model into a lightweight Docker container so it runs identically on any cloud server.',
        description:
          '"It worked on my laptop!" never flies in MLOps. You will write a clean `Dockerfile` + `.dockerignore` for your Project 03 FastAPI service, build the image, run it locally, and verify `/predict` works inside the container.',
        learning_objective:
          'Containerize a Python ML API using Docker best practices (`.dockerignore`, slim base image, clean port exposure).',
        prerequisites:
          'Completed Project 03 and Docker Desktop (or Play with Docker / GitHub Codespaces) installed.',
        guide: {
          overview:
            'Containers bundle Python, your libraries, your FastAPI app, and your `.joblib` model into one portable box that cloud hosts can run anywhere.',
          expected_output:
            'A working `Dockerfile` + `.dockerignore` in your repo, plus terminal screenshots showing `docker build`, `docker run -p 8000:8000`, and a successful `/predict` call against the container.',
          learning_objectives: [
            'Use `python:3.11-slim` for a smaller, faster image.',
            'Copy `requirements.txt` first to speed up Docker layer caching.',
            'Exclude `__pycache__`, `.venv`, and `mlruns/` with `.dockerignore`.',
          ],
          prerequisites: [
            'Docker Desktop (or free GitHub Codespaces which has Docker pre-installed!).',
          ],
          steps: [
            {
              step: 1,
              title: 'Create `.dockerignore`',
              description:
                'Ignore `.git`, `.venv`, `__pycache__`, `mlruns`, and `*.ipynb` so your container stays clean and fast.',
            },
            {
              step: 2,
              title: 'Write a clean `Dockerfile`',
              description:
                'Use `FROM python:3.11-slim`, set `WORKDIR /app`, copy & install `requirements.txt`, copy `app/` and `artifacts/`, expose port `8000`, and run `uvicorn app.main:app --host 0.0.0.0 --port 8000`.',
            },
            {
              step: 3,
              title: 'Build the image',
              description:
                'Run `docker build -t ml-model-api:v1 .` and check the image size with `docker images`.',
            },
            {
              step: 4,
              title: 'Run container & test `/health` and `/predict`',
              description:
                'Run `docker run -p 8000:8000 ml-model-api:v1` and open `http://localhost:8000/docs` to test predictions from inside the running container.',
            },
            {
              step: 5,
              title: 'Document Docker commands in README',
              description:
                'Add exact `docker build` and `docker run` commands + screenshots to your README.',
            },
          ],
          recommended_resources: [
            { title: 'FastAPI in Containers (Docker)', url: 'https://fastapi.tiangolo.com/deployment/docker/' },
          ],
          common_mistakes: [
            'Binding Uvicorn to `127.0.0.1` instead of `0.0.0.0` inside Docker (makes the container unreachable from outside!).',
            'Forgetting `.dockerignore` and copying local `.venv/` into the image.',
          ],
          submission_checklist: [
            '`Dockerfile` and `.dockerignore` committed to repo.',
            'Uvicorn binds to `0.0.0.0` on port `8000`.',
            'Screenshot of container running + `/predict` response included.',
          ],
        },
        tools: ['Docker', 'FastAPI', 'Python', 'GitHub'],
        deliverables: [
          '`Dockerfile` & `.dockerignore`',
          'Updated `README.md` with build/run commands and screenshots',
        ],
        evaluation_criteria: [
          { criterion: 'Dockerfile Quality', description: 'Uses slim base, layer caching, `0.0.0.0` binding, and `.dockerignore`.', weight: 45 },
          { criterion: 'Working Container Test', description: 'Proves container builds and serves `/health` + `/predict`.', weight: 35 },
          { criterion: 'Documentation', description: 'Clear Docker instructions in README.', weight: 20 },
        ],
        allowed_submission_types: ['github_url', 'text'],
        difficulty: 'Intermediate',
        estimated_hours: 6,
        due_days: 18,
      },
      {
        task_number: 5,
        title: 'Project 05 (Capstone): Automated ML Testing & GitHub Actions CI + Live Cloud API',
        slug: 'automated-ml-testing-ci-live-cloud-api',
        short_description:
          'Write automated `pytest` checks for your model API, run them automatically with GitHub Actions on every push, and deploy your model API live.',
        description:
          'Complete your MLOps journey by adding automated quality gates! You will write `pytest` tests verifying `/health`, `/predict`, and invalid-input errors, wire a GitHub Actions workflow that runs tests + Docker build automatically, and deploy your FastAPI model service live (Render / Railway / Hugging Face Docker Space).',
        learning_objective:
          'Automate ML service testing with `pytest` and GitHub Actions CI, and ship a live prediction API.',
        prerequisites:
          'Completed Projects 01–04.',
        guide: {
          overview:
            'Automated CI prevents broken models or crashing schemas from ever reaching production. Every time you push code to GitHub, GitHub Actions will automatically verify your tests and Dockerfile!',
          expected_output:
            'Green GitHub Actions badge/workflow passing `pytest` + Docker build, plus a live deployed `/docs` URL.',
          learning_objectives: [
            'Write fast API & model smoke tests using `pytest` and FastAPI `TestClient`.',
            'Configure `.github/workflows/ci.yml` to run tests + `docker build` on every push.',
            'Deploy your containerized FastAPI ML service to a free cloud host.',
          ],
          prerequisites: [
            'GitHub repository + free Render / Railway / Hugging Face Docker Space account.',
          ],
          steps: [
            {
              step: 1,
              title: 'Write `tests/test_api.py` using `TestClient`',
              description:
                'Test 3 things: (1) `GET /health` returns 200, (2) `POST /predict` with valid sample returns expected JSON keys, (3) `POST /predict` with invalid input returns 422.',
            },
            {
              step: 2,
              title: 'Run `pytest` locally',
              description:
                'Install `pytest` and `httpx`, run `pytest -v`, and confirm all 3+ tests pass.',
            },
            {
              step: 3,
              title: 'Create `.github/workflows/ci.yml`',
              description:
                'Add a GitHub Actions workflow triggered on `push` that checks out code, installs `requirements.txt`, runs `pytest`, and runs `docker build`.',
            },
            {
              step: 4,
              title: 'Deploy your Docker/FastAPI service live',
              description:
                'Connect your GitHub repo to Render (Web Service) or Hugging Face Spaces (Docker SDK) so `/docs` is live on the internet.',
            },
            {
              step: 5,
              title: 'Verify green CI check & live URL',
              description:
                'Confirm your GitHub Actions tab shows a green checkmark, add the live `/docs` URL to your README, and submit.',
            },
          ],
          recommended_resources: [
            { title: 'FastAPI Testing Docs', url: 'https://fastapi.tiangolo.com/tutorial/testing/' },
            { title: 'GitHub Actions Python Guide', url: 'https://docs.github.com/en/actions/use-cases-and-examples/building-and-testing/building-and-testing-python' },
          ],
          common_mistakes: [
            'Forgetting `httpx` in `requirements.txt`, which FastAPI `TestClient` needs in CI.',
            'Not checking the GitHub Actions tab after pushing to verify it turned green.',
          ],
          submission_checklist: [
            '3+ `pytest` tests pass locally and in GitHub Actions.',
            '`.github/workflows/ci.yml` runs cleanly (green check on GitHub).',
            'Live API URL or Docker deployment link included in README.',
          ],
        },
        tools: ['Python', 'Pytest', 'GitHub Actions', 'Docker', 'FastAPI'],
        deliverables: [
          'GitHub repo with `tests/`, `.github/workflows/ci.yml`, and `Dockerfile`',
          'Passing GitHub Actions CI run',
          'Live deployed API `/docs` URL (or verified Docker deployment)',
        ],
        evaluation_criteria: [
          { criterion: 'Automated Tests', description: 'Covers health, valid prediction, and invalid-input validation.', weight: 30 },
          { criterion: 'GitHub Actions CI', description: 'Workflow runs tests and Docker build cleanly on push.', weight: 30 },
          { criterion: 'Live Deployment', description: 'API is accessible live and responds properly.', weight: 25 },
          { criterion: 'Documentation', description: 'Polished MLOps README with architecture & live links.', weight: 15 },
        ],
        allowed_submission_types: ['github_url', 'live_url', 'text'],
        difficulty: 'Advanced',
        estimated_hours: 8,
        due_days: 26,
      },
    ],
  },
];

