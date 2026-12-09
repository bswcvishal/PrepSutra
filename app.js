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
  { section: 'English Language', text: 'Identify the part of the sentence that contains a grammatical error: “The committee | has submitted their report | to the board | for review.”', options: ['The committee', 'has submitted their report', 'to the board', 'for review'], answer: 1, explanation: '“Committee” is treated as singular here, so the pronoun should agree: “its report.”' },
  { section: 'English Language', text: 'Fill in the blank with the most appropriate phrase: “The manager hired him purely ______, despite his lack of experience.”', options: ['on the edge', 'at all costs', 'by the book', 'on merit'], answer: 3, explanation: '“On merit” means based on ability or achievement.' },
  { section: 'English Language', text: 'Select the most appropriate synonym of the word “Nadir”.', options: ['Apex', 'Zenith', 'Peak', 'Low point'], answer: 3, explanation: 'Nadir means the lowest point or state.' },
  { section: 'General Intelligence', text: 'Choose the correct passive voice transformation: “People eat rice in many countries.”', options: ['Rice was eaten by people in many countries.', 'Rice was eaten in many countries.', 'Rice is eaten in many countries.', 'Rice has been eaten by people in many countries.'], answer: 2, explanation: 'The present simple passive uses “is + past participle”: Rice is eaten.' },
  { section: 'General Intelligence', text: 'In a row of 30 students, Ravi is 12th from the left and Priya is 8th from the right. How many students are sitting between Ravi and Priya?', options: ['8', '9', '10', '11'], answer: 2, explanation: 'Priya is 23rd from the left (30 − 8 + 1). Between them: 23 − 12 − 1 = 10. Note: the supplied answer key appears to contain a discrepancy for this question.' },
  { section: 'Quantitative Aptitude', text: 'If x + y + z = 0, and x² + y² + z² = 32, find xy + yz + xz.', options: ['−16', '16', '−32', '32'], answer: 0, explanation: '(x + y + z)² = x² + y² + z² + 2(xy + yz + xz). So 0 = 32 + 2S, hence S = −16.' },
  { section: 'Quantitative Aptitude', text: 'The ratio of the speeds of a bike and a car is 4:5. If the bike travels 160 km in 4 hours, how far will the car travel in 5 hours?', options: ['200 km', '250 km', '300 km', '350 km'], answer: 1, explanation: 'Bike speed = 40 km/h. Car speed = 40 × 5/4 = 50 km/h. In 5 hours it travels 250 km.' },
  { section: 'Quantitative Aptitude', text: 'A sum amounts to ₹6,720 in 4 years and ₹7,680 in 6 years at simple interest. What is the annual rate of interest?', options: ['8%', '9%', '10%', '12%'], answer: 2, explanation: 'The two-year interest is ₹960, so annual interest is ₹480. Principal = 6720 − 4×480 = ₹4800. Rate = 480/4800 × 100 = 10%.' },
  { section: 'General Awareness', text: 'Tokyo Olympian C. A. Bhavani Devi is associated with which sport?', options: ['Fencing', 'Shooting', 'Badminton', 'Gymnastics'], answer: 0, explanation: 'C. A. Bhavani Devi is an Indian sabre fencer.' },
  { section: 'General Awareness', text: 'Which project is the world’s first inter-continental large wild carnivore translocation project?', options: ['Lion', 'Cheetah', 'Crocodile', 'Panther'], answer: 1, explanation: 'Project Cheetah involved translocating cheetahs from Africa to India.' },
];

let activeFilter = 'All';
let currentQuestion = 0;
let answers = Array(questions.length).fill(null);
let flags = new Set();
let startedAt = 0;
let timerInterval;
let toastTimer;

const $ = (selector) => document.querySelector(selector);
const savedExams = () => JSON.parse(localStorage.getItem('prepsutra-saved-exams') || '[]');
const setSavedExams = (list) => localStorage.setItem('prepsutra-saved-exams', JSON.stringify(list));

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
    const name = button.dataset.save;
    const list = savedExams();
    setSavedExams(list.includes(name) ? list.filter((item) => item !== name) : [...list, name]);
    renderExams();
    showToast(list.includes(name) ? `${name} removed from your saved exams.` : `${name} saved to your dashboard.`);
  }));
}

function showModal(id) { $(`#${id}`).hidden = false; document.body.style.overflow = 'hidden'; }
function closeModals() { document.querySelectorAll('.modal-backdrop').forEach((modal) => modal.hidden = true); document.body.style.overflow = ''; }
function showToast(message) { const toast = $('#toast'); toast.textContent = message; toast.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => toast.classList.remove('show'), 3200); }
function scrollToCatalog() { $('#catalog').scrollIntoView({ behavior: 'smooth', block: 'start' }); setTimeout(() => $('#exam-search').focus(), 550); }

function renderQuestion() {
  const question = questions[currentQuestion];
  $('#question-section').textContent = question.section;
  $('#question-count').textContent = `Question ${currentQuestion + 1} of ${questions.length}`;
  $('#question-text').textContent = question.text;
  $('#options').innerHTML = question.options.map((option, index) => `<button class="option ${answers[currentQuestion] === index ? 'selected' : ''}" data-option="${index}"><span class="option-letter">${'ABCD'[index]}</span><span>${option}</span></button>`).join('');
  document.querySelectorAll('[data-option]').forEach((option) => option.addEventListener('click', () => {
    answers[currentQuestion] = Number(option.dataset.option);
    renderQuestion(); renderPalette();
  }));
  renderPalette();
}

function renderPalette() {
  $('#palette').innerHTML = questions.map((_, index) => `<button data-question="${index}" class="${index === currentQuestion ? 'current' : ''} ${answers[index] !== null ? 'answered' : ''} ${flags.has(index) ? 'flagged' : ''}">${index + 1}</button>`).join('');
  $('#answered-count').textContent = `${answers.filter((answer) => answer !== null).length} / ${questions.length} answered`;
  document.querySelectorAll('[data-question]').forEach((button) => button.addEventListener('click', () => { currentQuestion = Number(button.dataset.question); renderQuestion(); }));
}

function updateTimer() {
  const remaining = Math.max(0, 30 * 60 - Math.floor((Date.now() - startedAt) / 1000));
  $('#timer').textContent = `${String(Math.floor(remaining / 60)).padStart(2, '0')}:${String(remaining % 60).padStart(2, '0')}`;
  if (remaining === 0) submitTest();
}

function startTest() {
  currentQuestion = 0; answers = Array(questions.length).fill(null); flags = new Set();
  $('#test-shell').hidden = false; document.body.style.overflow = 'hidden'; startedAt = Date.now();
  clearInterval(timerInterval); timerInterval = setInterval(updateTimer, 1000); updateTimer(); renderQuestion();
}

function submitTest() {
  clearInterval(timerInterval);
  const correct = answers.reduce((count, answer, index) => count + Number(answer === questions[index].answer), 0);
  const wrong = answers.filter((answer, index) => answer !== null && answer !== questions[index].answer).length;
  const attempted = correct + wrong;
  const score = (correct * 2 - wrong * .5).toFixed(1);
  const result = { date: new Date().toISOString(), exam: document.querySelector('.test-title b')?.textContent || 'SSC CHSL', correct, wrong, attempted, score };
  localStorage.setItem('prepsutra-last-result', JSON.stringify(result));
  window.PrepSutraAuth?.saveResult(result);
  $('#test-shell').hidden = true; document.body.style.overflow = ''; 
  const review = questions.map((question, index) => `<div class="review-row ${answers[index] === question.answer ? 'good' : answers[index] === null ? 'skip' : 'bad'}"><b>Q${index + 1}</b><div><strong>${answers[index] === question.answer ? 'Correct' : answers[index] === null ? 'Not attempted' : 'Review this'}</strong><span>${question.explanation}</span></div></div>`).join('');
  const modal = document.createElement('div');
  modal.className = 'modal-backdrop';
  modal.innerHTML = `<section class="modal results-modal"><button class="modal-close" aria-label="Close">×</button><p class="eyebrow">PRACTICE COMPLETE</p><h2>${score} marks <small>/ 20</small></h2><p>You answered <b>${correct} correctly</b>, ${wrong} incorrectly, and left ${questions.length - attempted} unattempted.</p><div class="result-stats"><span><b>${correct}</b> correct</span><span><b>${wrong}</b> wrong</span><span><b>${questions.length - attempted}</b> skipped</span></div><details><summary>Review explanations</summary>${review}</details><button class="primary-button close-result">Back to my plan <span>→</span></button></section>`;
  document.body.appendChild(modal);
  modal.querySelectorAll('.modal-close,.close-result').forEach((button) => button.addEventListener('click', () => { modal.remove(); showToast('Your result has been saved to your dashboard.'); }));
}

document.addEventListener('click', (event) => {
  const action = event.target.closest('[data-action]')?.dataset.action;
  if (!action) return;
  if (action === 'scroll-catalog') scrollToCatalog();
  if (action === 'focus-search') scrollToCatalog();
  if (action === 'open-login') showModal('auth-modal');
  if (action === 'show-tour') showModal('tour-modal');
  if (action === 'close-modal') closeModals();
  if (action === 'start-test') startTest();
  if (action === 'exit-test') { clearInterval(timerInterval); $('#test-shell').hidden = true; document.body.style.overflow = ''; }
  if (action === 'next-question') { if (currentQuestion < questions.length - 1) { currentQuestion += 1; renderQuestion(); } else showToast('This is the final question. Submit when ready.'); }
  if (action === 'previous-question') { if (currentQuestion > 0) { currentQuestion -= 1; renderQuestion(); } }
  if (action === 'flag-question') { flags.has(currentQuestion) ? flags.delete(currentQuestion) : flags.add(currentQuestion); renderPalette(); showToast(flags.has(currentQuestion) ? 'Marked for review.' : 'Review flag removed.'); }
  if (action === 'submit-test') submitTest();
  if (action === 'show-plan') { $('#planner').scrollIntoView({ behavior: 'smooth' }); showToast('Your focused three-task plan is ready below.'); }
  if (action === 'daily-challenge') { showToast('Daily challenge unlocked — begin with one reasoning question.'); startTest(); }
  if (action === 'show-all') { activeFilter = 'All'; document.querySelectorAll('.filter').forEach((button) => button.classList.toggle('active', button.dataset.filter === 'All')); renderExams(); $('#exam-grid').scrollIntoView({ behavior: 'smooth', block: 'center' }); }
});

$('#filters').addEventListener('click', (event) => { const filter = event.target.closest('.filter'); if (!filter) return; activeFilter = filter.dataset.filter; document.querySelectorAll('.filter').forEach((button) => button.classList.toggle('active', button === filter)); renderExams(); });
$('#exam-search').addEventListener('input', renderExams);
$('#login-form').addEventListener('submit', (event) => { event.preventDefault(); const name = $('#name-input').value.trim(); localStorage.setItem('prepsutra-user', name); closeModals(); showToast(`Welcome, ${name}. Your dashboard is ready.`); });
document.addEventListener('keydown', (event) => { if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') { event.preventDefault(); scrollToCatalog(); } if (event.key === 'Escape') closeModals(); });

renderExams();
