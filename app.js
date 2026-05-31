/* ==========================================================================
   AI QUIZ GENERATOR — MAIN APPLICATION SCRIPT (MINDFORGE)
   ========================================================================== */

// --- Audio Synthesizer (Native Web Audio API) ---
const SoundManager = {
    ctx: null,
    muted: localStorage.getItem('mf_muted') === 'true',

    init() {
        if (!this.ctx) {
            this.ctx = new (window.AudioContext || window.webkitAudioContext)();
        }
    },

    playClick() {
        if (this.muted) return;
        try {
            this.init();
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            
            osc.type = 'sine';
            osc.frequency.setValueAtTime(800, this.ctx.currentTime);
            
            gain.gain.setValueAtTime(0.06, this.ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.06);
            
            osc.start();
            osc.stop(this.ctx.currentTime + 0.06);
        } catch (e) { console.warn("Audio Context init failed:", e); }
    },

    playCorrect() {
        if (this.muted) return;
        try {
            this.init();
            const now = this.ctx.currentTime;
            
            const playTone = (freq, time, duration) => {
                const osc = this.ctx.createOscillator();
                const gain = this.ctx.createGain();
                osc.connect(gain);
                gain.connect(this.ctx.destination);
                
                osc.type = 'sine';
                osc.frequency.setValueAtTime(freq, time);
                
                gain.gain.setValueAtTime(0, time);
                gain.gain.linearRampToValueAtTime(0.12, time + 0.02);
                gain.gain.exponentialRampToValueAtTime(0.001, time + duration);
                
                osc.start(time);
                osc.stop(time + duration);
            };
            
            playTone(523.25, now, 0.25); // C5
            playTone(659.25, now + 0.06, 0.35); // E5
        } catch (e) { console.warn("Audio Context correct sound failed:", e); }
    },

    playIncorrect() {
        if (this.muted) return;
        try {
            this.init();
            const now = this.ctx.currentTime;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(140, now);
            osc.frequency.linearRampToValueAtTime(90, now + 0.22);
            
            gain.gain.setValueAtTime(0.15, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
            
            osc.start(now);
            osc.stop(now + 0.22);
        } catch (e) { console.warn("Audio Context incorrect sound failed:", e); }
    },

    playTriumph() {
        if (this.muted) return;
        try {
            this.init();
            const now = this.ctx.currentTime;
            
            const playTone = (freq, start, duration) => {
                const osc = this.ctx.createOscillator();
                const gain = this.ctx.createGain();
                osc.connect(gain);
                gain.connect(this.ctx.destination);
                
                osc.type = 'sine';
                osc.frequency.setValueAtTime(freq, start);
                gain.gain.setValueAtTime(0, start);
                gain.gain.linearRampToValueAtTime(0.1, start + 0.02);
                gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
                
                osc.start(start);
                osc.stop(start + duration);
            };
            
            // Uplifting major chord arpeggio
            playTone(261.63, now, 0.15); // C4
            playTone(329.63, now + 0.1, 0.15); // E4
            playTone(392.00, now + 0.2, 0.15); // G4
            playTone(523.25, now + 0.3, 0.45); // C5
        } catch (e) { console.warn("Audio Context triumph failed:", e); }
    }
};

// --- Particles Canvas Sparkle Engine (Score Celebration) ---
const ParticleSystem = {
    canvas: null,
    ctx: null,
    particles: [],
    animationId: null,
    colors: ['#8b5cf6', '#a78bfa', '#06b6d4', '#67e8f9', '#10b981', '#fbbf24', '#f472b6'],

    init() {
        this.canvas = document.getElementById('particle-canvas');
        this.ctx = this.canvas.getContext('2d');
        this.resize();
        window.addEventListener('resize', () => this.resize());
    },

    resize() {
        if (this.canvas) {
            this.canvas.width = window.innerWidth;
            this.canvas.height = window.innerHeight;
        }
    },

    spawn(count = 100) {
        this.particles = [];
        const x = this.canvas.width / 2;
        const y = this.canvas.height / 2;

        for (let i = 0; i < count; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = 2 + Math.random() * 8;
            this.particles.push({
                x,
                y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed - (1 + Math.random() * 4), // upwards bias
                size: 3 + Math.random() * 5,
                color: this.colors[Math.floor(Math.random() * this.colors.length)],
                alpha: 1,
                decay: 0.008 + Math.random() * 0.012,
                gravity: 0.15,
                rotation: Math.random() * Math.PI * 2,
                rotationSpeed: -0.1 + Math.random() * 0.2
            });
        }

        if (this.animationId) cancelAnimationFrame(this.animationId);
        this.tick();
    },

    tick() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        let active = false;

        for (let p of this.particles) {
            if (p.alpha <= 0) continue;
            active = true;

            p.x += p.vx;
            p.vy += p.gravity;
            p.y += p.vy;
            p.alpha -= p.decay;
            p.rotation += p.rotationSpeed;

            this.ctx.save();
            this.ctx.globalAlpha = p.alpha;
            this.ctx.translate(p.x, p.y);
            this.ctx.rotate(p.rotation);
            this.ctx.fillStyle = p.color;

            // Draw a tiny square/confetti piece
            this.ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
            this.ctx.restore();
        }

        if (active) {
            this.animationId = requestAnimationFrame(() => this.tick());
        } else {
            this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        }
    }
};

// --- Application State ---
const State = {
    apiKey: localStorage.getItem('mf_apikey') || '',
    activeView: 'api-gate-view',
    
    // Quiz Generation Configurations
    topic: 'JavaScript Advanced Concepts',
    count: 5,
    difficulty: 'Medium',
    tone: 'fun',
    apiModel: localStorage.getItem('mf_apimodel') || 'gemini-2.5-flash',
    timeLimit: parseInt(localStorage.getItem('mf_timelimit')) || 0,
    theme: localStorage.getItem('mf_theme') || 'dark',
    
    // Current Active Quiz Context
    currentQuiz: null,
    currentQuestionIdx: 0,
    userAnswers: [], // stores correct indices or option selections
    timeElapsed: 0,
    timerInterval: null,
    optionLocked: false,
    
    // History Store
    history: JSON.parse(localStorage.getItem('mf_history')) || []
};

// --- Inspirational Educational Quotes (Rotating on Loading) ---
const LoadingQuotes = [
    '"The mind is not a vessel to be filled, but a fire to be kindled." — Plutarch',
    '"Real knowledge is to know the extent of one\'s ignorance." — Confucius',
    '"Education is the kindling of a flame, not the filling of a vessel." — Socrates',
    '"The only true wisdom is in knowing you know nothing." — Socrates',
    '"Live as if you were to die tomorrow. Learn as if you were to live forever." — Mahatma Gandhi',
    '"It is the mark of an educated mind to be able to entertain a thought without accepting it." — Aristotle',
    '"Synthesizing intelligence grids... Aligning neuron mappings..."',
    '"Gemini is designing highly competitive distractor nodes..."',
    '"Consulting neural frameworks for tailored constructive logic..."'
];

// --- Core UI & Logic Controller ---
const App = {
    init() {
        // Init Subsystems
        ParticleSystem.init();
        this.setupSoundToggle();
        this.setupThemeToggle();
        
        // Initialize Selected Model Dropdown
        const modelSelect = document.getElementById('quiz-model');
        if (modelSelect && State.apiModel) {
            modelSelect.value = State.apiModel;
        }

        // Initialize Selected Time Limit Dropdown
        const timeLimitSelect = document.getElementById('quiz-time-limit');
        if (timeLimitSelect && State.timeLimit !== undefined) {
            timeLimitSelect.value = State.timeLimit;
        }
        
        // Dynamic Page/View Routing Setup
        this.routeView();

        // Register DOM Event Bindings
        this.bindEvents();

        // Refresh History Lists
        this.renderHistory();
    },

    // --- sound controls ---
    setupSoundToggle() {
        const toggleBtn = document.getElementById('sound-toggle');
        if (SoundManager.muted) {
            toggleBtn.classList.add('muted');
        } else {
            toggleBtn.classList.remove('muted');
        }
    },

    toggleMute() {
        SoundManager.muted = !SoundManager.muted;
        localStorage.setItem('mf_muted', SoundManager.muted);
        const toggleBtn = document.getElementById('sound-toggle');
        if (SoundManager.muted) {
            toggleBtn.classList.add('muted');
        } else {
            toggleBtn.classList.remove('muted');
        }
        SoundManager.playClick();
    },

    // --- Page Routing ---
    routeView() {
        // If API key is available, push directly to Dashboard, else Gate
        if (State.apiKey) {
            this.setAPIIndicator(true);
            this.showView('dashboard-view');
            document.getElementById('history-toggle').style.display = 'flex';
        } else {
            this.setAPIIndicator(false);
            this.showView('api-gate-view');
            document.getElementById('history-toggle').style.display = 'none';
        }
    },

    showView(viewId) {
        // Toggle active classes on view containers
        const views = document.querySelectorAll('.view');
        views.forEach(v => {
            if (v.id === viewId) {
                v.classList.add('active');
            } else {
                v.classList.remove('active');
            }
        });
        State.activeView = viewId;
        window.scrollTo({ top: 0, behavior: 'smooth' });
    },

    setAPIIndicator(active) {
        const dot = document.getElementById('indicator-dot');
        const text = document.getElementById('indicator-text');
        if (active) {
            dot.className = 'status-dot active';
            text.textContent = 'API Connected';
        } else {
            dot.className = 'status-dot inactive';
            text.textContent = 'API Disconnected';
        }
    },

    showErrorToast(message) {
        const toast = document.getElementById('api-error-toast');
        const msg = document.getElementById('api-error-message');
        msg.textContent = message;
        toast.style.display = 'flex';
        
        // Visual shake trigger
        toast.classList.remove('shake');
        void toast.offsetWidth; // trigger reflow
        toast.classList.add('shake');
    },

    hideErrorToast() {
        const toast = document.getElementById('api-error-toast');
        toast.style.display = 'none';
    },

    // --- DOM Action Bindings ---
    bindEvents() {
        // Connect Button Gate
        document.getElementById('btn-connect').addEventListener('click', () => this.handleKeyConnect());
        document.getElementById('gemini-key').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.handleKeyConnect();
        });

        // Config Page actions
        document.getElementById('btn-view-keys').addEventListener('click', () => {
            SoundManager.playClick();
            this.showView('api-gate-view');
        });

        document.getElementById('btn-generate').addEventListener('click', () => this.handleGenerateQuiz());

        // Header controls
        document.getElementById('sound-toggle').addEventListener('click', () => this.toggleMute());
        document.getElementById('theme-toggle').addEventListener('click', () => this.toggleTheme());
        document.getElementById('history-toggle').addEventListener('click', () => {
            SoundManager.playClick();
            this.showView('history-view');
        });

        // Quiz game players
        document.getElementById('btn-next-question').addEventListener('click', () => this.handleNextQuestion());
        document.getElementById('btn-quit-quiz').addEventListener('click', () => this.handleQuitQuiz());

        // Results screen
        document.getElementById('btn-results-reset').addEventListener('click', () => {
            SoundManager.playClick();
            this.showView('dashboard-view');
        });
        document.getElementById('btn-results-history').addEventListener('click', () => {
            SoundManager.playClick();
            this.showView('history-view');
        });

        // History page back and reset
        document.getElementById('btn-history-back').addEventListener('click', () => {
            SoundManager.playClick();
            this.showView('dashboard-view');
        });
        document.getElementById('btn-clear-history').addEventListener('click', () => this.handleClearHistory());
    },

    // --- Verification & Connection handlers ---
    async handleKeyConnect() {
        SoundManager.playClick();
        const keyInput = document.getElementById('gemini-key').value.trim();
        if (!keyInput) {
            this.showErrorToast("Key is missing. Please type your API key.");
            SoundManager.playIncorrect();
            return;
        }

        const btn = document.getElementById('btn-connect');
        const origText = btn.textContent;
        btn.textContent = "Verifying...";
        btn.disabled = true;

        try {
            // Attempt standard light request check
            const testUrl = `https://generativelanguage.googleapis.com/v1beta/models/${State.apiModel}:generateContent?key=${keyInput}`;
            const response = await fetch(testUrl, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    contents: [{ parts: [{ text: "Respond only with the word OK." }] }],
                    generationConfig: { maxOutputTokens: 5 }
                })
            });

            if (!response.ok) {
                const data = await response.json().catch(() => ({}));
                const detail = data.error?.message || `Status Code ${response.status}`;
                throw new Error(`Connection verification failed: ${detail}`);
            }

            // Connection successful! Save state
            State.apiKey = keyInput;
            localStorage.setItem('mf_apikey', keyInput);
            this.setAPIIndicator(true);
            this.hideErrorToast();
            
            // Slide transition to dashboard
            SoundManager.playCorrect();
            this.showView('dashboard-view');
            document.getElementById('history-toggle').style.display = 'flex';
        } catch (err) {
            console.error("API check failed:", err);
            this.showErrorToast(err.message || "Failed to authenticate. Check key details.");
            SoundManager.playIncorrect();
        } finally {
            btn.textContent = origText;
            btn.disabled = false;
        }
    },

    // --- Quiz Generation handlers ---
    async handleGenerateQuiz() {
        SoundManager.playClick();
        const topic = document.getElementById('quiz-topic').value.trim();
        if (!topic) {
            alert("Please supply a focus topic for your quiz.");
            return;
        }

        const countSelect = document.getElementById('quiz-count');
        const count = parseInt(countSelect.value);
        
        const toneSelect = document.getElementById('quiz-tone');
        const tone = toneSelect.value;

        const modelSelect = document.getElementById('quiz-model');
        const apiModel = modelSelect.value;
        State.apiModel = apiModel;
        localStorage.setItem('mf_apimodel', apiModel);

        const timeLimitSelect = document.getElementById('quiz-time-limit');
        const timeLimit = parseInt(timeLimitSelect.value);
        State.timeLimit = timeLimit;
        localStorage.setItem('mf_timelimit', timeLimit);

        // Fetch selected difficulty radio
        const difficultyRadios = document.getElementsByName('difficulty');
        let difficulty = 'Medium';
        for (let radio of difficultyRadios) {
            if (radio.checked) {
                difficulty = radio.value;
                break;
            }
        }

        // Store active generation parameters
        State.topic = topic;
        State.count = count;
        State.difficulty = difficulty;
        State.tone = tone;

        // Transition directly to Loader view
        this.showView('loading-view');
        
        // Start random quote rotation intervals
        let quoteIndex = 0;
        const quoteBox = document.getElementById('loading-quote');
        const quoteInterval = setInterval(() => {
            if (State.activeView !== 'loading-view') {
                clearInterval(quoteInterval);
                return;
            }
            quoteIndex = (quoteIndex + 1) % LoadingQuotes.length;
            quoteBox.textContent = LoadingQuotes[quoteIndex];
        }, 3500);

        try {
            // Build direct Gemini call
            const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${State.apiModel}:generateContent?key=${State.apiKey}`;
            
            // Format precise engineering prompt instructions
            const instructionPrompt = `Generate a ${count}-question multiple-choice quiz about "${topic}".
            The difficulty of the quiz must be exactly "${difficulty}".
            The Host Persona / Tone of the explanations and wording must be exactly "${tone === 'fun' ? 'engaging, casual, and witty' : tone === 'academic' ? 'rigorous, academic, and detail-oriented' : 'energetic, fast-paced speedrun tone'}".
            Ensure each question has exactly 4 unique and competitive choices (distractor nodes should be plausible).
            Include a detailed, helpful explanation detailing why the answer is correct and why other choices are incorrect.`;

            const requestPayload = {
                contents: [{ parts: [{ text: instructionPrompt }] }],
                generationConfig: {
                    responseMimeType: "application/json",
                    responseSchema: {
                        type: "OBJECT",
                        properties: {
                            title: { type: "STRING" },
                            description: { type: "STRING" },
                            questions: {
                                type: "ARRAY",
                                items: {
                                    type: "OBJECT",
                                    properties: {
                                        question: { type: "STRING" },
                                        options: {
                                            type: "ARRAY",
                                            items: { type: "STRING" }
                                        },
                                        correctAnswer: { type: "INTEGER", description: "Zero-based index of the correct option in options array (0 to 3)" },
                                        explanation: { type: "STRING", description: "Constructive summary details" }
                                    },
                                    required: ["question", "options", "correctAnswer", "explanation"]
                                }
                            }
                        },
                        required: ["title", "description", "questions"]
                    }
                }
            };

            const response = await fetch(endpoint, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(requestPayload)
            });

            if (!response.ok) {
                throw new Error(`Gemini service error: Code ${response.status}`);
            }

            const rawData = await response.json();
            const rawText = rawData.candidates?.[0]?.content?.parts?.[0]?.text;
            if (!rawText) {
                throw new Error("Empty content block returned by Gemini AI.");
            }

            // Parse response content schema
            const parsedQuiz = JSON.parse(rawText);
            if (!parsedQuiz.questions || parsedQuiz.questions.length === 0) {
                throw new Error("No structured questions could be formatted inside the schema.");
            }

            // Success loading! Initialize Quiz Engine State
            State.currentQuiz = parsedQuiz;
            State.currentQuestionIdx = 0;
            State.userAnswers = [];
            State.timeElapsed = 0;
            State.optionLocked = false;

            clearInterval(quoteInterval);
            
            // Play success transition and start Game
            SoundManager.playCorrect();
            this.startQuizGame();
        } catch (e) {
            console.error("Synthesizing error:", e);
            clearInterval(quoteInterval);
            alert(`Forge synthesis encountered an issue:\n${e.message || "Unknown error."}\n\nReturning to dashboard.`);
            this.showView('dashboard-view');
        }
    },

    // --- Quiz Core Engine Gameplay ---
    startQuizGame() {
        this.showView('quiz-view');
        this.renderQuestionCard();
        
        // Timer countdown/elapsed intervals
        if (State.timerInterval) clearInterval(State.timerInterval);
        const timerCounter = document.getElementById('quiz-time-counter');
        const timerBox = document.getElementById('quiz-timer-box');
        timerBox.className = 'quiz-timer'; // reset warning styles
        
        if (State.timeLimit > 0) {
            // Countdown Timer Mode
            State.timeElapsed = State.timeLimit;
            this.updateTimerDisplay(State.timeElapsed);
            
            State.timerInterval = setInterval(() => {
                State.timeElapsed--;
                this.updateTimerDisplay(State.timeElapsed);
                
                // Warnings under 10 seconds remaining
                if (State.timeElapsed <= 10) {
                    timerBox.classList.add('warning');
                }
                
                // Force quiz end when countdown ends
                if (State.timeElapsed <= 0) {
                    clearInterval(State.timerInterval);
                    SoundManager.playIncorrect();
                    alert("Time's up! Transitioning to scoring analysis.");
                    this.handleQuizEnd();
                }
            }, 1000);
        } else {
            // Untimed Countup Mode
            State.timeElapsed = 0;
            this.updateTimerDisplay(0);
            
            State.timerInterval = setInterval(() => {
                State.timeElapsed++;
                this.updateTimerDisplay(State.timeElapsed);
            }, 1000);
        }
    },

    renderQuestionCard() {
        State.optionLocked = false;
        const currentQuestion = State.currentQuiz.questions[State.currentQuestionIdx];
        
        // Counter text details
        document.getElementById('quiz-counter-text').textContent = `Question ${State.currentQuestionIdx + 1} of ${State.currentQuiz.questions.length}`;
        
        // Update horizontal progress metrics
        const progressPercentage = ((State.currentQuestionIdx) / State.currentQuiz.questions.length) * 100;
        document.getElementById('quiz-progressbar').style.width = `${progressPercentage}%`;

        // Render question text
        document.getElementById('quiz-question-body').textContent = currentQuestion.question;

        // Render multiple options list
        const optionsList = document.getElementById('quiz-options-list');
        optionsList.innerHTML = ''; // wipe old render lists

        const letters = ['A', 'B', 'C', 'D'];
        currentQuestion.options.forEach((optText, index) => {
            const btn = document.createElement('button');
            btn.className = 'option-button';
            btn.innerHTML = `
                <span class="option-letter">${letters[index]}</span>
                <span class="option-text-wrapper">${this.escapeHTML(optText)}</span>
            `;
            btn.addEventListener('click', () => this.handleOptionSelection(btn, index));
            optionsList.appendChild(btn);
        });

        // Hide explanation drawer
        const expBox = document.getElementById('explanation-box');
        expBox.className = 'explanation-drawer';
        
        // Disable "Next" controls
        const btnNext = document.getElementById('btn-next-question');
        btnNext.disabled = true;
        btnNext.querySelector('span').textContent = (State.currentQuestionIdx === State.currentQuiz.questions.length - 1) ? 'View Results' : 'Next Card';
    },

    handleOptionSelection(selectedButton, indexSelected) {
        if (State.optionLocked) return;
        State.optionLocked = true;

        const currentQuestion = State.currentQuiz.questions[State.currentQuestionIdx];
        const correctIndex = currentQuestion.correctAnswer;
        
        // Play corresponding sound waves
        const correct = indexSelected === correctIndex;
        if (correct) {
            SoundManager.playCorrect();
            selectedButton.classList.add('correct');
        } else {
            SoundManager.playIncorrect();
            selectedButton.classList.add('incorrect');
            
            // Glow highlight the correct answer card as helper
            const allButtons = document.getElementById('quiz-options-list').children;
            if (allButtons[correctIndex]) {
                allButtons[correctIndex].classList.add('correct');
            }
        }

        // Lock answers index in state
        State.userAnswers.push({
            selected: indexSelected,
            correct: correctIndex,
            isCorrect: correct
        });

        // Reveal constructive detail sliding drawer
        const expBox = document.getElementById('explanation-box');
        const expHeader = document.getElementById('explanation-header');
        const expHeaderText = document.getElementById('explanation-header-text');
        const expBodyText = document.getElementById('explanation-body-text');

        if (correct) {
            expHeader.className = 'explanation-title success-text';
            expHeaderText.textContent = 'Correct Insight';
        } else {
            expHeader.className = 'explanation-title error-text';
            expHeaderText.textContent = 'Incorrect Insight';
        }
        expBodyText.textContent = currentQuestion.explanation;
        expBox.classList.add('show');

        // Unlock next action button
        const btnNext = document.getElementById('btn-next-question');
        btnNext.disabled = false;
    },

    handleNextQuestion() {
        SoundManager.playClick();
        State.currentQuestionIdx++;

        if (State.currentQuestionIdx < State.currentQuiz.questions.length) {
            // Play next card transitions
            this.renderQuestionCard();
        } else {
            // End quiz, trigger score calculations
            this.handleQuizEnd();
        }
    },

    handleQuizEnd() {
        clearInterval(State.timerInterval);
        
        // Calculate scores
        const total = State.currentQuiz.questions.length;
        const correctCount = State.userAnswers.filter(a => a.isCorrect).length;
        const scorePercentage = Math.round((correctCount / total) * 100);

        // Render circular SVG metrics
        const strokeDashOffset = 439.8 - (439.8 * scorePercentage) / 100;
        const progressCircle = document.getElementById('radial-progress');
        
        // Force styling animations
        progressCircle.style.strokeDashoffset = 439.8;
        setTimeout(() => {
            progressCircle.style.strokeDashoffset = strokeDashOffset;
        }, 150);

        document.getElementById('score-text').textContent = `${scorePercentage}%`;
        document.getElementById('score-fraction').textContent = `${correctCount} of ${total} Correct`;

        // Render summary items
        const totalTimeSpent = State.timeLimit > 0 ? (State.timeLimit - State.timeElapsed) : State.timeElapsed;
        const minutes = Math.floor(totalTimeSpent / 60).toString().padStart(2, '0');
        const seconds = (totalTimeSpent % 60).toString().padStart(2, '0');
        const formattedTime = `${minutes}:${seconds}`;

        document.getElementById('results-time').textContent = formattedTime;
        document.getElementById('results-difficulty').textContent = State.difficulty;
        document.getElementById('results-topic').textContent = State.topic;

        // Show loading state for AI feedback
        const feedbackBox = document.getElementById('ai-evaluation-text');
        feedbackBox.textContent = "Synthesizing custom Gemini score feedback analysis...";

        // Transition to Results screen
        this.showView('results-view');

        // Trigger triumph chime and canvas spark animations if high index
        if (scorePercentage >= 70) {
            SoundManager.playTriumph();
            ParticleSystem.spawn(120);
        } else {
            SoundManager.playClick();
        }

        // Query custom Gemini score feedback analysis
        this.fetchAIEvaluation(correctCount, total, formattedTime);

        // Record completed quiz into Local Library Storage
        this.saveQuizToHistory(correctCount, total, formattedTime, scorePercentage);
    },

    async fetchAIEvaluation(correct, total, timeStr) {
        try {
            const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${State.apiModel}:generateContent?key=${State.apiKey}`;
            const feedbackPrompt = `The user completed a quiz on the topic "${State.topic}" under difficulty "${State.difficulty}".
            They scored ${correct} out of ${total} questions correctly.
            Their total elapsed time was ${timeStr}.
            Write a short, high-fidelity, custom evaluation of their performance and brief, concrete key study tips/areas they should focus on. Keep the tone of your text aligned with the Host Persona: "${State.tone}". Max 3 short sentences. Output ONLY plain text, no asterisks, no bullet list dashes, no markdown.`;

            const response = await fetch(endpoint, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    contents: [{ parts: [{ text: feedbackPrompt }] }],
                    generationConfig: { maxOutputTokens: 150 }
                })
            });

            if (response.ok) {
                const data = await response.json();
                const cleanText = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
                if (cleanText) {
                    document.getElementById('ai-evaluation-text').textContent = cleanText;
                    return;
                }
            }
            throw new Error("Invalid feedback block returned");
        } catch (e) {
            console.warn("AI custom evaluation failed:", e);
            document.getElementById('ai-evaluation-text').textContent = 
                `Excellent work! You answered ${correct} out of ${total} cards correctly in ${timeStr}. Continue practice to unlock master mastery index metrics in ${State.topic}.`;
        }
    },

    saveQuizToHistory(correct, total, timeStr, percentage) {
        const historyRecord = {
            id: 'quiz_' + Date.now(),
            date: new Date().toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }),
            topic: State.topic,
            difficulty: State.difficulty,
            time: timeStr,
            score: percentage,
            fraction: `${correct}/${total}`,
            quizData: State.currentQuiz // stores fully structured questions for playback replay!
        };

        // Append to list, limit to top 15 records
        State.history.unshift(historyRecord);
        if (State.history.length > 15) {
            State.history.pop();
        }

        // Save local
        localStorage.setItem('mf_history', JSON.stringify(State.history));
        this.renderHistory();
    },

    renderHistory() {
        const historyList = document.getElementById('history-list');
        const emptyState = document.getElementById('history-empty');

        if (State.history.length === 0) {
            historyList.innerHTML = '';
            emptyState.style.display = 'block';
            return;
        }

        emptyState.style.display = 'none';
        historyList.innerHTML = '';

        State.history.forEach(record => {
            const card = document.createElement('div');
            card.className = 'history-card';
            
            // Assign custom color scores
            let scoreClass = 'mid';
            if (record.score >= 80) scoreClass = 'high';
            else if (record.score < 50) scoreClass = 'low';

            card.innerHTML = `
                <div class="history-info" style="cursor: pointer;">
                    <h4 class="history-title">${this.escapeHTML(record.topic)}</h4>
                    <div class="history-meta">
                        <span class="history-meta-item">📅 ${record.date}</span>
                        <span class="history-meta-item">🧠 ${record.difficulty}</span>
                        <span class="history-meta-item">⏱️ ${record.time}</span>
                    </div>
                </div>
                <div class="history-actions">
                    <span class="history-score-badge ${scoreClass}">${record.fraction}</span>
                    <button class="btn-icon-only btn-delete" title="Delete Archive" style="border-color: rgba(239, 68, 68, 0.15); color: var(--color-error);">
                        🗑️
                    </button>
                </div>
            `;

            // Playback re-play bindings upon clicking information card row
            card.querySelector('.history-info').addEventListener('click', () => {
                SoundManager.playClick();
                State.currentQuiz = record.quizData;
                State.topic = record.topic;
                State.difficulty = record.difficulty;
                State.currentQuestionIdx = 0;
                State.userAnswers = [];
                State.timeElapsed = 0;
                this.startQuizGame();
            });

            // Delete action binding
            card.querySelector('.btn-delete').addEventListener('click', (e) => {
                e.stopPropagation(); // prevent card playback click triggering
                this.handleDeleteRecord(record.id);
            });

            historyList.appendChild(card);
        });
    },

    handleDeleteRecord(id) {
        SoundManager.playIncorrect();
        if (confirm("Are you sure you want to remove this record from your archives?")) {
            State.history = State.history.filter(item => item.id !== id);
            localStorage.setItem('mf_history', JSON.stringify(State.history));
            this.renderHistory();
        }
    },

    handleClearHistory() {
        SoundManager.playIncorrect();
        if (confirm("Warning: This will delete all generated quizzes in your Library. Proceed?")) {
            State.history = [];
            localStorage.setItem('mf_history', JSON.stringify(State.history));
            this.renderHistory();
        }
    },

    handleQuitQuiz() {
        SoundManager.playClick();
        if (confirm("Are you sure you want to quit the current session? Current progression will be lost.")) {
            clearInterval(State.timerInterval);
            this.showView('dashboard-view');
        }
    },

    // --- Helpers ---
    escapeHTML(str) {
        return str
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
    },

    setupThemeToggle() {
        if (State.theme === 'light') {
            document.body.classList.add('light-theme');
        } else {
            document.body.classList.remove('light-theme');
        }
    },

    toggleTheme() {
        State.theme = State.theme === 'dark' ? 'light' : 'dark';
        localStorage.setItem('mf_theme', State.theme);
        this.setupThemeToggle();
        SoundManager.playClick();
    },

    updateTimerDisplay(secondsTotal) {
        const timerCounter = document.getElementById('quiz-time-counter');
        if (timerCounter) {
            const minutes = Math.floor(secondsTotal / 60).toString().padStart(2, '0');
            const seconds = (secondsTotal % 60).toString().padStart(2, '0');
            timerCounter.textContent = `${minutes}:${seconds}`;
        }
    }
};

// Start the engine
document.addEventListener('DOMContentLoaded', () => App.init());
