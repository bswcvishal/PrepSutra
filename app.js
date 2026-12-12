const exams = [
  { name: 'SSC CGL', category: 'SSC', icon: '▤', tests: '128 mock tests' },
  { name: 'SSC CHSL', category: 'SSC', icon: '▣', tests: '86 mock tests' },
  { name: 'IBPS PO', category: 'Banking', icon: '▥', tests: '94 mock tests' },
  { name: 'RRB NTPC', category: 'Railways', icon: '⌁', tests: '72 mock tests' },
  { name: 'UPSC CSE', category: 'UPSC', icon: '◈', tests: '56 mock tests' },
  { name: 'CTET', category: 'Teaching', icon: '♧', tests: '48 mock tests' },
  { name: 'NDA', category: 'Defence', icon: '✥', tests: '41 mock tests' },
  { name: 'SBI Clerk', category: 'Banking', icon: '◫', tests: '64 mock tests' },
];

const questions = [
  { section: 'English', topic: 'Grammar', text: 'Identify the part of the sentence that contains a grammatical error: "The committee | has submitted their report | to the board | for review."', options: ['The committee', 'has submitted their report', 'to the board', 'for review'], answer: 1, explanation: 'Committee is singular in this sentence, so it should be followed by "its report".' },
  { section: 'English', topic: 'Vocabulary', text: 'Fill in the blank with the most appropriate phrase: "The manager hired him purely ______, despite his lack of experience."', options: ['on the edge', 'at all costs', 'by the book', 'on merit'], answer: 3, explanation: 'On merit means based on ability and achievement.' },
  { section: 'English', topic: 'Vocabulary', text: 'Select the most appropriate synonym of the word "Nadir".', options: ['Apex', 'Zenith', 'Peak', 'Low point'], answer: 3, explanation: 'Nadir means the lowest point or state.' },
  { section: 'Reasoning', topic: 'Verbal reasoning', text: 'Choose the correct passive voice transformation: "People eat rice in many countries."', options: ['Rice was eaten by people in many countries.', 'Rice was eaten in many countries.', 'Rice is eaten in many countries.', 'Rice has been eaten by people in many countries.'], answer: 2, explanation: 'The present simple passive is formed with "is + past participle": Rice is eaten.' },
  { section: 'Reasoning', topic: 'Ranking', text: 'In a row of 30 students, Ravi is 12th from the left and Priya is 8th from the right. How many students are sitting between Ravi and Priya?', options: ['8', '9', '10', '11'], answer: 2, explanation: 'Priya is 23rd from the left (30 - 8 + 1). Students between them: 23 - 12 - 1 = 10.' },
  { section: 'Quant', topic: 'Algebra', text: 'If x + y + z = 0, and x squared + y squared + z squared = 32, find xy + yz + xz.', options: ['-16', '16', '-32', '32'], answer: 0, explanation: '(x + y + z)^2 = x^2 + y^2 + z^2 + 2(xy + yz + xz). Therefore 0 = 32 + 2S, so S = -16.' },
  { section: 'Quant', topic: 'Speed and distance', text: 'The ratio of the speeds of a bike and a car is 4:5. If the bike travels 160 km in 4 hours, how far will the car travel in 5 hours?', options: ['200 km', '250 km', '300 km', '350 km'], answer: 1, explanation: 'Bike speed is 40 km/h. Car speed is 50 km/h, so in 5 hours it travels 250 km.' },
  { section: 'Quant', topic: 'Simple interest', text: 'A sum amounts to Rs. 6,720 in 4 years and Rs. 7,680 in 6 years at simple interest. What is the annual rate of interest?', options: ['8%', '9%', '10%', '12%'], answer: 2, explanation: 'The annual interest is Rs. 480. Principal is Rs. 4,800, making the rate 10%.' },
  { section: 'General Awareness', topic: 'Sports', text: 'Tokyo Olympian C. A. Bhavani Devi is associated with which sport?', options: ['Fencing', 'Shooting', 'Badminton', 'Gymnastics'], answer: 0, explanation: 'C. A. Bhavani Devi is an Indian sabre fencer.' },
  { section: 'General Awareness', topic: 'Environment', text: 'Which project is the world first inter-continental large wild carnivore translocation project?', options: ['Lion', 'Cheetah', 'Crocodile', 'Panther'], answer: 1, explanation: 'Project Cheetah involved translocating cheetahs from Africa to India.' },
];

const sections = ['English', 'Reasoning', 'Quant', 'General Awareness'];
const $ = (selector) => document.querySelector(selector);
let activeFilter = 'All';
let examState = null;
let examTimer;
let activeExamTitle = 'SSC CHSL Tier 1';
let toastTimer;

const savedExams = () => JSON.parse(localStorage.getItem('prepsutra-saved-exams') || '[]');
const setSavedExams = (list) => localStorage.setItem('prepsutra-saved-exams', JSON.stringify(list));
const currentCandidate = () => JSON.parse(localStorage.getItem('prepsutra-session') || 'null');

function renderExams() {
  const query = $('#exam-search').value.trim().toLowerCase();
  const list = exams.filter((exam) => (activeFilter === 'All' || exam.category === activeFilter) && `${exam.name} ${exam.category}`.toLowerCase().includes(query));
  const saves = savedExams();
  $('#exam-grid').innerHTML = list.map((exam) => {
    const saved = saves.includes(exam.name);
    return `<article class="exam-card"><div class="exam-icon">${exam.icon}</div><h3>${exam.name}</h3><p>${exam.category} · ${exam.tests}</p><button aria-label="${saved ? 'Remove' : 'Save'} ${exam.name}" data-save="${exam.name}" class="${saved ? 'saved' : ''}">${saved ? '♥' : '♡'}</button></article>`;
  }).join('');
  $('#empty-state').hidden = list.length !== 0;
  document.querySelectorAll('[data-save]').forEach((button) => button.addEventListener('click', () => {
    const name = button.dataset.save; const list = savedExams();
    setSavedExams(list.includes(name) ? list.filter((item) => item !== name) : [...list, name]);
    renderExams(); showToast(list.includes(name) ? `${name} removed from your saved exams.` : `${name} saved to your dashboard.`);
  }));
}

function showModal(id) { $(`#${id}`).hidden = false; document.body.style.overflow = 'hidden'; }
function closeModals() { document.querySelectorAll('.modal-backdrop').forEach((modal) => modal.hidden = true); document.body.style.overflow = ''; }
function showToast(message) { const toast = $('#toast'); toast.textContent = message; toast.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => toast.classList.remove('show'), 3200); }
function scrollToCatalog() { $('#catalog').scrollIntoView({ behavior: 'smooth', block: 'start' }); setTimeout(() => $('#exam-search').focus(), 450); }

function ensureExamMarkup() {
  const testShell = $('#test-shell');
  testShell.innerHTML = `<header class="exam-topbar"><a class="brand" href="#top" data-action="exit-test"><span class="brand-mark">✓</span><span>Prep<span>Sutra</span></span></a><div class="exam-breadcrumb"><b id="exam-title-top">SSC CHSL Tier 1</b><span>Practice mock</span></div><div class="exam-clock"><small>TIME LEFT</small><b id="timer">30:00</b></div><button class="exam-utility" data-action="exam-fullscreen">Fullscreen</button><button class="exam-submit-top" data-action="exam-submit-request">Submit test</button></header><main class="exam-workspace"><section class="exam-stage"><div class="section-tabs" id="exam-section-tabs"></div><div class="question-toolbar"><span id="question-count">Question 1 of 10</span><div><span class="mark-positive">+2</span><span class="mark-negative">-0.5</span><span class="question-time" id="question-time">00:00</span><button class="text-control" data-action="question-paper">Question paper</button></div></div><article class="exam-question"><div class="question-kicker"><span id="question-topic">Grammar</span><button class="report-control" type="button">Report issue</button></div><h1 id="question-text"></h1><div class="exam-options" id="options"></div></article><footer class="exam-actions"><div><button class="review-button" data-action="exam-review-next">Mark for review &amp; next</button><button class="clear-button" data-action="clear-response">Clear response</button></div><div><button class="previous-button" data-action="exam-previous">Previous</button><button class="save-next-button" data-action="exam-save-next">Save &amp; next</button></div></footer></section><aside class="exam-sidebar"><div class="candidate-strip"><span class="candidate-avatar">PS</span><div><b id="candidate-name">Candidate</b><small>Practice mode</small></div></div><div class="palette-summary" id="palette-summary"></div><div class="palette-heading"><b>Question palette</b><button class="text-control" data-action="question-paper">View all</button></div><div class="section-palette" id="palette"></div><div class="palette-legend"><span><i class="legend-dot unvisited"></i>Not visited</span><span><i class="legend-dot unanswered"></i>Not answered</span><span><i class="legend-dot answered"></i>Answered</span><span><i class="legend-dot review"></i>Review</span></div><div class="sidebar-actions"><button data-action="question-paper">Question paper</button><button data-action="show-instructions">Instructions</button><button class="sidebar-submit" data-action="exam-submit-request">Submit test</button></div></aside></main>`;
  if (!$('#instruction-shell')) {
    document.body.insertAdjacentHTML('beforeend', `<section class="instruction-shell" id="instruction-shell" hidden></section><section class="analysis-shell" id="analysis-shell" hidden></section><div class="exam-dialog-backdrop" id="exam-dialog" hidden></div>`);
  }
}

function statusOf(index) {
  if (!examState.visited.has(index)) return 'unvisited';
  if (examState.answers[index] !== null && examState.review.has(index)) return 'answered-review';
  if (examState.answers[index] !== null) return 'answered';
  if (examState.review.has(index)) return 'review';
  return 'unanswered';
}
function countStatus(status) { return questions.filter((_, index) => statusOf(index) === status).length; }
function formatTime(seconds) { const safe = Math.max(0, seconds); return `${String(Math.floor(safe / 60)).padStart(2, '0')}:${String(safe % 60).padStart(2, '0')}`; }
function resetExam() {
  examState = { current: 0, answers: Array(questions.length).fill(null), draft: null, visited: new Set(), review: new Set(), startedAt: null, deadline: null, questionStartedAt: Date.now(), elapsedByQuestion: Array(questions.length).fill(0) };
}

function startTest() {
  activeExamTitle = $('.test-title b')?.textContent || activeExamTitle;
  ensureExamMarkup(); resetExam(); renderInstructions(); $('#instruction-shell').hidden = false; $('#test-shell').hidden = true; $('#analysis-shell').hidden = true; document.body.style.overflow = 'hidden';
}
window.startTest = startTest;

function renderInstructions() {
  const candidate = currentCandidate(); const name = candidate?.name || 'Candidate';
  $('#instruction-shell').innerHTML = `<header class="instruction-topbar"><a class="brand" href="#top" data-action="exit-test"><span class="brand-mark">✓</span><span>Prep<span>Sutra</span></span></a><span>${activeExamTitle} · Practice mock</span></header><div class="instruction-layout"><main class="instruction-main"><div class="instruction-label">EXAM READY CHECK</div><h1>${activeExamTitle} <span>Practice Set 1</span></h1><div class="instruction-facts"><span><b>30</b> minutes</span><span><b>${questions.length}</b> questions</span><span><b>20</b> total marks</span><span><b>+2 / -0.5</b> marking</span></div><section class="instruction-card"><h2>Before you begin</h2><ol><li>The timer begins only after you select <b>Begin test</b>.</li><li>Use <b>Save & next</b> to record a response. Selecting an option alone does not submit it.</li><li><b>Mark for review & next</b> saves the response and keeps a reminder in the palette.</li><li>Switch sections or choose a number from the palette at any time. Your last saved answer remains safe.</li><li>Answers saved or marked for review are evaluated when you submit or the time ends.</li></ol></section><section class="status-guide"><h2>Palette guide</h2><span><i class="legend-dot unvisited"></i>Not visited</span><span><i class="legend-dot unanswered"></i>Not answered</span><span><i class="legend-dot answered"></i>Answered</span><span><i class="legend-dot review"></i>Marked for review</span></section><label class="exam-declaration"><input id="exam-declaration" type="checkbox" /> <span>I have read the instructions and I am ready to begin this timed practice test.</span></label></main><aside class="instruction-profile"><div class="profile-avatar">${name.slice(0, 1).toUpperCase()}</div><b>${name}</b><small>SSC CHSL aspirant</small><div class="profile-tip"><span>Tip</span> Keep rough work nearby and use review marks for questions you want to revisit.</div></aside></div><footer class="instruction-footer"><button class="back-to-home" data-action="exit-test">← Back to dashboard</button><button class="begin-exam" id="begin-exam" data-action="begin-exam" disabled>Begin test →</button></footer>`;
  $('#exam-declaration').addEventListener('change', (event) => { $('#begin-exam').disabled = !event.target.checked; });
}

function beginExam() {
  if (!$('#exam-declaration').checked) return;
  $('#instruction-shell').hidden = true; $('#test-shell').hidden = false;
  examState.startedAt = Date.now(); examState.deadline = Date.now() + (30 * 60 * 1000); examState.visited.add(0); examState.questionStartedAt = Date.now();
  clearInterval(examTimer); examTimer = setInterval(updateTimer, 1000); renderExam(); updateTimer();
}

function updateTimer() {
  if (!examState?.deadline) return;
  const remaining = Math.ceil((examState.deadline - Date.now()) / 1000); $('#timer').textContent = formatTime(remaining);
  if (remaining <= 0) { clearInterval(examTimer); finishTest(true); }
}

function saveQuestionTime() { if (!examState?.questionStartedAt) return; examState.elapsedByQuestion[examState.current] += Math.max(0, Math.round((Date.now() - examState.questionStartedAt) / 1000)); examState.questionStartedAt = Date.now(); }
function goToQuestion(index) { saveQuestionTime(); examState.current = index; examState.visited.add(index); examState.draft = examState.answers[index]; examState.questionStartedAt = Date.now(); renderExam(); }
function nextQuestion() { const next = examState.current + 1; if (next < questions.length) goToQuestion(next); else showToast('You are on the final question. Submit when ready.'); }
function saveCurrent(markForReview = false) { examState.answers[examState.current] = examState.draft; if (markForReview) examState.review.add(examState.current); else examState.review.delete(examState.current); }

function renderExam() {
  const question = questions[examState.current]; const candidate = currentCandidate();
  $('#exam-title-top').textContent = activeExamTitle; $('#candidate-name').textContent = candidate?.name || 'Candidate'; $('#candidate-name').previousElementSibling.textContent = (candidate?.name || 'P').slice(0, 1).toUpperCase();
  $('#question-count').textContent = `Question ${examState.current + 1} of ${questions.length}`; $('#question-topic').textContent = `${question.section} · ${question.topic}`; $('#question-text').textContent = question.text;
  $('#question-time').textContent = `On this question: ${formatTime(examState.elapsedByQuestion[examState.current])}`;
  $('#options').innerHTML = question.options.map((option, index) => `<button class="exam-option ${examState.draft === index ? 'selected' : ''}" data-option="${index}"><span>${'ABCD'[index]}</span>${option}</button>`).join('');
  document.querySelectorAll('[data-option]').forEach((button) => button.addEventListener('click', () => { examState.draft = Number(button.dataset.option); renderExam(); }));
  $('#exam-section-tabs').innerHTML = sections.map((section) => { const ids = questions.map((item, index) => item.section === section ? index : null).filter((index) => index !== null); const isActive = question.section === section; const done = ids.filter((index) => examState.answers[index] !== null).length; return `<button class="section-tab ${isActive ? 'active' : ''}" data-section="${section}">${section}<small>${done}/${ids.length}</small></button>`; }).join('');
  document.querySelectorAll('[data-section]').forEach((button) => button.addEventListener('click', () => { const index = questions.findIndex((item) => item.section === button.dataset.section); goToQuestion(index); }));
  renderPalette();
}

function renderPalette() {
  const states = { answered: countStatus('answered') + countStatus('answered-review'), review: countStatus('review') + countStatus('answered-review'), unanswered: countStatus('unanswered'), unvisited: countStatus('unvisited') };
  $('#palette-summary').innerHTML = `<span class="status-stat answered"><b>${states.answered}</b> Answered</span><span class="status-stat review"><b>${states.review}</b> Review</span><span class="status-stat unanswered"><b>${states.unanswered}</b> Unanswered</span><span class="status-stat unvisited"><b>${states.unvisited}</b> Not visited</span>`;
  $('#palette').innerHTML = sections.map((section) => { const items = questions.map((question, index) => ({ question, index })).filter((item) => item.question.section === section); return `<section class="palette-section"><b>${section}</b><div>${items.map(({ index }) => `<button data-question="${index}" class="palette-number ${statusOf(index)} ${index === examState.current ? 'current' : ''}">${index + 1}</button>`).join('')}</div></section>`; }).join('');
  document.querySelectorAll('[data-question]').forEach((button) => button.addEventListener('click', () => goToQuestion(Number(button.dataset.question))));
}

function showQuestionPaper() {
  const entries = questions.map((question, index) => `<button class="paper-question" data-paper-question="${index}"><b>Q${index + 1}</b><span>${question.section} · ${question.topic}</span><i class="legend-dot ${statusOf(index)}"></i></button>`).join('');
  openDialog(`<div class="dialog-head"><div><p>QUESTION PAPER</p><h2>All questions at a glance</h2></div><button class="dialog-close" data-action="close-exam-dialog">×</button></div><div class="paper-list">${entries}</div>`);
  document.querySelectorAll('[data-paper-question]').forEach((button) => button.addEventListener('click', () => { closeDialog(); goToQuestion(Number(button.dataset.paperQuestion)); }));
}
function openDialog(markup) { const dialog = $('#exam-dialog'); dialog.innerHTML = `<div class="exam-dialog">${markup}</div>`; dialog.hidden = false; }
function closeDialog() { $('#exam-dialog').hidden = true; $('#exam-dialog').innerHTML = ''; }
function requestSubmit() { saveQuestionTime(); const answered = examState.answers.filter((answer) => answer !== null).length; openDialog(`<div class="dialog-head"><div><p>READY TO SUBMIT?</p><h2>Review your test before you finish</h2></div><button class="dialog-close" data-action="close-exam-dialog">×</button></div><div class="submit-check"><span><b>${answered}</b> answered</span><span><b>${countStatus('review') + countStatus('answered-review')}</b> in review</span><span><b>${countStatus('unvisited')}</b> not visited</span></div><p class="dialog-copy">Saved responses will be scored now. Any option that is currently selected but not saved will not be evaluated.</p><div class="dialog-actions"><button class="clear-button" data-action="close-exam-dialog">Continue test</button><button class="submit-now" data-action="finish-submit">Submit and view analysis</button></div>`); }

function finishTest(autoSubmitted = false) {
  clearInterval(examTimer); closeDialog(); saveQuestionTime(); const elapsed = Math.max(1, Math.round((Date.now() - examState.startedAt) / 1000));
  const correct = examState.answers.reduce((sum, answer, index) => sum + Number(answer === questions[index].answer), 0); const wrong = examState.answers.filter((answer, index) => answer !== null && answer !== questions[index].answer).length; const attempted = correct + wrong; const score = Number((correct * 2 - wrong * 0.5).toFixed(1));
  const result = { date: new Date().toISOString(), exam: activeExamTitle, correct, wrong, attempted, score, timeTaken: elapsed, answers: examState.answers, review: [...examState.review] };
  localStorage.setItem('prepsutra-last-result', JSON.stringify(result)); window.PrepSutraAuth?.saveResult(result); $('#test-shell').hidden = true; $('#analysis-shell').hidden = false; renderAnalysis(result, autoSubmitted);
}

function renderAnalysis(result, autoSubmitted) {
  const accuracy = result.attempted ? Math.round((result.correct / result.attempted) * 100) : 0; const percentile = Math.max(8, Math.min(98, Math.round(44 + result.score * 2.5))); const rank = Math.max(1, 620 - Math.round(result.score * 18));
  const bySection = sections.map((section) => { const ids = questions.map((question, index) => question.section === section ? index : null).filter((index) => index !== null); const correct = ids.filter((index) => result.answers[index] === questions[index].answer).length; const attempted = ids.filter((index) => result.answers[index] !== null).length; const wrong = attempted - correct; return { section, total: ids.length, correct, attempted, wrong, score: Number((correct * 2 - wrong * .5).toFixed(1)), accuracy: attempted ? Math.round(correct / attempted * 100) : 0 }; });
  const bars = bySection.map((item) => `<div class="strength-row"><div><b>${item.section}</b><span>${item.correct}/${item.total} correct</span></div><div class="strength-track"><i style="width:${item.accuracy}%"></i></div><strong>${item.accuracy}%</strong></div>`).join('');
  const distribution = [18, 34, 52, 64, 57, 43, 28, 14].map((value, index) => `<span style="height:${value}%" title="${index + 1}-${index + 2} marks"></span>`).join('');
  $('#analysis-shell').innerHTML = `<header class="analysis-topbar"><a class="brand" href="#top" data-action="analysis-home"><span class="brand-mark">✓</span><span>Prep<span>Sutra</span></span></a><div><b>${activeExamTitle}</b><span>Practice Set 1 · completed</span></div><button class="outline-analysis" data-action="retake-test">Retake test</button><button class="primary-button small" data-action="analysis-home">Dashboard</button></header><main class="analysis-main"><section class="analysis-title"><div><p class="eyebrow">YOUR PERFORMANCE</p><h1>${autoSubmitted ? 'Time is up — here is your analysis.' : 'You completed the mock.'}</h1><p>Use the section insights below to decide what to practise next.</p></div><span class="analysis-badge">${percentile}<small>percentile</small></span></section><section class="metric-grid"><article><span class="metric-icon rank">#</span><div><b>${rank}</b><small>estimated rank</small></div></article><article><span class="metric-icon score">★</span><div><b>${result.score}<em>/ 20</em></b><small>score</small></div></article><article><span class="metric-icon attempt">✓</span><div><b>${result.attempted}<em>/ 10</em></b><small>attempted</small></div></article><article><span class="metric-icon accuracy">◎</span><div><b>${accuracy}%</b><small>accuracy</small></div></article><article><span class="metric-icon time">◷</span><div><b>${formatTime(result.timeTaken)}</b><small>time taken</small></div></article></section><section class="analysis-section"><div class="analysis-heading"><div><p class="eyebrow">SECTIONAL SUMMARY</p><h2>Where you gained and lost marks</h2></div><button class="text-control" data-action="analysis-review">Review answers →</button></div><div class="summary-table"><div class="summary-row summary-header"><span>Section</span><span>Score</span><span>Attempted</span><span>Accuracy</span><span>Focus</span></div>${bySection.map((item) => `<div class="summary-row"><b>${item.section}</b><span><strong>${item.score}</strong> / ${item.total * 2}</span><span>${item.attempted} / ${item.total}</span><span>${item.accuracy}%</span><span class="focus-tag ${item.accuracy >= 60 ? 'strong' : 'weak'}">${item.accuracy >= 60 ? 'Keep momentum' : 'Practise next'}</span></div>`).join('')}</div></section><section class="analysis-two-col"><article class="analysis-card"><p class="eyebrow">PERSONALISED FOCUS</p><h2>Strengths and weak areas</h2>${bars}<button class="link-button" data-action="analysis-review">Open question review <span>→</span></button></article><article class="analysis-card"><p class="eyebrow">SCORE DISTRIBUTION</p><h2>How this mock compares</h2><div class="distribution"><div class="distribution-bars">${distribution}</div><div class="distribution-labels"><span>0</span><span>5</span><span>10</span><span>15</span><span>20</span></div></div><div class="comparison"><span>You <b>${result.score}</b></span><span>Avg <b>10.4</b></span><span>Top <b>19.0</b></span></div></article></section><section class="review-panel" id="review-panel" hidden></section></main></section>`;
}
function showReview() {
  const result = JSON.parse(localStorage.getItem('prepsutra-last-result') || 'null'); if (!result) return;
  const panel = $('#review-panel'); panel.hidden = false; panel.innerHTML = `<div class="analysis-heading"><div><p class="eyebrow">QUESTION REVIEW</p><h2>Learn from every response</h2></div></div><div class="review-grid">${questions.map((question, index) => { const selected = result.answers[index]; const state = selected === null ? 'skip' : selected === question.answer ? 'good' : 'bad'; return `<article class="analysis-review ${state}"><b>Q${index + 1} · ${question.section}</b><h3>${question.text}</h3><p><strong>Your response:</strong> ${selected === null ? 'Not attempted' : question.options[selected]}</p><p><strong>Correct response:</strong> ${question.options[question.answer]}</p><small>${question.explanation}</small></article>`; }).join('')}</div>`; panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

document.addEventListener('click', (event) => {
  const action = event.target.closest('[data-action]')?.dataset.action; if (!action) return;
  if (action === 'scroll-catalog' || action === 'focus-search') scrollToCatalog();
  if (action === 'open-login') showModal('auth-modal'); if (action === 'show-tour') showModal('tour-modal'); if (action === 'close-modal') closeModals();
  if (action === 'start-test') startTest(); if (action === 'daily-challenge') startTest(); if (action === 'show-plan') { $('#planner').scrollIntoView({ behavior: 'smooth' }); showToast('Your focused study plan is ready below.'); }
  if (action === 'show-all') { activeFilter = 'All'; document.querySelectorAll('.filter').forEach((button) => button.classList.toggle('active', button.dataset.filter === 'All')); renderExams(); }
  if (action === 'exit-test') { clearInterval(examTimer); $('#instruction-shell').hidden = true; $('#test-shell').hidden = true; document.body.style.overflow = ''; }
  if (action === 'begin-exam') beginExam(); if (action === 'exam-save-next') { saveCurrent(); nextQuestion(); } if (action === 'exam-review-next') { saveCurrent(true); nextQuestion(); }
  if (action === 'exam-previous') { if (examState.current > 0) goToQuestion(examState.current - 1); } if (action === 'clear-response') { examState.draft = null; examState.answers[examState.current] = null; renderExam(); }
  if (action === 'question-paper') showQuestionPaper(); if (action === 'show-instructions') openDialog(`<div class="dialog-head"><div><p>TEST INSTRUCTIONS</p><h2>Keep your attempt on track</h2></div><button class="dialog-close" data-action="close-exam-dialog">×</button></div><ol class="dialog-instructions"><li>Save a response before moving on if you want it evaluated.</li><li>Mark for review keeps a reminder without losing the saved answer.</li><li>Use the question palette or section tabs to navigate at any time.</li><li>Your timer continues while this panel is open.</li></ol>`);
  if (action === 'exam-submit-request') requestSubmit(); if (action === 'close-exam-dialog') closeDialog(); if (action === 'finish-submit') finishTest(false);
  if (action === 'exam-fullscreen') { if (!document.fullscreenElement) document.documentElement.requestFullscreen?.(); else document.exitFullscreen?.(); }
  if (action === 'retake-test') startTest(); if (action === 'analysis-home') { $('#analysis-shell').hidden = true; document.body.style.overflow = ''; window.scrollTo({ top: 0, behavior: 'smooth' }); } if (action === 'analysis-review') showReview();
});

$('#filters').addEventListener('click', (event) => { const filter = event.target.closest('.filter'); if (!filter) return; activeFilter = filter.dataset.filter; document.querySelectorAll('.filter').forEach((button) => button.classList.toggle('active', button === filter)); renderExams(); });
$('#exam-search').addEventListener('input', renderExams);
$('#login-form').addEventListener('submit', (event) => { event.preventDefault(); });
document.addEventListener('keydown', (event) => { if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') { event.preventDefault(); scrollToCatalog(); } if (event.key === 'Escape') { closeModals(); closeDialog(); } });
renderExams();
