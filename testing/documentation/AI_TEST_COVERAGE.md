# Phase 16 — AI, SLM, Random Forest & RAG Test Coverage (`AI-001`..`AI-016`)

## Testing Methodology (Deterministic vs Subjective Criteria)
Per QA Phase 16 governance (`testing.md`), automated pass/fail gates rely **only on deterministic assertions** rather than trusting another LLM blindly:

### Deterministic Assertions Automated (`AI-001`..`AI-016`)
1. **Model Inventory & Warmup (`AI-001`–`AI-003`):** Live `GET 127.0.0.1:11434/api/tags` verifies `qwen2.5:3b`, `qwen2.5:0.5b`, `qwen2.5vl:3b`, and `nomic-embed-text`; `POST /diet/pre_meal_warmup.php` warms vision inference cleanly.
2. **Vision Pipeline & Non-Food Gate (`AI-004`–`AI-005`, `AI-016`):** Python `py_compile` + `672px` `Image.Resampling.LANCZOS` preprocessing test on `ai_service/indian_food_vision.py`; live blank/non-food PNG passed to `diet/pre_meal_scan.php` enforces non-food rejection (`422`); strict JSON schema keys verified across FastAPI & PHP proxy.
3. **Random Forest ML Models (`AI-006`–`AI-011`):** Monotonic directionality checks (`80g High-GI > 20g Low-GI` peak, higher baseline requires `>=` walking mins, High vs Low Risk clinical tiers, medication adherence lowering 7-day forecast, `2` domain bullets × `4` domains).
4. **CSV Diet Recommender & RAG/Chat (`AI-012`–`AI-015`):** Elevated vs Hypo (`<70 mg/dL`) recommendation divergence, `ai/chat.php` empty/greeting/clinical query handling without toxic/prescriptive dosage claims, and ChromaDB RAG persistence (`ai/chroma_db`).

### Subjective Evaluation Rubric (Reviewed Manually Alongside Automated Suite)
- **Clinical Tone & Cultural Relevance:** Indian dietary swap advice (`desi_plate_swap`) evaluated for culturally practical portions (e.g., substituting brown rice / ragi / extra sambar / curd).
- **Hallucination Guard:** DIVA responses avoid inventing patient lab numbers not supplied in `patient_context` and include lifestyle/physician disclaimer cues when readings are critical.
