# PrepSutra MVP roadmap

## Current foundation

- Candidate-facing home page, exam discovery, planner, and timed mock-test interface.
- Server-backed local registration and login with hashed passwords.
- Demo candidate: `demo@prepsutra.app` / `Password@123`.
- Authenticated test-result persistence through the local Node server.

## Next build milestones

1. **Content and exams** — add complete exam taxonomy, test-series pages, more questions, sections, and valid answer/explanation import tools.
2. **Candidate dashboard** — display saved exams, past attempts, score trends, accuracy, weak topics, and resume-test capability.
3. **Test engine** — add question status, section switching, autosave, actual per-exam patterns, review screen, and server-authoritative scoring.
4. **Production platform** — migrate from the local JSON store to PostgreSQL, add email verification/password reset, secure cookies, and deployment configuration.
5. **AI study companion** — introduce a server-side doubt solver and personalised practice recommendations after API credentials are configured.

## Product constraints

- Keep content, design, and branding original; use Testbook only as a high-level feature benchmark.
- Prioritise mobile-first flows and low-friction exam preparation.
- Do not expose answer keys before a test submission.
