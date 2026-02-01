# Technical Design Document: JD "Vibe Check" & Surgery

## 1. Project Overview
A multimodal job application assistant. It stores a master resume, analyzes job descriptions (JD) via text or image (OCR-less via Gemini), provides a "Match Score," and performs "Resume Surgery" for targeted optimizations.

## 2. Tech Stack
* **Frontend:** React (Vite) + Tailwind CSS + Lucide React + Shadcn UI.
* **Backend:** Supabase (Postgres, Storage, and Deno Edge Functions).
* **AI:** **Google Gemini 1.5 Flash** (Handles both text extraction and logic).
* **State Management:** React Query (for server state) + URL-based routing.

---

## 3. Data Schema (Supabase)

### Table: `profiles`
| Column | Type | Notes |
| :--- | :--- | :--- |
| `id` | `uuid` | Primary Key. |
| `resume_text` | `text` | Cleaned text extracted from master resume. |
| `raw_file_url` | `text` | Link to the uploaded file in Supabase Storage. |

### Table: `scans`
| Column | Type | Notes |
| :--- | :--- | :--- |
| `id` | `uuid` | Primary Key. |
| `profile_id` | `uuid` | Foreign Key to `profiles`. |
| `jd_content` | `text` | The text of the JD (or the AI-extracted text from image). |
| `match_results` | `jsonb` | Stores: `match_score`, `missing_skills`, `vibe_check`. |
| `surgery_results`| `jsonb` | Stores: `rewritten_bullets`, `power_words`, `elevator_pitch`. |

---

## 4. AI & Edge Function Logic
A single Edge Function `/process-job` handles logic using two **Intents**.

### Intent A: `COMPARE` (The Decision Gate)
* **Input:** `resume_text` + `jd_input` (file or text).
* **Prompt:** "Act as a Technical Recruiter. Compare this Resume against this JD. Calculate a Match Score (0-100). Provide a 1-sentence 'Vibe Check' on culture fit. Return ONLY JSON: { 'match_score': number, 'missing_skills': [], 'vibe_check': '', 'extracted_jd_text': '' }"

### Intent B: `SURGERY` (The Optimization)
* **Input:** `resume_text` + `jd_input`.
* **Prompt:** "Act as a Professional Resume Writer. Rewrite 3 bullet points from the resume to highlight JD-specific keywords. Suggest 5 'Power Words' and write a 2-sentence 'Elevator Pitch'. Return ONLY JSON: { 'rewritten_bullets': [{ 'original': '', 'improved': '' }], 'power_words': [], 'elevator_pitch': '' }"

---

## 5. UI/UX Flow (The Step-by-Step Vibe)

1.  **Resume Onboarding:** User uploads **PDF** or Image of their resume (or pastes text). AI extracts clean text and saves it to the `profiles` table.
2.  **JD Submission:** User pastes text or uploads a screenshot of a job post.
3.  **Result Gate:** Display a Match % Gauge and the Vibe Check.
4.  **Decision:** User clicks "Perform Surgery" to proceed or "Reset" to try a different JD.
5.  **Resume Surgery:** Display "Before vs. After" cards for bullet points with "Copy to Clipboard" functionality.

---

## 6. Implementation Roadmap

### Phase 1: Infrastructure
* Initialize Supabase project with `profiles` and `scans` tables.
* Setup Supabase Storage bucket for resume/JD uploads.

### Phase 2: AI Orchestration
* Create a Deno Edge Function using the `@google/generative-ai` SDK.
* Ensure the function can parse `multipart/form-data` for image uploads.

### Phase 3: Frontend Development
* Build the multi-step wizard UI using Tailwind and Shadcn.
* Implement "Copy to Clipboard" and "Clear Data" (Reset) functionality.