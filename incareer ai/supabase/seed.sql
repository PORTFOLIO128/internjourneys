create extension if not exists pgcrypto;

create or replace function upsert_detailed_domain(
  p_slug text,
  p_name text,
  p_short_description text,
  p_description text,
  p_level text,
  p_duration_weeks integer,
  p_icon text,
  p_color text,
  p_display_order integer,
  p_skills text[]
)
returns uuid
language plpgsql
as $$
declare
  v_domain_id uuid;
  v_idx integer;
begin
  insert into domains (
    slug, name, short_description, description, level, duration_weeks,
    duration_label, icon, color, is_active, display_order
  )
  values (
    p_slug, p_name, p_short_description, p_description, p_level, p_duration_weeks,
    p_duration_weeks || ' Weeks', p_icon, p_color, true, p_display_order
  )
  on conflict (slug) do update set
    name = excluded.name,
    short_description = excluded.short_description,
    description = excluded.description,
    level = excluded.level,
    duration_weeks = excluded.duration_weeks,
    duration_label = excluded.duration_label,
    icon = excluded.icon,
    color = excluded.color,
    is_active = excluded.is_active,
    display_order = excluded.display_order
  returning id into v_domain_id;

  delete from domain_skills where domain_id = v_domain_id;
  for v_idx in 1..array_length(p_skills, 1) loop
    insert into domain_skills (domain_id, skill_name, display_order)
    values (v_domain_id, p_skills[v_idx], v_idx);
  end loop;

  return v_domain_id;
end;
$$;

create or replace function upsert_detailed_domain_task(
  p_domain_slug text,
  p_task_number integer,
  p_title text,
  p_slug text,
  p_short_description text,
  p_description text,
  p_learning_objective text,
  p_prerequisites text,
  p_guide jsonb,
  p_tools jsonb,
  p_deliverables jsonb,
  p_evaluation_criteria jsonb,
  p_allowed_submission_types jsonb,
  p_difficulty text,
  p_estimated_hours integer,
  p_due_days integer
)
returns void
language plpgsql
as $$
declare
  v_domain_id uuid;
  v_existing_id uuid;
begin
  select id into v_domain_id from domains where slug = p_domain_slug;
  if v_domain_id is null then
    raise exception 'Domain % not found', p_domain_slug;
  end if;

  select id into v_existing_id
  from tasks
  where domain_id = v_domain_id
    and task_number = p_task_number
  order by display_order asc, created_at asc
  limit 1;

  if v_existing_id is not null then
    update tasks
    set slug = slug || '-legacy-' || substr(id::text, 1, 6)
    where domain_id = v_domain_id
      and slug = p_slug
      and id <> v_existing_id;

    update tasks set
      title = p_title,
      slug = p_slug,
      short_description = p_short_description,
      description = p_description,
      learning_objective = p_learning_objective,
      prerequisites = p_prerequisites,
      guide = p_guide,
      tools = p_tools,
      deliverables = p_deliverables,
      evaluation_criteria = p_evaluation_criteria,
      allowed_submission_types = p_allowed_submission_types,
      difficulty = p_difficulty,
      estimated_hours = p_estimated_hours,
      due_days = p_due_days,
      is_active = true,
      is_required = true,
      display_order = p_task_number
    where id = v_existing_id;
  else
    insert into tasks (
      domain_id, title, slug, task_number, short_description, description,
      learning_objective, prerequisites, guide, tools, deliverables,
      evaluation_criteria, allowed_submission_types, difficulty, estimated_hours,
      due_days, is_active, is_required, display_order
    )
    values (
      v_domain_id, p_title, p_slug, p_task_number, p_short_description, p_description,
      p_learning_objective, p_prerequisites, p_guide, p_tools, p_deliverables,
      p_evaluation_criteria, p_allowed_submission_types, p_difficulty, p_estimated_hours,
      p_due_days, true, true, p_task_number
    )
    on conflict (domain_id, slug) do update set
      title = excluded.title,
      task_number = excluded.task_number,
      short_description = excluded.short_description,
      description = excluded.description,
      learning_objective = excluded.learning_objective,
      prerequisites = excluded.prerequisites,
      guide = excluded.guide,
      tools = excluded.tools,
      deliverables = excluded.deliverables,
      evaluation_criteria = excluded.evaluation_criteria,
      allowed_submission_types = excluded.allowed_submission_types,
      difficulty = excluded.difficulty,
      estimated_hours = excluded.estimated_hours,
      due_days = excluded.due_days,
      is_active = excluded.is_active,
      is_required = excluded.is_required,
      display_order = excluded.display_order;
  end if;
end;
$$;


select upsert_detailed_domain(
  'generative-ai',
  'Generative AI',
  'Build real Generative AI tools step-by-step: from a Document Intelligence Extractor and Meeting Notes Summarizer to a PDF Q&A Chatbot and deployed AI app.',
  'Go from beginner to confident AI builder with 5 progressive, hands-on projects. Start with a 2-hour Document & Resume Extractor, build a Meeting Action-Item to Excel converter, add smart search with embeddings, create a PDF Q&A chatbot, and launch your own AI web app.',
  'Intermediate',
  6,
  'sparkles',
  'indigo',
  1,
  array['Prompt Engineering & LLM APIs','Document Intelligence & RAG','AI Agents & Streamlit/FastAPI']::text[]
);

select upsert_detailed_domain_task(
  'generative-ai',
  1,
  'Project 01: Document Intelligence & Smart Summarizer (Quick Win)',
  'document-intelligence-smart-summarizer',
  'Build a simple Python script or Colab notebook that reads a text/PDF document and extracts a clean summary, key skills, and 5 bullet points using an AI API.',
  'Start your Generative AI internship with a fast, practical win! You will build a Document Intelligence tool where anyone can paste a resume, article, or class notes (or load a `.txt`/`.pdf` file) and get back a structured summary in clean JSON and bullet points.',
  'Learn how to call a free LLM API (Google Gemini or Groq/OpenAI), write a clear system prompt, and return structured output instead of messy paragraphs.',
  'A free Google account (for Google Colab & Gemini API key) or Python 3.10+ installed on your laptop.',
  '{"overview":"Companies use AI every day to turn long PDFs and resumes into clean summaries. In this 2-hour starter project, you will write a beginner-friendly Python script that sends text from a sample file to an LLM API and prints structured key points.","expected_output":"A working Google Colab notebook or GitHub repo where running the script on `sample_notes.txt` prints: (1) 3-line summary, (2) 5 key takeaways, and (3) a clean JSON object with `title`, `topics`, and `difficulty`.","learning_objectives":["Get and safely use a free LLM API key using environment variables (never hardcode keys!).","Design a structured prompt that forces consistent JSON + bullet-point output.","Read text from a local `.txt` or `.pdf` file in Python using `pypdf`."],"prerequisites":["Free Google Colab account (colab.research.google.com) — no GPU or paid plan needed.","Free Gemini API key from Google AI Studio (aistudio.google.com) or Groq free API key."],"steps":[{"step":1,"title":"Create your notebook or project folder","description":"Open Google Colab (or create a folder `genai-doc-extractor` in VS Code). Create a sample file named `sample_notes.txt` with 15–20 lines of text from a resume or textbook chapter."},{"step":2,"title":"Install the helper packages","description":"Run `pip install google-genai pypdf python-dotenv` (or `openai` if using Groq/OpenAI). Verify `import pypdf` runs without errors."},{"step":3,"title":"Store your API key safely","description":"In Colab, click the Key icon (Secrets) and add `GEMINI_API_KEY`. Locally, put `GEMINI_API_KEY=your_key` in `.env` and add `.env` to `.gitignore` so your secret key is never uploaded to GitHub."},{"step":4,"title":"Write the extraction prompt and call the AI","description":"Read the text from `sample_notes.txt` (or a 1-page PDF with `PdfReader`), send it to the model with instructions: \"Return JSON with keys: summary, key_points (5 items), and action_items (3 items).\" Print the formatted result."},{"step":5,"title":"Save screenshots & push to GitHub","description":"Save your notebook/code to a public GitHub repo with a `README.md` showing your input text and a screenshot of the output JSON."}],"recommended_resources":[{"title":"Google AI Studio (Free Gemini API)","url":"https://aistudio.google.com/"},{"title":"Google GenAI Python SDK Docs","url":"https://ai.google.dev/gemini-api/docs"},{"title":"Google Colab","url":"https://colab.research.google.com/"}],"common_mistakes":["Pasting your real API key directly into code and pushing it to GitHub.","Sending an empty string when the PDF is a scanned image instead of selectable text."],"submission_checklist":["Code runs cleanly from top to bottom on a sample `.txt` or `.pdf` file.","API key is loaded via environment variable / Colab Secrets (not hardcoded).","README includes setup steps and a screenshot or pasted example of the output."]}'::jsonb,
  '["Python","Google Colab","Gemini / LLM API","pypdf","GitHub"]'::jsonb,
  '["Public GitHub repo or Google Colab link","Sample input document (`sample_notes.txt` or `.pdf`)","README with output screenshot and how-to-run steps"]'::jsonb,
  '[{"criterion":"Working AI Extraction","description":"Script successfully reads a document and outputs structured summary + key points.","weight":35},{"criterion":"Prompt Quality","description":"Prompt produces clean, consistent JSON/bullet output.","weight":25},{"criterion":"Security & Setup","description":"API key is hidden in `.env` or Colab Secrets, not hardcoded.","weight":20},{"criterion":"Documentation","description":"Clear README with sample output screenshot.","weight":20}]'::jsonb,
  '["github_url","colab_url","text"]'::jsonb,
  'Beginner',
  2,
  3
);

select upsert_detailed_domain_task(
  'generative-ai',
  2,
  'Project 02: AI Meeting Action-Item Extractor & Excel Exporter',
  'ai-meeting-action-item-extractor-excel',
  'Turn messy meeting transcripts into an organized table of Tasks, Owners, and Deadlines, and export them automatically to an Excel (`.xlsx`) file.',
  'Teams waste hours writing meeting minutes. In this project, you will take a sample meeting conversation, use an AI prompt to pull out every action item (Who does What by When), and save it straight into an Excel spreadsheet using Pandas.',
  'Combine LLM structured JSON extraction with Python `pandas` and `openpyxl` to automate a real business workflow.',
  'Completed Project 01 (or basic Python + free LLM API key).',
  '{"overview":"Inspired by real AI productivity tools, you will feed a 1-page team call transcript into your script and automatically generate a clean `meeting_actions.xlsx` file ready to share with a manager.","expected_output":"An Excel sheet (`meeting_actions.xlsx`) with columns: `Task`, `Owner`, `Deadline`, `Priority`, and `Status`, generated automatically from a raw meeting transcript.","learning_objectives":["Force an LLM to reply in valid JSON arrays without extra markdown text.","Parse JSON in Python with `json.loads()` and handle formatting errors safely.","Convert Python dictionaries into a styled `.xlsx` spreadsheet with Pandas."],"prerequisites":["Python + `pandas` and `openpyxl` installed (`pip install pandas openpyxl`).","A 15–25 line sample meeting transcript (`meeting.txt`) with 3–4 speakers."],"steps":[{"step":1,"title":"Create a realistic sample transcript","description":"Write `meeting.txt` with a short team chat, e.g., \"Riya: I will finish the login page by Friday. Arjun: I will fix the database bug by Wednesday.\" Include at least 5 action items."},{"step":2,"title":"Write a strict JSON extraction prompt","description":"Ask the LLM: \"Extract all tasks from this transcript as a JSON list where each item has keys: task, owner, deadline, priority (High/Medium/Low). If no deadline is mentioned, write Not Specified.\""},{"step":3,"title":"Parse and validate the JSON safely","description":"Strip any ```json fences if present, parse with `json.loads()`, and wrap in a `try/except` block so invalid responses show a helpful message instead of crashing."},{"step":4,"title":"Export to Excel using Pandas","description":"Load the parsed list into `pd.DataFrame(items)` and save it using `df.to_excel(\"meeting_actions.xlsx\", index=False)`. Open the `.xlsx` file to confirm all columns look neat."},{"step":5,"title":"Add a simple web UI (Optional Bonus) & upload","description":"Optionally add a 20-line Streamlit UI (`st.text_area` + `st.download_button`), then push code, sample transcript, and generated `.xlsx` screenshot to GitHub."}],"recommended_resources":[{"title":"Pandas to_excel Documentation","url":"https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.to_excel.html"},{"title":"Streamlit Quickstart (Optional UI)","url":"https://docs.streamlit.io/get-started"}],"common_mistakes":["Letting markdown backticks (```json ... ```) break `json.loads()`.","Forgetting to install `openpyxl`, which Pandas needs to write `.xlsx` files."],"submission_checklist":["Sample `meeting.txt` and generated `meeting_actions.xlsx` are included or shown in README.","Missing deadlines/owners are handled gracefully (e.g. `\"Not Specified\"`).","GitHub README explains how to install requirements and run the script."]}'::jsonb,
  '["Python","LLM API","Pandas","openpyxl","GitHub"]'::jsonb,
  '["GitHub repository with Python script & `requirements.txt`","Sample `meeting.txt` and output `meeting_actions.xlsx`","README with screenshot of the Excel output"]'::jsonb,
  '[{"criterion":"Accuracy of Extraction","description":"Correctly identifies tasks, owners, and deadlines from text.","weight":35},{"criterion":"Excel Export Quality","description":"Clean `.xlsx` output with proper column headers.","weight":25},{"criterion":"Error Handling","description":"Handles JSON parsing edge cases cleanly.","weight":20},{"criterion":"Documentation","description":"Clear README with output screenshot.","weight":20}]'::jsonb,
  '["github_url","colab_url","text"]'::jsonb,
  'Beginner',
  4,
  7
);

select upsert_detailed_domain_task(
  'generative-ai',
  3,
  'Project 03: Smart FAQ Search Using Embeddings',
  'smart-faq-search-embeddings',
  'Build a search engine that understands meaning — not just exact keywords — so "forgot my login code" still matches "How to reset your password".',
  'Keyword search fails when users type different words with the same meaning. You will turn 15–20 FAQ items (for a college, shop, or InternJourneys) into vector embeddings and find the top 3 closest answers using cosine similarity.',
  'Understand what text embeddings are and how semantic search finds relevant information by meaning.',
  'Completed Project 01–02 and basic familiarity with Python lists and NumPy.',
  '{"overview":"Embeddings convert sentences into lists of numbers so similar ideas sit close together. This is the core building block behind every modern AI search bar and RAG chatbot.","expected_output":"A script or interactive notebook where typing a question like *\"Can I get my certificate without paying?\"* returns the top 3 matching FAQs with similarity scores (e.g., `0.86`, `0.71`, `0.54`).","learning_objectives":["Generate text embeddings using a free embedding model (`sentence-transformers` or Gemini embeddings).","Compute cosine similarity between a user query and stored documents.","Return ranked search results with confidence scores."],"prerequisites":["Google Colab or local Python environment.","Install `sentence-transformers` (runs 100% free locally/in Colab without API limits!) or Gemini Embedding API."],"steps":[{"step":1,"title":"Create a mini FAQ dataset","description":"Create `faqs.json` with 15–20 realistic Question & Answer pairs (for example: college admission FAQs, e-commerce return policy, or internship rules)."},{"step":2,"title":"Load a lightweight embedding model","description":"Install `pip install sentence-transformers scikit-learn` and load `all-MiniLM-L6-v2` (small, fast, free)."},{"step":3,"title":"Convert all FAQs into vectors","description":"Run `model.encode(questions)` once to get an embedding matrix for all your FAQs, and save the shape/count to understand the output."},{"step":4,"title":"Build the search function","description":"Take a user question, encode it, calculate `cosine_similarity(query_vec, faq_vecs)`, sort descending, and print the top 3 matches with their scores."},{"step":5,"title":"Test with tricky synonyms","description":"Test 5 queries that do NOT share exact words with the FAQ (e.g., `\"cost\"` vs `\"price\"`, `\"pwd\"` vs `\"password\"`) and screenshot the results in your README."}],"recommended_resources":[{"title":"Sentence-Transformers Quickstart","url":"https://www.sbert.net/docs/quickstart.html"},{"title":"Scikit-Learn Cosine Similarity","url":"https://scikit-learn.org/stable/modules/generated/sklearn.metrics.pairwise.cosine_similarity.html"}],"common_mistakes":["Re-computing all FAQ embeddings on every single user query instead of encoding the FAQ list once.","Not testing synonym queries to prove semantic search actually works."],"submission_checklist":["`faqs.json` has at least 15 Q&A items.","Search prints top 3 results with similarity scores.","README shows 3+ synonym test examples with screenshots."]}'::jsonb,
  '["Python","Sentence-Transformers","Scikit-Learn","Google Colab","GitHub"]'::jsonb,
  '["GitHub repo or Colab notebook","`faqs.json` dataset + search script","README comparing keyword search vs your semantic search"]'::jsonb,
  '[{"criterion":"Semantic Retrieval","description":"Top matches accurately reflect meaning even without exact keyword overlap.","weight":35},{"criterion":"Code Clarity","description":"Clean functions for loading data, embedding, and ranking.","weight":25},{"criterion":"Testing","description":"Includes multiple synonym test queries and scores.","weight":20},{"criterion":"Documentation","description":"Clear README explaining how embeddings work in simple words.","weight":20}]'::jsonb,
  '["github_url","colab_url","text"]'::jsonb,
  'Intermediate',
  5,
  12
);

select upsert_detailed_domain_task(
  'generative-ai',
  4,
  'Project 04: Citation-Backed PDF Q&A Chatbot (RAG App)',
  'citation-backed-pdf-qa-chatbot-rag',
  'Build a chatbot that reads your uploaded PDF, finds the exact matching paragraphs, and answers questions while citing which page/chunk the answer came from.',
  'Normal chatbots sometimes make up facts ("hallucinations"). In this project, you will connect your semantic search from Project 03 to an LLM so the AI answers ONLY from your uploaded PDF and shows the source snippet below every answer.',
  'Build a complete Retrieval-Augmented Generation (RAG) pipeline from scratch without hiding behind black-box magic.',
  'Completed Project 03 (Embeddings) and Project 01 (LLM API).',
  '{"overview":"RAG (Retrieval-Augmented Generation) is the #1 skill companies ask for in Generative AI interviews. Here you will split a PDF into chunks, retrieve the top 3 relevant chunks, and feed only those chunks to the LLM.","expected_output":"A Streamlit or CLI chatbot where uploading a PDF (like a college handbook or product manual) and asking a question prints a clear answer + \"Sources Used: Chunk #4, Chunk #7\", and replies \"I could not find that in the document\" for unrelated questions.","learning_objectives":["Split long PDF text into overlapping chunks (e.g., 500 characters with 100 overlap).","Retrieve top-k chunks with embeddings or FAISS/Chroma.","Ground the LLM prompt so it refuses to guess outside the retrieved context."],"prerequisites":["Python packages: `pypdf`, `sentence-transformers`, `faiss-cpu` (or `numpy`), `google-genai` / `openai`, `streamlit`."],"steps":[{"step":1,"title":"Extract and chunk the PDF text","description":"Use `pypdf` to read text page-by-page. Write a simple `chunk_text(text, size=500, overlap=100)` function and keep track of each chunk’s page number."},{"step":2,"title":"Index chunks with embeddings","description":"Encode all chunks using `all-MiniLM-L6-v2` and store them in memory (or FAISS/ChromaDB) so you can quickly find the top 3 matching chunks for any question."},{"step":3,"title":"Build the grounded RAG prompt","description":"Send the top 3 chunks + user question to the LLM with: \"Answer ONLY using the Context below. Cite the page number. If the answer is not in the Context, say I don''t know based on the uploaded PDF.\""},{"step":4,"title":"Add a simple chat interface with Streamlit","description":"Add a file uploader (`st.file_uploader`) and chat box (`st.chat_input`) so users can upload any PDF and ask questions visually."},{"step":5,"title":"Test both valid and out-of-scope questions","description":"Ask 3 questions that ARE in the PDF and 1 question that is NOT in the PDF (e.g., \"Who won the World Cup?\") to prove it does not hallucinate."}],"recommended_resources":[{"title":"FAISS Getting Started","url":"https://github.com/facebookresearch/faiss/wiki/Getting-started"},{"title":"Streamlit Chat Elements","url":"https://docs.streamlit.io/develop/api-reference/chat"}],"common_mistakes":["Making chunks too tiny (50 chars) so sentences get cut in half, or too huge (5000 chars) so retrieval becomes noisy.","Forgetting to test an unrelated question to verify anti-hallucination behavior."],"submission_checklist":["PDF upload + chunking + retrieval + LLM answer all work end-to-end.","Answers cite page/chunk references.","README has screenshots of an answered PDF question and a refused out-of-scope question."]}'::jsonb,
  '["Python","pypdf","Sentence-Transformers","FAISS / Chroma","Streamlit","LLM API"]'::jsonb,
  '["GitHub repo with RAG app code & `requirements.txt`","Sample PDF used for testing","README with architecture diagram and chat screenshots"]'::jsonb,
  '[{"criterion":"RAG Pipeline","description":"Chunking, embedding retrieval, and grounded LLM generation work smoothly.","weight":35},{"criterion":"Citations & Grounding","description":"Refuses unrelated questions and cites matching source chunks.","weight":25},{"criterion":"User Interface","description":"Clean Streamlit or CLI experience.","weight":20},{"criterion":"Documentation","description":"Clear README explaining setup and test cases.","weight":20}]'::jsonb,
  '["github_url","live_url","text"]'::jsonb,
  'Intermediate',
  7,
  18
);

select upsert_detailed_domain_task(
  'generative-ai',
  5,
  'Project 05 (Capstone): Deployed AI Study & Career Copilot',
  'deployed-ai-study-career-copilot',
  'Combine everything you learned into one deployed AI web app (Study Buddy, Mock Interviewer, or Career Copilot) with tool-calling and a live public URL.',
  'Your flagship portfolio project! Build and deploy a live AI web application that helps students — for example, an AI Study & Interview Copilot that can summarize uploaded notes, generate an interactive 5-question quiz, and give feedback on user answers — hosted live on Streamlit Community Cloud or Hugging Face Spaces.',
  'Ship a real, publicly accessible Generative AI product from idea to live deployment with clean UX and error handling.',
  'Completed Projects 01–04.',
  '{"overview":"A live URL you can drop into your resume and LinkedIn makes you stand out immediately. You will build a multi-mode AI copilot (Summarize Notes + Generate Quiz + Chat Q&A) and deploy it online for free.","expected_output":"A live web URL (Streamlit Cloud / Hugging Face / Vercel) where anyone can paste notes or upload a PDF, switch between \"Summarize\", \"Q&A\", and \"Practice Quiz\" modes, and download their study guide.","learning_objectives":["Combine prompt templates, PDF/text parsing, and session state in one cohesive app.","Use simple tool/mode routing (Summarize vs Quiz vs Q&A).","Deploy a Python AI app publicly with Secrets configured safely."],"prerequisites":["Free Streamlit Community Cloud account (share.streamlit.io) or Hugging Face account."],"steps":[{"step":1,"title":"Choose your app modes & sketch layout","description":"Build a 3-tab Streamlit (or Next.js/FastAPI) app: Tab 1 = Upload Notes & Summary, Tab 2 = Ask Questions (RAG), Tab 3 = Auto-Generate 5 MCQs with score checker."},{"step":2,"title":"Add clean error handling & loading spinners","description":"Show `st.spinner(\"Thinking...\")`, catch API/network errors cleanly, and show helpful sample buttons (\"Load Sample Notes\") so recruiters can test in 1 click!"},{"step":3,"title":"Add export/download feature","description":"Let users download their generated summary or quiz as a `.txt` or `.md` file using `st.download_button`."},{"step":4,"title":"Deploy live for free","description":"Push to GitHub, connect the repo on Streamlit Community Cloud (or Hugging Face Spaces), add your `GEMINI_API_KEY` in App Secrets, and click Deploy."},{"step":5,"title":"Polish README & share your live link","description":"Add live demo URL, feature list, and screenshots to your GitHub README, then submit your live URL + GitHub repo."}],"recommended_resources":[{"title":"Deploy Free on Streamlit Cloud","url":"https://docs.streamlit.io/deploy/streamlit-community-cloud"},{"title":"Hugging Face Spaces Guide","url":"https://huggingface.co/docs/hub/spaces"}],"common_mistakes":["Forgetting to put all packages in `requirements.txt`, causing deployment to fail.","Not adding a \"Try with Sample Input\" option for reviewers testing the live app."],"submission_checklist":["Live URL loads without errors in an incognito browser tab.","At least 2–3 interactive AI features work cleanly.","GitHub repo includes `requirements.txt` and polished README with live link."]}'::jsonb,
  '["Python","Streamlit / Next.js","LLM API","RAG","GitHub"]'::jsonb,
  '["Live deployed app URL","Public GitHub repository with `requirements.txt`","README with screenshots and architecture overview"]'::jsonb,
  '[{"criterion":"Live Deployment & Reliability","description":"App loads online cleanly and handles invalid inputs gracefully.","weight":30},{"criterion":"AI Features & Utility","description":"Multiple useful modes work accurately and provide real value.","weight":30},{"criterion":"UI & User Experience","description":"Clear labels, loading states, and easy 1-click testing.","weight":20},{"criterion":"Documentation","description":"Portfolio-ready README with screenshots and demo link.","weight":20}]'::jsonb,
  '["live_url","github_url","text"]'::jsonb,
  'Advanced',
  10,
  26
);

select upsert_detailed_domain(
  'cybersecurity-ethical-hacking',
  'Cybersecurity & Ethical Hacking',
  'Build real defensive & ethical security tools: Password Strength Analyzer, Website Security Header Checker, Phishing URL Detector, Secure Login App, and Audit Dashboard.',
  'Practice ethical cybersecurity safely using Python, browser/HTTP checks, and local test apps. Start in 2 hours with a Password Security Analyzer, build a Website Security Header Scanner, create a Phishing URL Detector, fix a vulnerable login system, and deliver a Security Monitoring Report.',
  'Intermediate',
  6,
  'shield',
  'emerald',
  2,
  array['Password & Auth Security','HTTP Security & Recon','Phishing Detection & Defense']::text[]
);

select upsert_detailed_domain_task(
  'cybersecurity-ethical-hacking',
  1,
  'Project 01: Password Strength & Leak-Pattern Analyzer (Quick Win)',
  'password-strength-leak-pattern-analyzer',
  'Build a Python or web tool that scores any password (0–100), spots weak patterns (like `123456`, `qwerty`, repeated chars), and suggests clear improvements.',
  'Weak passwords cause more breaches than fancy hacks! In under 2 hours, build a Password Security Analyzer that checks length, uppercase/lowercase, digits, symbols, common breached passwords, and outputs a clear Strength Rating + specific tips to make it stronger.',
  'Understand password entropy basics, common attack patterns (dictionary/brute-force), and SHA-256 hashing.',
  'Python 3 (or JavaScript/HTML) and VS Code or Google Colab.',
  '{"overview":"Instead of a vague rule, you will build an actual security utility that scores passwords, checks against a small `common_passwords.txt` blocklist, and never stores or logs real passwords in plain text.","expected_output":"A Python CLI (or webpage) where entering `\"Admin123\"` outputs `Score: 25/100 (Weak) — Reason: Matches common pattern + too short. Tip: Use 12+ characters with random words`, while a strong passphrase scores `90+/100`.","learning_objectives":["Check length, character variety, keyboard patterns (`qwerty`), and dictionary words.","Hash a test password safely with `hashlib.sha256` (or `bcrypt`) to see why hashes cannot be reversed easily.","Give friendly, actionable feedback to users."],"prerequisites":["Python 3 (`re`, `hashlib`) — zero external installs needed."],"steps":[{"step":1,"title":"Create `common_passwords.txt` & `analyzer.py`","description":"Save 20+ common leaked passwords (`123456`, `password`, `qwerty`, `admin123`, etc.) in `common_passwords.txt`."},{"step":2,"title":"Write scoring rules (0–100)","description":"Award points for length (>=8, >=12, >=16), lowercase, uppercase, digits, symbols; subtract points if found in `common_passwords.txt` or containing repeated characters like `\"aaa\"`."},{"step":3,"title":"Add estimated crack-time & improvement tips","description":"Print a clear rating (`Weak / Fair / Strong / Very Strong`), why points were lost, and a quick tip."},{"step":4,"title":"Show safe SHA-256 / salted hash demo","description":"Print a masked preview (`P***3`) and show how `hashlib.pbkdf2_hmac` turns a password into a salted hash so raw passwords are never stored."},{"step":5,"title":"Test 5 sample passwords & push to GitHub","description":"Include terminal screenshots of weak vs strong password checks in `README.md`."}],"recommended_resources":[{"title":"OWASP Password Storage Cheat Sheet","url":"https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html"}],"common_mistakes":["Printing or saving real personal passwords in screenshots/GitHub."],"submission_checklist":["Scores passwords `0–100` with clear tips.","Checks against a common-password blocklist.","Demonstrates salted hashing (`pbkdf2_hmac` / `bcrypt`) cleanly."]}'::jsonb,
  '["Python 3","hashlib / regex","GitHub"]'::jsonb,
  '["GitHub repo with `analyzer.py` & `common_passwords.txt`","README with screenshots of weak vs strong test cases"]'::jsonb,
  '[{"criterion":"Scoring Logic","description":"Checks length, variety, common passwords, and patterns accurately.","weight":40},{"criterion":"Hashing Demo","description":"Shows proper salted password hashing concept.","weight":30},{"criterion":"Clarity & Docs","description":"Clear user feedback and README screenshots.","weight":30}]'::jsonb,
  '["github_url","colab_url","text"]'::jsonb,
  'Beginner',
  2,
  3
);

select upsert_detailed_domain_task(
  'cybersecurity-ethical-hacking',
  2,
  'Project 02: Website Security Header & HTTPS Analyzer',
  'website-security-header-https-analyzer',
  'Build a defensive Python scanner that checks any authorized URL for HTTPS and missing security headers (`CSP`, `HSTS`, `X-Frame-Options`, `X-Content-Type-Options`).',
  'Websites tell browsers how to protect visitors using HTTP Security Headers. Build a beginner-friendly, completely legal passive header inspector in Python (`requests` + `ssl`) that inspects HTTP response headers on public sites (or your own localhost app) and generates a clean Security Grade (`A` to `F`).',
  'Understand HTTP security headers (`HSTS`, `CSP`, `X-Frame-Options`, `Referrer-Policy`) and SSL/TLS certificate basics.',
  'Completed Project 01 and Python `requests` (`pip install requests`).',
  '{"overview":"Unlike aggressive port scans on targets you don’t own, reading public HTTP response headers is safe, educational, and part of every real web security audit.","expected_output":"Running `python header_check.py https://example.com` prints a clean table showing HTTPS status, certificate expiry date, Present vs Missing headers, Risk explanation for each missing header, and an overall Grade.","learning_objectives":["Inspect HTTP response headers safely with `requests.get(url, timeout=5)`.","Explain what `Strict-Transport-Security`, `Content-Security-Policy`, `X-Frame-Options`, and `X-Content-Type-Options` prevent.","Check SSL certificate validity using Python’s built-in `ssl` + `socket` modules."],"prerequisites":["Python 3 + `requests`."],"steps":[{"step":1,"title":"Create `header_check.py`","description":"Accept a URL from CLI input (normalize `https://`), send a safe `GET` request with `timeout=5`, and catch connection errors cleanly."},{"step":2,"title":"Check 5 key Security Headers","description":"Check `Strict-Transport-Security`, `Content-Security-Policy`, `X-Frame-Options`, `X-Content-Type-Options`, and `Referrer-Policy` (case-insensitive!)."},{"step":3,"title":"Inspect HTTPS / SSL Certificate expiry","description":"Connect via `ssl.create_default_context()` on port 443 to read the certificate `notAfter` expiry date cleanly."},{"step":4,"title":"Print a plain-English Audit Report & Grade","description":"Score 20 points per present header (`100 -> Grade A`, `<40 -> Grade F`), and print 1 sentence explaining how to fix each missing header."},{"step":5,"title":"Test on 2–3 public sites (e.g., `github.com`, `example.com`) & push","description":"Save screenshots of the audit report in `README.md`."}],"recommended_resources":[{"title":"OWASP Secure Headers Project","url":"https://owasp.org/www-project-secure-headers/"}],"common_mistakes":["Scanning unauthorized private servers with aggressive port scanners instead of safe passive HTTP header checks."],"submission_checklist":["Checks all 5 security headers case-insensitively.","Reports SSL status/expiry and outputs an A–F grade + fix tips.","README explains what each header protects against."]}'::jsonb,
  '["Python 3","requests","ssl / socket","OWASP Headers","GitHub"]'::jsonb,
  '["GitHub repo with `header_check.py`","Audit report screenshots for 2+ URLs in README"]'::jsonb,
  '[{"criterion":"Header & TLS Checks","description":"Accurately checks HTTPS, cert expiry, and 5 security headers.","weight":40},{"criterion":"Remediation Advice","description":"Explains risk & fix clearly for missing headers.","weight":35},{"criterion":"Code & Docs","description":"Clean error handling and README screenshots.","weight":25}]'::jsonb,
  '["github_url","text"]'::jsonb,
  'Beginner',
  4,
  7
);

select upsert_detailed_domain_task(
  'cybersecurity-ethical-hacking',
  3,
  'Project 03: Phishing URL & Suspicious Link Detector',
  'phishing-url-suspicious-link-detector',
  'Build a smart Phishing Link Checker using URL red-flag rules + a lightweight Scikit-Learn classifier (`TF-IDF` + Logistic Regression) to spot fake links.',
  'Phishing links trick millions of people every year (`paypa1-login-verify.com`). Combine smart rule checks (IP addresses in URLs, `@` symbols, excessive dots/hyphens, suspicious keywords) with a simple Scikit-Learn text model trained on sample safe vs phishing URLs.',
  'Detect phishing indicators in URLs using both heuristic rules and basic ML classification.',
  'Completed Project 02.',
  '{"overview":"Security teams combine clear rule-based checks with Machine Learning so obvious scams get blocked instantly and subtle lookalike URLs get flagged too.","expected_output":"A Python tool/notebook reporting Precision/Recall/F1 on a sample URL dataset AND a `check_url(\"http://secure-login-paypal.verify-user.ru\")` helper returning `\"SUSPICIOUS (High Risk)\"` with exact reasons.","learning_objectives":["Extract simple URL signals (length, `@`, raw IP, number of subdomains, `login/verify/update` keywords).","Train a quick `TfidfVectorizer(analyzer=\"char\", ngram_range=(3,5))` + `LogisticRegression` model.","Evaluate false positives and false negatives with a confusion matrix."],"prerequisites":["Python + `scikit-learn` + `pandas` (in VS Code or Google Colab)."],"steps":[{"step":1,"title":"Create or load a Safe vs Phishing URL dataset","description":"Use a clean Kaggle/public Phishing URL CSV (or build a balanced 100+ URL sample CSV with safe domains vs realistic phishing-style fake URLs — never click unknown links!)."},{"step":2,"title":"Write heuristic URL red-flag checks","description":"Flag raw IP addresses (`http://192.168...`), `@` symbols, non-HTTPS login links, >3 dots, and brand-impersonation keywords."},{"step":3,"title":"Train a character-ngram TF-IDF classifier","description":"Split 80/20, fit `TfidfVectorizer(analyzer=\"char\", ngram_range=(3, 5))` + `LogisticRegression()`, and print Precision, Recall, F1, and Confusion Matrix."},{"step":4,"title":"Combine Rules + ML into `check_url(url)`","description":"Return Risk Level (`Safe`, `Caution`, `Phishing`), ML probability, and human-readable red flags found."},{"step":5,"title":"Test 5 safe & 5 suspicious URLs & push","description":"Add confusion matrix + sample URL check screenshots to `README.md`."}],"recommended_resources":[{"title":"Scikit-Learn Classification Metrics","url":"https://scikit-learn.org/stable/modules/model_evaluation.html#classification-metrics"}],"common_mistakes":["Using real active malicious URLs in screenshots or clicking unknown links directly in a browser (always inspect URLs purely as text strings!)."],"submission_checklist":["Combines heuristic red flags + ML classifier.","Prints Confusion Matrix, Precision, Recall, and F1.","Tests safe vs suspicious URL strings cleanly without making network requests to suspicious links."]}'::jsonb,
  '["Python","Scikit-Learn","TF-IDF","Pandas","GitHub"]'::jsonb,
  '["Phishing Detector script/notebook & sample CSV","Metrics + test output screenshots in README"]'::jsonb,
  '[{"criterion":"Detection Logic","description":"Combines URL heuristics and TF-IDF ML cleanly.","weight":40},{"criterion":"Metrics & Safety","description":"Evaluates Precision/Recall/F1 and inspects URLs passively as text.","weight":35},{"criterion":"Documentation","description":"Clear README with test results.","weight":25}]'::jsonb,
  '["github_url","colab_url","text"]'::jsonb,
  'Intermediate',
  6,
  12
);

select upsert_detailed_domain_task(
  'cybersecurity-ethical-hacking',
  4,
  'Project 04: Fix & Harden a Vulnerable Login App (SQLi & XSS Defense)',
  'fix-harden-vulnerable-login-app-sqli-xss',
  'Run a small local Flask/Express demo app with intentional SQL Injection & XSS bugs, document how they break, and patch them cleanly.',
  'The best way to learn web security is to fix real bugs! Build (or fix) a small local Login + Notes web app with SQLite: first demonstrate how unsafe string SQL (`"SELECT * FROM users WHERE ..."`) and raw HTML rendering fail, then fix every bug with parameterized queries, `bcrypt`/PBKDF2 hashing, HttpOnly cookies, and HTML escaping.',
  'Understand and fix OWASP Top 10 vulnerabilities: SQL Injection, Cross-Site Scripting (XSS), and insecure password storage.',
  'Completed Project 03 and local Python (Flask) or Node.js (Express).',
  '{"overview":"Always practice offensive tests ONLY on your own local demo app (`localhost`). Seeing a bug break locally and then patching it permanently teaches secure coding.","expected_output":"A GitHub repo showing `vulnerable_demo` vs `secure_app` (or Before/After git commits) with SQLi blocked, XSS `<script>` rendered safely as plain text, and hashed passwords in SQLite.","learning_objectives":["Fix SQL Injection using parameterized `?` queries.","Prevent XSS by escaping output (`Jinja2` auto-escape / `textContent`, never `innerHTML`).","Lock down session cookies (`HttpOnly`, `SameSite=Lax`) and hash passwords."],"prerequisites":["Python + Flask (`pip install flask werkzeug`) or Node.js + Express."],"steps":[{"step":1,"title":"Build a tiny local Login + Comment app (`SQLite`)","description":"Create a 2-page app (Login form + Note/Comment board) backed by local `app.db`."},{"step":2,"title":"Test & fix SQL Injection","description":"Verify why string-formatted SQL is dangerous, then replace EVERY query with parameterized placeholders (`cursor.execute(\"SELECT ... WHERE email = ?\", (email,))`)."},{"step":3,"title":"Test & fix XSS in comments","description":"Try submitting `<script>alert(\"XSS\")</script>` as a comment locally and verify your fixed app displays it harmlessly as plain text (no popup!)."},{"step":4,"title":"Hash passwords & add security headers","description":"Use `werkzeug.security.generate_password_hash` (or `bcryptjs`), set `SESSION_COOKIE_HTTPONLY = True`, and add `X-Content-Type-Options: nosniff`."},{"step":5,"title":"Document Before vs After fixes in README","description":"Write a clear Security Fix Report showing the vulnerable code snippet, why it was risky, and the patched secure snippet."}],"recommended_resources":[{"title":"OWASP Top 10 Overview","url":"https://owasp.org/www-project-top-ten/"}],"common_mistakes":["Trying SQLi/XSS payloads on external websites you don’t own (ONLY test against your own `localhost` app!)."],"submission_checklist":["Runs locally on `localhost` with SQLite.","SQLi, XSS, and plain-text passwords are all fixed.","README clearly explains Before vs After code fixes."]}'::jsonb,
  '["Python / Flask (or Express)","SQLite","OWASP Top 10","GitHub"]'::jsonb,
  '["Patched local web app repository","Before vs After Security Fix Report in `README.md`"]'::jsonb,
  '[{"criterion":"Vulnerability Fixes","description":"SQLi, XSS, password hashing, and cookie flags properly fixed.","weight":45},{"criterion":"Security Report","description":"Explains risks and patches clearly in plain English.","weight":35},{"criterion":"Code Quality","description":"Clean, runnable local app.","weight":20}]'::jsonb,
  '["github_url","text"]'::jsonb,
  'Intermediate',
  7,
  18
);

select upsert_detailed_domain_task(
  'cybersecurity-ethical-hacking',
  5,
  'Project 05 (Capstone): Log Threat Detector & Security Incident Report',
  'log-threat-detector-security-incident-report',
  'Build a Mini SOC Log Analyzer that scans server access/auth logs for brute-force logins & suspicious spikes, and outputs a visual Security Report.',
  'Step into the shoes of a Blue Team / SOC Analyst! Given a realistic sample web/auth log file (`access.log` with normal traffic + simulated brute-force & `/admin` scan attempts), write a Python analyzer that detects attacker IPs, flags anomalies, and generates a clear HTML/Markdown Incident Response Report.',
  'Parse server logs, detect brute-force & scanning patterns, and write a structured Incident Response report.',
  'Completed Projects 01–04.',
  '{"overview":"Security teams monitor logs every minute to catch attacks early. Automating log triage with Python turns thousands of noisy log lines into 3 clear alerts.","expected_output":"A Python script (`log_analyzer.py`) + sample log file that flags top attacking IPs (e.g., `>10 failed logins in 1 min`), suspicious `/admin` or `.env` probes, and generates `incident_report.md` (or HTML dashboard).","learning_objectives":["Parse timestamps, IPs, paths, and HTTP status codes (`401`, `403`, `404`) from log lines using regex.","Detect brute-force spikes and directory probing thresholds.","Write a clear Incident Response summary (Timeline, Impact, Containment Steps)."],"prerequisites":["Python 3 + sample log file (included in your repo)."],"steps":[{"step":1,"title":"Create a realistic 150-line `sample_access.log`","description":"Mix normal `200 OK` traffic with one IP sending 25 `POST /login -> 401` attempts and another scanning `/.env`, `/wp-admin`, `/config.php` (`404`)."},{"step":2,"title":"Parse log lines with Python regex","description":"Extract `ip`, `timestamp`, `method`, `path`, and `status_code` into clean dictionaries/Pandas DataFrame."},{"step":3,"title":"Write 3 detection rules","description":"Flag: (1) Brute Force (`>=10` `401` errors from one IP), (2) Sensitive File Probing (`/.env`, `/admin`, `.git`), (3) Error Spike (`4xx/5xx` rate)."},{"step":4,"title":"Generate `incident_report.md` (or HTML chart)","description":"Automatically output flagged IPs, request counts, timestamps, and recommended actions (e.g., \"Block IP / Enable Rate Limiting\")."},{"step":5,"title":"Push analyzer, sample logs & report to GitHub","description":"Include report screenshots in your `README.md`."}],"recommended_resources":[{"title":"NIST Computer Security Incident Handling Guide","url":"https://csrc.nist.gov/publications/detail/sp/800-61/rev-2/final"}],"common_mistakes":["Reporting raw IP counts without explaining what happened, when it started, and how to block/prevent it."],"submission_checklist":["Sample log file + parser + 3 detection rules included.","Generates a readable Incident Report automatically.","Includes containment & prevention steps."]}'::jsonb,
  '["Python 3","Regex / Pandas","Log Analysis","Incident Response","GitHub"]'::jsonb,
  '["GitHub repo with `log_analyzer.py` & `sample_access.log`","Generated `incident_report.md` / HTML report","README with report screenshots"]'::jsonb,
  '[{"criterion":"Detection Accuracy","description":"Reliably catches brute-force and path-probing patterns.","weight":40},{"criterion":"Incident Report Quality","description":"Clear timeline, severity, and actionable defense steps.","weight":35},{"criterion":"Code & Docs","description":"Clean script and well-documented README.","weight":25}]'::jsonb,
  '["github_url","text"]'::jsonb,
  'Advanced',
  8,
  26
);

select upsert_detailed_domain(
  'cloud-computing-devops',
  'Cloud Computing & DevOps',
  'Learn Cloud & DevOps hands-on: map cloud architecture, deploy a live app with env secrets, containerize with Docker, wire Nginx + Docker Compose, and automate CI/CD.',
  'Go from beginner cloud concepts to real DevOps automation! Across 5 progressive tasks, you will design a cloud architecture blueprint, deploy an app live with safe environment variables, Dockerize an application, orchestrate App + DB + Nginx with Docker Compose, and build a GitHub Actions CI/CD pipeline.',
  'Intermediate',
  6,
  'cloud',
  'sky',
  3,
  array['Cloud Hosting & Linux Basics','Docker & Nginx Compose','GitHub Actions CI/CD']::text[]
);

select upsert_detailed_domain_task(
  'cloud-computing-devops',
  1,
  'Project 01: Cloud Architecture Map & First Live Deployment (Quick Win)',
  'cloud-architecture-map-first-live-deployment',
  'Draw a clear cloud flow diagram (User -> DNS/HTTPS -> App Server -> Database) and deploy a small web app live with a `/health` check.',
  'Understand how the cloud actually works in 2 hours! You will deploy a tiny Node.js or Python Flask web app (with a `/` homepage and `/health` JSON endpoint) to a free cloud host (Render/Vercel) and draw a simple diagram showing what every layer does.',
  'Understand DNS, HTTPS, Ports, Environment Variables, and deploy a real cloud service with health monitoring.',
  'Free GitHub account + free Render or Vercel account.',
  '{"overview":"Instead of memorizing cloud acronyms, you will deploy a real service online and map out how requests reach it.","expected_output":"A live public URL returning `\"status\": \"healthy\"` at `/health`, plus a GitHub README containing a simple Cloud Architecture diagram and plain-English definitions of DNS, HTTPS, Port, Env Vars, and Reverse Proxy.","learning_objectives":["Read `PORT` and `APP_ENV` from environment variables cleanly.","Add a `/health` endpoint that cloud load balancers check.","Deploy from GitHub to Render/Vercel with HTTPS."],"prerequisites":["GitHub + free Render (render.com) or Vercel account."],"steps":[{"step":1,"title":"Create a mini Flask or Express app","description":"Build a 25-line server with `GET /` (shows App Name & `APP_ENV` from env var) and `GET /health` (`{\"status\": \"ok\"}`)."},{"step":2,"title":"Configure `PORT` & `.env.example`","description":"Use `process.env.PORT` (or `os.environ.get(\"PORT\")`) and add `.env` to `.gitignore`."},{"step":3,"title":"Deploy live on Render or Vercel","description":"Push to GitHub, connect the repo, set `APP_ENV=production` in the cloud dashboard, and deploy."},{"step":4,"title":"Draw a clean Architecture Diagram","description":"Use Excalidraw (excalidraw.com) or Mermaid to draw: `Browser -> HTTPS/DNS -> Cloud Server (:PORT) -> Env Secrets`."},{"step":5,"title":"Add diagram + live `/health` URL to README","description":"Commit your diagram image and live URL to `README.md` and submit."}],"recommended_resources":[{"title":"Excalidraw (Free Architecture Diagrams)","url":"https://excalidraw.com/"},{"title":"Render Free Deployment Docs","url":"https://render.com/docs"}],"common_mistakes":["Hardcoding `localhost:5000` or fixed port `3000` instead of reading `PORT` from the cloud environment."],"submission_checklist":["Live URL and `/health` endpoint respond over HTTPS.","Architecture diagram & 5 plain-English cloud notes in README.","`.env` is NOT committed to GitHub."]}'::jsonb,
  '["Python / Node.js","Render / Vercel","Excalidraw","GitHub"]'::jsonb,
  '["Live deployed URL with working `/health` endpoint","GitHub repo with Architecture Diagram in README"]'::jsonb,
  '[{"criterion":"Live Cloud Deployment","description":"App runs live over HTTPS and reads env vars properly.","weight":40},{"criterion":"Architecture Clarity","description":"Diagram and explanations are clear and accurate.","weight":35},{"criterion":"Security Hygiene","description":"Secrets ignored properly via `.gitignore` + `.env.example`.","weight":25}]'::jsonb,
  '["live_url","github_url","text"]'::jsonb,
  'Beginner',
  2,
  3
);

select upsert_detailed_domain_task(
  'cloud-computing-devops',
  2,
  'Project 02: Linux Server Setup & Process Guide',
  'linux-server-setup-process-guide',
  'Practice essential Linux cloud commands (`chmod`, `ufw`, `systemctl`, `curl`, logs, env vars) and write a reusable startup script for a web app.',
  'Almost every cloud server in the world runs Linux! Using Ubuntu in WSL, a free VM, or GitHub Codespaces, you will practice real server tasks: user/file permissions, running a Python/Node service in the background, checking open ports, and writing a clean `setup.sh` script.',
  'Navigate Linux servers confidently, manage permissions & logs, and automate app startup with Bash.',
  'Completed Project 01 and access to Linux (WSL, Ubuntu VM, or free GitHub Codespaces).',
  '{"overview":"Every DevOps interview tests Linux basics. Writing a clean `setup.sh` script shows you can configure a fresh server cleanly.","expected_output":"A GitHub repo containing `setup.sh` (installs deps, sets up non-root user/folder, starts app, checks `curl localhost/health`), plus terminal screenshots of Linux diagnostics (`ss`, `ps`, `df`, `tail` logs).","learning_objectives":["Understand permissions (`chmod 755`, `chmod 600` for secrets).","Check running processes, memory, disk, and open ports (`ps`, `free -h`, `df -h`, `ss -tulpn`).","Write a safe Bash setup script (`set -euo pipefail`)."],"prerequisites":["GitHub Codespaces (free in browser!) or WSL Ubuntu."],"steps":[{"step":1,"title":"Open a Linux terminal (Codespaces / WSL)","description":"Run `uname -a`, `df -h`, and `free -h` to inspect your Linux environment."},{"step":2,"title":"Create `scripts/setup.sh`","description":"Write a clean Bash script starting with `#!/usr/bin/env bash` and `set -euo pipefail` that installs dependencies, creates a `logs/` folder, and starts your Project 01 app."},{"step":3,"title":"Set safe permissions & verify ports","description":"Run `chmod +x scripts/setup.sh`, start the app logging to `logs/app.log`, and inspect open ports with `ss -tulpn` (or `lsof -i`) + `curl localhost:.../health`."},{"step":4,"title":"Write a 10-Command Linux DevOps Cheatsheet","description":"Document in `README.md` what each command does in plain English (`grep`, `tail -f`, `chmod`, `ufw`, `systemctl`)."},{"step":5,"title":"Push script + screenshots to GitHub","description":"Include terminal screenshots showing `setup.sh` and `curl /health` succeeding."}],"recommended_resources":[{"title":"GitHub Codespaces (Free Linux Terminal)","url":"https://github.com/features/codespaces"}],"common_mistakes":["Running `chmod 777` everywhere instead of proper least-privilege permissions (`755` / `600`)."],"submission_checklist":["`scripts/setup.sh` uses `set -euo pipefail` and is executable.","Terminal screenshots show health check & log inspection.","README includes plain-English Linux cheatsheet."]}'::jsonb,
  '["Linux / Ubuntu","Bash","curl / ss","GitHub Codespaces"]'::jsonb,
  '["`scripts/setup.sh` in GitHub repo","Linux DevOps Cheatsheet + terminal screenshots in README"]'::jsonb,
  '[{"criterion":"Bash Script Quality","description":"Clean, safe `setup.sh` with proper permissions.","weight":40},{"criterion":"Linux Diagnostics","description":"Demonstrates process, port, and log inspection.","weight":35},{"criterion":"Documentation","description":"Clear plain-English cheatsheet & screenshots.","weight":25}]'::jsonb,
  '["github_url","text"]'::jsonb,
  'Beginner',
  4,
  7
);

select upsert_detailed_domain_task(
  'cloud-computing-devops',
  3,
  'Project 03: Containerize Your App with Docker',
  'containerize-app-with-docker',
  'Write a clean, production-style `Dockerfile` (slim base image, non-root user, `.dockerignore`) so your web app runs identically anywhere.',
  'Docker turns your app + dependencies into a single portable container image. You will containerize your Project 01 app, optimize image size with a slim/multi-stage build, run it as a non-root user, and test it locally.',
  'Build secure, lightweight Docker images using `.dockerignore`, layer caching, and non-root execution.',
  'Completed Project 02 and Docker Desktop (or GitHub Codespaces).',
  '{"overview":"A clean `Dockerfile` is one of the fastest ways to impress DevOps reviewers. You will measure before/after image size and verify the running container.","expected_output":"A `Dockerfile` + `.dockerignore` in GitHub, plus screenshots of `docker build`, `docker images` (showing compact size), `docker run`, and `curl /health` working.","learning_objectives":["Write a clean `Dockerfile` with cached dependency installation.","Create a `.dockerignore` so `.git` and `node_modules`/`.venv` stay out.","Run container processes as a non-root `USER` for better security."],"prerequisites":["Docker Desktop or GitHub Codespaces."],"steps":[{"step":1,"title":"Create `.dockerignore`","description":"Exclude `.git`, `node_modules`, `.venv`, `.env`, and `logs/` from the Docker build context."},{"step":2,"title":"Write `Dockerfile` using a slim base","description":"Start from `node:20-alpine` or `python:3.11-slim`, copy `package*.json` / `requirements.txt` first, install deps, copy source, switch to non-root user, and set `CMD`."},{"step":3,"title":"Build and check image size","description":"Run `docker build -t intern-app:v1 .` and compare size with `docker images`."},{"step":4,"title":"Run container with env var & port mapping","description":"Run `docker run -d -p 8080:5000 -e APP_ENV=docker --name web1 intern-app:v1` and verify `curl http://localhost:8080/health`."},{"step":5,"title":"Document Docker commands & screenshots","description":"Add build/run/logs commands and screenshots to `README.md`."}],"recommended_resources":[{"title":"Docker Getting Started Guide","url":"https://docs.docker.com/get-started/"}],"common_mistakes":["Copying the whole folder (`COPY . .`) BEFORE `npm install` / `pip install`, breaking Docker’s layer cache on every code edit."],"submission_checklist":["`Dockerfile` uses slim/alpine base and non-root user.","`.dockerignore` committed.","Screenshots prove container runs and responds on `/health`."]}'::jsonb,
  '["Docker","Linux","Python / Node.js","GitHub"]'::jsonb,
  '["`Dockerfile` & `.dockerignore` in repo","Terminal screenshots (`docker build`, `docker ps`, `curl /health`)"]'::jsonb,
  '[{"criterion":"Dockerfile Best Practices","description":"Slim base, proper layer caching, `.dockerignore`, non-root user.","weight":45},{"criterion":"Working Container","description":"Container runs cleanly and serves `/health`.","weight":35},{"criterion":"Documentation","description":"Clear commands and screenshots in README.","weight":20}]'::jsonb,
  '["github_url","text"]'::jsonb,
  'Intermediate',
  5,
  12
);

select upsert_detailed_domain_task(
  'cloud-computing-devops',
  4,
  'Project 04: Multi-Container Stack with Nginx + Database (Docker Compose)',
  'multi-container-stack-nginx-docker-compose',
  'Connect 3 containers together with one command (`docker compose up`): an Nginx reverse proxy, your App server, and a PostgreSQL/Redis database.',
  'Real cloud apps aren’t just one container! Using `docker-compose.yml`, you will run your web app alongside a PostgreSQL (or Redis) database with persistent storage AND an **Nginx reverse proxy** sitting in front on port 80.',
  'Orchestrate multiple services, persistent volumes, internal Docker networks, healthchecks, and Nginx reverse proxying.',
  'Completed Project 03.',
  '{"overview":"Just like real production cloud setups, visitors talk only to Nginx on port 80, Nginx forwards requests to your app container, and your database stays private inside the Docker network!","expected_output":"A `docker-compose.yml` + `nginx/default.conf` where running `docker compose up --build` starts `nginx`, `app`, and `db`, and visiting `http://localhost/health` routes through Nginx to your app + database.","learning_objectives":["Configure an Nginx `proxy_pass` reverse proxy.","Wire `depends_on` + `healthcheck` so the app waits for the database.","Keep database data safe across restarts using named Docker volumes."],"prerequisites":["Docker Compose (`docker compose version`)."],"steps":[{"step":1,"title":"Add a DB-backed counter/visit endpoint to your app","description":"Add a tiny endpoint like `GET /visits` that increments & reads a count from Postgres or Redis so you can prove DB persistence."},{"step":2,"title":"Write `nginx/default.conf`","description":"Configure Nginx to listen on port 80 and `proxy_pass http://app:5000;` with `X-Forwarded-For` headers."},{"step":3,"title":"Create `docker-compose.yml`","description":"Define 3 services: `nginx` (exposes port `80:80`), `app` (no public port needed!), and `db` (with named volume + healthcheck)."},{"step":4,"title":"Test restart persistence","description":"Visit `http://localhost/visits` a few times, run `docker compose down` (without `-v`) then `docker compose up -d`, and confirm the visit count is still saved!"},{"step":5,"title":"Add architecture diagram & push","description":"Document the 3-container flow + screenshots in `README.md`."}],"recommended_resources":[{"title":"Docker Compose Docs","url":"https://docs.docker.com/compose/"},{"title":"Nginx Reverse Proxy Guide","url":"https://docs.nginx.com/nginx/admin-guide/web-server/reverse-proxy/"}],"common_mistakes":["Running `docker compose down -v` when testing persistence (`-v` deletes the volume!).","Exposing the database port publicly instead of keeping it on the internal Docker network."],"submission_checklist":["`docker-compose.yml` + `nginx/default.conf` committed.","`http://localhost` routes through Nginx to App -> DB.","Visit count/data survives `docker compose down && docker compose up`."]}'::jsonb,
  '["Docker Compose","Nginx","PostgreSQL / Redis","GitHub"]'::jsonb,
  '["`docker-compose.yml` & `nginx/default.conf`","Updated `README.md` with architecture & persistence screenshots"]'::jsonb,
  '[{"criterion":"Compose & Networking","description":"Nginx, App, and DB communicate properly with healthchecks.","weight":40},{"criterion":"Volume Persistence","description":"Data survives container recreation.","weight":35},{"criterion":"Documentation","description":"Clear diagram and run commands.","weight":25}]'::jsonb,
  '["github_url","text"]'::jsonb,
  'Intermediate',
  6,
  18
);

select upsert_detailed_domain_task(
  'cloud-computing-devops',
  5,
  'Project 05 (Capstone): Automated GitHub Actions CI/CD Pipeline + Live Cloud Deploy',
  'automated-github-actions-cicd-pipeline-live-deploy',
  'Automate testing, Docker image builds, and live cloud deployment with GitHub Actions so every `git push` ships cleanly and safely.',
  'True DevOps means automated quality gates! Build a GitHub Actions workflow (`.github/workflows/cicd.yml`) that runs lint + unit tests, builds your Docker image, pushes/validates it, and triggers a live deployment (Render deploy hook or Vercel/GHCR) — with zero secrets exposed.',
  'Build a real CI/CD pipeline in GitHub Actions with automated tests, Docker build checks, and live deployment.',
  'Completed Projects 01–04.',
  '{"overview":"Every time you push code, GitHub Actions becomes your automated engineer — checking tests, building Docker, and deploying live only if everything passes.","expected_output":"A green GitHub Actions workflow run in your repository Actions tab, plus a live updated production URL triggered by CI/CD.","learning_objectives":["Write a multi-job GitHub Actions workflow (`test -> docker-build -> deploy`).","Use GitHub Repository Secrets (`${{ secrets.DEPLOY_HOOK_URL }}`) safely.","Confirm automated live updates when pushing a small change."],"prerequisites":["GitHub repo + free Render Deploy Hook URL (or Docker Hub / GHCR token)."],"steps":[{"step":1,"title":"Add 2–3 automated tests to your app","description":"Write fast unit/smoke tests verifying `/` and `/health` return `200 OK`."},{"step":2,"title":"Create `.github/workflows/cicd.yml`","description":"Configure Job 1 (`test`: checkout, install deps, run tests), Job 2 (`docker`: `needs: test`, build Docker image), and Job 3 (`deploy`: `needs: docker` on `main`)."},{"step":3,"title":"Wire Render Deploy Hook (or GHCR push)","description":"Copy your Render Deploy Hook URL into GitHub Repo -> Settings -> Secrets -> `RENDER_DEPLOY_HOOK` and call it via `curl -X POST` in the deploy job."},{"step":4,"title":"Push a small visible change to test CI/CD","description":"Update version/tagline to `v2.0`, push to `main`, watch the Actions tab turn green, and verify your live URL updates automatically!"},{"step":5,"title":"Polish DevOps Portfolio README","description":"Add the GitHub Actions status badge, CI/CD diagram, live URL, and screenshots."}],"recommended_resources":[{"title":"GitHub Actions Quickstart","url":"https://docs.github.com/en/actions/quickstart"},{"title":"Render Deploy Hooks","url":"https://render.com/docs/deploy-hooks"}],"common_mistakes":["Pasting a Deploy Hook URL directly into `.yml` instead of storing it in GitHub Secrets."],"submission_checklist":["`.github/workflows/cicd.yml` passes all jobs cleanly (green check in Actions).","Secrets stored in GitHub Secrets, never hardcoded.","Live URL + README screenshots submitted."]}'::jsonb,
  '["GitHub Actions","Docker","Render / GHCR","GitHub"]'::jsonb,
  '["GitHub repo with `.github/workflows/cicd.yml`","Green CI/CD workflow run screenshot","Live deployed application URL"]'::jsonb,
  '[{"criterion":"CI/CD Pipeline","description":"Tests, Docker build, and deploy gates work automatically.","weight":40},{"criterion":"Secrets & Security","description":"Uses GitHub Secrets cleanly.","weight":25},{"criterion":"Live App & Docs","description":"Live URL updates via pipeline and README is portfolio-ready.","weight":35}]'::jsonb,
  '["github_url","live_url","text"]'::jsonb,
  'Advanced',
  8,
  26
);

select upsert_detailed_domain(
  'full-stack-development',
  'Full Stack Development',
  'Build real full-stack web apps step-by-step: from a live portfolio and interactive To-Do app to a Node.js/Express API, database auth, and a deployed Blog/Storefront.',
  'Go from HTML/React UI to full-stack production apps! Across 5 progressive milestones, you will launch a responsive portfolio, build an interactive React task board, create a REST API, connect a real database with user login, and deploy a complete full-stack web application.',
  'Beginner',
  6,
  'code',
  'amber',
  4,
  array['React / Next.js Frontend','Node.js & REST APIs','Database & Authentication']::text[]
);

select upsert_detailed_domain_task(
  'full-stack-development',
  1,
  'Project 01: Personal Portfolio Website (Quick Win)',
  'personal-portfolio-website',
  'Design and deploy a clean 1-page personal portfolio showcasing your bio, skills, projects, and working contact section.',
  'Every developer needs a home on the internet! In your first 2 hours, build a responsive personal portfolio page (using HTML/CSS or React/Next.js) with About, Skills, Projects, and Contact sections, and deploy it live for free on Vercel or GitHub Pages.',
  'Structure a clean responsive webpage, organize reusable sections, and publish your first live URL from GitHub.',
  'VS Code, a free GitHub account, and Node.js (or plain HTML/CSS).',
  '{"overview":"A fast, real-world starter project that gives you an actual portfolio link you can share on LinkedIn and resumes today.","expected_output":"A live deployed portfolio URL with working navigation links, responsive mobile layout, 3 project cards, and a clean GitHub README.","learning_objectives":["Build responsive sections using CSS Flexbox/Grid or Tailwind CSS.","Add smooth anchor navigation (`#about`, `#projects`, `#contact`).","Deploy code directly from GitHub to Vercel or GitHub Pages."],"prerequisites":["VS Code + GitHub account + free Vercel/Netlify account."],"steps":[{"step":1,"title":"Create your project folder & structure","description":"Initialize a repo (`my-portfolio`) with either `index.html` + `style.css` OR `npx create-next-app@latest`."},{"step":2,"title":"Build Hero, About & Skills sections","description":"Add your name, target role, 2-sentence bio, a primary \"View Projects\" button, and 6–8 skill badges."},{"step":3,"title":"Add 3 Project Cards & Contact section","description":"Create 3 clean project cards (title, short description, GitHub/Demo buttons) and a simple contact section (email/LinkedIn/message form)."},{"step":4,"title":"Test mobile screen size","description":"Open Chrome DevTools (`F12` -> Toggle Device Toolbar) and verify nothing overflows horizontally on a 375px phone screen."},{"step":5,"title":"Deploy live & push to GitHub","description":"Push to GitHub, connect the repo to Vercel (or GitHub Pages), and submit your live URL + GitHub repo."}],"recommended_resources":[{"title":"Vercel Free Deployment Guide","url":"https://vercel.com/docs/getting-started-with-vercel"},{"title":"Tailwind CSS Docs","url":"https://tailwindcss.com/docs"}],"common_mistakes":["Using fixed `width: 1200px` boxes that break on mobile screens.","Leaving placeholder \"Lorem ipsum\" text in published cards."],"submission_checklist":["Live URL loads cleanly on desktop and mobile.","All links (GitHub, LinkedIn, nav anchors) work.","GitHub repo includes README with a desktop screenshot."]}'::jsonb,
  '["HTML / React","CSS / Tailwind","GitHub","Vercel"]'::jsonb,
  '["Live portfolio URL","Public GitHub repository","Mobile + desktop responsive check"]'::jsonb,
  '[{"criterion":"Visual Polish & Responsiveness","description":"Clean spacing, readable fonts, and mobile-friendly layout.","weight":40},{"criterion":"Live Deployment","description":"Deployed online with zero broken assets.","weight":35},{"criterion":"Code & README","description":"Organized files and README screenshot.","weight":25}]'::jsonb,
  '["live_url","github_url","text"]'::jsonb,
  'Beginner',
  2,
  3
);

select upsert_detailed_domain_task(
  'full-stack-development',
  2,
  'Project 02: Interactive Task Manager in React (CRUD + Filters)',
  'interactive-task-manager-react-crud',
  'Build a React task board where users can add tasks with priority & due date, mark them done, filter (`All/Active/Done`), and save to `localStorage`.',
  'Move from static pages to interactive frontend apps! Using React state and `localStorage`, build a fast Task Manager app with priority tags (`High`, `Medium`, `Low`), live search, status filtering, and instant edits.',
  'Master React components, `useState`/`useEffect`, controlled forms, and state filtering without page reloads.',
  'Completed Project 01 and Node.js installed (`node -v`).',
  '{"overview":"Every web app relies on CRUD (Create, Read, Update, Delete). Building a crisp Task Manager teaches you component state and user-friendly form validation.","expected_output":"A deployed React/Next.js app where tasks persist across browser refreshes, support filtering + search, and display live counts (`3 Pending · 2 Completed`).","learning_objectives":["Split UI into reusable components (`TaskForm`, `TaskList`, `TaskCard`).","Implement Create, Toggle Done, Edit, and Delete cleanly.","Persist state in `localStorage` so tasks stay after refreshing."],"prerequisites":["Node.js + React / Vite or Next.js."],"steps":[{"step":1,"title":"Scaffold React app","description":"Run `npm create vite@latest task-manager -- --template react` (or Next.js) and clean up starter boilerplate."},{"step":2,"title":"Build the Add Task form","description":"Add inputs for Title, Priority (`Low/Medium/High`), and Due Date. Block empty titles with a clear validation message."},{"step":3,"title":"Render Task Cards with Toggle & Delete","description":"Map over the tasks array to show priority badges, a checkbox to mark completed, an inline Edit button, and a Delete button."},{"step":4,"title":"Add Search, Filter Tabs & `localStorage`","description":"Add `All / Pending / Completed` tabs, a search input, and `useEffect` to load/save tasks in `localStorage`."},{"step":5,"title":"Deploy & share","description":"Deploy to Vercel/Netlify and push code + screenshot to GitHub."}],"recommended_resources":[{"title":"React Learn — Managing State","url":"https://react.dev/learn/managing-state"}],"common_mistakes":["Mutating state arrays directly with `.push()` instead of creating a new array `[...tasks, newTask]`.","Missing unique `key` props in `.map()` lists."],"submission_checklist":["Add, complete, edit, delete, search, and filter all work.","Tasks remain saved after refreshing the browser.","Live URL + GitHub repo submitted."]}'::jsonb,
  '["React","JavaScript / TypeScript","Tailwind CSS","Vercel","GitHub"]'::jsonb,
  '["Live Task Manager URL","Public GitHub repository","README with feature list & screenshots"]'::jsonb,
  '[{"criterion":"CRUD & Persistence","description":"All task actions and `localStorage` persistence work smoothly.","weight":40},{"criterion":"React Code Structure","description":"Clean components and proper immutable state updates.","weight":30},{"criterion":"UX & Empty States","description":"Helpful empty states, validation, and responsive layout.","weight":30}]'::jsonb,
  '["live_url","github_url","text"]'::jsonb,
  'Beginner',
  4,
  7
);

select upsert_detailed_domain_task(
  'full-stack-development',
  3,
  'Project 03: Blog / Notes REST API Backend (Node.js + Express)',
  'blog-notes-rest-api-backend-nodejs',
  'Build a clean Node.js + Express REST API supporting `GET`, `POST`, `PUT`, and `DELETE` for blog posts with proper validation and HTTP status codes.',
  'Time to build the server side! Create a backend API for a Blog or Notes platform where clients can create posts, list all posts, filter by tag/search, edit a post, and delete it — returning clean JSON and helpful error messages.',
  'Build RESTful routes in Express, validate incoming JSON payloads, and test endpoints with Postman/Thunder Client.',
  'Completed Project 02 and Node.js installed.',
  '{"overview":"Following a real modular Blog System progression, you will build the complete API layer first so any React frontend or mobile app can connect to it.","expected_output":"An Express server with `/health`, `GET /api/posts`, `POST /api/posts`, `PUT /api/posts/:id`, and `DELETE /api/posts/:id`, returning proper `200/201/400/404` status codes.","learning_objectives":["Set up Express with `express.json()` and `cors` middleware.","Validate required fields (`title`, `content`) before saving.","Handle missing IDs with clean `404` JSON responses and a central error handler."],"prerequisites":["Node.js + VS Code Thunder Client (or Postman / `curl`)."],"steps":[{"step":1,"title":"Initialize Express project","description":"Run `npm init -y && npm install express cors dotenv` and create `server.js` (or `src/index.js`)."},{"step":2,"title":"Add `/health` and `GET /api/posts`","description":"Return server status on `/health`, and return posts (with optional `?search=` query filtering) on `GET /api/posts`."},{"step":3,"title":"Implement `POST`, `PUT`, and `DELETE /api/posts`","description":"Validate non-empty `title` and `content` (`400 Bad Request` if missing), return `201 Created` on POST, and `404` if `:id` does not exist on PUT/DELETE."},{"step":4,"title":"Test every endpoint with Thunder Client / Postman","description":"Test creating 2 posts, listing them, editing 1, deleting 1, and sending an invalid empty POST to verify `400`."},{"step":5,"title":"Document endpoints in README & push","description":"Add a clean API table (Method, Endpoint, Sample JSON, Response) + screenshots to `README.md`."}],"recommended_resources":[{"title":"Express.js Routing Guide","url":"https://expressjs.com/en/guide/routing.html"}],"common_mistakes":["Forgetting `app.use(express.json())` so `req.body` is `undefined`.","Returning `200 OK` even when validation fails or an item isn’t found."],"submission_checklist":["All 4 CRUD routes + `/health` work cleanly.","Invalid inputs return `400` and missing IDs return `404`.","README includes endpoint examples and test screenshots."]}'::jsonb,
  '["Node.js","Express.js","Postman / Thunder Client","GitHub"]'::jsonb,
  '["Express REST API repository","API documentation table in `README.md`","Test screenshots showing 201/200/400/404 responses"]'::jsonb,
  '[{"criterion":"REST API Design","description":"Proper HTTP methods, routes, and status codes.","weight":40},{"criterion":"Validation & Errors","description":"Rejects bad inputs cleanly without server crashes.","weight":30},{"criterion":"Documentation","description":"Clear setup steps and endpoint examples.","weight":30}]'::jsonb,
  '["github_url","text"]'::jsonb,
  'Intermediate',
  5,
  12
);

select upsert_detailed_domain_task(
  'full-stack-development',
  4,
  'Project 04: Real Database + User Login & Signup (PostgreSQL / MongoDB)',
  'real-database-user-login-signup',
  'Upgrade your API from memory to a real database (Supabase/PostgreSQL or MongoDB) and add secure signup, password hashing, and JWT login.',
  'Data should never vanish when a server restarts! Connect your backend to a real free database (MongoDB Atlas or PostgreSQL/Supabase), hash user passwords safely with `bcryptjs`, and protect `POST/PUT/DELETE` routes so only logged-in authors can edit their own posts.',
  'Persist relational/document data in a real database and secure API routes using hashed passwords + JWT auth.',
  'Completed Project 03 and a free MongoDB Atlas or Supabase PostgreSQL database.',
  '{"overview":"Authentication + Database persistence is the heart of every real product. You will add `users` + `posts` tables/collections and verify ownership before editing or deleting.","expected_output":"API endpoints `/api/auth/register`, `/api/auth/login`, plus database-backed `/api/posts` where only the post owner can edit/delete their post.","learning_objectives":["Hash passwords with `bcryptjs` (never store plain-text passwords!).","Issue and verify JWT tokens via an `authMiddleware`.","Store and query data in MongoDB/PostgreSQL with clean `.env` credentials."],"prerequisites":["Free MongoDB Atlas (mongodb.com/atlas) or Supabase Postgres + `bcryptjs`, `jsonwebtoken`."],"steps":[{"step":1,"title":"Connect your free cloud database","description":"Add `DATABASE_URL` (or `MONGO_URI`) and `JWT_SECRET` to `.env` (and `.env.example` without secrets!)."},{"step":2,"title":"Create User & Post schemas/tables","description":"Give `User` (`name`, `email` unique, `passwordHash`) and `Post` (`title`, `content`, `authorId`, `createdAt`)."},{"step":3,"title":"Build Register & Login routes","description":"Hash passwords with `bcrypt.hash(password, 10)` on signup, verify with `bcrypt.compare` on login, and return a signed JWT token."},{"step":4,"title":"Protect Post mutations with Auth Middleware","description":"Require `Authorization: Bearer <token>` on `POST`, `PUT`, and `DELETE`, and return `403 Forbidden` if another user tries to edit someone else’s post."},{"step":5,"title":"Test full auth flow & push","description":"Test Register -> Login -> Create Post -> Unauthenticated Error (401) -> Owner Edit, and document in README."}],"recommended_resources":[{"title":"MongoDB Atlas Free Tier","url":"https://www.mongodb.com/atlas"},{"title":"JWT Introduction","url":"https://jwt.io/introduction"}],"common_mistakes":["Pushing `.env` with your database password to GitHub.","Returning the user’s `passwordHash` inside JSON responses."],"submission_checklist":["Passwords hashed with bcrypt and never returned in JSON.","Protected routes reject missing/invalid JWT with `401`.","`.env.example` included and `.env` ignored via `.gitignore`."]}'::jsonb,
  '["Node.js","PostgreSQL / MongoDB","JWT","bcryptjs","GitHub"]'::jsonb,
  '["Database-backed Auth + CRUD backend repo","`.env.example` template","Auth flow test screenshots in README"]'::jsonb,
  '[{"criterion":"Database Persistence","description":"Data saves and queries cleanly from real DB.","weight":35},{"criterion":"Security & Auth","description":"Hashed passwords, JWT verification, and ownership check.","weight":40},{"criterion":"Documentation","description":"`.env.example` and clear setup steps.","weight":25}]'::jsonb,
  '["github_url","text"]'::jsonb,
  'Intermediate',
  7,
  18
);

select upsert_detailed_domain_task(
  'full-stack-development',
  5,
  'Project 05 (Capstone): Complete Full-Stack Blog or Mini Store (Deployed Live)',
  'complete-full-stack-blog-mini-store-deployed',
  'Connect your React/Next.js frontend to your database-backed API to ship a complete, live Blog Platform or Mini E-Commerce Storefront.',
  'Put everything together into a real, deployed full-stack product! Choose either a **Full-Stack Blog Platform** (sign up, write/edit/delete posts, comment, search) OR a **Mini Storefront** (browse products, add to cart, checkout summary, order history) and deploy both frontend and backend live.',
  'Ship a complete full-stack web app (Frontend + Backend + Database + Auth) with live hosting and polished UX.',
  'Completed Projects 01–04.',
  '{"overview":"This is your centerpiece GitHub & resume project: a live website where a real visitor can create an account, log in, perform database actions, and refresh without losing anything.","expected_output":"A live deployed full-stack URL (Vercel + Render/Supabase) with Login/Signup, working database CRUD, loading/error states, and a clean portfolio README.","learning_objectives":["Connect React/Next.js UI cleanly to authenticated backend APIs.","Handle loading spinners, form errors, and logout/session state gracefully.","Deploy full-stack apps with proper CORS and environment variables."],"prerequisites":["Vercel (frontend / Next.js full-stack) and Render/Railway/Supabase (backend & DB)."],"steps":[{"step":1,"title":"Wire Login/Signup UI to your backend","description":"Create Login & Register pages in React/Next.js that call your API, store the token/session safely, and redirect to the main app."},{"step":2,"title":"Build the main workspace UI","description":"For Blog: Create Post modal, Feed with search, Detail page + Comments, Edit/Delete for owner. For Store: Product cards, Cart drawer, Checkout confirmation, My Orders."},{"step":3,"title":"Add loading & error states","description":"Show spinners while fetching, friendly error banners if an API fails, and empty-state illustrations."},{"step":4,"title":"Deploy live & test CORS/env vars","description":"Deploy frontend on Vercel and backend/DB on Render/Supabase, allow your Vercel origin in CORS, and test end-to-end in an incognito window."},{"step":5,"title":"Publish portfolio README","description":"Add live URL, demo credentials (optional), tech stack badges, and 3 screenshots to GitHub README."}],"recommended_resources":[{"title":"Next.js Full-Stack Docs","url":"https://nextjs.org/docs"},{"title":"Render Free Web Service Hosting","url":"https://render.com/docs"}],"common_mistakes":["Leaving `http://localhost:5000` hardcoded in frontend `fetch()` calls after deploying.","Forgetting to add the deployed frontend domain to backend CORS settings."],"submission_checklist":["Live URL loads cleanly and works end-to-end in incognito mode.","Signup -> Login -> Create -> Read -> Update/Delete persists in real DB.","README includes live link, GitHub code, and screenshots."]}'::jsonb,
  '["React / Next.js","Node.js / Express","PostgreSQL / MongoDB","Vercel / Render","GitHub"]'::jsonb,
  '["Live deployed Full-Stack Web App URL","Public GitHub repo (Frontend + Backend)","Portfolio README with screenshots & setup guide"]'::jsonb,
  '[{"criterion":"End-to-End Integration","description":"Frontend, auth, API, and DB work together seamlessly online.","weight":35},{"criterion":"UX & Error Handling","description":"Responsive UI with loading states and friendly error messages.","weight":25},{"criterion":"Code & Security","description":"Clean code structure, env vars, and protected routes.","weight":20},{"criterion":"Documentation","description":"Clear README with live demo URL and screenshots.","weight":20}]'::jsonb,
  '["live_url","github_url","text"]'::jsonb,
  'Advanced',
  10,
  26
);

select upsert_detailed_domain(
  'web-development',
  'Web Development',
  'Master HTML, CSS, JavaScript, and live APIs through 5 fun web projects: Bio Page, Responsive Landing Page, Interactive Timer/To-Do, Live Weather Dashboard, and Launch.',
  'Start from zero and build 5 real websites you can open on any phone or laptop! Learn clean semantic HTML5, modern Flexbox/Grid responsive design, interactive JavaScript DOM + localStorage, live Fetch API integration, and real deployment.',
  'Beginner',
  4,
  'globe',
  'blue',
  5,
  array['Semantic HTML5 & Accessibility','Responsive CSS Grid/Flexbox','JavaScript & Public APIs']::text[]
);

select upsert_detailed_domain_task(
  'web-development',
  1,
  'Project 01: Clean Bio & Hobby Webpage (HTML5 — Quick Win)',
  'clean-bio-hobby-webpage-html5',
  'Create a crisp, accessible single-page website about yourself or your favorite hobby using semantic HTML5 tags and clean styling.',
  'Your very first web page in under 2 hours! Instead of messy `<div>` tags everywhere, you will structure a real webpage using semantic HTML (`<header>`, `<nav>`, `<main>`, `<section>`, `<footer>`) with an avatar/image, skills list, and contact form.',
  'Write clean semantic HTML5 with accessible headings, image `alt` attributes, and properly labeled form fields.',
  'VS Code and any modern browser (Chrome/Edge/Firefox).',
  '{"overview":"Semantic HTML makes your website easy for browsers, screen readers, and Google search to understand.","expected_output":"An `index.html` + `style.css` page with clean typography, working section navigation, a photo with `alt` text, and a styled contact form.","learning_objectives":["Use `<header>`, `<nav>`, `<main>`, `<section>`, and `<footer>` correctly.","Connect labels (`<label for=\"...\">`) to form inputs properly.","Apply clean basic CSS (padding, max-width, readable line-height)."],"prerequisites":["VS Code (optional: Live Server extension)."],"steps":[{"step":1,"title":"Create `index.html` and `style.css`","description":"Make a folder `my-first-webpage` and generate the HTML5 starter using `!` + Tab in VS Code."},{"step":2,"title":"Add Semantic Page Structure","description":"Add `<header>` with `<nav>`, `<main>` with 3 `<section>` blocks (About, Favorites/Skills, Contact), and `<footer>`."},{"step":3,"title":"Add Image, Links & Contact Form","description":"Add a profile/hobby image with descriptive `alt` text, a table or list of top 3 hobbies, and a form with Name, Email, and Message inputs."},{"step":4,"title":"Style neatly with CSS","description":"Center the content (`max-width: 800px; margin: auto`), pick a clean Google Font, and style buttons with a clear hover state."},{"step":5,"title":"Push to GitHub & preview live","description":"Upload to GitHub (and turn on GitHub Pages in Repo -> Settings -> Pages!) and share your link."}],"recommended_resources":[{"title":"MDN HTML Semantics Guide","url":"https://developer.mozilla.org/en-US/docs/Glossary/Semantics"}],"common_mistakes":["Skipping `alt` text on `<img>` tags or jumping from `<h1>` directly to `<h4>`."],"submission_checklist":["Uses semantic tags (`header`, `nav`, `main`, `section`, `footer`).","Form inputs have `<label>` tags.","GitHub repo (and optional GitHub Pages URL) submitted."]}'::jsonb,
  '["HTML5","CSS3","VS Code","GitHub Pages"]'::jsonb,
  '["GitHub repo with `index.html` & `style.css`","Live GitHub Pages preview link (recommended)","Screenshot in README"]'::jsonb,
  '[{"criterion":"Semantic HTML & Accessibility","description":"Proper landmarks, headings, labels, and alt text.","weight":45},{"criterion":"Clean Visual Styling","description":"Readable layout, spacing, and typography.","weight":30},{"criterion":"GitHub & Presentation","description":"Organized repo and screenshot.","weight":25}]'::jsonb,
  '["github_url","live_url","text"]'::jsonb,
  'Beginner',
  2,
  3
);

select upsert_detailed_domain_task(
  'web-development',
  2,
  'Project 02: Responsive Café / Product Landing Page (CSS Grid & Flexbox)',
  'responsive-product-landing-page-css-grid',
  'Build a modern, mobile-friendly landing page (for a café, SaaS app, or fitness studio) using CSS Flexbox and Grid — no CSS framework needed!',
  'Every real website must look sharp on both a 375px phone and a 1440px laptop. You will design a modern landing page with a sticky navbar, hero banner, 3-column feature/menu Grid, pricing cards, and responsive `@media` breakpoints.',
  'Master CSS Flexbox, CSS Grid (`auto-fit` / `minmax`), custom CSS variables, and mobile-first media queries.',
  'Completed Project 01.',
  '{"overview":"Understanding Flexbox and Grid makes every future frontend framework (Tailwind, Bootstrap, React) 10x easier to master.","expected_output":"A responsive landing page that smoothly stacks into 1 column on phones, 2 columns on tablets, and 3 columns on desktops with zero horizontal scrolling.","learning_objectives":["Use CSS variables (`--primary`, `--bg`) for consistent colors.","Align navbars with Flexbox and multi-card sections with CSS Grid.","Use `@media (max-width: 768px)` cleanly for mobile layouts."],"prerequisites":["HTML5 + CSS3 + Chrome DevTools."],"steps":[{"step":1,"title":"Pick a fun theme & define CSS variables","description":"Choose a theme (e.g., Coffee Shop, Coding Bootcamp, or Travel Agency) and define 4 color variables in `:root`."},{"step":2,"title":"Build Sticky Header & Hero Section","description":"Use `display: flex; justify-content: space-between` for the navbar and a balanced 2-column Hero (headline + CTA button + photo)."},{"step":3,"title":"Create 3-Card Feature/Menu Grid","description":"Use `display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 1.5rem;` so cards adapt automatically!"},{"step":4,"title":"Add Pricing / Testimonials + Footer","description":"Add a 3-tier pricing section (highlight the middle \"Popular\" card) and a clean footer."},{"step":5,"title":"Test 375px, 768px, and 1280px & deploy","description":"Verify zero horizontal scrollbar at all sizes, deploy on GitHub Pages/Vercel, and submit."}],"recommended_resources":[{"title":"CSS-Tricks Complete Guide to Flexbox","url":"https://css-tricks.com/snippets/css/a-guide-to-flexbox/"},{"title":"CSS-Tricks Complete Guide to Grid","url":"https://css-tricks.com/snippets/css/complete-guide-grid/"}],"common_mistakes":["Using fixed pixel heights (`height: 400px`) on cards so long mobile text overflows."],"submission_checklist":["Uses both Flexbox and CSS Grid.","Looks clean on 375px mobile and 1280px desktop with no horizontal overflow.","Live URL + GitHub repo submitted."]}'::jsonb,
  '["HTML5","CSS3 Flexbox & Grid","GitHub Pages / Vercel"]'::jsonb,
  '["Live deployed landing page URL","GitHub repository","Desktop & mobile screenshots in README"]'::jsonb,
  '[{"criterion":"Responsive Layout","description":"Zero horizontal overflow across mobile, tablet, and desktop.","weight":40},{"criterion":"Modern CSS","description":"Clean use of Flexbox, Grid, and CSS variables.","weight":35},{"criterion":"Visual Design","description":"Good color contrast, spacing, and hierarchy.","weight":25}]'::jsonb,
  '["live_url","github_url","text"]'::jsonb,
  'Beginner',
  4,
  7
);

select upsert_detailed_domain_task(
  'web-development',
  3,
  'Project 03: Interactive Study Timer / Expense Tracker (Vanilla JS)',
  'interactive-study-timer-expense-tracker-js',
  'Bring your page to life with JavaScript: build an interactive Expense Tracker (or To-Do / Pomodoro App) that updates the page and saves data in `localStorage`.',
  'Make websites actually *do* something! Using plain JavaScript (DOM manipulation, click/submit events, array methods, and `localStorage`), build an interactive Expense Tracker or Study Planner where every item added updates totals instantly.',
  'Master JavaScript DOM events, array `.map()`/`.filter()`/`.reduce()`, form validation, and `localStorage`.',
  'Completed Project 02.',
  '{"overview":"Before jumping into React, learning how plain JavaScript updates the DOM and saves browser state makes you a dramatically stronger developer.","expected_output":"A live interactive web app where adding/deleting expenses (or study tasks) updates totals immediately and persists across page refreshes.","learning_objectives":["Listen to form `submit` and button `click` events with `addEventListener`.","Render dynamic lists safely without broken HTML.","Save and restore JSON arrays using `localStorage.setItem` / `getItem`."],"prerequisites":["HTML + CSS + Vanilla JavaScript."],"steps":[{"step":1,"title":"Build the UI shell","description":"Create inputs for Item Title, Amount/Category (or Task Priority), a summary total box, and a filter dropdown."},{"step":2,"title":"Handle Add Item in `script.js`","description":"Use `e.preventDefault()`, validate non-empty inputs and positive numbers, push the item object to an array, and clear the inputs."},{"step":3,"title":"Render list & compute live totals","description":"Write a `render()` function that displays matching items, computes the total with `.reduce()`, and wires Delete buttons."},{"step":4,"title":"Persist with `localStorage`","description":"Save `JSON.stringify(items)` whenever items change, and load `JSON.parse(localStorage.getItem(...))` when the page opens."},{"step":5,"title":"Deploy live & test refresh","description":"Add 3 sample entries, refresh the browser to confirm persistence, deploy live, and submit."}],"recommended_resources":[{"title":"MDN Window.localStorage","url":"https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage"}],"common_mistakes":["Forgetting `e.preventDefault()` on form submit, causing the page to reload and wipe inputs.","Treating input `.value` as a number without `Number(...)` (causing `\"10\" + \"20\" = \"1020\"`)."],"submission_checklist":["Add, filter, delete, and live totals all work cleanly.","Data persists after refreshing the browser.","Live URL + GitHub repo submitted."]}'::jsonb,
  '["HTML5","CSS3","JavaScript (ES6+)","localStorage","GitHub"]'::jsonb,
  '["Live web app URL","GitHub repo with `index.html`, `style.css`, `script.js`","README with screenshots"]'::jsonb,
  '[{"criterion":"JavaScript Logic & DOM","description":"Clean event handling, validation, and dynamic rendering.","weight":40},{"criterion":"Persistence & Totals","description":"`localStorage` and calculations work accurately.","weight":35},{"criterion":"UI & Mobile Polish","description":"Clean, usable design on desktop and mobile.","weight":25}]'::jsonb,
  '["live_url","github_url","text"]'::jsonb,
  'Intermediate',
  5,
  12
);

select upsert_detailed_domain_task(
  'web-development',
  4,
  'Project 04: Live Weather & Forecast Dashboard (Public API)',
  'live-weather-forecast-dashboard-api',
  'Fetch real-time weather data for any city in the world using `fetch()`, `async/await`, loading states, and friendly error handling.',
  'Connect your webpage to live real-world data! Using the completely free Open-Meteo API (no credit card or hidden API key needed!), build a Weather Dashboard where users search any city and see temperature, wind speed, weather icon, and a 5-day forecast.',
  'Call external REST APIs with `async/await`, handle loading/error states gracefully, and display live JSON data.',
  'Completed Project 03.',
  '{"overview":"Talking to external APIs is a must-have web skill. Open-Meteo lets you look up city coordinates and live forecasts for free with zero CORS headaches.","expected_output":"A sleek Weather Dashboard URL where typing `\"Bengaluru\"`, `\"London\"`, or `\"Tokyo\"` shows current temperature, condition icon, wind speed, and 5-day forecast — or `\"City not found\"` for typos.","learning_objectives":["Use `async function` + `await fetch(...)` + `response.ok` checks.","Show a loading indicator while waiting for the API.","Handle empty searches, unknown cities, and offline network errors cleanly."],"prerequisites":["JavaScript `fetch()` + free Open-Meteo API."],"steps":[{"step":1,"title":"Build the search bar & weather card UI","description":"Add a city search input, Search button, \"Loading...\" message, error alert box, and weather display card."},{"step":2,"title":"Look up city coordinates","description":"Fetch `https://geocoding-api.open-meteo.com/v1/search?name=${city}&count=1` and handle when `results` is empty (\"City not found!\")."},{"step":3,"title":"Fetch live weather + 5-day forecast","description":"Use the returned `latitude` & `longitude` to fetch `https://api.open-meteo.com/v1/forecast?...&current_weather=true&daily=temperature_2m_max,temperature_2m_min`."},{"step":4,"title":"Add loading spinner & recent city chips","description":"Save the last 3 searched cities in `localStorage` as quick-click chips and show a clean loading message during fetch."},{"step":5,"title":"Deploy live & test invalid cities","description":"Test valid cities, `\"zzzzz\"`, and empty input, deploy on Vercel/GitHub Pages, and submit."}],"recommended_resources":[{"title":"Open-Meteo Free Weather API","url":"https://open-meteo.com/en/docs"},{"title":"MDN Using Fetch","url":"https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch"}],"common_mistakes":["Not checking `if (!res.ok)` or empty `results` array before reading `data.results[0]`."],"submission_checklist":["Live city search updates current weather + multi-day forecast.","Shows loading state and friendly message on invalid city.","Live URL + GitHub repo submitted."]}'::jsonb,
  '["HTML5","CSS3","JavaScript (Async/Await)","Open-Meteo API","GitHub"]'::jsonb,
  '["Live Weather Dashboard URL","GitHub repository","README with screenshots"]'::jsonb,
  '[{"criterion":"API Integration","description":"Clean `async/await` fetch calls and JSON parsing.","weight":40},{"criterion":"Error & Loading States","description":"Handles invalid cities, empty inputs, and network issues nicely.","weight":30},{"criterion":"Design & Usability","description":"Readable weather cards on mobile and desktop.","weight":30}]'::jsonb,
  '["live_url","github_url","text"]'::jsonb,
  'Intermediate',
  6,
  15
);

select upsert_detailed_domain_task(
  'web-development',
  5,
  'Project 05 (Capstone): Production-Ready Business Website + SEO & Lighthouse Check',
  'production-business-website-seo-lighthouse',
  'Build and launch a complete multi-section website (or personal developer site) with custom favicon, OpenGraph social tags, accessibility fixes, and >=90 Lighthouse score.',
  'Finish strong by shipping a truly production-grade website! Combine semantic HTML, responsive design, interactive JS (dark mode toggle, mobile drawer menu, or interactive FAQ/filter), SEO metadata, compressed WebP/PNG images, and verify it with Chrome Lighthouse.',
  'Ship a fast, accessible, SEO-ready website verified with real browser audit metrics.',
  'Completed Projects 01–04.',
  '{"overview":"Real web developers don’t just make pages work — they make them fast, accessible, and Google-friendly.","expected_output":"A live deployed website with custom favicon, OpenGraph preview tags, interactive mobile menu & dark-mode/filter feature, plus a Lighthouse screenshot scoring >=90 in Performance, Accessibility, and SEO.","learning_objectives":["Add `<title>`, `<meta name=\"description\">`, OpenGraph tags, and a favicon.","Run Chrome DevTools Lighthouse and fix contrast, alt-text, or image-size issues.","Ship a polished multi-section site on a live public URL."],"prerequisites":["Chrome DevTools Lighthouse + GitHub + Vercel/Netlify."],"steps":[{"step":1,"title":"Build your multi-section showcase website","description":"Build a polished website (Agency, SaaS Showcase, or Developer Hub) with mobile hamburger menu + at least 2 interactive JS features (e.g., Dark Mode toggle + Project/Service filter)."},{"step":2,"title":"Add SEO Meta Tags & Favicon","description":"Add `<meta name=\"description\">`, `og:title`, `og:description`, and a real favicon `<link rel=\"icon\">` inside `<head>`."},{"step":3,"title":"Optimize images & keyboard accessibility","description":"Compress large images, add `width`/`height` attributes, check color contrast, and test navigating buttons with the `Tab` key."},{"step":4,"title":"Deploy live & run Lighthouse audit","description":"Deploy on Vercel/Netlify, open the live URL in Chrome Incognito, run Lighthouse (`F12 -> Lighthouse`), and fix any warnings until Performance/Accessibility/SEO reach >=90."},{"step":5,"title":"Add Lighthouse screenshot to README & submit","description":"Include your live URL and Lighthouse score screenshot in `README.md`."}],"recommended_resources":[{"title":"Google Lighthouse Guide","url":"https://developer.chrome.com/docs/lighthouse/overview/"}],"common_mistakes":["Running Lighthouse in a browser with heavy extensions enabled (always run in Incognito!).","Uploading giant 5MB unoptimized PNGs."],"submission_checklist":["Live URL loads fast with mobile menu & interactive JS.","Includes SEO meta tags & favicon.","Lighthouse screenshot in README shows >=90 scores."]}'::jsonb,
  '["HTML5","CSS3","JavaScript","Chrome Lighthouse","Vercel / Netlify"]'::jsonb,
  '["Live production website URL","Public GitHub repository","Lighthouse audit screenshot in README"]'::jsonb,
  '[{"criterion":"Performance & SEO","description":"Clean meta tags, optimized assets, and strong Lighthouse scores.","weight":35},{"criterion":"Interactivity & Responsiveness","description":"Mobile navigation and JS features work smoothly.","weight":35},{"criterion":"Accessibility & Docs","description":"Good contrast, keyboard nav, and documented README.","weight":30}]'::jsonb,
  '["live_url","github_url","text"]'::jsonb,
  'Advanced',
  8,
  22
);

select upsert_detailed_domain(
  'data-science',
  'Data Science',
  'Analyze real datasets with Python & Pandas: clean messy data, explore cricket/Titanic stats, build visual KPI dashboards, group customers, and present insights.',
  'Master practical Data Science with 5 fun, beginner-friendly projects using Google Colab and real datasets. Move from cleaning messy CSVs and exploring cricket/movie trends to building visual sales dashboards, customer segments, and business reports.',
  'Beginner',
  6,
  'database',
  'cyan',
  6,
  array['Python & Pandas Cleaning','Exploratory Data Analysis (EDA)','Data Visualization & Storytelling']::text[]
);

select upsert_detailed_domain_task(
  'data-science',
  1,
  'Project 01: Titanic / Movie Dataset First Look (Quick Win)',
  'titanic-movie-dataset-first-look',
  'Load a real CSV dataset in Google Colab with Pandas and answer 5 interesting questions using simple sorting, grouping, and counts.',
  'Your first 2-hour Data Science win! Open Google Colab (no installation required), load the famous Titanic or Netflix Movies dataset, and uncover 5 surprising facts using basic Pandas commands.',
  'Load a CSV file with Pandas, inspect rows/columns, and answer real questions with `value_counts()`, `groupby()`, and `mean()`.',
  'Free Google account (for Google Colab) and basic familiarity with Python variables.',
  '{"overview":"Every data scientist starts by exploring a new table of data. You will load a CSV directly from a public URL and answer 5 plain-English questions in under 2 hours.","expected_output":"A clean Google Colab notebook answering 5 questions (e.g., survival rate by passenger class/gender, average ticket fare, or top 5 movie genres) with 2 simple charts.","learning_objectives":["Load a dataset with `pd.read_csv()` and inspect it with `.head()`, `.info()`, and `.describe()`.","Filter rows and compute averages using `.groupby()`.","Plot 2 basic bar charts with Matplotlib or Seaborn."],"prerequisites":["Google Colab (colab.research.google.com)."],"steps":[{"step":1,"title":"Open Colab and load the dataset","description":"Create a new Colab notebook named `01_dataset_exploration.ipynb`. Load the Titanic CSV using `sns.load_dataset(\"titanic\")` (built right into Seaborn — zero file upload needed!)."},{"step":2,"title":"Inspect shape and columns","description":"Run `df.shape`, `df.head(5)`, and `df.info()` to see how many rows, columns, and missing values exist."},{"step":3,"title":"Answer 5 clear questions","description":"Use Pandas to answer: (1) Overall survival rate, (2) Survival rate by `sex`, (3) Survival rate by `class`, (4) Average `age` and `fare`, (5) Most common embarkation town."},{"step":4,"title":"Create 2 simple charts","description":"Plot a bar chart of survival by class and a histogram of passenger ages using `sns.barplot` and `sns.histplot` with clear titles."},{"step":5,"title":"Write a 3-line summary & share","description":"Add a Markdown cell summarizing what you discovered, then export/upload the `.ipynb` notebook to GitHub (or share your public Colab link)."}],"recommended_resources":[{"title":"Pandas 10-Minute Guide","url":"https://pandas.pydata.org/docs/user_guide/10min.html"},{"title":"Seaborn Built-In Datasets","url":"https://seaborn.pydata.org/generated/seaborn.load_dataset.html"}],"common_mistakes":["Printing raw code outputs without adding titles or short written answers to explain what the numbers mean.","Forgetting to set Colab sharing to \"Anyone with the link can view\" when submitting a Colab URL."],"submission_checklist":["Notebook runs cleanly without errors from top to bottom.","All 5 questions have both code + short plain-English takeaway.","At least 2 labeled charts are included."]}'::jsonb,
  '["Python","Google Colab","Pandas","Seaborn","GitHub"]'::jsonb,
  '["Google Colab or GitHub `.ipynb` notebook","5 answered data questions + 2 titled charts","Short 3-line takeaway summary"]'::jsonb,
  '[{"criterion":"Correct Pandas Queries","description":"Grouping, filtering, and averages are computed accurately.","weight":40},{"criterion":"Chart Clarity","description":"Charts include titles and readable axis labels.","weight":30},{"criterion":"Insights & Presentation","description":"Written takeaways clearly explain what the data shows.","weight":30}]'::jsonb,
  '["github_url","colab_url","text"]'::jsonb,
  'Beginner',
  2,
  3
);

select upsert_detailed_domain_task(
  'data-science',
  2,
  'Project 02: Dirty Data Cleaning & Cricket/Sales Prep Pipeline',
  'dirty-data-cleaning-prep-pipeline',
  'Take a messy dataset with missing cells, duplicates, and broken date strings, and turn it into a spotless, analysis-ready CSV.',
  'Real-world data is 80% messy! Using a retail sales or cricket player stats dataset (with intentionally added/real missing values and duplicates), you will write a clean Python preprocessing pipeline and report exact "Before vs After" quality stats.',
  'Master practical data cleaning: missing value imputation, duplicate removal, type fixing, and creating helpful new columns.',
  'Completed Project 01.',
  '{"overview":"Before any dashboard or AI model can work, messy data must be cleaned. You will inspect missing values, standardize text/dates, remove duplicates, and export `cleaned_data.csv`.","expected_output":"A notebook showing a Before/After summary table (e.g., `Missing values: 177 -> 0`, `Duplicates: 12 -> 0`, `Fixed date column`) plus an exported `cleaned_data.csv`.","learning_objectives":["Detect missing values (`isnull().sum()`) and duplicates (`duplicated().sum()`).","Choose whether to fill missing values (median/mode) or drop corrupted rows, and explain why.","Parse dates with `pd.to_datetime()` and extract Month/Year columns."],"prerequisites":["Google Colab + Pandas."],"steps":[{"step":1,"title":"Load a messy CSV dataset","description":"Download a retail sales, IPL/cricket stats, or Kaggle messy dataset (or create a 200-row messy copy of a sample dataset with blanks, extra spaces, and duplicate rows)."},{"step":2,"title":"Create a \"Before Cleaning\" audit","description":"Print total rows, `df.isnull().sum()`, `df.duplicated().sum()`, and `df.dtypes` so you have exact starting numbers."},{"step":3,"title":"Fix duplicates, text casing, and types","description":"Run `df.drop_duplicates()`, strip extra spaces (`str.strip()`), standardize city/category names, and convert price/date strings using `pd.to_numeric` and `pd.to_datetime`."},{"step":4,"title":"Handle missing values thoughtfully","description":"Fill numeric gaps with median/mean (or category `\"Unknown\"`) and write a 1-line comment explaining why you chose each rule."},{"step":5,"title":"Export `cleaned_data.csv` & print \"After\" audit","description":"Save with `df.to_csv(\"cleaned_data.csv\", index=False)`, print the Before vs After comparison, and push to GitHub."}],"recommended_resources":[{"title":"Pandas Working with Missing Data","url":"https://pandas.pydata.org/docs/user_guide/missing_data.html"},{"title":"Kaggle Public Datasets","url":"https://www.kaggle.com/datasets"}],"common_mistakes":["Dropping half the dataset with `dropna()` instead of filling simple missing columns.","Forgetting `inplace=False` / assignment so changes don’t actually save to `df`."],"submission_checklist":["Before vs After row & missing-value counts are clearly printed.","Dates, numbers, and text formatting are fixed.","Cleaned CSV or notebook is pushed to GitHub / shared via Colab."]}'::jsonb,
  '["Python","Pandas","NumPy","Google Colab","GitHub"]'::jsonb,
  '["Cleaning notebook (`.ipynb`) or Python script","Before vs After data quality summary","Exported `cleaned_data.csv`"]'::jsonb,
  '[{"criterion":"Completeness of Cleaning","description":"Duplicates, types, whitespace, and missing values are properly handled.","weight":40},{"criterion":"Reasoning","description":"Explains why each imputation or drop decision was made.","weight":30},{"criterion":"Reproducibility","description":"Runs end-to-end and outputs a clean CSV.","weight":30}]'::jsonb,
  '["github_url","colab_url","text"]'::jsonb,
  'Beginner',
  4,
  7
);

select upsert_detailed_domain_task(
  'data-science',
  3,
  'Project 03: Retail Sales & Revenue Visual Dashboard',
  'retail-sales-revenue-visual-dashboard',
  'Create 5 clear, colorful business charts (monthly revenue trend, top products, regional split, weekday patterns) and uncover what drives sales.',
  'Managers don’t want raw tables — they want visual answers! Using a clean retail or e-commerce dataset, you will create a multi-chart dashboard in Python (Matplotlib/Seaborn/Plotly) or Power BI showing trends, top performers, and hidden bottlenecks.',
  'Pick the right chart type for each business question and design clean, readable visualizations.',
  'Completed Project 02.',
  '{"overview":"Turn numbers into a visual story. You will build 5 distinct charts — line trend, horizontal bar, heatmap/grouped bar, box/violin or distribution, and correlation view — each with a 2-line business insight.","expected_output":"A notebook (or Power BI/Plotly HTML export) containing 5 clearly titled charts and a written insight below each chart (e.g., *\"Electronics generates 42% of revenue, peaking in November\"*).","learning_objectives":["Choose appropriate charts for time trends, rankings, proportions, and correlations.","Format currency/percentage labels, legends, and figure sizes so text never overlaps.","Write concise, decision-focused insights under every chart."],"prerequisites":["Sample Retail/Superstore CSV + Matplotlib/Seaborn/Plotly (or Power BI Desktop)."],"steps":[{"step":1,"title":"Define 5 business questions","description":"List 5 questions: (1) How did monthly revenue change over time? (2) Which 10 products earn the most? (3) Which region/city performs best? (4) How do order sizes distribute? (5) Does discount affect profit?"},{"step":2,"title":"Build Chart 1 & 2 (Trend + Top Ranking)","description":"Plot a monthly revenue line chart and a sorted horizontal bar chart for top 10 products/categories."},{"step":3,"title":"Build Chart 3 & 4 (Comparison + Distribution)","description":"Create a grouped bar chart comparing regions/categories and a histogram/boxplot of order totals."},{"step":4,"title":"Build Chart 5 (Correlation / Discount vs Profit)","description":"Plot a scatter plot or correlation heatmap showing relationships between price, discount, quantity, and profit."},{"step":5,"title":"Add takeaways & export screenshots","description":"Write a 2-sentence takeaway under each chart, save chart images to an `images/` folder, and show them in your GitHub README."}],"recommended_resources":[{"title":"Seaborn Gallery & Examples","url":"https://seaborn.pydata.org/examples/index.html"},{"title":"Plotly Express Python Docs","url":"https://plotly.com/python/plotly-express/"}],"common_mistakes":["Using pie charts with 15 tiny unreadable slices instead of a clean horizontal bar chart.","Leaving overlapping x-axis date labels (`plt.xticks(rotation=45)` fixes this!)."],"submission_checklist":["All 5 charts have clear titles, axis labels, and readable legends.","Each chart includes a plain-English takeaway.","Screenshots are visible directly in GitHub README or Colab."]}'::jsonb,
  '["Python","Matplotlib","Seaborn / Plotly","Pandas","GitHub"]'::jsonb,
  '["Notebook / Dashboard file with 5 charts","Chart screenshots in README","Written business takeaways for each chart"]'::jsonb,
  '[{"criterion":"Visual Design","description":"Charts are clean, legible, properly labeled, and uncluttered.","weight":35},{"criterion":"Variety & Fit","description":"Uses appropriate chart types for time series, rankings, and relationships.","weight":30},{"criterion":"Storytelling","description":"Insights highlight real patterns useful to a business.","weight":35}]'::jsonb,
  '["github_url","colab_url","live_url","text"]'::jsonb,
  'Intermediate',
  6,
  12
);

select upsert_detailed_domain_task(
  'data-science',
  4,
  'Project 04: Customer Segmentation Using K-Means Clustering',
  'customer-segmentation-kmeans-clustering',
  'Group mall or e-commerce shoppers into clear customer personas (like "Budget Shoppers", "VIP Big Spenders") using K-Means.',
  'Marketing teams can’t send the same offer to everyone. You will take customer spending and income/frequency data, group shoppers automatically using K-Means clustering, and name each customer persona with a custom marketing idea.',
  'Understand unsupervised clustering, feature scaling, picking the right number of groups with the Elbow Method, and naming business personas.',
  'Completed Project 03.',
  '{"overview":"K-Means finds natural groups in customer data without needing pre-existing labels. You will scale features, find the best `k` using an Elbow plot, visualize clusters, and profile each group.","expected_output":"An Elbow curve + 2D color-coded cluster scatter plot showing 4–5 distinct customer groups, plus a summary table naming each group and suggesting a marketing action.","learning_objectives":["Scale numbers fairly using `StandardScaler` so large values don’t dominate.","Use the Elbow Method to select an optimal number of clusters (`k`).","Translate cluster averages into human-friendly customer personas."],"prerequisites":["Google Colab + `scikit-learn` (use the classic Mall Customers dataset or RFM retail data)."],"steps":[{"step":1,"title":"Load and inspect customer features","description":"Load customer data (e.g., Age, Annual Income, Spending Score — or Recency, Frequency, Monetary value). Check distributions first."},{"step":2,"title":"Scale the numeric columns","description":"Apply `StandardScaler()` from `sklearn.preprocessing` on your chosen clustering columns."},{"step":3,"title":"Plot the Elbow curve (`k = 1 to 10`)","description":"Loop `KMeans(n_clusters=k)` for `k` from 1 to 10, store `kmeans.inertia_`, and plot the line chart to pick the clear bend (\"elbow\") — usually `k = 4` or `5`."},{"step":4,"title":"Fit final K-Means and plot clusters","description":"Fit `KMeans` with your chosen `k`, attach `df[\"Cluster\"] = labels`, and draw a color-coded scatter plot with cluster centers marked."},{"step":5,"title":"Name your personas & write recommendations","description":"Run `df.groupby(\"Cluster\").mean()`, give each cluster a catchy name (e.g., \"Loyal VIPs\", \"Deal Hunters\"), and suggest 1 offer per group."}],"recommended_resources":[{"title":"Scikit-Learn KMeans Docs","url":"https://scikit-learn.org/stable/modules/generated/sklearn.cluster.KMeans.html"},{"title":"StandardScaler Guide","url":"https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.StandardScaler.html"}],"common_mistakes":["Forgetting to scale features before running K-Means.","Stopping at cluster numbers (`0, 1, 2`) without explaining who those customers actually are."],"submission_checklist":["Includes Elbow plot + colored cluster scatter plot.","Includes a `groupby(\"Cluster\").mean()` summary table.","Every cluster has a persona name and 1 practical marketing recommendation."]}'::jsonb,
  '["Python","Scikit-Learn","Pandas","Matplotlib / Seaborn","GitHub"]'::jsonb,
  '["Segmentation notebook (`.ipynb`)","Elbow & Cluster visualization screenshots","Persona table + marketing recommendations"]'::jsonb,
  '[{"criterion":"Clustering Technique","description":"Proper scaling, Elbow method justification, and clean K-Means execution.","weight":35},{"criterion":"Visual Clarity","description":"Clusters and centroids are easy to distinguish visually.","weight":30},{"criterion":"Business Personas","description":"Each group is meaningfully interpreted with actionable ideas.","weight":35}]'::jsonb,
  '["github_url","colab_url","text"]'::jsonb,
  'Intermediate',
  6,
  18
);

select upsert_detailed_domain_task(
  'data-science',
  5,
  'Project 05 (Capstone): Sales Forecast & Executive Insights Case Study',
  'sales-forecast-executive-insights-case-study',
  'Combine EDA, a simple predictive model, and an executive PDF/README report that answers a real business problem from end to end.',
  'Bring together cleaning, charts, and simple prediction into a portfolio-ready Data Science Case Study! Pick a business dataset (e-commerce sales, telecom churn, or bike rentals), predict a target metric, measure accuracy, and publish a clear decision report for non-technical leaders.',
  'Deliver an end-to-end Data Science project that links data cleaning, visualization, modeling, and business recommendations.',
  'Completed Projects 01–04.',
  '{"overview":"Recruiters love seeing a complete case study on GitHub that reads like a real analyst report — not just raw code cells. You will clean data, train a baseline predictor, compare it with a second model, and summarize top recommendations.","expected_output":"A polished GitHub repository containing your clean notebook, a `README.md` written as a 1-page Executive Case Study (Problem -> Key Charts -> Model Accuracy -> Top 3 Business Actions), and reproducible steps.","learning_objectives":["Split data properly into train and test sets (`train_test_split`).","Compare a baseline model vs an improved model using simple error/accuracy scores.","Write an executive summary understandable by anyone, even non-coders."],"prerequisites":["Google Colab / Jupyter + Pandas + Scikit-Learn."],"steps":[{"step":1,"title":"Pick a real business question","description":"Choose one dataset and define your goal clearly (e.g., \"Predict which telecom customers might cancel next month\" or \"Predict daily store sales\")."},{"step":2,"title":"Clean & explore top drivers","description":"Clean missing values, engineer 2–3 helpful features, and create 3 high-impact charts showing what affects your target most."},{"step":3,"title":"Train & compare 2 models","description":"Use `train_test_split(test_size=0.2, random_state=42)`. Train a simple model (Linear/Logistic Regression) and a tree model (Random Forest) and compare their test scores."},{"step":4,"title":"Plot top feature importances","description":"Show a bar chart of the top 5 factors driving the prediction (e.g., Contract Type, Monthly Charges, or Season)."},{"step":5,"title":"Publish your Case Study README","description":"Write a structured GitHub README with Problem, Data Summary, 3 Visuals, Model Comparison Table, and 3 Clear Recommendations."}],"recommended_resources":[{"title":"Scikit-Learn Model Evaluation Guide","url":"https://scikit-learn.org/stable/modules/model_evaluation.html"}],"common_mistakes":["Evaluating accuracy on training data instead of unseen test data.","Writing a giant wall of code with no README summary for hiring managers."],"submission_checklist":["Train/test split and 2-model comparison included.","Top feature drivers are visualized clearly.","GitHub README reads like a crisp portfolio case study with embedded charts."]}'::jsonb,
  '["Python","Pandas","Scikit-Learn","Matplotlib / Seaborn","GitHub"]'::jsonb,
  '["End-to-end Jupyter/Colab notebook","Portfolio Case Study `README.md` with embedded charts","3 actionable business recommendations backed by numbers"]'::jsonb,
  '[{"criterion":"End-to-End Workflow","description":"Cleaning, EDA, feature prep, and train/test validation are sound.","weight":30},{"criterion":"Model Comparison","description":"Compares 2 models fairly using proper test metrics.","weight":25},{"criterion":"Visualizations","description":"Charts clearly explain drivers and results.","weight":20},{"criterion":"Executive Storytelling","description":"README clearly communicates business value.","weight":25}]'::jsonb,
  '["github_url","colab_url","text"]'::jsonb,
  'Advanced',
  9,
  26
);

select upsert_detailed_domain(
  'ai-machine-learning',
  'AI & Machine Learning',
  'Learn Machine Learning step-by-step: start with your first Iris classifier, predict house prices, detect spam/churn, inspect model errors, and launch a live ML web app.',
  'Build real ML models from scratch in Python using Google Colab and Scikit-Learn. Start with a 2-hour starter notebook, progress through regression and classification with ROC/confusion-matrix checks, and finish by deploying a live prediction web app.',
  'Intermediate',
  6,
  'cpu',
  'pink',
  7,
  array['Python & NumPy/Pandas','Regression & Classification','Model Evaluation & Deployment']::text[]
);

select upsert_detailed_domain_task(
  'ai-machine-learning',
  1,
  'Project 01: Your First ML Model — Iris Flower Classifier (Quick Win)',
  'first-ml-model-iris-flower-classifier',
  'Write your first 25 lines of Machine Learning in Google Colab to predict flower species and measure accuracy on unseen test data.',
  'Machine Learning doesn’t have to be intimidating! In under 2 hours, you will load the built-in Iris dataset, split it into training and testing parts, train a Decision Tree / KNN classifier, and see it predict new flower measurements accurately.',
  'Understand the core ML workflow: Load Data -> Split Train/Test -> Fit Model -> Predict -> Check Accuracy.',
  'Free Google account (Google Colab) and basic Python.',
  '{"overview":"Every supervised ML project follows the same 5-step loop. Mastering that loop on a clean, fast dataset gives you instant confidence for bigger models.","expected_output":"A Colab notebook showing test accuracy (e.g., `96.7%`), a small confusion matrix plot, and predictions on 3 custom flower measurements you typed in.","learning_objectives":["Separate features (`X`) from target labels (`y`).","Use `train_test_split` so you never test on data the model memorized.","Predict on brand-new custom input arrays."],"prerequisites":["Google Colab (zero local setup required)."],"steps":[{"step":1,"title":"Load the Iris dataset from Scikit-Learn","description":"Import `load_iris` from `sklearn.datasets`, create a Pandas DataFrame of petal/sepal measurements, and print the first 5 rows."},{"step":2,"title":"Split into Train (80%) and Test (20%)","description":"Call `train_test_split(X, y, test_size=0.2, random_state=42)` and print the shapes of `X_train` and `X_test`."},{"step":3,"title":"Train a simple classifier","description":"Create `model = DecisionTreeClassifier(random_state=42)` (or `KNeighborsClassifier`), call `model.fit(X_train, y_train)`, and predict `y_pred = model.predict(X_test)`."},{"step":4,"title":"Check accuracy and plot Confusion Matrix","description":"Print `accuracy_score(y_test, y_pred)` and display `ConfusionMatrixDisplay.from_predictions(y_test, y_pred)`."},{"step":5,"title":"Test 3 custom inputs & share","description":"Pass 3 custom `[sepal_len, sepal_wid, petal_len, petal_wid]` lists to `model.predict(...)`, print the predicted species names, and upload to GitHub."}],"recommended_resources":[{"title":"Scikit-Learn Getting Started","url":"https://scikit-learn.org/stable/getting_started.html"},{"title":"Google Colab","url":"https://colab.research.google.com/"}],"common_mistakes":["Checking accuracy on `X_train` instead of `X_test`.","Forgetting `random_state=42`, making results change randomly on every run."],"submission_checklist":["Uses `train_test_split` properly.","Includes accuracy score and confusion matrix visual.","Tests at least 3 custom inputs and saves notebook to GitHub/Colab."]}'::jsonb,
  '["Python","Scikit-Learn","Pandas","Google Colab","GitHub"]'::jsonb,
  '["Colab/GitHub notebook","Accuracy score + Confusion Matrix screenshot","Custom prediction test examples"]'::jsonb,
  '[{"criterion":"ML Workflow","description":"Clean train/test split, fitting, and evaluation.","weight":40},{"criterion":"Custom Testing","description":"Predicts new custom inputs clearly.","weight":30},{"criterion":"Clarity & Notes","description":"Simple explanations in markdown cells/README.","weight":30}]'::jsonb,
  '["github_url","colab_url","text"]'::jsonb,
  'Beginner',
  2,
  3
);

select upsert_detailed_domain_task(
  'ai-machine-learning',
  2,
  'Project 02: House Price Predictor (Regression)',
  'house-price-predictor-regression',
  'Predict real-world housing prices from size, rooms, and location features, and compare Linear Regression against Random Forest.',
  'Regression predicts continuous numbers like prices, salaries, or temperatures. Using the California Housing (built into Scikit-Learn) or a House Prices CSV, you will build a clean preprocessing + regression pipeline and measure how close your predictions are in real dollars.',
  'Train regression models, encode/scale features cleanly, and interpret MAE and RMSE error metrics.',
  'Completed Project 01.',
  '{"overview":"Learn how to predict numbers accurately and check which model makes smaller mistakes using MAE (average error) and R² score.","expected_output":"A notebook comparing Linear Regression vs RandomForestRegressor with a \"Predicted vs Actual Price\" scatter plot and MAE/RMSE scores.","learning_objectives":["Understand regression error metrics: MAE, RMSE, and R².","Use a Scikit-Learn `Pipeline` + `StandardScaler` to prevent data leakage.","Visualize Predicted vs Actual prices to spot big errors."],"prerequisites":["Google Colab + `scikit-learn`."],"steps":[{"step":1,"title":"Load the housing dataset","description":"Use `fetch_california_housing(as_frame=True)` from `sklearn.datasets` (or a clean Kaggle House Price CSV) and inspect correlations with price."},{"step":2,"title":"Split and build a clean Pipeline","description":"Split 80/20. Create a `Pipeline([(\"scaler\", StandardScaler()), (\"model\", LinearRegression())])` and fit it on training data."},{"step":3,"title":"Train a second model (Random Forest)","description":"Fit `RandomForestRegressor(n_estimators=100, random_state=42)` on the same split."},{"step":4,"title":"Compare MAE, RMSE, and R²","description":"Print a clean comparison table showing MAE, RMSE, and R² on `X_test` for both models, and explain which won and why."},{"step":5,"title":"Plot Predicted vs Actual & save model","description":"Draw a scatter plot of actual vs predicted prices with a diagonal reference line, and save the winning model using `joblib.dump(...)`."}],"recommended_resources":[{"title":"Scikit-Learn Pipelines Guide","url":"https://scikit-learn.org/stable/modules/compose.html"},{"title":"California Housing Dataset Docs","url":"https://scikit-learn.org/stable/modules/generated/sklearn.datasets.fetch_california_housing.html"}],"common_mistakes":["Calling `scaler.fit_transform()` on the entire dataset before splitting (causes data leakage!).","Reporting only R² without showing MAE in real price units."],"submission_checklist":["Two regression models compared fairly on the same test set.","Shows MAE, RMSE, and R² scores.","Includes Predicted vs Actual scatter plot and saved `.joblib` model."]}'::jsonb,
  '["Python","Scikit-Learn","Pandas","Joblib","GitHub"]'::jsonb,
  '["Regression notebook (`.ipynb`)","Model comparison table + Predicted vs Actual chart","Exported `.joblib` model file"]'::jsonb,
  '[{"criterion":"No Data Leakage","description":"Scaling/preprocessing fits only on training data.","weight":35},{"criterion":"Model Comparison","description":"Compares Linear Regression and Random Forest with MAE/RMSE/R².","weight":35},{"criterion":"Visualization & Notes","description":"Clear scatter plot and plain-English explanation.","weight":30}]'::jsonb,
  '["github_url","colab_url","text"]'::jsonb,
  'Beginner',
  4,
  7
);

select upsert_detailed_domain_task(
  'ai-machine-learning',
  3,
  'Project 03: SMS Spam / Movie Review Classifier (NLP + ML)',
  'sms-spam-movie-review-classifier',
  'Turn raw text messages into numbers with TF-IDF and train a smart classifier that flags Spam vs Safe messages (with ROC-AUC & F1 scores).',
  'Computers can’t read English words directly. In this practical NLP project, you will convert real SMS or review text into TF-IDF vectors, train Naive Bayes and Logistic Regression classifiers, and test them on your own custom text messages.',
  'Transform text data using `TfidfVectorizer` and evaluate classifiers using Precision, Recall, F1-score, and ROC-AUC.',
  'Completed Project 02.',
  '{"overview":"Spam filtering is one of the most relatable ML applications ever. You will learn why Accuracy alone can lie on imbalanced data and how Precision/Recall keep false alarms low.","expected_output":"A trained TF-IDF + Logistic Regression pipeline with Confusion Matrix, ROC curve, F1 score, and a helper function `check_message(\"Win a free iPhone now!\")` returning `\"SPAM (98% confidence)\"`.","learning_objectives":["Clean text and vectorize sentences using `TfidfVectorizer`.","Read a `classification_report` (Precision, Recall, F1) and ROC curve.","Build a reusable prediction function for live text input."],"prerequisites":["Google Colab + SMS Spam Collection CSV (or IMDB/Movie Reviews dataset)."],"steps":[{"step":1,"title":"Load and inspect text dataset","description":"Load an SMS Spam dataset (or sample spam/ham CSV), check class balance (`value_counts()`), and convert labels (`ham -> 0`, `spam -> 1`)."},{"step":2,"title":"Build TF-IDF + Classifier Pipeline","description":"Combine `TfidfVectorizer(stop_words=\"english\")` with `MultinomialNB()` and `LogisticRegression()` in two separate `Pipeline` objects."},{"step":3,"title":"Evaluate with Confusion Matrix & ROC Curve","description":"Print `classification_report` and plot `RocCurveDisplay.from_estimator(...)` for both models."},{"step":4,"title":"Write a live `predict_text()` helper","description":"Write a Python function taking any string, returning the label (`Spam` / `Not Spam`) and `predict_proba` percentage."},{"step":5,"title":"Test 5 tricky messages & save pipeline","description":"Test 3 spammy messages and 2 normal messages, inspect any wrong predictions, and save the best pipeline with `joblib`."}],"recommended_resources":[{"title":"Scikit-Learn Text Feature Extraction","url":"https://scikit-learn.org/stable/modules/feature_extraction.html#text-feature-extraction"},{"title":"ROC Curve Display Docs","url":"https://scikit-learn.org/stable/modules/generated/sklearn.metrics.RocCurveDisplay.html"}],"common_mistakes":["Fitting `TfidfVectorizer` before `train_test_split`.","Judging imbalanced spam datasets solely by Accuracy."],"submission_checklist":["Uses `Pipeline` with `TfidfVectorizer` + classifier.","Includes Confusion Matrix, Precision/Recall/F1, and ROC-AUC plot.","Tests 5 custom messages with confidence percentages."]}'::jsonb,
  '["Python","Scikit-Learn","TF-IDF","Joblib","GitHub"]'::jsonb,
  '["Text Classification notebook","Classification report + ROC curve screenshot","Saved `spam_classifier.joblib` pipeline"]'::jsonb,
  '[{"criterion":"NLP Pipeline","description":"Clean TF-IDF + classifier pipeline without leakage.","weight":35},{"criterion":"Metrics & ROC","description":"Properly evaluates Precision, Recall, F1, and ROC-AUC.","weight":35},{"criterion":"Live Testing","description":"Demonstrates accurate predictions on custom messages.","weight":30}]'::jsonb,
  '["github_url","colab_url","text"]'::jsonb,
  'Intermediate',
  6,
  12
);

select upsert_detailed_domain_task(
  'ai-machine-learning',
  4,
  'Project 04: Customer Churn / Heart Risk Predictor with Model Tuning',
  'customer-churn-risk-predictor-tuning',
  'Handle mixed text + numeric columns using `ColumnTransformer`, tune model settings with Cross-Validation, and explain what causes churn/risk.',
  'Real tables mix numbers (Age, Monthly Fee) and categories (City, Plan Type). You will build a production-style `ColumnTransformer` pipeline on a Telecom Churn or Health Risk dataset, tune hyperparameters with `GridSearchCV`, and visualize top risk factors.',
  'Handle mixed data types professionally (`OneHotEncoder` + `SimpleImputer` + `StandardScaler`) and tune models using cross-validation.',
  'Completed Project 03.',
  '{"overview":"This is the exact preprocessing pattern used by ML engineers in production so that raw forms/CSVs go cleanly into a trained model with one `.predict()` call.","expected_output":"A complete `ColumnTransformer` + tuned Random Forest / Gradient Boosting pipeline with cross-validation score, feature importance chart, and saved `.joblib` artifact.","learning_objectives":["Process numeric and categorical columns separately using `ColumnTransformer`.","Use `GridSearchCV` (3–5 folds) to find better model parameters safely.","Interpret top drivers using feature importance plots."],"prerequisites":["Google Colab + `scikit-learn`."],"steps":[{"step":1,"title":"Load a mixed-column dataset","description":"Load a Customer Churn or Heart Disease dataset and list which columns are numeric vs categorical."},{"step":2,"title":"Create numeric & categorical transformers","description":"Build `num_pipe = Pipeline([imputer, scaler])` and `cat_pipe = Pipeline([imputer, OneHotEncoder(handle_unknown=\"ignore\")])`, and combine them inside `ColumnTransformer`."},{"step":3,"title":"Run `GridSearchCV` to tune your model","description":"Wrap the preprocessor + `RandomForestClassifier` in a Pipeline and test 4–6 parameter combinations (`n_estimators`, `max_depth`) with `cv=3`."},{"step":4,"title":"Check test metrics & feature importance","description":"Evaluate the `best_estimator_` on `X_test` and plot the top 8 most important features."},{"step":5,"title":"Save full end-to-end pipeline","description":"Save the entire `best_estimator_` (including preprocessing!) with `joblib.dump(..., \"churn_pipeline.joblib\")` so it’s ready for Project 05."}],"recommended_resources":[{"title":"ColumnTransformer Official Example","url":"https://scikit-learn.org/stable/auto_examples/compose/plot_column_transformer_mixed_types.html"},{"title":"GridSearchCV Docs","url":"https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.GridSearchCV.html"}],"common_mistakes":["Forgetting `handle_unknown=\"ignore\"` in `OneHotEncoder`, causing crashes when a new category appears.","Saving only the model without saving the scaler/encoder."],"submission_checklist":["`ColumnTransformer` handles both numeric and categorical columns.","Shows `GridSearchCV` best parameters and test-set metrics.","Saved `.joblib` pipeline works on a single raw dictionary/DataFrame row."]}'::jsonb,
  '["Python","Scikit-Learn","ColumnTransformer","Joblib","GitHub"]'::jsonb,
  '["ML Tuning & Pipeline notebook","Feature importance chart + CV comparison","Exported `churn_pipeline.joblib`"]'::jsonb,
  '[{"criterion":"Pipeline Architecture","description":"Proper use of `ColumnTransformer` and `OneHotEncoder`.","weight":35},{"criterion":"Tuning & Validation","description":"Uses cross-validation (`GridSearchCV`) and evaluates on held-out test data.","weight":35},{"criterion":"Explainability","description":"Plots and explains top feature importances.","weight":30}]'::jsonb,
  '["github_url","colab_url","text"]'::jsonb,
  'Intermediate',
  7,
  18
);

select upsert_detailed_domain_task(
  'ai-machine-learning',
  5,
  'Project 05 (Capstone): Live ML Prediction Web App (Streamlit / FastAPI)',
  'live-ml-prediction-web-app',
  'Turn your saved `.joblib` model into a real interactive web app where anyone can enter values and get instant ML predictions online.',
  'Models stuck inside notebooks never reach users! Take one of your saved `.joblib` models (House Price, Spam Detector, or Churn Predictor) and build a sleek web interface using Streamlit (or FastAPI + HTML) deployed live online.',
  'Bridge Machine Learning and real software engineering by serving predictions through a live, user-friendly web interface.',
  'Completed Projects 02–04 (saved `.joblib` model).',
  '{"overview":"Load your saved `.joblib` file once when the app starts, build clean sliders/inputs for the user, show the prediction + confidence score, and host it live for free on Streamlit Cloud.","expected_output":"A working public URL where anyone can enter values (or click \"Try Sample Input\"), click \"Predict\", and immediately see the model’s result.","learning_objectives":["Load a serialized `.joblib` pipeline cleanly inside a web app.","Validate user inputs and display friendly probability/prediction cards.","Deploy a Python ML web app publicly from GitHub."],"prerequisites":["Free Streamlit Community Cloud account + GitHub repo with `app.py`, `requirements.txt`, and `model.joblib`."],"steps":[{"step":1,"title":"Create `app.py` and load your `.joblib` pipeline","description":"Use `@st.cache_resource` in Streamlit (or startup load in FastAPI) to load your saved pipeline once without reloading on every click."},{"step":2,"title":"Build a clean input form","description":"Add clear inputs (`st.number_input`, `st.selectbox`, or `st.text_area`) matching the exact column names your pipeline expects."},{"step":3,"title":"Display prediction & confidence nicely","description":"Format the inputs into a 1-row DataFrame, run `pipeline.predict(df)` (and `predict_proba`), and display a styled success/warning card."},{"step":4,"title":"Create `requirements.txt` with exact libraries","description":"List `streamlit`, `scikit-learn`, `pandas`, `joblib` (matching the Scikit-Learn version you trained with!) so cloud deployment installs smoothly."},{"step":5,"title":"Deploy live & document in README","description":"Deploy on Streamlit Community Cloud (or Render/Hugging Face Spaces), test in incognito mode, and submit the live URL + GitHub repo."}],"recommended_resources":[{"title":"Streamlit Caching & Deployment","url":"https://docs.streamlit.io/deploy/streamlit-community-cloud"},{"title":"FastAPI First Steps","url":"https://fastapi.tiangolo.com/tutorial/first-steps/"}],"common_mistakes":["Training with Scikit-Learn 1.5 in Colab and deploying with a mismatched older version in `requirements.txt`.","Passing raw arrays with mismatched column names to a `ColumnTransformer` that expects a DataFrame."],"submission_checklist":["Live URL loads and returns predictions cleanly.","Handles edge-case/empty inputs without crashing.","README includes live demo link, screenshots, and model accuracy summary."]}'::jsonb,
  '["Python","Streamlit / FastAPI","Scikit-Learn","Joblib","GitHub"]'::jsonb,
  '["Live deployed ML web app URL","GitHub repository (`app.py`, `requirements.txt`, `.joblib` model)","README with live link and screenshots"]'::jsonb,
  '[{"criterion":"Live Deployment","description":"App runs cleanly online and makes real-time predictions.","weight":35},{"criterion":"Code & Reliability","description":"Proper model caching, input formatting, and error handling.","weight":25},{"criterion":"User Experience","description":"Clear labels, sample inputs, and understandable prediction display.","weight":20},{"criterion":"Documentation","description":"Complete README with screenshots and instructions.","weight":20}]'::jsonb,
  '["live_url","github_url","text"]'::jsonb,
  'Advanced',
  8,
  26
);

select upsert_detailed_domain(
  'ui-ux-design',
  'UI/UX Design',
  'Learn product design the real way: pick an everyday app problem, map user flows, sketch wireframes, design polished Figma screens, and test a clickable prototype.',
  'Build a real UI/UX Case Study in Figma from scratch! Across 5 clear steps, you will interview 2 real users, draw an easy user flow, create clean low-fidelity wireframes, build a reusable Figma UI kit, and test an interactive prototype.',
  'Beginner',
  4,
  'palette',
  'purple',
  8,
  array['User Research & Flows','Wireframing & Figma UI Kits','Prototyping & Usability Testing']::text[]
);

select upsert_detailed_domain_task(
  'ui-ux-design',
  1,
  'Project 01: App Problem Brief & 1-Page User Persona (Quick Win)',
  'app-problem-brief-user-persona',
  'Pick a relatable everyday problem (college canteen pickup, hostel laundry, or study planner), ask 2 friends what frustrates them, and design 1 clean Persona card in Figma.',
  'Great design starts with understanding real people — not jumping straight into colors! In 2 hours, pick one everyday student problem, ask 2 friends 4 simple questions about it, and create a neat 1-page Problem + Persona slide in Figma (or Canva/Notion).',
  'Turn real user frustrations into a clear Problem Statement and Persona before designing screens.',
  'Free Figma account (figma.com).',
  '{"overview":"Every strong UI/UX portfolio case study begins with \"Who are we helping and what frustrates them today?\"","expected_output":"A shareable Figma link showing: (1) Chosen App Idea & Problem Statement, (2) Notes from 2 short friend interviews, (3) 1 clean Persona Card (Goals, Pain Points, Quote).","learning_objectives":["Write open-ended interview questions (avoid yes/no questions).","Synthesize user pain points into 3 clear app goals.","Design a clean, readable Figma presentation frame."],"prerequisites":["Free Figma account (works right in the browser!)."],"steps":[{"step":1,"title":"Pick one simple app topic","description":"Choose one: Campus Canteen Pre-Order App, Student Expense Splitter, Local Bus Tracker, or Habit Buddy."},{"step":2,"title":"Ask 2 friends 4 quick questions","description":"Ask: \"How do you do this today?\", \"What takes too long?\", \"What annoys you most?\", \"What would make it 2x easier?\" Write down their exact words."},{"step":3,"title":"Write a 2-sentence Problem Statement","description":"Use the template: \"[User type] needs a way to [goal] because currently [main frustration].\""},{"step":4,"title":"Create 1 Persona Card in Figma","description":"Include name/role, 3 Goals, 3 Frustrations, and 1 real quote from your chat."},{"step":5,"title":"Set Figma sharing to \"Anyone with link can view\" & submit","description":"Copy your Figma file link and submit it."}],"recommended_resources":[{"title":"Figma for Beginners (Official)","url":"https://help.figma.com/hc/en-us/sections/4405269443991-Figma-for-beginners-tutorial-4-parts"}],"common_mistakes":["Setting Figma link permissions to private so reviewers cannot open it."],"submission_checklist":["Figma link is publicly viewable (\"Anyone with link can view\").","Includes Problem Statement, 2 user notes, and 1 Persona card."]}'::jsonb,
  '["Figma","User Interviews","UX Research"]'::jsonb,
  '["Publicly viewable Figma link","Problem statement + interview notes + Persona card"]'::jsonb,
  '[{"criterion":"User Empathy & Clarity","description":"Clear real-world problem grounded in user feedback.","weight":45},{"criterion":"Persona Presentation","description":"Clean layout with clear goals and pain points.","weight":35},{"criterion":"Link Accessibility","description":"Publicly viewable link.","weight":20}]'::jsonb,
  '["figma_url","live_url","text"]'::jsonb,
  'Beginner',
  2,
  3
);

select upsert_detailed_domain_task(
  'ui-ux-design',
  2,
  'Project 02: App Screen Map & User Flow (FigJam / Figma)',
  'app-screen-map-user-flow',
  'Map the exact step-by-step screens your user taps through — including what happens if something goes wrong (empty search or wrong input).',
  'Before drawing pretty buttons, plan the roads! Create a clean User Flow diagram in FigJam/Figma showing how your user gets from opening the app to completing their main task in 5–7 screens.',
  'Design logical screen-to-screen navigation flows including happy paths and error/empty states.',
  'Completed Project 01.',
  '{"overview":"Mapping flows first prevents missing screens (like Forgot Password, Empty Cart, or Order Confirmation) later.","expected_output":"A clean FigJam/Figma flow diagram with clearly labeled screens (Boxes), decisions (Diamonds), arrows, plus at least 1 empty/error path.","learning_objectives":["Break a user goal into 5–7 clear screen steps.","Include at least one edge-case branch (e.g., \"Item out of stock\" or \"No results\").","List key elements needed on each screen."],"prerequisites":["Figma / FigJam (free)."],"steps":[{"step":1,"title":"Define the #1 main task","description":"Example: \"Order lunch before break and get pickup token\" or \"Split a dinner bill in 20 seconds\"."},{"step":2,"title":"Map the Happy Path (5–7 steps)","description":"Draw connected boxes in FigJam/Figma: `Open App -> Browse/Search -> Select Item -> Review -> Confirm -> Success Screen`."},{"step":3,"title":"Add 1–2 Edge Cases","description":"Add decision diamonds like `\"Logged in?\"` or `\"Cart empty?\"` showing where the user goes instead of getting stuck."},{"step":4,"title":"List content per screen","description":"Under each box, write 3–4 bullet points of what goes on that screen (e.g., \"Search bar, Filter chips, Item cards\")."},{"step":5,"title":"Share public Figma/FigJam link","description":"Verify link permissions and submit."}],"recommended_resources":[{"title":"FigJam User Flow Guide","url":"https://www.figma.com/figjam/user-flow-diagram/"}],"common_mistakes":["Drawing only the happy path and forgetting back navigation or empty states."],"submission_checklist":["5–7 screen steps connected clearly with arrows.","Includes at least 1 decision branch / edge case.","Public Figma/FigJam link accessible."]}'::jsonb,
  '["FigJam / Figma","Information Architecture","User Flows"]'::jsonb,
  '["Public FigJam/Figma user flow link","Screen list with edge cases"]'::jsonb,
  '[{"criterion":"Flow Logic","description":"Steps follow a smooth, intuitive sequence with no dead ends.","weight":45},{"criterion":"Edge Cases","description":"Includes decision branches and empty/error states.","weight":30},{"criterion":"Clarity","description":"Easy to read and well-labeled.","weight":25}]'::jsonb,
  '["figma_url","live_url","text"]'::jsonb,
  'Beginner',
  3,
  7
);

select upsert_detailed_domain_task(
  'ui-ux-design',
  3,
  'Project 03: Low-Fidelity Wireframes (5 Grayscale Mobile Screens)',
  'low-fidelity-wireframes-mobile-screens',
  'Design 5 simple black-and-white/grayscale layouts in Figma focusing purely on placement, spacing, and readable text — no fancy colors yet.',
  'Real designers test layout BEFORE colors! Using simple gray boxes, clean alignment, and realistic text (no "Lorem ipsum"), create 5 mobile frames (`390×844`) covering your app’s main flow.',
  'Focus on layout hierarchy, spacing, button placement, and thumb-friendly mobile ergonomics.',
  'Completed Project 02.',
  '{"overview":"If a screen feels confusing in black and white, pretty colors won’t save it. Wireframes keep your focus on usability.","expected_output":"5 aligned mobile wireframe frames (`390×844`) in Figma using grayscale tones, realistic copy, clear CTA buttons, and consistent 16px/24px spacing.","learning_objectives":["Use Figma Frames (`iPhone 14/15 — 390×844`) and basic Auto Layout.","Maintain >=44px tap targets for mobile buttons.","Replace \"Lorem ipsum\" with real sample product/user text."],"prerequisites":["Figma."],"steps":[{"step":1,"title":"Create 5 iPhone Frames (`390×844`)","description":"Place 5 frames side-by-side: e.g. Onboarding/Login, Home Feed, Detail Page, Action/Checkout, Success/Confirmation."},{"step":2,"title":"Use grayscale only (`#FFFFFF`, `#F1F5F9`, `#94A3B8`, `#0F172A`)","description":"Avoid bright brand colors for now so spacing and hierarchy stand out."},{"step":3,"title":"Write real copy & clear buttons","description":"Use real labels like `\"Add to Order · ₹120\"` instead of `\"Button 1\"` or `\"Lorem ipsum\"`."},{"step":4,"title":"Check spacing & bottom navigation","description":"Keep 16–20px side margins, clear section gaps, and consistent bottom nav icons across main screens."},{"step":5,"title":"Share Figma link","description":"Confirm public view access and submit."}],"recommended_resources":[{"title":"Figma Auto Layout Guide","url":"https://help.figma.com/hc/en-us/articles/360040451373-Explore-auto-layout-properties"}],"common_mistakes":["Using tiny 8px fonts or squeezing 5 tiny buttons into one row."],"submission_checklist":["At least 5 grayscale mobile screens (`390×844`).","Uses realistic text (no Lorem ipsum).","Consistent margins and clear primary buttons."]}'::jsonb,
  '["Figma","Wireframing","Auto Layout"]'::jsonb,
  '["Public Figma link with 5 grayscale mobile wireframes"]'::jsonb,
  '[{"criterion":"Hierarchy & Spacing","description":"Clean alignment, breathing room, and readable sizes.","weight":40},{"criterion":"Usability","description":"Clear CTAs, navigation, and realistic content.","weight":35},{"criterion":"Consistency","description":"Consistent margins, headers, and bottom nav.","weight":25}]'::jsonb,
  '["figma_url","live_url","text"]'::jsonb,
  'Beginner',
  4,
  11
);

select upsert_detailed_domain_task(
  'ui-ux-design',
  4,
  'Project 04: Mini Design System & High-Fidelity UI Screens',
  'mini-design-system-high-fidelity-ui',
  'Turn your 5 grayscale wireframes into vibrant, modern mobile screens using a clean Color Palette (WCAG checked), Typography scale, and reusable Figma Components.',
  'Now bring your wireframes to life! Create a neat Style Guide frame (Primary color, Neutral grays, Success/Error colors, Heading/Body font sizes, and reusable Button + Card components) and design all 5+ screens in crisp high fidelity.',
  'Build reusable Figma Components, check text color contrast, and design polished high-fidelity UI.',
  'Completed Project 03.',
  '{"overview":"Using Figma Components (for buttons, navbars, and cards) saves huge time and keeps every screen looking like one cohesive app.","expected_output":"A Figma page with (1) Mini Style Guide (Colors + Type + 3 Components) and (2) 5+ colorful, polished mobile screens with consistent icons and contrast.","learning_objectives":["Create reusable Figma Components (`Create Component`) for Buttons, Input Fields, and Cards.","Verify text contrast passes WCAG AA (`>= 4.5:1`) using a free Figma contrast checker or WebAIM.","Use consistent icon style (e.g., Lucide / Material Icons plugin in Figma)."],"prerequisites":["Figma + free Lucide/Iconify Figma plugin."],"steps":[{"step":1,"title":"Create a Style Guide frame","description":"Define 1 Primary brand color, 1 Accent, Background/Surface neutrals, Success/Error colors, and 4 font sizes (H1, H2, Body, Caption) using a clean sans font like Inter or Plus Jakarta Sans."},{"step":2,"title":"Build 3 reusable Components","description":"Turn your Primary Button, Input Box, and Item Card into Figma Components with Auto Layout."},{"step":3,"title":"Design your 5+ High-Fidelity screens","description":"Duplicate your wireframes, apply your colors, fonts, crisp icons, and clean photos (from Unsplash Figma plugin)."},{"step":4,"title":"Check contrast & alignment","description":"Verify white text on colored buttons is bold and easy to read (check with WebAIM Contrast Checker)."},{"step":5,"title":"Share Figma link","description":"Confirm public access and submit."}],"recommended_resources":[{"title":"WebAIM Color Contrast Checker","url":"https://webaim.org/resources/contrastchecker/"},{"title":"Figma Components Guide","url":"https://help.figma.com/hc/en-us/articles/360038662654-Guide-to-components-in-Figma"}],"common_mistakes":["Mixing 4 different icon styles or light gray text on white background that’s unreadable."],"submission_checklist":["Includes Mini Style Guide (colors, typography, 3 components).","5+ polished high-fidelity mobile screens.","Good contrast and consistent icons."]}'::jsonb,
  '["Figma","Figma Components","Auto Layout","WebAIM Contrast"]'::jsonb,
  '["Public Figma link with Mini Design System + 5+ High-Fidelity Screens"]'::jsonb,
  '[{"criterion":"Visual Polish","description":"Modern layout, balanced spacing, clean typography and imagery.","weight":40},{"criterion":"Components & System","description":"Reuses Figma components and consistent styles.","weight":35},{"criterion":"Accessibility Contrast","description":"Readable text and clear visual hierarchy.","weight":25}]'::jsonb,
  '["figma_url","live_url","text"]'::jsonb,
  'Intermediate',
  6,
  15
);

select upsert_detailed_domain_task(
  'ui-ux-design',
  5,
  'Project 05 (Capstone): Interactive Prototype, Usability Test & Case Study',
  'interactive-prototype-usability-test-case-study',
  'Link your Figma screens into a clickable app prototype, test it with 2–3 friends, improve 2 details from their feedback, and publish a mini UX Case Study.',
  'Complete your UI/UX portfolio piece! Wire interactive button transitions in Figma Prototype mode so anyone can click through your app on their phone/browser, watch 2–3 friends try completing a task, fix 2 friction points they noticed, and summarize the whole journey in a neat Case Study frame.',
  'Build clickable Figma prototypes, conduct real user testing, and communicate design decisions in a portfolio case study.',
  'Completed Projects 01–04.',
  '{"overview":"What separates a UI/UX designer from someone who just draws screens is **testing with real people** and explaining **why** you changed something.","expected_output":"A Figma link with (1) Working Interactive Prototype (click-through flow + back buttons), (2) Usability Test Notes from 2–3 testers, (3) 2 Before/After screen improvements, and (4) A clean 1-page Case Study summary.","learning_objectives":["Link screens in Figma Prototype tab (`On tap -> Navigate to -> Smart Animate / Slide`).","Observe 2–3 testers trying a task without guiding them.","Document Before vs After improvements in a clean Case Study."],"prerequisites":["Figma Prototype tab."],"steps":[{"step":1,"title":"Wire interactive flows in Figma Prototype tab","description":"Connect buttons, cards, tabs, and Back arrows so users can complete the full flow AND go back cleanly without getting trapped."},{"step":2,"title":"Test with 2–3 friends","description":"Send them the Prototype Preview link and ask: \"Try to [complete main task].\" Watch silently and note where they hesitate or tap the wrong place."},{"step":3,"title":"Make 2 real Before/After improvements","description":"Fix 2 things testers found confusing (e.g., making a tiny link into a clear button, or clarifying a label) and show Before vs After side-by-side."},{"step":4,"title":"Create a Portfolio Case Study summary frame","description":"Put Problem -> Persona -> Flow -> Wireframes -> Final UI -> Test Improvements on one clean presentation page."},{"step":5,"title":"Share Prototype + Case Study link","description":"Verify both prototype & file view permissions work and submit."}],"recommended_resources":[{"title":"Figma Prototyping Guide","url":"https://help.figma.com/hc/en-us/articles/360040314193-Guide-to-prototyping-in-Figma"}],"common_mistakes":["Leaving dead-end screens in the prototype with no Back button."],"submission_checklist":["Clickable Figma prototype flows smoothly end-to-end.","Includes 2–3 user test observations + 2 Before/After fixes.","Portfolio Case Study frame is publicly viewable."]}'::jsonb,
  '["Figma Prototyping","Usability Testing","UX Case Study"]'::jsonb,
  '["Public Figma Prototype + Case Study link","Before/After usability test improvements"]'::jsonb,
  '[{"criterion":"Prototype Flow","description":"Interactive links and back navigation work seamlessly.","weight":35},{"criterion":"Usability Testing & Iteration","description":"Real tester feedback leads to clear Before/After improvements.","weight":35},{"criterion":"Case Study Storytelling","description":"Presents the full UX journey clearly for recruiters.","weight":30}]'::jsonb,
  '["figma_url","live_url","text"]'::jsonb,
  'Advanced',
  6,
  20
);

select upsert_detailed_domain(
  'python-programming',
  'Python Programming',
  'Learn Python through fun, practical projects: start with a CLI Quiz/Converter, build an Expense Tracker, master OOP, automate CSV reports with Pandas, and launch a FastAPI app.',
  'Go from Python basics to building real backend APIs! Each task builds your skills naturally: interactive terminal games/tools, file-saved trackers, clean Object-Oriented design, Pandas data automation, and a database-backed FastAPI web service.',
  'Beginner',
  5,
  'terminal',
  'indigo',
  9,
  array['Python Fundamentals & OOP','Pandas File & Data Automation','FastAPI & SQLite APIs']::text[]
);

select upsert_detailed_domain_task(
  'python-programming',
  1,
  'Project 01: Interactive Unit Converter & Quiz CLI (Quick Win)',
  'interactive-unit-converter-quiz-cli',
  'Build a friendly command-line Python toolkit (Unit Converter + Timed/Scored Mini Quiz) using loops, functions, dictionaries, and clean input checks.',
  'Start coding right away in under 2 hours! Build a clean Python terminal menu where users can convert Temperature/Distance/Currency OR play a 5-question Python Trivia Quiz with score tracking — without crashing if someone types letters instead of numbers.',
  'Write clean Python functions, loops, dictionaries, and safe `try/except` input validation.',
  'Python 3.10+ (or Google Colab / Replit).',
  '{"overview":"Every Python developer needs rock-solid basics: reusable functions, dictionaries, loops, and graceful error handling on bad user input.","expected_output":"A Python script (`toolkit.py`) with a clean numbered menu, 3+ unit conversions, a 5-question dictionary-driven quiz, and zero crashes on invalid input.","learning_objectives":["Organize code into small functions instead of one long script.","Store quiz questions in a list of dictionaries.","Validate numbers safely with `try/except ValueError`."],"prerequisites":["Python 3 + VS Code (or Replit.com)."],"steps":[{"step":1,"title":"Create `toolkit.py` with a menu loop","description":"Display a clean `while True` menu: `1) Temperature Converter`, `2) Distance Converter`, `3) Mini Quiz`, `4) Exit`."},{"step":2,"title":"Write conversion functions","description":"Create functions `c_to_f(c)`, `km_to_miles(km)`, etc., returning rounded numbers (`round(val, 2)`)."},{"step":3,"title":"Build the 5-question quiz","description":"Store questions, choices, and answers in a list of dicts; loop through them and print final score + percentage."},{"step":4,"title":"Protect against bad inputs","description":"Wrap `float(input(...))` in `try/except ValueError` so typing `\"abc\"` asks nicely again instead of crashing."},{"step":5,"title":"Push to GitHub with output screenshot","description":"Save to GitHub with a short `README.md` showing a terminal screenshot."}],"recommended_resources":[{"title":"Official Python Tutorial","url":"https://docs.python.org/3/tutorial/"}],"common_mistakes":["Using `if/elif` chains for 20 quiz questions instead of looping over a list of dictionaries."],"submission_checklist":["Menu, conversions, and quiz all work cleanly.","Typing invalid text does not crash the program.","GitHub repo includes README + screenshot."]}'::jsonb,
  '["Python 3","VS Code / Replit","GitHub"]'::jsonb,
  '["GitHub repo with `toolkit.py`","Terminal output screenshot in README"]'::jsonb,
  '[{"criterion":"Python Fundamentals","description":"Clean functions, dicts, and loops.","weight":40},{"criterion":"Input Safety","description":"Handles invalid user inputs gracefully.","weight":35},{"criterion":"Documentation","description":"Clear README with run command & screenshot.","weight":25}]'::jsonb,
  '["github_url","colab_url","text"]'::jsonb,
  'Beginner',
  2,
  3
);

select upsert_detailed_domain_task(
  'python-programming',
  2,
  'Project 02: OOP Contact & Expense Manager (Saved to JSON)',
  'oop-contact-expense-manager-json',
  'Build a Personal Expense Tracker (or Contact Book) using Python Classes (`OOP`) that saves every entry permanently into a `data.json` file.',
  'Level up from basic scripts to Object-Oriented Programming! Design clean Python classes (`Expense` & `ExpenseTracker`), add/search/delete entries, compute category totals, and persist everything in `expenses.json` so data stays saved across runs.',
  'Apply Python Classes, `__init__`, methods, `@dataclass` (optional), and JSON file reading/writing.',
  'Completed Project 01.',
  '{"overview":"OOP groups data and behavior together cleanly. Persisting data in `.json` makes your app genuinely useful on your own computer.","expected_output":"A CLI app where adding `\"Lunch - Food - 180\"` saves to `expenses.json`, closing & reopening shows saved items, and \"Summary\" prints spending per category.","learning_objectives":["Define a clean `Expense` class and `ExpenseManager` class.","Load and save JSON files safely using `with open(...)` and `json.load`/`dump`.","Handle missing `expenses.json` gracefully on first run."],"prerequisites":["Python 3 (`json`, `pathlib`, `datetime`)."],"steps":[{"step":1,"title":"Create `Expense` class","description":"Give each `Expense` fields: `title`, `category`, `amount` (positive float), `date`, plus `to_dict()` / `from_dict()` methods."},{"step":2,"title":"Create `ExpenseTracker` class","description":"Implement `load()`, `save()`, `add_expense()`, `list_by_category()`, `delete_expense()`, and `total_summary()`."},{"step":3,"title":"Add safe JSON file handling","description":"If `expenses.json` doesn’t exist yet, start with an empty list `[]` instead of throwing `FileNotFoundError`."},{"step":4,"title":"Write 3 simple `pytest` or `unittest` checks","description":"Test adding an expense, rejecting negative amounts, and computing category totals."},{"step":5,"title":"Push code + sample `expenses.json`","description":"Document commands and show a summary screenshot in `README.md`."}],"recommended_resources":[{"title":"Python Classes Documentation","url":"https://docs.python.org/3/tutorial/classes.html"},{"title":"Python JSON Module","url":"https://docs.python.org/3/library/json.html"}],"common_mistakes":["Crashing on first run when `expenses.json` does not exist yet."],"submission_checklist":["Uses Python classes cleanly.","Data persists in `expenses.json` across restarts.","Includes basic unit tests and README."]}'::jsonb,
  '["Python 3","OOP","JSON","pytest / unittest","GitHub"]'::jsonb,
  '["GitHub repo with OOP classes & tests","Sample `expenses.json` + README screenshot"]'::jsonb,
  '[{"criterion":"OOP Design","description":"Clean separation of classes and methods.","weight":35},{"criterion":"JSON Persistence","description":"Handles missing files and saves/reloads reliably.","weight":35},{"criterion":"Tests & Docs","description":"Unit tests pass and README is clear.","weight":30}]'::jsonb,
  '["github_url","text"]'::jsonb,
  'Beginner',
  4,
  7
);

select upsert_detailed_domain_task(
  'python-programming',
  3,
  'Project 03: Automated Sales & Attendance CSV Report Generator (Pandas)',
  'automated-sales-attendance-csv-report-pandas',
  'Write a Python automation script that reads a messy CSV spreadsheet, cleans it with Pandas, and outputs a neat summary Excel/CSV report + chart.',
  'Businesses love Python automation! Write a script that takes a raw sales or student attendance CSV, cleans missing/duplicate rows, calculates monthly/category KPIs, and automatically saves both `summary_report.xlsx` and a PNG bar chart.',
  'Automate spreadsheet cleaning, grouping, and Excel/chart export using Pandas.',
  'Completed Project 02.',
  '{"overview":"Turn hours of manual Excel copying/pasting into a 1-second Python script.","expected_output":"Running `python generate_report.py raw_sales.csv` produces `output/summary_report.xlsx` (with summary sheets) and `output/top_categories.png`.","learning_objectives":["Read CSV files and clean whitespace, duplicates, and missing numbers with Pandas.","Group totals by category/month (`groupby`).","Export clean multi-tab Excel reports and a Matplotlib chart."],"prerequisites":["Install `pandas`, `openpyxl`, `matplotlib`."],"steps":[{"step":1,"title":"Create sample `raw_sales.csv`","description":"Include ~30 rows with intentional issues (2 duplicate rows, 2 blank prices, extra spaces)."},{"step":2,"title":"Clean data with Pandas","description":"Drop duplicates, strip strings, fill/drop bad prices, and calculate `Total = Quantity * Price`."},{"step":3,"title":"Generate summary tables","description":"Compute Revenue by Category, Top 5 Products, and Monthly Total."},{"step":4,"title":"Save Excel report & PNG bar chart","description":"Use `pd.ExcelWriter` to write `CleanedData` + `CategorySummary` tabs, and save a bar chart with `plt.savefig`."},{"step":5,"title":"Push script, sample CSV & outputs","description":"Embed the generated bar chart image right inside your `README.md`."}],"recommended_resources":[{"title":"Pandas User Guide","url":"https://pandas.pydata.org/docs/user_guide/index.html"}],"common_mistakes":["Forgetting `plt.tight_layout()` before `savefig()`, clipping chart labels."],"submission_checklist":["Script cleans raw CSV and outputs `.xlsx` + `.png`.","Sample CSV and `requirements.txt` included.","README displays the generated chart."]}'::jsonb,
  '["Python","Pandas","openpyxl","Matplotlib","GitHub"]'::jsonb,
  '["Report generator script & `requirements.txt`","Sample `raw_sales.csv` + generated Excel & chart screenshot"]'::jsonb,
  '[{"criterion":"Cleaning & Calculations","description":"Handles duplicates/missing data and computes accurate KPIs.","weight":40},{"criterion":"Automated Output","description":"Generates clean Excel + chart automatically.","weight":35},{"criterion":"Documentation","description":"Clear README with embedded chart screenshot.","weight":25}]'::jsonb,
  '["github_url","colab_url","text"]'::jsonb,
  'Intermediate',
  5,
  12
);

select upsert_detailed_domain_task(
  'python-programming',
  4,
  'Project 04: FastAPI Notes & URL Shortener Service',
  'fastapi-notes-url-shortener-service',
  'Build your first fast Python web API using FastAPI with automatic interactive Swagger docs (`/docs`), Pydantic validation, and automated tests.',
  'FastAPI is Python’s most loved modern web framework. Build a clean Notes or URL Shortener API where users can create items, list/search them, update, and delete — and test everything right from FastAPI’s auto-generated `/docs` page.',
  'Build typed REST endpoints with FastAPI, Pydantic models, HTTPException errors, and `TestClient`.',
  'Completed Project 03.',
  '{"overview":"FastAPI gives you automatic data validation and an interactive API playground out of the box.","expected_output":"A FastAPI app (`main.py`) with full CRUD routes, Pydantic validation, `/docs` UI working, and passing `pytest` tests.","learning_objectives":["Define Pydantic request/response models.","Return `201 Created`, `404 Not Found` via `HTTPException`, and `422` validation errors.","Test routes automatically using FastAPI `TestClient`."],"prerequisites":["`pip install fastapi uvicorn pytest httpx`."],"steps":[{"step":1,"title":"Create `app/main.py` & Pydantic schemas","description":"Define `NoteCreate` (`title: str`, `content: str`, `tag: str = \"general\"`) and `NoteOut`."},{"step":2,"title":"Build CRUD endpoints","description":"Implement `POST /notes` (`201`), `GET /notes` (with `?tag=` filter), `GET /notes/{id}`, `PUT /notes/{id}`, and `DELETE /notes/{id}`."},{"step":3,"title":"Test interactively at `/docs`","description":"Run `uvicorn app.main:app --reload`, open `http://127.0.0.1:8000/docs`, and try creating & fetching notes."},{"step":4,"title":"Write `tests/test_notes.py`","description":"Write 4 `pytest` tests covering create, get, 404 missing ID, and validation error."},{"step":5,"title":"Push to GitHub","description":"Include `requirements.txt`, Swagger screenshot, and `pytest` output in `README.md`."}],"recommended_resources":[{"title":"FastAPI Official Tutorial","url":"https://fastapi.tiangolo.com/tutorial/"}],"common_mistakes":["Returning `200` with `{\"error\": \"not found\"}` instead of `raise HTTPException(status_code=404, detail=\"Note not found\")`."],"submission_checklist":["All CRUD routes + `/docs` work cleanly.","`pytest` tests pass.","README includes run instructions & `/docs` screenshot."]}'::jsonb,
  '["Python","FastAPI","Pydantic","pytest","GitHub"]'::jsonb,
  '["FastAPI repo with `app/main.py` & `tests/`","Swagger `/docs` screenshot in README"]'::jsonb,
  '[{"criterion":"FastAPI & Pydantic","description":"Clean routes, schemas, and status codes.","weight":40},{"criterion":"Automated Tests","description":"`pytest` covers happy path and 404/422 errors.","weight":35},{"criterion":"Documentation","description":"Clear README with screenshots.","weight":25}]'::jsonb,
  '["github_url","text"]'::jsonb,
  'Intermediate',
  6,
  17
);

select upsert_detailed_domain_task(
  'python-programming',
  5,
  'Project 05 (Capstone): Database-Backed Python API (SQLite / PostgreSQL + Deployed)',
  'database-backed-python-api-deployed',
  'Connect your FastAPI service to a real SQLite/PostgreSQL database with SQLAlchemy/SQLModel and deploy your Python API live online.',
  'Complete your Python journey by connecting your Project 04 FastAPI app to a persistent SQL database (SQLite locally or PostgreSQL via Neon/Supabase) using SQLAlchemy/SQLModel, adding search/pagination, and deploying it live on Render.',
  'Build and deploy a database-backed Python web service ready for frontend or mobile apps.',
  'Completed Projects 01–04.',
  '{"overview":"Connecting FastAPI + SQLAlchemy/SQLModel + live cloud hosting gives you a complete Python backend portfolio piece.","expected_output":"A live deployed FastAPI `/docs` URL backed by a real SQL database where created items persist across restarts.","learning_objectives":["Define SQL tables in Python with SQLAlchemy or SQLModel.","Use dependency injection (`Depends(get_db)`) cleanly per request.","Deploy a Python FastAPI service live with `requirements.txt`."],"prerequisites":["`sqlalchemy` (or `sqlmodel`) + free Render account."],"steps":[{"step":1,"title":"Define Database Model & Engine","description":"Configure `DATABASE_URL` (defaulting to local `sqlite:///./app.db` or cloud Postgres) and create your table model."},{"step":2,"title":"Connect CRUD routes to DB sessions","description":"Replace the temporary Python list with real DB `add`, `commit`, `query`, and `delete` operations."},{"step":3,"title":"Add `?search=` and `?limit=&offset=`","description":"Support filtering by keyword/tag and paginated results."},{"step":4,"title":"Update `pytest` to use a test database","description":"Confirm all automated tests pass cleanly against an isolated test DB."},{"step":5,"title":"Deploy live on Render & update README","description":"Deploy with start command `uvicorn app.main:app --host 0.0.0.0 --port $PORT`, verify `/docs` online, and submit."}],"recommended_resources":[{"title":"SQLModel (FastAPI + SQL) Docs","url":"https://sqlmodel.tiangolo.com/"},{"title":"Deploy FastAPI on Render","url":"https://render.com/docs/deploy-fastapi"}],"common_mistakes":["Forgetting `--host 0.0.0.0 --port $PORT` in the cloud start command."],"submission_checklist":["Data persists in SQLite/PostgreSQL across restarts.","Live `/docs` URL works online (or verified tests + README).","Automated tests pass cleanly."]}'::jsonb,
  '["Python","FastAPI","SQLAlchemy / SQLModel","SQLite / PostgreSQL","Render"]'::jsonb,
  '["Live deployed FastAPI `/docs` URL","GitHub repo with DB models & passing tests","Portfolio README with live link and screenshots"]'::jsonb,
  '[{"criterion":"Database Integration","description":"Clean ORM models, session handling, and persistence.","weight":35},{"criterion":"Live Deployment","description":"Accessible online with working `/docs` endpoints.","weight":30},{"criterion":"Tests & Docs","description":"Passing tests and clear README.","weight":35}]'::jsonb,
  '["live_url","github_url","text"]'::jsonb,
  'Advanced',
  8,
  24
);

select upsert_detailed_domain(
  'java-programming',
  'Java Programming',
  'Build real Java applications step-by-step: Student Grade Engine, OOP Bank Manager, Collections Task Tracker, JDBC + MySQL CRUD App, and a Spring Boot REST API.',
  'Master practical Java from scratch! Start with a 2-hour console Grade Calculator, learn OOP with a Bank Account Simulator, master Collections & Streams, connect MySQL using JDBC, and launch a real Spring Boot REST API.',
  'Beginner',
  6,
  'coffee',
  'rose',
  10,
  array['Core Java & OOP','Collections, Streams & Exceptions','JDBC/MySQL & Spring Boot']::text[]
);

select upsert_detailed_domain_task(
  'java-programming',
  1,
  'Project 01: Student Grade & CGPA Calculator (Quick Win)',
  'student-grade-cgpa-calculator-java',
  'Build a clean Java console app that takes student marks across subjects, calculates total, average, letter grade, and handles wrong input safely.',
  'Start Java smoothly in under 2 hours! Write a modular Java program using `Scanner`, arrays/loops, and helper methods that accepts marks (`0–100`), prints a formatted report card, and never crashes if a user enters invalid numbers.',
  'Write clean Java methods, loops, conditionals, and safe `Scanner` input validation.',
  'JDK 17+ and VS Code / IntelliJ IDEA Community.',
  '{"overview":"Mastering clean input loops and helper methods in Java keeps every future project neat and bug-free.","expected_output":"A Java console program printing a clean Student Report Card (Subject Marks, Total, Percentage, Grade `A/B/C/Fail`, and Highest/Lowest subject).","learning_objectives":["Validate numbers between `0` and `100` using loops and `try/catch`.","Break calculation logic into clean static methods.","Format console output neatly with `System.out.printf`."],"prerequisites":["JDK 17+ (`java -version`)."],"steps":[{"step":1,"title":"Create `GradeCalculator.java`","description":"Set up a clean `main` method and ask for student name + number of subjects."},{"step":2,"title":"Validate mark inputs (`0–100`)","description":"Write a helper `readValidMark(Scanner sc, String subject)` that retries cleanly if the user types `< 0`, `> 100`, or text."},{"step":3,"title":"Compute Total, Percentage, Highest & Grade","description":"Write clean methods `calculateAverage(int[] marks)` and `assignGrade(double pct)`."},{"step":4,"title":"Print a formatted Report Card","description":"Use `printf` to print an aligned summary box in the terminal."},{"step":5,"title":"Push to GitHub with screenshot","description":"Add `README.md` with compile/run commands (`javac` / `java`) and terminal screenshot."}],"recommended_resources":[{"title":"Oracle Java Tutorials","url":"https://docs.oracle.com/javase/tutorial/"}],"common_mistakes":["Leaving a leftover newline in `Scanner` when mixing `nextInt()` and `nextLine()`."],"submission_checklist":["Compiles and runs cleanly.","Rejects marks outside `0–100` and non-numeric inputs safely.","GitHub repo includes README & terminal output screenshot."]}'::jsonb,
  '["Java 17+","VS Code / IntelliJ","GitHub"]'::jsonb,
  '["Java source files in GitHub repo","README with terminal report card screenshot"]'::jsonb,
  '[{"criterion":"Java Basics & Methods","description":"Clean modular methods and accurate calculations.","weight":40},{"criterion":"Input Validation","description":"Handles invalid/out-of-range inputs safely.","weight":35},{"criterion":"Documentation","description":"Clear run steps and screenshot.","weight":25}]'::jsonb,
  '["github_url","text"]'::jsonb,
  'Beginner',
  2,
  3
);

select upsert_detailed_domain_task(
  'java-programming',
  2,
  'Project 02: OOP Bank Account Simulator',
  'oop-bank-account-simulator-java',
  'Model Savings and Checking accounts using Java Classes, Inheritance, Encapsulation (`private` balance), and custom `InsufficientBalanceException`.',
  'Java is famous for Object-Oriented Programming! Build a mini Bank System with `Account` (base class), `SavingsAccount` (adds interest), `CheckingAccount` (overdraft rule), transaction history, and clean custom exceptions.',
  'Apply encapsulation, inheritance, polymorphism, and custom exceptions in real Java classes.',
  'Completed Project 01.',
  '{"overview":"Instead of putting everything in `Main.java`, you will design real domain classes that protect their own state.","expected_output":"Multi-file Java project (`Account.java`, `SavingsAccount.java`, `InsufficientBalanceException.java`, `BankApp.java`) supporting create account, deposit, withdraw, interest, and mini-statement.","learning_objectives":["Protect `balance` as `private` and modify it only through validated methods.","Override `withdraw()` cleanly in subclasses.","Throw and catch a custom checked/unchecked exception on overdrafts."],"prerequisites":["JDK 17+."],"steps":[{"step":1,"title":"Create `InsufficientBalanceException`","description":"Extend `RuntimeException` (or `Exception`) with a clear error message showing requested vs available balance."},{"step":2,"title":"Build `Account` base class","description":"Add `accountNumber`, `holderName`, `private double balance`, `List<String> transactions`, plus `deposit()` and `withdraw()`."},{"step":3,"title":"Add `SavingsAccount` & `CurrentAccount`","description":"Add `applyInterest()` on `SavingsAccount` and minimum-balance / overdraft logic."},{"step":4,"title":"Build interactive `BankApp` menu","description":"Let the user deposit, withdraw (catching insufficient balance cleanly), and print transaction statement."},{"step":5,"title":"Push multi-class repo to GitHub","description":"Document your class structure and output screenshots in `README.md`."}],"recommended_resources":[{"title":"Java OOP Concepts (Oracle)","url":"https://docs.oracle.com/javase/tutorial/java/concepts/"}],"common_mistakes":["Making `balance` `public` instead of `private` with controlled `deposit`/`withdraw`."],"submission_checklist":["Uses inheritance + encapsulation + custom exception.","Records and prints transaction history.","README includes class overview & terminal screenshot."]}'::jsonb,
  '["Java 17+","OOP","IntelliJ / VS Code","GitHub"]'::jsonb,
  '["Multi-class Java repository","README with class diagram/list & output screenshot"]'::jsonb,
  '[{"criterion":"OOP Design","description":"Proper encapsulation, inheritance, and method overriding.","weight":45},{"criterion":"Exception Handling","description":"Custom exception prevents negative/overdraft bugs.","weight":30},{"criterion":"Documentation","description":"Clean README and demo output.","weight":25}]'::jsonb,
  '["github_url","text"]'::jsonb,
  'Beginner',
  4,
  7
);

select upsert_detailed_domain_task(
  'java-programming',
  3,
  'Project 03: Library / Inventory Manager with Java Collections & Streams',
  'library-inventory-manager-collections-streams',
  'Manage books/products fast using `ArrayList`, `HashMap`, `Comparator` sorting, and Java Streams (`filter`, `map`, `groupingBy`).',
  'Java interviews always test Collections and Streams! Build a Library Book & Member Manager where `HashMap` gives instant lookup by Book ID, `Streams` filter available books or top-rated titles, and custom `Comparator` sorts by title/year.',
  'Use `List`, `Map`, `Set`, `Comparator`, and Java 8+ Streams cleanly.',
  'Completed Project 02.',
  '{"overview":"Stop writing nested `for` loops everywhere — Collections and Streams make searching, sorting, and grouping clean and fast.","expected_output":"A Java app supporting Add Book, Search by Author/Title (Stream filter), Sort by Rating/Year (`Comparator`), Borrow/Return (`HashMap` lookup), and Category Count (`Collectors.groupingBy`).","learning_objectives":["Pick `HashMap` for O(1) lookup by ID and `ArrayList`/`Set` where appropriate.","Filter and sort lists using `.stream().filter(...).sorted(...).toList()`.","Handle missing book IDs safely using `Optional<Book>`."],"prerequisites":["JDK 17+."],"steps":[{"step":1,"title":"Create `Book` class with `id`, `title`, `author`, `category`, `available`","description":"Implement clean `toString()` and getters."},{"step":2,"title":"Store books in `Map<String, Book>` (`HashMap`)","description":"Prevent duplicate Book IDs and allow instant `findById(id)` returning `Optional<Book>`."},{"step":3,"title":"Add Stream search & sorting methods","description":"Implement `searchByTitleOrAuthor(query)`, `listAvailableSortedByTitle()`, and `countByCategory()` using Java Streams."},{"step":4,"title":"Seed 8 sample books & build menu","description":"Preload 8 sample books so reviewers can immediately test searching, sorting, borrowing, and returning."},{"step":5,"title":"Push to GitHub","description":"Include sample run output in `README.md`."}],"recommended_resources":[{"title":"Oracle Java Collections Trail","url":"https://docs.oracle.com/javase/tutorial/collections/"}],"common_mistakes":["Returning `null` everywhere instead of `Optional` or clear not-found handling."],"submission_checklist":["Uses `HashMap`, `List`, `Optional`, and Java Streams.","Preloaded sample items work immediately on startup.","README includes screenshots of search, sort, and borrow flows."]}'::jsonb,
  '["Java 17+","Collections","Java Streams","GitHub"]'::jsonb,
  '["Java Collections & Streams repo","Sample output screenshots in README"]'::jsonb,
  '[{"criterion":"Collections & Streams","description":"Clean use of `HashMap`, `Optional`, `Comparator`, and Streams.","weight":45},{"criterion":"Functionality","description":"Search, sort, borrow, and return work reliably.","weight":30},{"criterion":"Code & Docs","description":"Clean classes and README.","weight":25}]'::jsonb,
  '["github_url","text"]'::jsonb,
  'Intermediate',
  5,
  12
);

select upsert_detailed_domain_task(
  'java-programming',
  4,
  'Project 04: Student Record Manager with JDBC + MySQL/SQLite',
  'student-record-manager-jdbc-mysql',
  'Connect Java directly to a real SQL database (MySQL or SQLite) using JDBC `PreparedStatement` to save, read, update, and delete student records.',
  'Connect your Java skills to a real database! Using JDBC (`Connection`, `PreparedStatement`, `ResultSet`), build a Student Management app that stores records permanently in MySQL (or file-based SQLite if MySQL isn’t installed) with zero SQL injection risk.',
  'Connect Java to SQL via JDBC, use `PreparedStatement`, manage connections with try-with-resources, and execute full CRUD.',
  'Completed Project 03 + MySQL (or SQLite JDBC driver via Maven/Gradle).',
  '{"overview":"JDBC is the foundation under every Java database framework (including Spring Data JPA). Understanding `PreparedStatement` and `try-with-resources` is essential.","expected_output":"A Maven/Gradle Java project with `schema.sql` and a `StudentDao` supporting Insert, View All, Search by ID, Update Course/GPA, and Delete.","learning_objectives":["Use `try (Connection conn = ...; PreparedStatement ps = ...)` to close connections safely.","Use `?` placeholders in `PreparedStatement` instead of string concatenation.","Map `ResultSet` rows cleanly into `Student` objects."],"prerequisites":["Maven/Gradle + MySQL Connector/J (or `sqlite-jdbc`)."],"steps":[{"step":1,"title":"Create Maven project & `schema.sql`","description":"Add `mysql-connector-j` (or `sqlite-jdbc`) in `pom.xml`, and write `CREATE TABLE students (...)` in `schema.sql`."},{"step":2,"title":"Build `DbConnection` helper","description":"Load DB URL, username, and password from environment variables or a gitignored `config.properties` (commit `config.example.properties`)."},{"step":3,"title":"Implement `StudentDao` CRUD with `PreparedStatement`","description":"Write `createStudent`, `getAllStudents`, `findById`, `updateStudent`, and `deleteStudent`."},{"step":4,"title":"Test persistence across restarts","description":"Insert 3 students, exit the app, re-run it, and verify all 3 students load from the database."},{"step":5,"title":"Push to GitHub","description":"Include `schema.sql`, `pom.xml`, and terminal + DB table screenshots in `README.md`."}],"recommended_resources":[{"title":"Oracle JDBC PreparedStatement Guide","url":"https://docs.oracle.com/javase/tutorial/jdbc/basics/prepared.html"}],"common_mistakes":["Concatenating SQL strings (`\"WHERE id = \" + id`) instead of `PreparedStatement` `?` placeholders.","Committing real MySQL passwords into GitHub."],"submission_checklist":["Uses `PreparedStatement` and `try-with-resources` everywhere.","`schema.sql` and `pom.xml` committed; real DB passwords excluded.","Full CRUD verified across program restarts."]}'::jsonb,
  '["Java","JDBC","MySQL / SQLite","Maven","GitHub"]'::jsonb,
  '["Maven Java JDBC repo + `schema.sql`","CRUD verification screenshots in README"]'::jsonb,
  '[{"criterion":"JDBC & SQL Safety","description":"Proper `PreparedStatement` and `try-with-resources`.","weight":45},{"criterion":"CRUD Persistence","description":"All 4 DB operations work reliably.","weight":35},{"criterion":"Setup & Docs","description":"Clean `pom.xml`, `schema.sql`, and README.","weight":20}]'::jsonb,
  '["github_url","text"]'::jsonb,
  'Intermediate',
  6,
  18
);

select upsert_detailed_domain_task(
  'java-programming',
  5,
  'Project 05 (Capstone): Spring Boot REST API with Validation & H2/MySQL',
  'spring-boot-rest-api-validation-database',
  'Build a real enterprise-style Java backend using Spring Boot (`Controller -> Service -> Repository`), input validation, clean error handling, and Swagger docs.',
  'Spring Boot is the #1 skill in Java job postings! Generate a clean Spring Boot app (using start.spring.io) for a Course/Job/Task API with `@RestController`, Spring Data JPA, `@Valid` DTO validation, `@RestControllerAdvice` errors, and interactive Swagger UI.',
  'Build a layered Spring Boot REST API with JPA persistence, bean validation, and OpenAPI docs.',
  'Completed Projects 01–04.',
  '{"overview":"Spring Boot handles routing, JSON conversion, and SQL queries cleanly through layered architecture (`Controller -> Service -> Repository`).","expected_output":"A Spring Boot app with `/api/tasks` (or `/api/courses`) CRUD endpoints, `@Valid` checking, clean JSON error responses on invalid input, and Swagger UI at `/swagger-ui.html`.","learning_objectives":["Bootstrap a Spring Boot 3 project via `start.spring.io` (Web, JPA, Validation, H2/MySQL).","Separate Controller, Service, Repository, and Entity/DTO classes cleanly.","Handle validation & 404 errors globally with `@RestControllerAdvice`."],"prerequisites":["JDK 17+ + Spring Initializr (`start.spring.io`)."],"steps":[{"step":1,"title":"Generate project on `start.spring.io`","description":"Select Maven, Java 17+, and dependencies: Spring Web, Spring Data JPA, Validation, and H2 Database (or MySQL Driver)."},{"step":2,"title":"Create Entity & `JpaRepository`","description":"Create `@Entity` class (e.g., `Course` or `TaskItem`) and `interface TaskRepository extends JpaRepository<TaskItem, Long>`."},{"step":3,"title":"Build Service & RestController","description":"Add `@GetMapping`, `@PostMapping` (`201 Created` + `@Valid`), `@PutMapping`, and `@DeleteMapping`."},{"step":4,"title":"Add `@RestControllerAdvice` + Swagger (`springdoc`)","description":"Return clean JSON `{ status, message, errors }` for 400/404, and add `springdoc-openapi-starter-webmvc-ui` for `/swagger-ui.html`."},{"step":5,"title":"Write MockMvc/unit test & push to GitHub","description":"Run `mvn test`, screenshot Swagger UI & Postman tests, and push to GitHub."}],"recommended_resources":[{"title":"Spring Initializr","url":"https://start.spring.io/"},{"title":"Spring Boot Building a REST Service","url":"https://spring.io/guides/gs/rest-service"}],"common_mistakes":["Putting database logic directly inside `@RestController` instead of a `@Service` layer."],"submission_checklist":["Controller -> Service -> Repository structure followed.","`@Valid` validation + global error handler work cleanly.","Swagger UI / Postman screenshots + `mvn test` in README."]}'::jsonb,
  '["Java 17+","Spring Boot 3","Spring Data JPA","Swagger","Maven","GitHub"]'::jsonb,
  '["Spring Boot GitHub repository","Swagger UI & Postman test screenshots in README"]'::jsonb,
  '[{"criterion":"Layered Architecture","description":"Clean separation of Controller, Service, Repository, and DTOs.","weight":35},{"criterion":"Validation & Error Handling","description":"Proper `@Valid` checks and `@RestControllerAdvice` responses.","weight":35},{"criterion":"Tests & Docs","description":"Swagger UI and tests documented clearly.","weight":30}]'::jsonb,
  '["github_url","live_url","text"]'::jsonb,
  'Advanced',
  9,
  26
);

select upsert_detailed_domain(
  'graphic-designing',
  'Graphic Designing',
  'Build a real design portfolio in Canva/Figma: Brand Moodboard, Startup Logo Suite, 4-Slide Social Carousel, Event Poster, and a Complete Brand Kit PDF.',
  'Learn Graphic Design through real commercial deliverables! Invent a fresh brand (like a specialty coffee roaster, eco-sneaker store, or ed-tech club) and design its Moodboard, Logo variations, Social Media Carousel, Event Poster, and complete Brand Kit.',
  'Beginner',
  4,
  'image',
  'fuchsia',
  11,
  array['Color, Typography & Layout','Logo & Visual Identity','Social & Print Campaign Design']::text[]
);

select upsert_detailed_domain_task(
  'graphic-designing',
  1,
  'Project 01: Brand Concept & Color/Font Moodboard (Quick Win)',
  'brand-concept-color-font-moodboard',
  'Invent a brand idea and create a crisp 1-page Moodboard in Canva or Figma with 4 colors (HEX codes), 2 paired fonts, and 4 style inspiration visuals.',
  'Every real brand starts with visual direction! In 2 hours, pick a fun brand idea (e.g., an indie matcha café, student tech fest, or sustainable apparel brand) and build a 1-page Moodboard showing its personality, color palette with HEX codes, and Heading + Body font pairing.',
  'Pair complementary colors and fonts intentionally to match a brand’s mood and audience.',
  'Free Canva (canva.com) or Figma account.',
  '{"overview":"A Moodboard stops random color picking and makes every poster or social post you design later look cohesive.","expected_output":"A shareable Canva/Figma/Drive link to a clean 1-page Moodboard containing: Brand Name & Vibe, 4 Color Swatches with HEX codes, Heading + Body Font names, and 4 inspiration images.","learning_objectives":["Use the 60-30-10 color balance rule (Background, Primary, Accent).","Pair one expressive Heading font with one super-readable Body font.","Align elements neatly on a grid with breathing room."],"prerequisites":["Canva or Figma + Coolors.co (free palette generator)."],"steps":[{"step":1,"title":"Choose your brand & 3 vibe words","description":"Pick a brand name and 3 personality words (e.g., `\"BeanCraft Coffee — Warm, Minimal, Artisanal\"`)."},{"step":2,"title":"Pick a 4-color palette with HEX codes","description":"Use Coolors.co to pick 1 dark text color, 1 light background, 1 primary brand color, and 1 accent color; label every HEX code (`#1E293B`)."},{"step":3,"title":"Choose 2 paired Google/Canva Fonts","description":"Test a Heading + Body font pair (e.g., Playfair Display + Inter, or Poppins + DM Sans) with sample headline & paragraph text."},{"step":4,"title":"Arrange 4 mood photos cleanly on a grid","description":"Add 4 matching mood/texture/product photos and align everything cleanly."},{"step":5,"title":"Export or share public link","description":"Set Canva/Figma/Google Drive link to \"Anyone with link can view\" and submit."}],"recommended_resources":[{"title":"Coolors Color Palette Generator","url":"https://coolors.co/"},{"title":"Google Fonts Pairings","url":"https://fonts.google.com/"}],"common_mistakes":["Using 5 completely different fonts or forgetting to write down the HEX codes."],"submission_checklist":["Brand name + 3 vibe words included.","4 color swatches with exact HEX codes.","2 paired fonts + 4 aligned visuals on a clean public link."]}'::jsonb,
  '["Canva / Figma","Coolors","Typography"]'::jsonb,
  '["Public Canva/Figma/Drive link to 1-page Moodboard"]'::jsonb,
  '[{"criterion":"Color & Font Harmony","description":"Colors and fonts fit the brand personality and stay readable.","weight":45},{"criterion":"Layout Alignment","description":"Clean grid spacing with zero clutter.","weight":35},{"criterion":"Link Accessibility","description":"Publicly viewable submission link.","weight":20}]'::jsonb,
  '["canva_url","figma_url","drive_url","text"]'::jsonb,
  'Beginner',
  2,
  3
);

select upsert_detailed_domain_task(
  'graphic-designing',
  2,
  'Project 02: Startup Logo Suite (Light, Dark & Icon Variations)',
  'startup-logo-suite-variations',
  'Design an original logo for your brand in 3 essential versions: Full Logo (Light Background), Full Logo (Dark Background), and Square App/Profile Icon.',
  'A single logo never fits everywhere! Real brands need a light-background version, a dark-background version, and a compact square icon that stays crisp even as a tiny Instagram profile photo.',
  'Design scalable, simple logo marks that stay recognizable at small sizes and work across light and dark backgrounds.',
  'Completed Project 01.',
  '{"overview":"Keep shapes simple and bold — the best logos (Nike, Airbnb, Stripe) look clear even at 32×32 pixels!","expected_output":"A clean presentation sheet showing: (1) Primary Logo on white, (2) Inverted Logo on dark background, (3) Square Icon Badge, and (4) Tiny 48px preview test.","learning_objectives":["Combine a simple geometric/vector icon with balanced typography.","Ensure crisp readability in monochrome/dark mode.","Leave proper clear-space padding around the logo."],"prerequisites":["Figma (vector shapes/pen tool), Illustrator, or Canva."],"steps":[{"step":1,"title":"Sketch 3 quick symbol ideas on paper","description":"Sketch 3 simple geometric concepts combining your brand’s initials or core object."},{"step":2,"title":"Build your Primary Wordmark + Icon","description":"Create the vector mark + brand name using your Project 01 Heading font and Primary color."},{"step":3,"title":"Create Dark-Mode & Square Icon versions","description":"Place a white/light version on your dark brand background, plus a standalone icon inside a square avatar frame."},{"step":4,"title":"Run the \"Tiny Favicon Test\"","description":"Shrink your square icon down to ~40×40px on screen to confirm it doesn’t turn into an unreadable blur."},{"step":5,"title":"Present all 3 versions neatly & share link","description":"Show Light, Dark, Icon, and 40px preview on 1 clean board and submit."}],"recommended_resources":[{"title":"Figma Vector Tools Guide","url":"https://help.figma.com/hc/en-us/articles/360040450213-Vector-networks"}],"common_mistakes":["Using ultra-thin lines or complex clip-art details that disappear when shrunk down."],"submission_checklist":["Includes Light, Dark, and Square Icon versions.","Uses brand colors & fonts from Project 01.","Readable even at small icon size."]}'::jsonb,
  '["Figma / Illustrator / Canva","Brand Identity"]'::jsonb,
  '["Public link to Logo Suite presentation sheet (Light, Dark, Icon)"]'::jsonb,
  '[{"criterion":"Simplicity & Scalability","description":"Logo stays sharp and recognizable at both large and icon sizes.","weight":40},{"criterion":"Versatility","description":"Works cleanly on both light and dark backgrounds.","weight":35},{"criterion":"Alignment & Polish","description":"Balanced spacing between icon and text.","weight":25}]'::jsonb,
  '["canva_url","figma_url","drive_url","text"]'::jsonb,
  'Beginner',
  4,
  7
);

select upsert_detailed_domain_task(
  'graphic-designing',
  3,
  'Project 03: 4-Slide Instagram / LinkedIn Carousel Campaign',
  'four-slide-instagram-linkedin-carousel',
  'Design a cohesive 4-slide social media carousel (`1080×1350`) with a strong Hook slide, 2 value slides, and a clear Call-To-Action slide.',
  'Social media carousels are the #1 real-world freelance & agency design task! Using your brand kit, create 4 matching vertical slides (`1080×1350`) promoting a tip list or product launch with consistent margins, hierarchy, and zero walls of text.',
  'Design scroll-stopping social media layouts with strong visual hierarchy, consistent grids, and concise copy.',
  'Completed Projects 01–02.',
  '{"overview":"People scroll fast! Great carousels use big, bold headlines, plenty of negative space, and a visual thread linking Slide 1 to Slide 4.","expected_output":"4 matching `1080×1350` slides: Slide 1 (Hook + Logo), Slide 2 (Point 1), Slide 3 (Point 2), Slide 4 (CTA / Follow / Offer).","learning_objectives":["Keep safe margins (`>=60px`) around all edges so text never gets cropped.","Maintain consistent footer/logo/page indicators (`01/04`..`04/04`) across slides.","Limit each slide to 1 main idea so it’s readable in 3 seconds on a phone."],"prerequisites":["Canva or Figma (`1080×1350` frames)."],"steps":[{"step":1,"title":"Create 4 `1080×1350` frames side-by-side","description":"Set a 60px margin guide on every slide so headings and footers align across all 4 cards."},{"step":2,"title":"Design Slide 1 (The Hook)","description":"Big bold headline (5–7 words max), eye-catching image or graphic, and small \"Swipe ->\" cue."},{"step":3,"title":"Design Slides 2 & 3 (Value / Features)","description":"Present 1 clear benefit or tip per slide using short text, icons/visuals, and brand colors."},{"step":4,"title":"Design Slide 4 (Call-To-Action)","description":"Include your brand logo, clear CTA button/text (\"Save this post\" / \"Visit link in bio\"), and social handle."},{"step":5,"title":"Export or share side-by-side preview link","description":"Verify readability at phone size and submit your public link."}],"recommended_resources":[{"title":"Canva Design School","url":"https://www.canva.com/designschool/"}],"common_mistakes":["Cramming 4 paragraphs of tiny 10pt text onto one Instagram slide."],"submission_checklist":["4 cohesive `1080×1350` slides following Project 01–02 brand colors/fonts/logo.","Consistent margins, slide numbers, and readable mobile typography."]}'::jsonb,
  '["Canva / Figma","Social Media Design","Layout Grid"]'::jsonb,
  '["Public link to 4-slide `1080×1350` Carousel Campaign"]'::jsonb,
  '[{"criterion":"Visual Hierarchy & Readability","description":"Strong hook, concise text, legible at phone size.","weight":40},{"criterion":"Brand Consistency","description":"Colors, fonts, and logo match earlier tasks.","weight":35},{"criterion":"Grid & Spacing","description":"Aligned margins and balanced negative space.","weight":25}]'::jsonb,
  '["canva_url","figma_url","drive_url","text"]'::jsonb,
  'Intermediate',
  4,
  11
);

select upsert_detailed_domain_task(
  'graphic-designing',
  4,
  'Project 04: Event / Product Launch Poster (Print A4 + Digital)',
  'event-product-launch-poster-print-digital',
  'Design a bold promotional poster for your brand’s launch or workshop featuring clear hierarchy (Headline -> Visual -> Date/Venue -> CTA/QR).',
  'Posters test your eye for focal points! Design one high-impact A4 promotional poster (`2480×3508px` or A4 preset) that grabs attention from across a room and guides the viewer’s eye cleanly from the headline to the event details and CTA.',
  'Master focal-point hierarchy, safe print margins, high-contrast typography, and visual balance.',
  'Completed Project 03.',
  '{"overview":"A great poster answers 4 questions in 3 seconds: What is it? Why care? When & Where? What should I do next?","expected_output":"An A4 poster design with clear 3-level type hierarchy (Hero Headline, Subheading/Visual, Date/Time/Location + QR/CTA), generous safe margins, and high contrast.","learning_objectives":["Apply 3 clear levels of visual hierarchy (Primary, Secondary, Supporting details).","Keep at least 15–20% clean breathing room so the poster never feels cramped.","Include realistic details (Date, Time, Location/Link, Brand Logo)."],"prerequisites":["Canva / Figma / Illustrator (A4 size)."],"steps":[{"step":1,"title":"Set up an A4 Canvas with safe margins","description":"Leave at least 12–15mm (or ~100px) clear margin inside the edges so print trimming never cuts text."},{"step":2,"title":"Place 1 Hero Visual & Bold Headline","description":"Make one visual or headline the clear star of the poster (don’t let 5 graphics fight for attention!)."},{"step":3,"title":"Group Date, Time, Venue & Registration CTA cleanly","description":"Keep event details aligned in one clean info bar or card near the bottom with your brand logo and QR/URL."},{"step":4,"title":"Check contrast & squint test","description":"Zoom out to 25% — can you immediately read the headline and spot the CTA? Fix any low-contrast text over busy photos."},{"step":5,"title":"Share public poster link / PDF","description":"Submit your public Canva/Figma/Google Drive link."}],"recommended_resources":[{"title":"Canva Poster Principles Guide","url":"https://www.canva.com/learn/poster-design/"}],"common_mistakes":["Putting light text directly over a bright/busy photo without a dark gradient overlay."],"submission_checklist":["A4 poster with clear headline, hero visual, date/venue, CTA, and logo.","High text contrast and clean safe margins."]}'::jsonb,
  '["Canva / Figma / Photoshop","Print & Poster Design"]'::jsonb,
  '["Public link to A4 Launch/Event Poster"]'::jsonb,
  '[{"criterion":"Focal Point & Hierarchy","description":"Viewer immediately sees title, visual, and key info in order.","weight":40},{"criterion":"Typography & Contrast","description":"Text is crisp and readable over backgrounds.","weight":35},{"criterion":"Print Readiness","description":"Safe margins and aligned info block.","weight":25}]'::jsonb,
  '["canva_url","figma_url","drive_url","text"]'::jsonb,
  'Intermediate',
  4,
  15
);

select upsert_detailed_domain_task(
  'graphic-designing',
  5,
  'Project 05 (Capstone): Complete Brand Kit & Mockup Portfolio Deck',
  'complete-brand-kit-mockup-portfolio-deck',
  'Compile your Moodboard, Logo Rules, Color/Font Specs, Social Carousel, Poster, and 2 realistic Mockups into a polished 5-page Brand Kit PDF/Deck.',
  'This is how professional brand designers hand off work to clients and show it on Behance/LinkedIn! Combine all your work into one clean 5-page Brand Guidelines & Mockup presentation, adding 2 realistic mockups (like a tote bag, coffee cup, laptop screen, or phone frame using Canva/Figma Smart Mockups).',
  'Package a complete visual identity system into a client-ready Brand Book with realistic mockups.',
  'Completed Projects 01–04.',
  '{"overview":"Seeing your logo and poster placed on real-world objects (phones, bags, packaging, or t-shirts) makes your portfolio look 10x more professional.","expected_output":"A 5–6 page Brand Book presentation (Canva/Figma/Drive PDF link): Cover -> Brand Story & Colors/Fonts -> Logo Variations & Do/Don’t Rules -> Social & Poster Showcase -> 2 Real-World Mockups.","learning_objectives":["Write simple Logo Do & Don’t usage rules (e.g., never stretch or recolor).","Present designs cleanly inside realistic product/device mockups.","Create a cohesive, portfolio-ready multi-page deck."],"prerequisites":["Canva Mockups / Figma Mockup plugins."],"steps":[{"step":1,"title":"Create a 5-page Presentation Deck (`1920×1080`)","description":"Page 1: Brand Cover. Page 2: Colors (HEX/RGB) & Fonts. Page 3: Logo Variations + 2 Do/Don’t examples. Page 4: Carousel + Poster showcase. Page 5: 2 Realistic Mockups."},{"step":2,"title":"Add 2 realistic Mockups","description":"Place your logo/poster onto 2 realistic mockups (phone screen, packaging box, t-shirt, or tote bag) using Canva Mockups or a free Figma mockup plugin."},{"step":3,"title":"Add Logo Do & Don’t examples","description":"Show 2 clear Don’ts (e.g. don’t stretch, don’t place dark logo on dark background)."},{"step":4,"title":"Review consistent page footers & typography","description":"Ensure every slide uses matching margins, page numbers, and clean alignment."},{"step":5,"title":"Share public Deck / PDF link","description":"Test opening the link in an incognito window and submit."}],"recommended_resources":[{"title":"Canva Smartmockups Guide","url":"https://www.canva.com/mockups/"}],"common_mistakes":["Submitting raw unorganized files instead of a clean page-by-page Brand Deck."],"submission_checklist":["5+ slide `1920×1080` Brand Kit Deck.","Includes Colors, Fonts, Logo Variations + Do/Don’ts, Campaign work, and 2 Mockups.","Link opens publicly without login."]}'::jsonb,
  '["Canva / Figma","Brand Guidelines","Mockups","PDF Deck"]'::jsonb,
  '["Public link to 5-page Brand Kit & Mockup Deck (PDF/Canva/Figma)"]'::jsonb,
  '[{"criterion":"Completeness & Structure","description":"Includes story, colors, typography, logos, campaign pieces, and mockups.","weight":35},{"criterion":"Mockup Realism & Polish","description":"Designs fit mockups naturally with clean lighting/proportions.","weight":35},{"criterion":"Deck Design Quality","description":"Consistent, portfolio-ready presentation.","weight":30}]'::jsonb,
  '["canva_url","figma_url","drive_url","text"]'::jsonb,
  'Advanced',
  6,
  20
);

select upsert_detailed_domain(
  'mobile-app-development',
  'Mobile App Development',
  'Build real cross-platform apps with Flutter or React Native: Digital Visiting Card, Multi-Screen Habit UI, Interactive Quiz/Counter, Live Quotes/Recipe API, and Offline Notes.',
  'Build real Android & iOS mobile apps step-by-step using Flutter or React Native (Expo)! Start with a 2-hour Profile Card screen, add multi-screen navigation, manage interactive state, fetch live data from a free API, and save offline notes directly on the phone.',
  'Intermediate',
  6,
  'smartphone',
  'teal',
  12,
  array['Flutter / React Native UI','Navigation & State Management','REST APIs & Offline Storage']::text[]
);

select upsert_detailed_domain_task(
  'mobile-app-development',
  1,
  'Project 01: Digital Visiting Card / Profile Screen (Quick Win)',
  'digital-visiting-card-profile-screen',
  'Build your first clean mobile screen in Flutter or React Native (Expo) showing your avatar, name, role, bio, skill chips, and interactive contact buttons.',
  'Get your first mobile UI running on your own phone or browser preview in under 2 hours! Use Flutter (`dartpad.dev` / emulator) or React Native (`Expo Go` / Snack) to build a polished Developer Profile Card with clean spacing, rounded cards, icons, and a "Say Hi" alert/toast.',
  'Master core mobile layout widgets (`Column`/`Row` or `View`/`Text`), safe areas (`SafeArea`), padding, and button tap feedback.',
  'Flutter SDK (or DartPad.dev) OR React Native Expo (expo.dev / snack.expo.dev).',
  '{"overview":"Using Expo Snack (`snack.expo.dev`) or Flutter (`dartpad.dev`), you can even preview and share your mobile screen directly in a browser without heavy Android Studio setup!","expected_output":"A clean mobile profile screen inside `SafeArea`, displaying circular avatar, name, skill badges, contact rows (Email/GitHub), and a tappable CTA button showing a confirmation dialog/snackbar.","learning_objectives":["Use `SafeArea` so content never hides under the phone notch or status bar.","Align cards cleanly with `Row`, `Column`, `Spacer`, and rounded borders.","Handle tap events with a clean alert or snackbar."],"prerequisites":["Flutter or React Native (Expo Go app on your phone makes testing super fun!)."],"steps":[{"step":1,"title":"Create starter project (Flutter or Expo)","description":"Run `npx create-expo-app profile-card` (or `flutter create profile_card`, or start on `snack.expo.dev`)."},{"step":2,"title":"Wrap screen in `SafeArea` + ScrollView","description":"Ensure content scrolls smoothly on smaller phones without \"RenderFlex overflow\" errors."},{"step":3,"title":"Build Avatar, Bio & Skill Chips","description":"Add a circular profile image, bold name, muted subtitle, and wrapped skill pill badges."},{"step":4,"title":"Add Contact Info Card & Tappable Button","description":"Add Email/Phone/GitHub rows with icons and a button that shows an `Alert` or `SnackBar` on tap."},{"step":5,"title":"Screenshot on phone/emulator & push to GitHub","description":"Add a phone screenshot to `README.md` and submit GitHub (or Expo Snack) link."}],"recommended_resources":[{"title":"Expo React Native Tutorial","url":"https://docs.expo.dev/tutorial/introduction/"},{"title":"Flutter Layout Basics","url":"https://docs.flutter.dev/ui/layout"}],"common_mistakes":["Forgetting `SafeArea` or `ScrollView`, causing text to clip under the top notch or overflow on small screens."],"submission_checklist":["Uses `SafeArea` and scrollable layout.","Button tap triggers clear visual feedback.","GitHub repo / Expo Snack includes a phone/simulator screenshot."]}'::jsonb,
  '["Flutter / React Native (Expo)","GitHub"]'::jsonb,
  '["GitHub repo (or Expo Snack link)","Mobile screenshot in `README.md`"]'::jsonb,
  '[{"criterion":"Mobile Layout & Polish","description":"Clean `SafeArea`, spacing, typography, and zero overflow.","weight":45},{"criterion":"Interactivity","description":"Buttons respond cleanly on tap.","weight":30},{"criterion":"Documentation","description":"Includes screenshot & run instructions.","weight":25}]'::jsonb,
  '["github_url","live_url","text"]'::jsonb,
  'Beginner',
  2,
  3
);

select upsert_detailed_domain_task(
  'mobile-app-development',
  2,
  'Project 02: Multi-Screen Habit Tracker UI & Navigation',
  'multi-screen-habit-tracker-navigation',
  'Build a 3-tab mobile Habit Tracker (Today, Add Habit, Progress) with smooth tab/stack navigation and clean progress cards.',
  'Real mobile apps have multiple screens! Build a 3-screen Habit or Water Tracker using Bottom Tabs + Stack navigation (Expo Router / React Navigation or Flutter `Navigator` / `BottomNavigationBar`) and pass data smoothly between screens.',
  'Implement mobile Bottom Tab + Detail Screen navigation and pass route parameters cleanly.',
  'Completed Project 01.',
  '{"overview":"Navigation feels very different on mobile than on the web — bottom tabs keep primary views one thumb-tap away.","expected_output":"A 3-tab app (`Today`, `Explore/Add`, `Stats`) plus a Habit Detail screen when tapping any card, with clean Back navigation.","learning_objectives":["Configure Bottom Tab Navigation with clean icons and active highlight.","Push a Detail Screen (`Navigator.push` or Expo Router `/habit/[id]`) with parameters.","Keep consistent header and card styling across all screens."],"prerequisites":["Expo Router / React Navigation OR Flutter Material 3."],"steps":[{"step":1,"title":"Set up Bottom Tab Navigation","description":"Create 3 tabs: `Today` (habit checklist), `Add` (new habit form), and `Progress` (weekly summary)."},{"step":2,"title":"Build Habit Cards with Progress Bars","description":"Show habit name, streak count (`5 days`), and a clean horizontal progress indicator."},{"step":3,"title":"Add a Habit Detail screen","description":"Tapping any habit card navigates to a Detail screen showing that habit’s title, goal, and a Back button."},{"step":4,"title":"Keep consistent theme colors","description":"Define central theme colors (`primary`, `surface`, `text`) instead of repeating hex codes in every screen."},{"step":5,"title":"Push to GitHub with screenshots of all screens","description":"Include 3–4 screen screenshots in `README.md`."}],"recommended_resources":[{"title":"Expo Router Docs","url":"https://docs.expo.dev/router/introduction/"},{"title":"Flutter Navigation Cookbook","url":"https://docs.flutter.dev/cookbook/navigation/navigation-basics"}],"common_mistakes":["Duplicating navigation bars manually on every screen instead of using the router/tab shell."],"submission_checklist":["3 bottom tabs + 1 detail screen navigate smoothly.","Passes habit data cleanly to the detail screen.","Screenshots of all screens included in README."]}'::jsonb,
  '["Flutter / React Native (Expo)","Mobile Navigation","GitHub"]'::jsonb,
  '["Multi-screen mobile app repo","Screenshots of all tabs & detail screen in README"]'::jsonb,
  '[{"criterion":"Navigation Architecture","description":"Clean tabs + stack detail routing with parameters.","weight":40},{"criterion":"UI Consistency","description":"Cohesive theme, cards, and progress indicators.","weight":35},{"criterion":"Documentation","description":"Multi-screen screenshots in README.","weight":25}]'::jsonb,
  '["github_url","live_url","text"]'::jsonb,
  'Beginner',
  4,
  7
);

select upsert_detailed_domain_task(
  'mobile-app-development',
  3,
  'Project 03: Interactive Quiz / Habit State App',
  'interactive-quiz-habit-state-app',
  'Make your mobile app interactive with clean state management: toggle habits or take a timed 5-question quiz with live score, streaks, and reset.',
  'Connect user taps to live state updates! Either upgrade your Habit Tracker so tapping habits updates your daily completion % and streak counter live — OR build an interactive 5-question Quiz App with progress bar, instant Right/Wrong feedback, and Final Score screen.',
  'Manage shared reactive mobile state cleanly (`useState`/Context/Zustand in RN or `Provider`/`Riverpod`/`ChangeNotifier` in Flutter).',
  'Completed Project 02.',
  '{"overview":"State management makes sure that updating an item on Screen A immediately updates the summary counter on Screen B!","expected_output":"Tapping \"Complete\" or answering quiz questions updates progress bars and score counters instantly across screens without glitches.","learning_objectives":["Lift state cleanly into a shared store (`Context`/`Zustand` or `Provider`/`Riverpod`).","Show instant visual feedback on tap (checkmark animation/color change).","Handle empty states and reset/retry flows cleanly."],"prerequisites":["React Context / Zustand OR Flutter Provider / Riverpod."],"steps":[{"step":1,"title":"Create a shared State Store","description":"Separate state logic from UI widgets (e.g., `HabitProvider` / `useHabitStore` with `addHabit`, `toggleToday`, `deleteHabit`)."},{"step":2,"title":"Connect `Today` & `Progress` screens to the same store","description":"When a user adds or checks off a habit on one tab, verify the `Progress` tab percentage updates automatically."},{"step":3,"title":"Add form validation on Add screen","description":"Show a clear inline error if the user tries submitting an empty habit title."},{"step":4,"title":"Write 2–3 state unit tests (optional bonus) & test flows","description":"Test adding, toggling, completing 100%, and deleting items."},{"step":5,"title":"Push to GitHub with before/after screenshots","description":"Update `README.md` showing live score/progress updates."}],"recommended_resources":[{"title":"Flutter State Management Intro","url":"https://docs.flutter.dev/data-and-backend/state-mgmt/intro"}],"common_mistakes":["Mutating state objects directly so the mobile screen fails to re-render."],"submission_checklist":["Shared state updates reflect immediately across screens.","Form validation & empty state handled nicely.","README shows interactive screenshots."]}'::jsonb,
  '["Flutter / React Native","Provider / Zustand / Context","GitHub"]'::jsonb,
  '["State-managed mobile app repo","Screenshots showing live state updates in README"]'::jsonb,
  '[{"criterion":"State Architecture","description":"Clean separation of state store from UI components.","weight":40},{"criterion":"Interactivity & Feedback","description":"Live counters, validation, and empty states work cleanly.","weight":35},{"criterion":"Documentation","description":"Clear README with screenshots.","weight":25}]'::jsonb,
  '["github_url","live_url","text"]'::jsonb,
  'Intermediate',
  5,
  12
);

select upsert_detailed_domain_task(
  'mobile-app-development',
  4,
  'Project 04: Live Quotes / Recipe Explorer (REST API + Pull-to-Refresh)',
  'live-quotes-recipe-explorer-rest-api',
  'Fetch real data from a free public API (`DummyJSON Recipes` or `Open-Meteo` / `Quotes`) with loading spinners, search filter, pull-to-refresh, and Retry on error.',
  'Almost every mobile app loads live data over the internet! Connect your mobile app to a free public REST API (such as DummyJSON Recipes/Products or Open-Meteo), render a smooth scrolling list (`FlatList` / `ListView.builder`), add pull-to-refresh, and show a friendly Retry button if offline.',
  'Fetch async JSON APIs on mobile with smooth list performance, loading skeletons, pull-to-refresh, and network error recovery.',
  'Completed Project 03.',
  '{"overview":"Mobile users often ride elevators or lose signal. Handling Loading, Empty, and Retry Error states gracefully makes an app feel truly native.","expected_output":"A scrolling Recipe/Product/News feed app loading live items, supporting search + detail screen + pull-to-refresh + clean offline retry screen.","learning_objectives":["Use `FlatList` (React Native) or `ListView.builder` (Flutter) for smooth scrolling.","Implement Pull-to-Refresh (`RefreshControl` / `RefreshIndicator`).","Show clear Loading spinner and Error + Retry button when offline."],"prerequisites":["Free public API (e.g., `https://dummyjson.com/recipes` — zero API key required!)."],"steps":[{"step":1,"title":"Create an `api.ts` / `api_service.dart` helper","description":"Fetch `https://dummyjson.com/recipes` (or `/products`) inside `try/catch` and parse typed items."},{"step":2,"title":"Render items with `FlatList` / `ListView.builder`","description":"Show recipe thumbnail, title, prep time, and rating in clean cards; tap any card to open a Recipe Detail screen."},{"step":3,"title":"Add Search bar & Pull-to-Refresh","description":"Filter items smoothly and let users pull down to re-fetch fresh data."},{"step":4,"title":"Test Offline / Error Retry state","description":"Turn off Wi-Fi/Airplane mode briefly to verify your app shows `\"Could not load recipes\"` + a working `\"Retry\"` button instead of a blank white screen!"},{"step":5,"title":"Push with feed, detail & error screenshots","description":"Document the API and screenshots in `README.md`."}],"recommended_resources":[{"title":"DummyJSON Free Public Recipes API","url":"https://dummyjson.com/docs/recipes"},{"title":"Flutter Fetch Data Cookbook","url":"https://docs.flutter.dev/cookbook/networking/fetch-data"}],"common_mistakes":["Using a plain `ScrollView` + `.map()` for 100 items instead of `FlatList` / `ListView.builder`.","Showing an infinite spinner when the internet is disconnected."],"submission_checklist":["Loads live API data into `FlatList` / `ListView.builder`.","Supports search, item detail screen, and pull-to-refresh.","Graceful error screen with working Retry button."]}'::jsonb,
  '["Flutter / React Native","REST API","DummyJSON","GitHub"]'::jsonb,
  '["Live API mobile app repository","Screenshots of Feed, Detail, and Offline Retry state"]'::jsonb,
  '[{"criterion":"API & List Performance","description":"Clean async fetch and `FlatList`/`ListView.builder`.","weight":40},{"criterion":"Loading & Error UX","description":"Pull-to-refresh, loading indicator, and offline Retry button.","weight":35},{"criterion":"UI & Docs","description":"Clean detail view and README screenshots.","weight":25}]'::jsonb,
  '["github_url","live_url","text"]'::jsonb,
  'Intermediate',
  6,
  18
);

select upsert_detailed_domain_task(
  'mobile-app-development',
  5,
  'Project 05 (Capstone): Offline-First Pocket Notes / Expense Mobile App',
  'offline-first-pocket-notes-expense-mobile-app',
  'Build a complete Offline-First mobile Notes or Expense app using SQLite / `AsyncStorage` / `SharedPreferences` so all user data persists locally on the device.',
  'Finish your Mobile App track by shipping a truly useful app you can keep on your own phone! Build a Pocket Notes or Expense Tracker app with categories, search, edit/delete, dark/light theme toggle, and full local device persistence (`SQLite`, `Hive`, or `AsyncStorage`/`SharedPreferences`).',
  'Build a complete offline-capable mobile application with local CRUD persistence, search, and polished UX.',
  'Completed Projects 01–04.',
  '{"overview":"Local storage means your app opens instantly even on an airplane or weak college Wi-Fi, with zero lost user data.","expected_output":"A complete mobile app where creating, editing, searching, and deleting notes/expenses persists after completely closing and reopening the app.","learning_objectives":["Read/write structured data locally (`expo-sqlite` / `AsyncStorage` or `sqflite` / `shared_preferences`).","Support Create, Read, Search/Filter, Edit, Delete cleanly.","Polish app icon, empty states, and confirmation dialog before deleting."],"prerequisites":["Expo SQLite / AsyncStorage OR Flutter `sqflite` / `shared_preferences`."],"steps":[{"step":1,"title":"Create local storage service (`storage.ts` / `db_helper.dart`)","description":"Implement `getAll()`, `insert()`, `update()`, and `remove()` cleanly against local device storage."},{"step":2,"title":"Build Main List + Search + Category Filter","description":"Show clean cards, category badges (`Work`, `Study`, `Personal`), and live keyword search."},{"step":3,"title":"Add Create/Edit Modal & Delete Confirmation","description":"Validate non-empty fields and ask `\"Delete this item?\"` before removing."},{"step":4,"title":"Verify cold-restart persistence","description":"Add 3 items, force-close Expo Go / emulator completely, reopen, and confirm all 3 items reload cleanly."},{"step":5,"title":"Polish README & share repo/demo","description":"Add feature list, local storage explanation, and 4 app screenshots (or short screen recording GIF) to `README.md`."}],"recommended_resources":[{"title":"Flutter Persist Data with SQLite","url":"https://docs.flutter.dev/cookbook/persistence/sqlite"},{"title":"Expo AsyncStorage & SQLite Docs","url":"https://docs.expo.dev/versions/latest/sdk/sqlite/"}],"common_mistakes":["Storing items only in React/Flutter memory so closing the app wipes everything."],"submission_checklist":["Full CRUD + search/filter works cleanly.","Data persists across full app close & reopen.","README includes screenshots/GIF and run guide."]}'::jsonb,
  '["Flutter / React Native","SQLite / AsyncStorage","GitHub"]'::jsonb,
  '["Complete offline-first mobile app repository","README with feature screenshots & setup instructions"]'::jsonb,
  '[{"criterion":"Local Persistence & CRUD","description":"Reliable create, edit, delete, and restart persistence.","weight":40},{"criterion":"UX & Polish","description":"Search, filters, delete confirmation, and empty states.","weight":35},{"criterion":"Code & Docs","description":"Clean storage abstraction and portfolio README.","weight":25}]'::jsonb,
  '["github_url","live_url","text"]'::jsonb,
  'Advanced',
  8,
  26
);

select upsert_detailed_domain(
  'deep-learning',
  'Deep Learning',
  'Build real neural networks in Google Colab: recognize handwritten digits, classify photos with CNNs, detect review sentiment, use Transfer Learning, and launch a live Gradio demo.',
  'Learn Deep Learning clearly without getting lost in heavy math. Across 5 guided Colab projects using PyTorch or TensorFlow/Keras, you will build digit recognizers, image classifiers, text sentiment models, transfer-learning detectors, and a shareable AI demo.',
  'Advanced',
  6,
  'cpu',
  'purple',
  13,
  array['PyTorch / Keras Fundamentals','CNNs & Transfer Learning','Transformers & Gradio Demos']::text[]
);

select upsert_detailed_domain_task(
  'deep-learning',
  1,
  'Project 01: Handwritten Digit Recognizer (First Neural Network — Quick Win)',
  'handwritten-digit-recognizer-first-neural-network',
  'Build your very first neural network in Google Colab to recognize handwritten digits (0–9) from the MNIST dataset and visualize its predictions.',
  'Demystify neural networks in 2 hours! Using free Google Colab GPU/CPU, you will load 28×28 pixel handwritten digits (`0–9`), build a simple 3-layer neural network, watch training loss drop epoch by epoch, and inspect real predicted digits.',
  'Understand layers, activation functions (`ReLU`, `Softmax`), epochs, loss, and accuracy in a working neural network.',
  'Free Google Colab account and basic Python.',
  '{"overview":"MNIST is the \"Hello World\" of Deep Learning. Seeing a neural network correctly read messy handwritten numbers in minutes makes deep learning click immediately.","expected_output":"A Colab notebook achieving >=95% test accuracy on MNIST digits, with a plot of Training vs Validation Loss and a 3×3 grid of test images showing Predicted vs Actual labels.","learning_objectives":["Normalize image pixel values from `0–255` down to `0–1`.","Build a 3-layer neural network (`Flatten -> Linear/Dense -> ReLU -> Output`).","Plot training vs validation curves to verify learning."],"prerequisites":["Google Colab with PyTorch or TensorFlow/Keras."],"steps":[{"step":1,"title":"Load the MNIST dataset","description":"Load MNIST using `torchvision.datasets.MNIST` or `tf.keras.datasets.mnist.load_data()` and display 6 sample digits with `plt.imshow`."},{"step":2,"title":"Normalize pixel values","description":"Divide pixel arrays by `255.0` so numbers sit between `0` and `1` (neural networks train much faster this way!)."},{"step":3,"title":"Define a simple 3-layer neural network","description":"Flatten the `28×28` image into `784` inputs, add one hidden layer of `128` neurons (`ReLU`), and an output layer of `10` classes."},{"step":4,"title":"Train for 5–10 epochs & plot curves","description":"Train using Adam optimizer and CrossEntropy loss, then plot Accuracy & Loss per epoch."},{"step":5,"title":"Display sample predictions & save","description":"Show 9 test images with `\"Pred: 7 | True: 7\"` titles and upload the notebook to GitHub."}],"recommended_resources":[{"title":"PyTorch Quickstart Tutorial","url":"https://pytorch.org/tutorials/beginner/basics/quickstart_tutorial.html"},{"title":"Keras MNIST Guide","url":"https://keras.io/examples/vision/mnist_convnet/"}],"common_mistakes":["Forgetting to normalize pixels (`0–255`), causing slow or unstable training.","Mismatching input shapes (`28×28` vs flattened `784`)."],"submission_checklist":["Test accuracy >= 95% clearly printed.","Loss/accuracy curve plot included.","Sample grid of predicted digit images shown."]}'::jsonb,
  '["Python","PyTorch / TensorFlow","Google Colab","Matplotlib","GitHub"]'::jsonb,
  '["Colab/GitHub notebook","Loss & accuracy curve screenshot","3×3 predicted digit grid screenshot"]'::jsonb,
  '[{"criterion":"Model Training","description":"Data normalized, model trains cleanly and reaches >=95% accuracy.","weight":40},{"criterion":"Visual Diagnostics","description":"Includes training curve + visual prediction grid.","weight":35},{"criterion":"Clarity","description":"Beginner-friendly notes explaining layers and epochs.","weight":25}]'::jsonb,
  '["github_url","colab_url","text"]'::jsonb,
  'Beginner',
  2,
  3
);

select upsert_detailed_domain_task(
  'deep-learning',
  2,
  'Project 02: Everyday Object / Fashion Image Classifier (CNN)',
  'everyday-object-fashion-image-classifier-cnn',
  'Upgrade from flat networks to a Convolutional Neural Network (CNN) to classify clothing items or CIFAR-10 photos (cars, planes, cats, dogs).',
  'Flat neural networks lose 2D image shapes. Here you will build a Convolutional Neural Network (CNN) using `Conv2D`, `MaxPooling`, and `Dropout` on CIFAR-10 or Fashion-MNIST, and compare how much better CNNs see edges and textures!',
  'Build a multi-layer CNN, add Dropout to reduce overfitting, and inspect which classes get confused.',
  'Completed Project 01 (Turn on free T4 GPU in Colab: Runtime -> Change runtime type -> T4 GPU).',
  '{"overview":"CNNs scan small patches across an image to spot shapes regardless of position. You will build a compact CNN, compare Train vs Val accuracy, and inspect misclassified images.","expected_output":"A Colab notebook with CNN architecture summary, Train/Val accuracy curves, Confusion Matrix across 10 classes, and 5 misclassified examples inspected.","learning_objectives":["Stack `Conv2D -> ReLU -> MaxPool` blocks cleanly.","Spot overfitting when Train accuracy climbs far above Validation accuracy, and reduce it with `Dropout` / data augmentation.","Inspect real misclassified images to understand why the model got confused."],"prerequisites":["Google Colab with free GPU enabled."],"steps":[{"step":1,"title":"Enable Colab GPU and load CIFAR-10 or Fashion-MNIST","description":"Verify `torch.cuda.is_available()` (or TF GPU), load CIFAR-10 (`10` everyday classes), and visualize 10 labeled samples."},{"step":2,"title":"Add light Data Augmentation","description":"Apply random horizontal flips (`RandomHorizontalFlip`) on training images so the model generalizes better."},{"step":3,"title":"Build a 2–3 block CNN","description":"Create 2–3 Conv + ReLU + MaxPool blocks followed by `Dropout(0.3)` and a final 10-class linear layer."},{"step":4,"title":"Train and compare Train vs Val curves","description":"Train for 10–15 epochs, plot loss/accuracy curves, and print test accuracy."},{"step":5,"title":"Inspect 5 mistakes & document","description":"Display 5 test images the CNN predicted wrong (e.g. cat mistaken for dog) and note what happened in your README."}],"recommended_resources":[{"title":"PyTorch CIFAR-10 Classifier Tutorial","url":"https://pytorch.org/tutorials/beginner/blitz/cifar10_tutorial.html"}],"common_mistakes":["Applying random augmentation to the validation/test set too (only augment training data!).","Training on CPU for 20 epochs instead of switching Colab to free T4 GPU."],"submission_checklist":["CNN trains with GPU and logs train vs validation metrics.","Uses Dropout or augmentation.","Shows confusion matrix + 5 inspected mistakes."]}'::jsonb,
  '["Python","PyTorch / Keras","CNN","Google Colab GPU","GitHub"]'::jsonb,
  '["CNN notebook (`.ipynb`)","Train/Val curve + Confusion Matrix screenshots","Error analysis of 5 misclassified samples"]'::jsonb,
  '[{"criterion":"CNN Architecture","description":"Correct Conv/Pool/Dropout setup and augmentation.","weight":35},{"criterion":"Evaluation","description":"Tracks train vs val curves and confusion matrix.","weight":35},{"criterion":"Error Analysis","description":"Inspects wrong predictions thoughtfully.","weight":30}]'::jsonb,
  '["github_url","colab_url","text"]'::jsonb,
  'Beginner',
  4,
  7
);

select upsert_detailed_domain_task(
  'deep-learning',
  3,
  'Project 03: Movie Review Sentiment Neural Net (Text Sequence Model)',
  'movie-review-sentiment-sequence-model',
  'Build a neural network with word embeddings + LSTM/GRU (or 1D CNN) that reads a movie review and tells if the viewer loved or hated it.',
  'Images aren’t the only thing Deep Learning handles — text sequences matter too! Using the IMDB movie review dataset, you will turn words into numeric token sequences, pad them to equal length, and train an Embedding + LSTM/GRU model.',
  'Understand tokenization, sequence padding, `Embedding` layers, and sequence models (`LSTM` / `GRU`).',
  'Completed Project 02.',
  '{"overview":"Word order matters: *\"not good\"* means the opposite of *\"good\"*. An Embedding + LSTM/GRU layer learns context across words in a sentence.","expected_output":"A Colab notebook reaching >=82% accuracy on IMDB sentiment, plus a custom test cell where typing 4 of your own movie reviews outputs `\"Positive (94%)\"` or `\"Negative (89%)\"`.","learning_objectives":["Tokenize sentences into word IDs and pad/truncate sequences to a fixed max length (e.g., 200 words).","Use an `Embedding` layer + `LSTM`/`GRU` for sequence classification.","Predict sentiment on brand-new English sentences."],"prerequisites":["Google Colab GPU + Keras/PyTorch."],"steps":[{"step":1,"title":"Load the IMDB dataset","description":"Load IMDB reviews (`num_words=10000`) in Keras or Hugging Face `datasets` (`imdb`) and print 2 decoded sample reviews with labels (`0=Negative, 1=Positive`)."},{"step":2,"title":"Pad sequences to fixed length","description":"Pad/truncate reviews to `maxlen=200` so every batch has an identical shape."},{"step":3,"title":"Build Embedding + Bi-LSTM/GRU model","description":"Create `Embedding(10000, 64) -> Bidirectional(LSTM(64)) / GRU -> Dropout(0.3) -> Dense(1, sigmoid)`."},{"step":4,"title":"Train and evaluate","description":"Train for 5 epochs with binary cross-entropy loss, plot train/val accuracy, and report test accuracy."},{"step":5,"title":"Test with your own custom reviews","description":"Write a helper function `analyze_review(text)` and test 4 custom reviews (including a sarcastic or mixed review!)."}],"recommended_resources":[{"title":"TensorFlow Text Classification Tutorial","url":"https://www.tensorflow.org/text/tutorials/text_classification_rnn"}],"common_mistakes":["Leaving out padding, causing batch tensor shape errors.","Forgetting to map unseen words to an `<UNK>` token when testing custom reviews."],"submission_checklist":["Tokenization and padding work cleanly.","Test accuracy >= 82% on held-out reviews.","Includes 4 custom review predictions with confidence scores."]}'::jsonb,
  '["Python","PyTorch / TensorFlow","LSTM / GRU","Google Colab","GitHub"]'::jsonb,
  '["Sentiment sequence model notebook","Train/Val accuracy curves","Custom review test outputs"]'::jsonb,
  '[{"criterion":"Text Preprocessing","description":"Clean tokenization, vocabulary cap, and sequence padding.","weight":30},{"criterion":"Model & Training","description":"Embedding + LSTM/GRU trains stably without NaN losses.","weight":40},{"criterion":"Live Inference","description":"Custom reviews produce accurate sentiment predictions.","weight":30}]'::jsonb,
  '["github_url","colab_url","text"]'::jsonb,
  'Intermediate',
  6,
  12
);

select upsert_detailed_domain_task(
  'deep-learning',
  4,
  'Project 04: Smart Image Classifier with Transfer Learning (ResNet / MobileNet)',
  'smart-image-classifier-transfer-learning',
  'Reuse a pre-trained world-class vision model (`ResNet18` / `MobileNetV2`) to classify custom photos (like plant leaves, snacks, or sports) with high accuracy in minutes.',
  'You don’t need 1 million photos to train a great AI! In real companies, engineers use **Transfer Learning**: taking a model already trained on ImageNet and fine-tuning just the final layer on a small custom dataset.',
  'Fine-tune a pre-trained vision backbone (`ResNet` or `MobileNet`) on a small multi-class image dataset and save the weights.',
  'Completed Project 02.',
  '{"overview":"By freezing a pre-trained vision backbone and training only a new classification head, you can reach 90%+ accuracy on small datasets in just 3–5 minutes on Colab GPU.","expected_output":"A Colab notebook comparing a scratch CNN vs Transfer Learning on a small dataset (e.g., Oxford Flowers, Rock-Paper-Scissors, or Plant Village subset), with saved weights.","learning_objectives":["Load a pre-trained `ResNet18` or `MobileNetV2` with ImageNet weights.","Freeze backbone weights and replace the final classification head for your number of classes.","Match the exact preprocessing normalization expected by ImageNet models."],"prerequisites":["Google Colab GPU + PyTorch (`torchvision`) or TensorFlow Hub/Keras Applications."],"steps":[{"step":1,"title":"Pick a fun 3–5 class image dataset","description":"Use `tfds` / `torchvision` / Kaggle (e.g., Rock-Paper-Scissors, Cats vs Dogs, or 5 Flower Types) with clean train/val folders."},{"step":2,"title":"Apply ImageNet resizing & normalization","description":"Resize images to `224×224` and apply the standard ImageNet mean/std transforms."},{"step":3,"title":"Load `MobileNetV2` or `ResNet18` and freeze layers","description":"Set `param.requires_grad = False` (or `base_model.trainable = False`) and attach a new output head matching your class count."},{"step":4,"title":"Train for 5–8 epochs","description":"Train only the new head first, record accuracy, and optionally unfreeze the last block with a tiny learning rate (`1e-4`) for extra accuracy."},{"step":5,"title":"Save model weights & test 3 real photos","description":"Save the weights (`.pth` / `.keras`) and run inference on 3 fresh photos from the web/phone."}],"recommended_resources":[{"title":"PyTorch Transfer Learning Tutorial","url":"https://pytorch.org/tutorials/beginner/transfer_learning_tutorial.html"},{"title":"Keras Transfer Learning Guide","url":"https://keras.io/guides/transfer_learning/"}],"common_mistakes":["Using a huge learning rate (`1e-2`) when fine-tuning, which destroys the pre-trained weights.","Forgetting `224×224` resize and ImageNet normalization."],"submission_checklist":["Pre-trained backbone loaded and frozen properly.","Validation accuracy and confusion matrix documented.","Tests 3 new sample images and saves model file."]}'::jsonb,
  '["Python","PyTorch / Keras","ResNet / MobileNet","Colab GPU","GitHub"]'::jsonb,
  '["Transfer Learning notebook (`.ipynb`)","Before/after accuracy notes + confusion matrix","Saved model weights file (or download link)"]'::jsonb,
  '[{"criterion":"Transfer Learning Setup","description":"Correct backbone freezing, input transforms, and custom head.","weight":35},{"criterion":"Accuracy & Metrics","description":"Strong validation performance and clear confusion matrix.","weight":35},{"criterion":"Real Image Testing","description":"Shows predictions on unseen sample photos.","weight":30}]'::jsonb,
  '["github_url","colab_url","text"]'::jsonb,
  'Intermediate',
  7,
  18
);

select upsert_detailed_domain_task(
  'deep-learning',
  5,
  'Project 05 (Capstone): Shareable Transformer / Vision App on Hugging Face Spaces',
  'shareable-transformer-vision-app-huggingface',
  'Wrap your Deep Learning model (or a fine-tuned Hugging Face Transformer) into an interactive Gradio web demo anyone can test with 1 click.',
  'Turn your deep learning skills into a live, interactive demo! Using Hugging Face `transformers` + `gradio` (just ~30 lines of UI code), deploy either your Project 04 image classifier OR a fine-tuned DistilBERT text classifier to Hugging Face Spaces with a public URL.',
  'Package a deep learning model into an interactive Gradio UI and deploy it live on Hugging Face Spaces.',
  'Completed Projects 01–04 and a free Hugging Face account (huggingface.co).',
  '{"overview":"Recruiters and non-technical users can’t run PyTorch notebooks—but they WILL click a live Gradio Space! You will create `app.py` with `gradio` and host your model live for free.","expected_output":"A live Hugging Face Space URL (e.g. `https://huggingface.co/spaces/yourname/...`) where uploading a photo or typing a sentence immediately shows top-3 predicted labels with confidence bars.","learning_objectives":["Build an interactive upload/text UI using `gradio` (`gr.Interface`).","Include clickable example inputs (`examples=[...]`) so visitors test immediately.","Host a live ML/DL demo on Hugging Face Spaces."],"prerequisites":["Free Hugging Face account + `gradio` (`pip install gradio`)."],"steps":[{"step":1,"title":"Choose your model to showcase","description":"Use either your saved Project 04 image classifier OR fine-tune/wrap a compact Hugging Face Transformer (like DistilBERT for emotion/news classification)."},{"step":2,"title":"Write a clean `predict()` function","description":"Take an image or text input, run preprocessing + `model` inside `torch.no_grad()`, and return a dictionary `{label: probability}`."},{"step":3,"title":"Create the Gradio UI in `app.py`","description":"Wrap `predict` in `gr.Interface(fn=predict, inputs=..., outputs=gr.Label(num_top_classes=3), examples=...)` and test locally/in Colab first (`demo.launch(share=True)`)."},{"step":4,"title":"Deploy to Hugging Face Spaces","description":"Create a new Gradio Space on huggingface.co, upload `app.py`, `requirements.txt`, and your model/example files (or sync with GitHub)."},{"step":5,"title":"Polish README & submit live Space URL","description":"Verify the Space builds cleanly and responds to test inputs, then submit the live Space URL + GitHub repo."}],"recommended_resources":[{"title":"Gradio Quickstart","url":"https://www.gradio.app/guides/quickstart"},{"title":"Hugging Face Spaces Overview","url":"https://huggingface.co/docs/hub/spaces-overview"}],"common_mistakes":["Uploading a huge model file without Git LFS (or forgetting `requirements.txt`).","Leaving out clickable `examples=` so visitors don’t know what to upload/type."],"submission_checklist":["Live Hugging Face Space URL opens and runs predictions cleanly.","Includes 3+ clickable example inputs.","GitHub repo / Space README documents model accuracy and how it works."]}'::jsonb,
  '["Python","PyTorch / Transformers","Gradio","Hugging Face Spaces","GitHub"]'::jsonb,
  '["Live Hugging Face Spaces URL","GitHub repo (`app.py`, `requirements.txt`, training notebook)","README with screenshots and model details"]'::jsonb,
  '[{"criterion":"Live Demo Quality","description":"Hugging Face Space loads and predicts accurately.","weight":35},{"criterion":"Model Integration","description":"Clean inference pipeline with `no_grad()` and confidence scores.","weight":25},{"criterion":"UX & Examples","description":"Includes helpful title, description, and clickable examples.","weight":20},{"criterion":"Documentation","description":"Clear README linking training notebook and live demo.","weight":20}]'::jsonb,
  '["live_url","github_url","text"]'::jsonb,
  'Advanced',
  9,
  26
);

select upsert_detailed_domain(
  'backend-developer',
  'Backend Developer',
  'Design real server-side systems: build a clean JSON API, add Zod validation, connect PostgreSQL, implement JWT + Role-Based Auth, and add Redis caching & Rate Limiting.',
  'Master practical backend engineering with 5 progressive Node.js + Express/Fastify projects. Start with a clean Bookmark API in 2 hours, add PostgreSQL tables & queries, secure routes with JWT + roles, prevent spam with Redis caching/rate limiting, and build a GraphQL/tested service.',
  'Intermediate',
  4,
  'code',
  'blue',
  14,
  array['Node.js & REST/GraphQL APIs','PostgreSQL & Auth Security','Redis Caching & Rate Limiting']::text[]
);

select upsert_detailed_domain_task(
  'backend-developer',
  1,
  'Project 01: Bookmark Manager REST API (Quick Win)',
  'bookmark-manager-rest-api',
  'Build a clean Node.js + Express JSON API to save, search, edit, and delete favorite web bookmarks with standardized error responses.',
  'Get a clean backend running in under 2 hours! You will design RESTful endpoints (`/health`, `/api/bookmarks`) with clean JSON formatting, search filtering (`?tag=ai`), and proper HTTP status codes (`200`, `201`, `400`, `404`).',
  'Structure an Express backend cleanly with controllers/routes, URL validation, and consistent JSON error envelopes.',
  'Node.js 18+, VS Code, and Postman or Thunder Client.',
  '{"overview":"Great backend engineers keep routes tidy, validate inputs early, and never return random HTML error pages from an API.","expected_output":"An Express API supporting `GET /health`, `GET /api/bookmarks?tag=...`, `POST /api/bookmarks`, `PATCH /api/bookmarks/:id`, and `DELETE /api/bookmarks/:id`.","learning_objectives":["Separate routes from controller logic cleanly.","Validate URLs and required strings before saving.","Return uniform `{ success, data, error }` JSON responses."],"prerequisites":["Node.js + `express`."],"steps":[{"step":1,"title":"Initialize Express project","description":"Run `npm init -y && npm install express` and organize `src/server.js` + `src/routes/bookmarks.js`."},{"step":2,"title":"Implement `/health` and `GET /api/bookmarks`","description":"Add an uptime `/health` route and list bookmarks with optional `?tag=` and `?q=` search filters."},{"step":3,"title":"Add `POST`, `PATCH`, `DELETE` with validation","description":"Validate `title` and `url` (must start with `http://` or `https://`), returning `400` on invalid input and `404` on unknown IDs."},{"step":4,"title":"Add central error middleware","description":"Create a 4-argument Express error handler so unexpected errors return clean `500` JSON."},{"step":5,"title":"Test & document in README","description":"Run `curl` or Thunder Client tests for every route and push with a clean endpoint table in `README.md`."}],"recommended_resources":[{"title":"Express Error Handling Docs","url":"https://expressjs.com/en/guide/error-handling.html"}],"common_mistakes":["Leaving unhandled `undefined` errors when `:id` is not found."],"submission_checklist":["All 5 routes + `/health` work cleanly.","Invalid URLs return `400` and missing IDs return `404`.","README lists all routes with sample JSON requests/responses."]}'::jsonb,
  '["Node.js","Express.js","Thunder Client / Postman","GitHub"]'::jsonb,
  '["GitHub repo with clean Express routes","API documentation table in `README.md`","Test screenshots"]'::jsonb,
  '[{"criterion":"API Architecture","description":"Clean routing, HTTP methods, and status codes.","weight":40},{"criterion":"Input Validation","description":"Rejects malformed URLs/fields gracefully.","weight":35},{"criterion":"Documentation","description":"Clear README with sample requests.","weight":25}]'::jsonb,
  '["github_url","text"]'::jsonb,
  'Beginner',
  2,
  3
);

select upsert_detailed_domain_task(
  'backend-developer',
  2,
  'Project 02: PostgreSQL Data Layer & Pagination',
  'postgresql-data-layer-pagination',
  'Connect your backend to a real PostgreSQL database (Supabase/Neon), create SQL tables with foreign keys, and add `?page=1&limit=10` pagination.',
  'In-memory arrays disappear on restart. Connect your Node.js API to a free PostgreSQL database (Supabase or Neon), design `users` and `bookmarks` tables with parameterized SQL queries (preventing SQL injection), and implement fast pagination.',
  'Model relational tables, run parameterized SQL queries (`$1, $2`), and build paginated list endpoints.',
  'Completed Project 01 and a free Neon (neon.tech) or Supabase Postgres database.',
  '{"overview":"Every production backend needs a solid SQL foundation. Using parameterized queries (`pg` or Prisma/Drizzle) keeps your app fast and safe from SQL injection.","expected_output":"PostgreSQL-backed API with a `schema.sql` file, parameterized queries, and `GET /api/bookmarks?page=1&limit=5` returning `{ data, page, totalPages, totalItems }`.","learning_objectives":["Write clean `CREATE TABLE` SQL with `PRIMARY KEY`, `FOREIGN KEY`, and indexes.","Use parameterized queries (`pool.query(sql, [val1, val2])`) — never string concatenation!","Implement `LIMIT` + `OFFSET` pagination."],"prerequisites":["Free Neon / Supabase PostgreSQL URL + `npm install pg dotenv`."],"steps":[{"step":1,"title":"Set up `schema.sql` and cloud Postgres","description":"Create `users` and `bookmarks` (`user_id` foreign key + index on `tag`) and run the SQL in Neon/Supabase SQL Editor."},{"step":2,"title":"Create `src/db.js` connection pool","description":"Connect using `new Pool({ connectionString: process.env.DATABASE_URL })` and verify connection on startup."},{"step":3,"title":"Replace in-memory array with SQL queries","description":"Rewrite Create, Read, Update, Delete using parameterized `$1, $2` queries (`RETURNING *`)."},{"step":4,"title":"Add `?page=&limit=` pagination","description":"Calculate `offset = (page - 1) * limit`, fetch rows + `COUNT(*)`, and return pagination metadata."},{"step":5,"title":"Verify restart persistence & push","description":"Restart the server, hit `GET /api/bookmarks`, confirm rows are still there, and push `schema.sql` + `.env.example` to GitHub."}],"recommended_resources":[{"title":"node-postgres (pg) Parameterized Queries","url":"https://node-postgres.com/features/queries"},{"title":"Neon Free Serverless Postgres","url":"https://neon.tech/"}],"common_mistakes":["Writing `` `SELECT * FROM bookmarks WHERE id = ${id}` `` instead of `$1` parameters (SQL injection risk!)."],"submission_checklist":["`schema.sql` committed to repo.","All SQL queries use `$1, $2` parameterization.","Pagination returns `data` + `totalItems`/`page` metadata."]}'::jsonb,
  '["Node.js","PostgreSQL","pg","SQL","GitHub"]'::jsonb,
  '["Postgres-backed Express repo + `schema.sql`","`.env.example` file","Pagination response screenshot in README"]'::jsonb,
  '[{"criterion":"Schema & SQL Safety","description":"Proper foreign keys, indexes, and parameterized queries.","weight":45},{"criterion":"Pagination & CRUD","description":"Pagination math and CRUD persistence work properly.","weight":35},{"criterion":"Documentation","description":"Includes `schema.sql` and `.env.example`.","weight":20}]'::jsonb,
  '["github_url","text"]'::jsonb,
  'Beginner',
  4,
  7
);

select upsert_detailed_domain_task(
  'backend-developer',
  3,
  'Project 03: Authentication & Role-Based Access Control (JWT + RBAC)',
  'authentication-role-based-access-control-jwt',
  'Add secure Register/Login with `bcryptjs` + JWT tokens, plus role permissions so regular users edit only their own items while admins can moderate.',
  'Security is non-negotiable in backend engineering. Implement full Signup, Login, `GET /api/auth/me`, token middleware, and role-based permissions (`user` vs `admin`) with clean `401` and `403` error codes.',
  'Implement secure password hashing, JWT authentication middleware, and ownership/role authorization checks.',
  'Completed Project 02.',
  '{"overview":"Learn the difference between Authentication (`401`: who are you?) and Authorization (`403`: are you allowed to do this?).","expected_output":"Auth routes (`/register`, `/login`, `/me`) + middleware protecting `/api/bookmarks` so only the creator or an `admin` can update/delete.","learning_objectives":["Hash passwords with `bcryptjs` and reject duplicate emails (`409 Conflict`).","Sign JWTs with expiry (`expiresIn: \"7d\"`) and verify Bearer headers.","Enforce `401 Unauthorized` vs `403 Forbidden` cleanly."],"prerequisites":["Install `bcryptjs` and `jsonwebtoken`."],"steps":[{"step":1,"title":"Add `role` column (`user` default) to `users`","description":"Ensure `users` has `id`, `name`, `email` (unique), `password_hash`, and `role`."},{"step":2,"title":"Build `/api/auth/register` & `/api/auth/login`","description":"Hash passwords, verify credentials, and return `{ token, user: { id, name, email, role } }` (never return `password_hash`)."},{"step":3,"title":"Write `requireAuth` and `requireRole(\"admin\")` middlewares","description":"Parse `Authorization: Bearer <token>`, attach `req.user`, return `401` on missing/expired token, and `403` if role lacks permission."},{"step":4,"title":"Enforce ownership on `PATCH` and `DELETE`","description":"Allow modifying a bookmark only if `bookmark.user_id === req.user.id || req.user.role === \"admin\"`."},{"step":5,"title":"Test security edge cases & push","description":"Verify User B cannot delete User A’s bookmark (`403`), and missing token returns `401`."}],"recommended_resources":[{"title":"OWASP Authentication Cheat Sheet","url":"https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html"}],"common_mistakes":["Returning `401` instead of `403` when a logged-in user tries to edit another user’s resource.","Logging or returning `password_hash` in API responses."],"submission_checklist":["Register, Login, and `/me` work cleanly.","401 (no/bad token) and 403 (not owner/admin) tested and verified.","README documents auth headers & test cases."]}'::jsonb,
  '["Node.js","PostgreSQL","JWT","bcryptjs","GitHub"]'::jsonb,
  '["Auth + RBAC backend repository","Screenshots proving 401 and 403 protection"]'::jsonb,
  '[{"criterion":"Password & JWT Security","description":"Clean hashing, expiry, and no leaked secrets/hashes.","weight":40},{"criterion":"RBAC & Ownership","description":"Properly separates 401 vs 403 and protects user data.","weight":40},{"criterion":"Documentation","description":"Clear curl/Postman examples.","weight":20}]'::jsonb,
  '["github_url","text"]'::jsonb,
  'Intermediate',
  6,
  12
);

select upsert_detailed_domain_task(
  'backend-developer',
  4,
  'Project 04: Speed & Protection — Redis Caching + Rate Limiting',
  'speed-protection-redis-caching-rate-limiting',
  'Make your API fast and abuse-proof by caching popular `GET` queries in Redis (with automatic cache clear on write) and adding a rate limiter.',
  'Real production APIs protect their databases from overload. Using free Upstash Redis (or local Redis), cache `GET /api/bookmarks` responses for 60 seconds, invalidate the cache automatically when someone creates/edits a bookmark, and block rapid spam with rate limiting.',
  'Implement cache-aside caching with TTL + invalidation and protect APIs against burst traffic.',
  'Completed Project 03 and a free Upstash Redis account (upstash.com).',
  '{"overview":"Database reads are slow compared to memory! Caching drops response times from ~80ms to ~5ms, while rate limiting blocks brute-force login attempts.","expected_output":"API returning `X-Cache: HIT` vs `X-Cache: MISS` headers and `429 Too Many Requests` when exceeding e.g. 10 requests/minute on `/login`.","learning_objectives":["Implement Cache-Aside (`check Redis -> fallback to Postgres -> save in Redis with TTL`).","Invalidate stale cache keys on `POST`/`PATCH`/`DELETE`.","Add per-IP rate limiting on `/api/auth/login` returning `429`."],"prerequisites":["Free Upstash Redis (`@upstash/redis`) or `ioredis` + `express-rate-limit`."],"steps":[{"step":1,"title":"Connect Upstash Redis","description":"Create a free Redis DB on upstash.com, put credentials in `.env`, and verify `redis.set`/`get` works."},{"step":2,"title":"Add caching to `GET /api/bookmarks`","description":"Check Redis first (`X-Cache: HIT`). On miss, query PostgreSQL, store JSON in Redis with `EX: 60`, and return `X-Cache: MISS`."},{"step":3,"title":"Invalidate cache on write","description":"Clear cached list keys whenever a bookmark is created, updated, or deleted so users never see stale data."},{"step":4,"title":"Add Rate Limiting to `/api/auth/login`","description":"Limit login attempts (e.g., max 10 requests per minute per IP) and return `429 Too Many Requests` with `Retry-After` header."},{"step":5,"title":"Measure before/after speed & push","description":"Show response times (`MISS` vs `HIT`) and a `429` test screenshot in your README."}],"recommended_resources":[{"title":"Upstash Redis Node Quickstart","url":"https://upstash.com/docs/redis/quickstarts/nodejs"}],"common_mistakes":["Caching `GET` results forever without clearing cache when `POST`/`DELETE` runs."],"submission_checklist":["`X-Cache: MISS` on first request and `X-Cache: HIT` on second.","Cache refreshes automatically after `POST`/`PATCH`/`DELETE`.","Rate limiter triggers `429` cleanly."]}'::jsonb,
  '["Node.js","Redis (Upstash)","PostgreSQL","Express.js","GitHub"]'::jsonb,
  '["Updated backend repo with Redis caching & rate limiting","Response-time & `429` test screenshots in README"]'::jsonb,
  '[{"criterion":"Cache-Aside & Invalidation","description":"Accurate hit/miss behavior and clean invalidation on writes.","weight":45},{"criterion":"Rate Limiting","description":"Protects auth routes with `429` responses.","weight":30},{"criterion":"Benchmarks & Docs","description":"Shows latency improvement in README.","weight":25}]'::jsonb,
  '["github_url","text"]'::jsonb,
  'Intermediate',
  6,
  18
);

select upsert_detailed_domain_task(
  'backend-developer',
  5,
  'Project 05 (Capstone): Tested & Deployed API Service with Swagger Docs',
  'tested-deployed-api-service-swagger-docs',
  'Add interactive Swagger/OpenAPI docs, automated API integration tests (`vitest`/`node:test`), and deploy your complete Backend API live.',
  'Wrap up your Backend Developer track by turning your service into a polished, documented, live API! Add Swagger UI (`/api-docs`), write automated tests covering Auth + CRUD + Rate Limiting, and deploy your backend live on Render or Railway.',
  'Ship a tested, self-documented, live production REST API with automated verification.',
  'Completed Projects 01–04.',
  '{"overview":"Live Swagger `/api-docs` + passing automated tests + a live URL lets recruiters and frontend teammates test your backend in seconds.","expected_output":"A live backend URL with working `/health`, `/api-docs` Swagger UI, and a GitHub repo whose test suite passes cleanly.","learning_objectives":["Document endpoints interactively with OpenAPI/Swagger (`swagger-ui-express`).","Write automated integration tests with `supertest` + `vitest` / `node:test`.","Deploy a Node.js + Postgres + Redis backend safely using environment variables."],"prerequisites":["Free Render / Railway account + `swagger-ui-express` + `supertest`."],"steps":[{"step":1,"title":"Add Swagger UI at `/api-docs`","description":"Document your Auth and Bookmark routes in an OpenAPI JSON/YAML spec and mount `swagger-ui-express` at `/api-docs`."},{"step":2,"title":"Write 5+ automated tests","description":"Test health check, register/login, unauthenticated `401`, create+list bookmark, and forbidden `403` deletion."},{"step":3,"title":"Run tests locally (`npm test`)","description":"Ensure `npm test` exits with code 0 and all assertions pass."},{"step":4,"title":"Deploy live on Render / Railway","description":"Set `DATABASE_URL`, `REDIS_URL`, `JWT_SECRET` in Render dashboard and verify `https://your-app.onrender.com/api-docs` loads cleanly."},{"step":5,"title":"Update README & submit","description":"Add live `/api-docs` URL, test output screenshot, and architecture diagram to `README.md`."}],"recommended_resources":[{"title":"Render Node/Express Deployment","url":"https://render.com/docs/deploy-node-express-app"}],"common_mistakes":["Hardcoding `app.listen(3000)` instead of `process.env.PORT || 3000` (required by Render/Railway!)."],"submission_checklist":["Live URL `/health` and `/api-docs` respond cleanly.","`npm test` passes all automated tests.","README links live docs and GitHub repo."]}'::jsonb,
  '["Node.js","Swagger / OpenAPI","Supertest","PostgreSQL","Redis","Render"]'::jsonb,
  '["Live deployed API URL (`/api-docs`)","GitHub repo with passing `npm test` suite","Complete Backend README with architecture overview"]'::jsonb,
  '[{"criterion":"Live Deployment & Swagger","description":"Live API and interactive `/api-docs` work smoothly.","weight":35},{"criterion":"Automated Tests","description":"Covers auth, CRUD, and security assertions cleanly.","weight":35},{"criterion":"Code Quality & Docs","description":"Clean project structure and README.","weight":30}]'::jsonb,
  '["live_url","github_url","text"]'::jsonb,
  'Advanced',
  8,
  24
);

select upsert_detailed_domain(
  'forward-deployed-engineer',
  'Forward Deployed Engineer',
  'Practice customer-facing engineering: write a Client Problem Plan, build a 1-day Prototype UI, connect two apps via Webhook, clean messy client CSV data, and ship a Handoff Kit.',
  'Forward Deployed Engineers turn messy real-world customer problems into working software fast! Across 5 practical tasks, you will scope a client brief, build a clickable 1-day demo, automate a live Webhook integration, reconcile messy client spreadsheets, and deliver a clean client handover guide.',
  'Advanced',
  4,
  'terminal',
  'emerald',
  15,
  array['Rapid Prototyping','API & Webhook Integrations','SQL/Python Data Cleanup & Client Handoff']::text[]
);

select upsert_detailed_domain_task(
  'forward-deployed-engineer',
  1,
  'Project 01: Client Problem Discovery & 1-Page Solution Plan (Quick Win)',
  'client-problem-discovery-solution-plan',
  'Turn a messy real-world client scenario (like a clinic automating appointment reminders or a D2C brand tracking order delays) into a crisp 1-page Solution Plan & Flow Diagram.',
  'Before writing code for a customer, a Forward Deployed Engineer clarifies what actually solves their business pain! Pick one realistic client scenario, write a clear 1-page Technical Brief (Problem, Success Metrics, Simple System Diagram, 1-Week Build Plan, and Open Questions), and push it cleanly.',
  'Translate ambiguous non-technical client needs into concrete technical requirements and system diagrams.',
  'GitHub + Excalidraw (excalidraw.com) or Markdown.',
  '{"overview":"Clients say *\"Our team wastes 2 hours a day copying leads from forms into spreadsheets and messaging customers.\"* Your job is to turn that into a clear buildable plan in under 2 hours.","expected_output":"A GitHub repo with `SOLUTION_PLAN.md` + a clean Architecture Diagram showing Data Sources -> Integration Script/API -> Dashboard/Alerts -> Success KPIs.","learning_objectives":["Define measurable business goals (e.g., \"Reduce manual lead follow-up from 2 hours to <2 minutes\").","Draw a simple, client-friendly system flow diagram.","List 5 smart discovery questions you would ask the client on Day 1."],"prerequisites":["Excalidraw + Markdown."],"steps":[{"step":1,"title":"Pick one realistic client scenario","description":"Choose one: (A) Clinic Appointment Reminder & No-Show Tracker, (B) E-Commerce Delayed Order Alerter, or (C) College Placement Lead Intake System."},{"step":2,"title":"Write Problem & Measurable Success Goal","description":"Summarize current manual pain, who uses the tool, and 2 clear numbers showing success."},{"step":3,"title":"Draw a Simple Architecture Diagram","description":"Use Excalidraw/Mermaid to map `Form/CSV Input -> Python/Node Service -> Database -> Slack/Email Alert & Dashboard`."},{"step":4,"title":"Break into 3-day prototype milestones + 5 client questions","description":"List edge cases (e.g., missing phone numbers, duplicate submissions) and 5 questions for the client."},{"step":5,"title":"Publish cleanly to GitHub","description":"Commit `README.md` + diagram image and submit."}],"recommended_resources":[{"title":"Excalidraw Diagramming","url":"https://excalidraw.com/"}],"common_mistakes":["Over-engineering a giant microservices diagram instead of the simplest reliable system that solves the client problem this week."],"submission_checklist":["Clear client scenario, measurable goal, and 5 discovery questions.","Simple visual architecture diagram embedded in README."]}'::jsonb,
  '["Systems Design","Excalidraw","Markdown","GitHub"]'::jsonb,
  '["GitHub repo with `README.md` / `SOLUTION_PLAN.md`","Embedded Architecture Diagram"]'::jsonb,
  '[{"criterion":"Problem Clarity","description":"Sharply defines client pain, scope, and measurable KPIs.","weight":40},{"criterion":"Architecture Simplicity","description":"Practical, easy-to-understand system diagram.","weight":35},{"criterion":"Client Thinking","description":"Thoughtful discovery questions and edge cases.","weight":25}]'::jsonb,
  '["github_url","text"]'::jsonb,
  'Beginner',
  2,
  3
);

select upsert_detailed_domain_task(
  'forward-deployed-engineer',
  2,
  'Project 02: Rapid 1-Day Customer Prototype (Interactive Demo UI)',
  'rapid-1-day-customer-prototype-demo-ui',
  'Build a fast, working web prototype (React/Next.js or Streamlit) with realistic sample client data so stakeholders can click through the workflow immediately.',
  'Clients understand what they can click! Based on your Project 01 scenario, rapidly build an interactive web dashboard/intake prototype pre-loaded with 10 realistic sample records, search/status filters, and a quick action button (e.g., "Mark Contacted" or "Flag Delayed Order").',
  'Ship a convincing interactive proof-of-concept quickly using realistic domain data.',
  'Completed Project 01.',
  '{"overview":"A working prototype in 24 hours builds huge client trust and catches wrong assumptions before backend work begins.","expected_output":"A live deployed prototype URL (Vercel or Streamlit Cloud) with realistic sample rows, filter tabs (`All / Needs Action / Resolved`), and working interactive actions.","learning_objectives":["Populate UI with realistic domain records (never \"Test 1, Test 2\").","Implement instant search, status badges, and interactive state changes.","Deploy a live clickable preview link for stakeholders."],"prerequisites":["React/Next.js + Vercel OR Python + Streamlit Cloud."],"steps":[{"step":1,"title":"Create realistic sample JSON/CSV data","description":"Include 10–12 realistic records matching your Project 01 scenario (names, dates, statuses, priority)."},{"step":2,"title":"Build KPI summary cards + interactive table","description":"Show 3 summary numbers at the top (`Total`, `Pending Action`, `Completed`) and a clean searchable table below."},{"step":3,"title":"Add 2 real workflow buttons","description":"Let the user add a new record via a clean form AND click a button to update status (`Pending -> Resolved`) with live KPI updates."},{"step":4,"title":"Deploy live on Vercel or Streamlit Cloud","description":"Publish a shareable demo link so anyone can test without installing code."},{"step":5,"title":"Update GitHub README with live demo link & screenshots","description":"Submit both live URL and GitHub repo."}],"recommended_resources":[{"title":"Vercel Quick Deploy","url":"https://vercel.com/docs"},{"title":"Streamlit Docs","url":"https://docs.streamlit.io/"}],"common_mistakes":["Using fake \"User 1 / Foo / Bar\" placeholder data that fails to excite the client."],"submission_checklist":["Live clickable demo URL works in browser.","Realistic sample data + interactive search, filter, and status updates."]}'::jsonb,
  '["React / Next.js or Streamlit","Tailwind CSS","Vercel","GitHub"]'::jsonb,
  '["Live deployed Prototype URL","GitHub repo with sample dataset & screenshots"]'::jsonb,
  '[{"criterion":"Interactive Utility","description":"Filters, actions, and KPI counters respond smoothly.","weight":40},{"criterion":"Domain Realism","description":"Looks and feels tailored to the client scenario.","weight":35},{"criterion":"Live Demo & Docs","description":"Live link works cleanly with clear README.","weight":25}]'::jsonb,
  '["live_url","github_url","text"]'::jsonb,
  'Beginner',
  4,
  7
);

select upsert_detailed_domain_task(
  'forward-deployed-engineer',
  3,
  'Project 03: Live Webhook & Two-App Integration',
  'live-webhook-two-app-integration',
  'Connect your app to an external service using webhooks/APIs: when a new request arrives, validate it, handle retries, and forward a formatted alert to Discord/Slack/Webhook.site.',
  'Forward Deployed Engineers stitch existing systems together! Build a small Express/FastAPI integration service that receives a JSON webhook event (e.g., new order or urgent support ticket), validates fields, prevents duplicate alerts using an `event_id` check, and posts a neat formatted notification to Discord/Slack or a free `webhook.site` test endpoint.',
  'Build resilient API integrations with payload validation, duplicate prevention, and error retries.',
  'Completed Project 02.',
  '{"overview":"Real integrations fail when networks hiccup or webhooks fire twice. Handling validation, retries, and duplicate events separates pro engineers from hobby scripts.","expected_output":"An API endpoint `POST /webhook/intake` that validates incoming JSON, ignores duplicate `event_id`s (`200 Duplicate ignored`), forwards a clean alert to a configured Webhook URL, and logs failures cleanly.","learning_objectives":["Parse and validate webhook JSON payloads cleanly.","Prevent duplicate processing by tracking seen `event_id` values.","Retry failed outbound requests safely (up to 3 attempts) without crashing."],"prerequisites":["Node.js or Python + free test URL from `webhook.site` (or Discord test channel)."],"steps":[{"step":1,"title":"Get a free Webhook receiver URL","description":"Open `webhook.site` (or a private Discord server webhook) and put the URL in `.env` as `TARGET_WEBHOOK_URL`."},{"step":2,"title":"Create `POST /webhook/intake`","description":"Require `event_id`, `customer_name`, `priority`, and `message`; return `400` if missing."},{"step":3,"title":"Add Duplicate Protection (`idempotency`)","description":"Keep a set/DB table of processed `event_id`s so sending the exact same event twice doesn’t spam the client twice."},{"step":4,"title":"Forward formatted alert with retry helper","description":"Send a clean summary message to `TARGET_WEBHOOK_URL`; if the call fails temporarily, retry up to 2–3 times with a short delay."},{"step":5,"title":"Test & screenshot webhook delivery","description":"Trigger 1 normal event + 1 duplicate event, screenshot `webhook.site` receiving the message, and push to GitHub."}],"recommended_resources":[{"title":"Webhook.site (Free Webhook Tester)","url":"https://webhook.site/"}],"common_mistakes":["Hardcoding Discord/Slack webhook URLs in GitHub instead of `.env`."],"submission_checklist":["Validates payload, blocks duplicates, and forwards formatted message.","`.env.example` included; real webhook URL NOT committed.","Screenshots show delivered alert + duplicate handling."]}'::jsonb,
  '["Python / Node.js","REST APIs","Webhooks","GitHub"]'::jsonb,
  '["Webhook integration service repo","Delivery & duplicate-protection screenshots in README"]'::jsonb,
  '[{"criterion":"Integration Reliability","description":"Validates input, deduplicates events, and retries gracefully.","weight":45},{"criterion":"Security & Config","description":"Uses `.env` cleanly without committing secret URLs.","weight":30},{"criterion":"Documentation","description":"Clear curl test instructions and screenshots.","weight":25}]'::jsonb,
  '["github_url","text"]'::jsonb,
  'Intermediate',
  5,
  11
);

select upsert_detailed_domain_task(
  'forward-deployed-engineer',
  4,
  'Project 04: Messy Client CSV Cleanup & Audit Pipeline',
  'messy-client-csv-cleanup-audit-pipeline',
  'Write a Python/SQL script that ingests a messy client spreadsheet, fixes broken phone/date formats, separates bad rows into an `errors.csv`, and prints a clean audit summary.',
  'Enterprise customers ALWAYS send messy spreadsheets! Build a reliable data-ingestion script that validates an incoming client CSV, cleans valid rows into a clean output/SQLite database, isolates broken rows into `rejected_rows.csv` with clear error reasons, and prints an automatic Audit Report.',
  'Build fault-tolerant data ingestion pipelines that never silently corrupt customer records.',
  'Completed Project 03.',
  '{"overview":"Never let 3 bad rows in a 1,000-row spreadsheet crash an entire customer import — isolate the 3 bad rows with clear reasons and import the 997 good rows cleanly!","expected_output":"Running `python ingest.py client_export.csv` outputs: `clean_records.csv` (or SQLite DB), `rejected_rows.csv` (with `error_reason` column), and `audit_summary.txt` (`Processed: 50 | Clean: 44 | Rejected: 6`).","learning_objectives":["Validate emails, phone numbers, dates, and positive amounts row-by-row.","Deduplicate records by unique ID/email.","Generate an audit trail explaining every rejected row."],"prerequisites":["Python 3 + `pandas` (or standard `csv` + `sqlite3`)."],"steps":[{"step":1,"title":"Create a 40–50 row messy `client_export.csv`","description":"Include valid rows plus 6 intentional problems: missing email, negative amount, invalid date, duplicate ID, extra spaces."},{"step":2,"title":"Write row validation & normalization rules","description":"Strip whitespace, normalize phone/email casing, validate required fields, and collect exact `error_reason` strings for bad rows."},{"step":3,"title":"Save clean rows (CSV + SQLite) and `rejected_rows.csv`","description":"Write good rows to `clean_records.csv` (and optionally `client_data.db`) and bad rows to `rejected_rows.csv`."},{"step":4,"title":"Print & save `audit_summary.txt`","description":"Output total rows, clean count, duplicate count, and breakdown of rejection reasons."},{"step":5,"title":"Push script, sample CSV & outputs","description":"Document how the client can fix rejected rows and re-run safely."}],"recommended_resources":[{"title":"Python CSV & SQLite Docs","url":"https://docs.python.org/3/library/sqlite3.html"}],"common_mistakes":["Silently dropping bad rows without telling the client WHICH rows failed and WHY."],"submission_checklist":["Clean rows + rejected rows with reasons + audit summary all generated.","Sample messy CSV included so reviewers can run it immediately."]}'::jsonb,
  '["Python","Pandas / SQL","Data Validation","GitHub"]'::jsonb,
  '["Ingestion script + sample `client_export.csv`","`rejected_rows.csv` + `audit_summary.txt` examples in README"]'::jsonb,
  '[{"criterion":"Validation & Isolation","description":"Separates good and bad rows accurately with clear error reasons.","weight":45},{"criterion":"Idempotency / Deduplication","description":"Handles duplicates cleanly.","weight":30},{"criterion":"Documentation","description":"Clear README with sample output.","weight":25}]'::jsonb,
  '["github_url","text"]'::jsonb,
  'Intermediate',
  5,
  15
);

select upsert_detailed_domain_task(
  'forward-deployed-engineer',
  5,
  'Project 05 (Capstone): Customer Solution Package & Operator Handover Kit',
  'customer-solution-package-operator-handover-kit',
  'Bundle your prototype UI, webhook/data pipeline, 1-command setup, troubleshooting runbook, and a crisp client demo guide into a turnkey delivery package.',
  'When a Forward Deployed Engineer finishes an engagement, the customer’s team must be able to run and troubleshoot it smoothly! Combine your Prototype + Integration/Pipeline into one clean GitHub package with `.env.example`, a Client User Guide ("How to operate & what to do if an error happens"), and a concise Demo Walkthrough.',
  'Deliver an end-to-end customer solution with clear operator runbooks, troubleshooting guides, and executive communication.',
  'Completed Projects 01–04.',
  '{"overview":"Technical brilliance doesn’t stick unless the customer can operate it without you. Clear handover docs & demos are the superpower of Forward Deployed Engineers.","expected_output":"A complete repo + live demo URL containing: working solution, `OPERATOR_RUNBOOK.md` (\"Daily Checklist + Common Errors & Fixes\"), and a 5-step Demo Walkthrough (with screenshots or short Loom/video link).","learning_objectives":["Package scripts/UI cleanly with a single clear README.","Write a non-technical Operator Guide (\"How to check if it’s healthy, how to re-run failed CSVs\").","Present business impact clearly alongside technical proof."],"prerequisites":["Your Projects 02–04 repositories/files."],"steps":[{"step":1,"title":"Unify your solution in one clean repository","description":"Organize `frontend/` (or `dashboard/`), `integration/` (webhook + CSV pipeline), `sample_data/`, and `.env.example`."},{"step":2,"title":"Write `OPERATOR_RUNBOOK.md`","description":"Cover: (1) 3-step startup, (2) Daily operations, (3) 4 common failures & exact fixes (\"Webhook timeout -> check URL\", \"Rejected CSV -> fix email column\")."},{"step":3,"title":"Verify live demo or local 1-command run","description":"Test following your own instructions from scratch in a fresh folder to prove nothing is missing."},{"step":4,"title":"Write a 2-minute Executive Demo Script (or short Loom)","description":"Show Problem -> Live Dashboard -> Webhook Alert -> Clean Audit Report with clear screenshots (and optional Loom link)."},{"step":5,"title":"Submit live demo / GitHub repo","description":"Submit your complete turnkey repository + live demo link."}],"recommended_resources":[{"title":"Write Clean Engineering Runbooks","url":"https://www.atlassian.com/incident-management/devops/runbooks"}],"common_mistakes":["Writing docs only for engineers while forgetting the non-technical operations person who will use the tool daily."],"submission_checklist":["Working prototype + pipeline + `.env.example`.","`OPERATOR_RUNBOOK.md` with clear troubleshooting steps.","Demo walkthrough with screenshots (or video link) + live URL."]}'::jsonb,
  '["Python / Node.js","React / Streamlit","Runbooks","GitHub"]'::jsonb,
  '["Complete customer solution GitHub repository","`OPERATOR_RUNBOOK.md` & live demo URL / walkthrough"]'::jsonb,
  '[{"criterion":"End-to-End Solution","description":"UI, webhook/pipeline, and sample workflow fit together cleanly.","weight":35},{"criterion":"Runbook & Handoff Quality","description":"Clear troubleshooting and setup instructions.","weight":35},{"criterion":"Communication & Demo","description":"Clear executive walkthrough and visual proof.","weight":30}]'::jsonb,
  '["github_url","live_url","text"]'::jsonb,
  'Advanced',
  6,
  20
);

select upsert_detailed_domain(
  'mlops',
  'MLOps',
  'Learn how AI models go from notebooks to reliable production: package a model file, track experiments with MLflow, build a FastAPI server, Dockerize it, and automate tests.',
  'Most ML models never leave Jupyter Notebooks. In these 5 clear, beginner-friendly MLOps tasks, you will learn how engineers save reproducible models, track experiment scores with MLflow, serve predictions over FastAPI, containerize with Docker, and add GitHub Actions tests.',
  'Advanced',
  6,
  'cloud',
  'cyan',
  16,
  array['Model Packaging & MLflow','FastAPI Model Serving','Docker & CI/CD Testing']::text[]
);

select upsert_detailed_domain_task(
  'mlops',
  1,
  'Project 01: Clean Training Script & Saved Model Package (Quick Win)',
  'clean-training-script-saved-model-package',
  'Convert a messy notebook into two clean Python files: `train.py` (saves `model.joblib` + `metrics.json`) and `predict.py` (loads & predicts).',
  'Step 1 of MLOps is separating training from prediction! Instead of re-running a whole notebook every time, you will write a tidy `train.py` script that trains a Scikit-Learn model, saves `model.joblib` + `metrics.json`, and a separate `predict.py` script that loads it instantly.',
  'Turn interactive notebook code into repeatable Python scripts with saved artifacts and metrics.',
  'Python 3.10+ and `scikit-learn`, `joblib`, `pandas`.',
  '{"overview":"In production, your API shouldn’t re-train a model every time a user clicks Predict. Separating `train.py` and `predict.py` solves that in under 2 hours.","expected_output":"A GitHub repo where running `python train.py` generates `artifacts/model.joblib` and `artifacts/metrics.json`, and running `python predict.py` prints a sample prediction in <1 second.","learning_objectives":["Pin exact package versions in `requirements.txt`.","Save both the model artifact and evaluation metrics (`accuracy`/`RMSE`) cleanly to disk.","Run standalone inference from `predict.py` without touching training data."],"prerequisites":["VS Code or terminal + Python (`pip install scikit-learn pandas joblib`)."],"steps":[{"step":1,"title":"Set up a clean folder layout","description":"Create `src/train.py`, `src/predict.py`, `artifacts/`, and `requirements.txt`."},{"step":2,"title":"Write `train.py` with a fixed random seed","description":"Load a dataset (e.g., Iris, Wine, or Titanic), split train/test with `random_state=42`, fit a `Pipeline`, compute test accuracy/F1, and save `artifacts/model.joblib` + `artifacts/metrics.json`."},{"step":3,"title":"Write `predict.py` to load & predict","description":"Load `artifacts/model.joblib` once, pass a sample input dictionary/DataFrame, and print the predicted class + probability."},{"step":4,"title":"Pin dependencies in `requirements.txt`","description":"Add exact versions (`scikit-learn==...`, `joblib==...`) so anyone else gets the exact same behavior."},{"step":5,"title":"Push to GitHub with clear commands","description":"Include terminal commands and a screenshot of `train.py` + `predict.py` running in your `README.md`."}],"recommended_resources":[{"title":"Scikit-Learn Model Persistence (Joblib)","url":"https://scikit-learn.org/stable/model_persistence.html"}],"common_mistakes":["Saving the model with a relative path that breaks when run from the repo root.","Forgetting to put `requirements.txt` in the repo."],"submission_checklist":["`python src/train.py` generates model + metrics JSON cleanly.","`python src/predict.py` loads the saved model and outputs a prediction.","`requirements.txt` and `README.md` are included."]}'::jsonb,
  '["Python","Scikit-Learn","Joblib","GitHub"]'::jsonb,
  '["GitHub repo with `src/train.py` and `src/predict.py`","`artifacts/metrics.json` & `requirements.txt`","README with terminal output screenshot"]'::jsonb,
  '[{"criterion":"Separation of Concerns","description":"Training and inference are cleanly separated into scripts.","weight":35},{"criterion":"Reproducibility","description":"Fixed seeds, pinned `requirements.txt`, and saved `metrics.json`.","weight":35},{"criterion":"Documentation","description":"Clear run instructions and output screenshot.","weight":30}]'::jsonb,
  '["github_url","text"]'::jsonb,
  'Beginner',
  2,
  3
);

select upsert_detailed_domain_task(
  'mlops',
  2,
  'Project 02: Experiment Tracking Dashboard with MLflow',
  'experiment-tracking-dashboard-mlflow',
  'Log 5 model training runs (different parameters/models) into MLflow and compare accuracy, speed, and saved models in MLflow’s visual UI.',
  'Ever changed a setting, got a great score, and forgot what setting gave you that score? **MLflow** solves that forever! You will add 10 lines of `mlflow` tracking to your training script, run 5 experiments, and compare them side-by-side in the MLflow dashboard.',
  'Track parameters, metrics, and model artifacts systematically using MLflow.',
  'Completed Project 01.',
  '{"overview":"MLflow creates a visual scoreboard for your ML experiments. You will run 5 variations (e.g., Logistic Regression vs Decision Tree vs 3 Random Forest depths) and pick the best run inside the UI.","expected_output":"Updated `train.py` with `mlflow.log_param`, `mlflow.log_metric`, and `mlflow.sklearn.log_model`, plus a screenshot of the local `mlflow ui` table showing 5 compared runs.","learning_objectives":["Start an MLflow experiment and log parameters + metrics for each run.","Launch `mlflow ui` and compare multiple models visually.","Register or identify the best-performing run cleanly."],"prerequisites":["Install MLflow: `pip install mlflow`."],"steps":[{"step":1,"title":"Install MLflow and set an experiment name","description":"Add `mlflow` to `requirements.txt` and add `mlflow.set_experiment(\"internjourneys-mlops\")` in `train.py`."},{"step":2,"title":"Wrap training inside `with mlflow.start_run():`","description":"Accept simple CLI arguments (like `--model rf --max_depth 5` using `argparse`) and log each setting with `mlflow.log_param(...)`."},{"step":3,"title":"Log metrics and model artifact","description":"Log `accuracy`, `f1_score` via `mlflow.log_metric(...)`, and save the trained model with `mlflow.sklearn.log_model(...)`."},{"step":4,"title":"Run 5 distinct experiments","description":"Run `train.py` 5 times comparing at least 2 algorithms and 3 hyperparameter settings."},{"step":5,"title":"Open `mlflow ui` and screenshot comparison","description":"Run `mlflow ui` in terminal, open `http://127.0.0.1:5000`, sort runs by F1/Accuracy, screenshot the comparison table, and add it to your README (exclude `mlruns/` in `.gitignore`)."}],"recommended_resources":[{"title":"MLflow Tracking Quickstart","url":"https://mlflow.org/docs/latest/getting-started/intro-quickstart/"}],"common_mistakes":["Pushing the huge `mlruns/` folder to GitHub instead of ignoring it in `.gitignore` and sharing screenshots."],"submission_checklist":["`train.py` accepts parameters and logs params, metrics, and models to MLflow.","At least 5 runs compared in MLflow UI screenshot inside README.","`mlruns/` added to `.gitignore`."]}'::jsonb,
  '["Python","MLflow","Scikit-Learn","GitHub"]'::jsonb,
  '["Updated `train.py` with MLflow tracking","MLflow UI comparison screenshot in `README.md`","Summary of which experiment won and why"]'::jsonb,
  '[{"criterion":"MLflow Integration","description":"Logs params, metrics, and models properly across 5 runs.","weight":40},{"criterion":"Experiment Variety","description":"Compares meaningful model/parameter variations.","weight":30},{"criterion":"Documentation","description":"Includes MLflow UI screenshot and winner analysis.","weight":30}]'::jsonb,
  '["github_url","text"]'::jsonb,
  'Beginner',
  4,
  7
);

select upsert_detailed_domain_task(
  'mlops',
  3,
  'Project 03: FastAPI Model Serving Microservice',
  'fastapi-model-serving-microservice',
  'Expose your saved `.joblib` model as a fast REST API (`/health` and `/predict`) with automatic Swagger docs and input validation.',
  'Mobile apps and websites talk to ML models through APIs. Using FastAPI and Pydantic, you will build a clean prediction server that checks incoming JSON fields, rejects bad inputs with clear errors, and returns predictions in milliseconds.',
  'Serve an ML model through FastAPI with Pydantic request/response schemas and `/health` monitoring.',
  'Completed Project 01–02.',
  '{"overview":"FastAPI automatically creates a live interactive test page at `/docs` so anyone can test your ML API right in the browser without writing frontend code.","expected_output":"A FastAPI app (`app/main.py`) with `GET /health` and `POST /predict`, returning JSON predictions + confidence scores, with screenshots of Swagger `/docs` working.","learning_objectives":["Load the model once on startup (never inside the `/predict` route!).","Validate input types and ranges with Pydantic `BaseModel`.","Return structured JSON predictions with model version metadata."],"prerequisites":["Install `fastapi` and `uvicorn`: `pip install fastapi uvicorn`."],"steps":[{"step":1,"title":"Define Pydantic input & output schemas","description":"Create `PredictionRequest` (with realistic field types and example values) and `PredictionResponse` (`prediction`, `confidence`, `model_version`)."},{"step":2,"title":"Load `model.joblib` once at app startup","description":"Load the artifact when the FastAPI app initializes so requests run fast."},{"step":3,"title":"Implement `GET /health` and `POST /predict`","description":"`/health` returns `{\"status\": \"ok\", \"model_loaded\": true}`. `/predict` converts the Pydantic payload to a DataFrame and returns the model prediction."},{"step":4,"title":"Test with Swagger UI (`/docs`)","description":"Run `uvicorn app.main:app --reload`, open `http://127.0.0.1:8000/docs`, try a valid request AND an invalid request (e.g., negative/missing field) to see 422 validation."},{"step":5,"title":"Save screenshots & push","description":"Add Swagger `/docs` + `curl` response screenshots to `README.md` and push."}],"recommended_resources":[{"title":"FastAPI Tutorial","url":"https://fastapi.tiangolo.com/tutorial/"},{"title":"Pydantic Models Docs","url":"https://docs.pydantic.dev/latest/"}],"common_mistakes":["Calling `joblib.load()` inside the `/predict` function, slowing down every single request."],"submission_checklist":["`GET /health` and `POST /predict` work cleanly.","Pydantic rejects invalid inputs with helpful 422 messages.","README includes run command and `/docs` screenshot."]}'::jsonb,
  '["Python","FastAPI","Pydantic","Uvicorn","GitHub"]'::jsonb,
  '["FastAPI microservice code (`app/main.py`)","Updated `requirements.txt`","Swagger `/docs` test screenshots in README"]'::jsonb,
  '[{"criterion":"API Implementation","description":"Startup model load, `/health`, and `/predict` work properly.","weight":40},{"criterion":"Input Validation","description":"Pydantic validates types and constraints cleanly.","weight":30},{"criterion":"Documentation","description":"Clear run steps and `/docs` screenshots.","weight":30}]'::jsonb,
  '["github_url","text"]'::jsonb,
  'Intermediate',
  6,
  12
);

select upsert_detailed_domain_task(
  'mlops',
  4,
  'Project 04: Containerize Your Model API with Docker',
  'containerize-model-api-docker',
  'Package your FastAPI ML service and saved model into a lightweight Docker container so it runs identically on any cloud server.',
  '"It worked on my laptop!" never flies in MLOps. You will write a clean `Dockerfile` + `.dockerignore` for your Project 03 FastAPI service, build the image, run it locally, and verify `/predict` works inside the container.',
  'Containerize a Python ML API using Docker best practices (`.dockerignore`, slim base image, clean port exposure).',
  'Completed Project 03 and Docker Desktop (or Play with Docker / GitHub Codespaces) installed.',
  '{"overview":"Containers bundle Python, your libraries, your FastAPI app, and your `.joblib` model into one portable box that cloud hosts can run anywhere.","expected_output":"A working `Dockerfile` + `.dockerignore` in your repo, plus terminal screenshots showing `docker build`, `docker run -p 8000:8000`, and a successful `/predict` call against the container.","learning_objectives":["Use `python:3.11-slim` for a smaller, faster image.","Copy `requirements.txt` first to speed up Docker layer caching.","Exclude `__pycache__`, `.venv`, and `mlruns/` with `.dockerignore`."],"prerequisites":["Docker Desktop (or free GitHub Codespaces which has Docker pre-installed!)."],"steps":[{"step":1,"title":"Create `.dockerignore`","description":"Ignore `.git`, `.venv`, `__pycache__`, `mlruns`, and `*.ipynb` so your container stays clean and fast."},{"step":2,"title":"Write a clean `Dockerfile`","description":"Use `FROM python:3.11-slim`, set `WORKDIR /app`, copy & install `requirements.txt`, copy `app/` and `artifacts/`, expose port `8000`, and run `uvicorn app.main:app --host 0.0.0.0 --port 8000`."},{"step":3,"title":"Build the image","description":"Run `docker build -t ml-model-api:v1 .` and check the image size with `docker images`."},{"step":4,"title":"Run container & test `/health` and `/predict`","description":"Run `docker run -p 8000:8000 ml-model-api:v1` and open `http://localhost:8000/docs` to test predictions from inside the running container."},{"step":5,"title":"Document Docker commands in README","description":"Add exact `docker build` and `docker run` commands + screenshots to your README."}],"recommended_resources":[{"title":"FastAPI in Containers (Docker)","url":"https://fastapi.tiangolo.com/deployment/docker/"}],"common_mistakes":["Binding Uvicorn to `127.0.0.1` instead of `0.0.0.0` inside Docker (makes the container unreachable from outside!).","Forgetting `.dockerignore` and copying local `.venv/` into the image."],"submission_checklist":["`Dockerfile` and `.dockerignore` committed to repo.","Uvicorn binds to `0.0.0.0` on port `8000`.","Screenshot of container running + `/predict` response included."]}'::jsonb,
  '["Docker","FastAPI","Python","GitHub"]'::jsonb,
  '["`Dockerfile` & `.dockerignore`","Updated `README.md` with build/run commands and screenshots"]'::jsonb,
  '[{"criterion":"Dockerfile Quality","description":"Uses slim base, layer caching, `0.0.0.0` binding, and `.dockerignore`.","weight":45},{"criterion":"Working Container Test","description":"Proves container builds and serves `/health` + `/predict`.","weight":35},{"criterion":"Documentation","description":"Clear Docker instructions in README.","weight":20}]'::jsonb,
  '["github_url","text"]'::jsonb,
  'Intermediate',
  6,
  18
);

select upsert_detailed_domain_task(
  'mlops',
  5,
  'Project 05 (Capstone): Automated ML Testing & GitHub Actions CI + Live Cloud API',
  'automated-ml-testing-ci-live-cloud-api',
  'Write automated `pytest` checks for your model API, run them automatically with GitHub Actions on every push, and deploy your model API live.',
  'Complete your MLOps journey by adding automated quality gates! You will write `pytest` tests verifying `/health`, `/predict`, and invalid-input errors, wire a GitHub Actions workflow that runs tests + Docker build automatically, and deploy your FastAPI model service live (Render / Railway / Hugging Face Docker Space).',
  'Automate ML service testing with `pytest` and GitHub Actions CI, and ship a live prediction API.',
  'Completed Projects 01–04.',
  '{"overview":"Automated CI prevents broken models or crashing schemas from ever reaching production. Every time you push code to GitHub, GitHub Actions will automatically verify your tests and Dockerfile!","expected_output":"Green GitHub Actions badge/workflow passing `pytest` + Docker build, plus a live deployed `/docs` URL.","learning_objectives":["Write fast API & model smoke tests using `pytest` and FastAPI `TestClient`.","Configure `.github/workflows/ci.yml` to run tests + `docker build` on every push.","Deploy your containerized FastAPI ML service to a free cloud host."],"prerequisites":["GitHub repository + free Render / Railway / Hugging Face Docker Space account."],"steps":[{"step":1,"title":"Write `tests/test_api.py` using `TestClient`","description":"Test 3 things: (1) `GET /health` returns 200, (2) `POST /predict` with valid sample returns expected JSON keys, (3) `POST /predict` with invalid input returns 422."},{"step":2,"title":"Run `pytest` locally","description":"Install `pytest` and `httpx`, run `pytest -v`, and confirm all 3+ tests pass."},{"step":3,"title":"Create `.github/workflows/ci.yml`","description":"Add a GitHub Actions workflow triggered on `push` that checks out code, installs `requirements.txt`, runs `pytest`, and runs `docker build`."},{"step":4,"title":"Deploy your Docker/FastAPI service live","description":"Connect your GitHub repo to Render (Web Service) or Hugging Face Spaces (Docker SDK) so `/docs` is live on the internet."},{"step":5,"title":"Verify green CI check & live URL","description":"Confirm your GitHub Actions tab shows a green checkmark, add the live `/docs` URL to your README, and submit."}],"recommended_resources":[{"title":"FastAPI Testing Docs","url":"https://fastapi.tiangolo.com/tutorial/testing/"},{"title":"GitHub Actions Python Guide","url":"https://docs.github.com/en/actions/use-cases-and-examples/building-and-testing/building-and-testing-python"}],"common_mistakes":["Forgetting `httpx` in `requirements.txt`, which FastAPI `TestClient` needs in CI.","Not checking the GitHub Actions tab after pushing to verify it turned green."],"submission_checklist":["3+ `pytest` tests pass locally and in GitHub Actions.","`.github/workflows/ci.yml` runs cleanly (green check on GitHub).","Live API URL or Docker deployment link included in README."]}'::jsonb,
  '["Python","Pytest","GitHub Actions","Docker","FastAPI"]'::jsonb,
  '["GitHub repo with `tests/`, `.github/workflows/ci.yml`, and `Dockerfile`","Passing GitHub Actions CI run","Live deployed API `/docs` URL (or verified Docker deployment)"]'::jsonb,
  '[{"criterion":"Automated Tests","description":"Covers health, valid prediction, and invalid-input validation.","weight":30},{"criterion":"GitHub Actions CI","description":"Workflow runs tests and Docker build cleanly on push.","weight":30},{"criterion":"Live Deployment","description":"API is accessible live and responds properly.","weight":25},{"criterion":"Documentation","description":"Polished MLOps README with architecture & live links.","weight":15}]'::jsonb,
  '["github_url","live_url","text"]'::jsonb,
  'Advanced',
  8,
  26
);

drop function if exists upsert_detailed_domain_task(text,integer,text,text,text,text,text,text,jsonb,jsonb,jsonb,jsonb,jsonb,text,integer,integer);
drop function if exists upsert_detailed_domain(text,text,text,text,text,integer,text,text,integer,text[]);
