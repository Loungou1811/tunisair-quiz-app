document.addEventListener('DOMContentLoaded', () => {
    const quizContainer = document.getElementById('quiz-container');
    const questionArea = document.getElementById('question-area');
    const questionText = document.getElementById('question-text');
    const optionsContainer = document.getElementById('options-container');
    const submitBtn = document.getElementById('submit-btn');
    const feedbackArea = document.getElementById('feedback-area');
    const feedbackText = document.getElementById('feedback-text');
    const explanationArea = document.getElementById('explanation-area');
    const nextBtn = document.getElementById('next-btn');
    const scoreArea = document.getElementById('score-area');
    const currentScoreSpan = document.getElementById('current-score');
    const totalQuestionsSpan = document.getElementById('total-questions');
    const restartBtn = document.getElementById('restart-btn');

    // New DOM elements
    const chapterSelect = document.getElementById('chapter-select');
    const quizTitle = document.getElementById('quiz-title');
    const chapterTitle = document.getElementById('chapter-title');

    let currentQuestions = [];
    let currentQuestionIndex = 0;
    let score = 0;
    let selectedOption = null;

    // Map chapter numbers to their full titles for display
    const chapterTitles = {
        '1': 'Chapter 1: General',
        '2': 'Chapter 2: Operational Control',
        '3': 'Chapter 3: Quality System',
        '4': 'Chapter 4: Crew Composition',
        '5': 'Chapter 5: Flight Crew Member Qualification',
        '6': 'Chapter 6: Crew Health Precautions'
    };

    async function fetchQuestions(chapterNum) {
        const json_file_path = `questions_chapter${chapterNum}.json`;
        try {
            const response = await fetch(json_file_path);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            currentQuestions = await response.json();
            
            // Update quiz titles
            quizTitle.textContent = `Tunisair A320 Captain Upgrade Quiz`;
            chapterTitle.textContent = chapterTitles[chapterNum];

            initializeQuiz();
        } catch (error) {
            console.error(`Could not fetch questions for Chapter ${chapterNum}:`, error);
            questionText.textContent = `Error loading quiz questions for Chapter ${chapterNum}. Please try again.`;
            optionsContainer.innerHTML = ''; // Clear options
            submitBtn.classList.add('hidden');
            nextBtn.classList.add('hidden');
            feedbackArea.classList.add('hidden');
        }
    }

    function initializeQuiz() {
        currentQuestionIndex = 0;
        score = 0;
        quizContainer.classList.remove('hidden');
        scoreArea.classList.add('hidden');
        loadQuestion();
    }

    function loadQuestion() {
        if (currentQuestionIndex < currentQuestions.length) {
            const questionData = currentQuestions[currentQuestionIndex];
            questionText.textContent = questionData.question;
            optionsContainer.innerHTML = '';
            selectedOption = null;

            questionData.options.forEach((option, index) => {
                const button = document.createElement('button');
                button.textContent = option.text;
                button.classList.add('option-btn', 'w-full', 'py-2', 'px-4', 'rounded', 'text-left', 'transition', 'duration-300');
                button.addEventListener('click', () => selectOption(button, index));
                optionsContainer.appendChild(button);
            });

            submitBtn.classList.remove('hidden');
            nextBtn.classList.add('hidden');
            feedbackArea.classList.add('hidden');
            Array.from(optionsContainer.children).forEach(button => button.disabled = false); // Ensure buttons are enabled
        } else {
            showResults();
        }
    }

    function selectOption(button, index) {
        // Deselect previous option
        if (selectedOption) {
            selectedOption.classList.remove('selected');
        }
        // Select new option
        button.classList.add('selected');
        selectedOption = button;
        currentQuestions[currentQuestionIndex].selectedOptionIndex = index; // Store selected index
    }

    submitBtn.addEventListener('click', () => {
        if (selectedOption) {
            const questionData = currentQuestions[currentQuestionIndex];
            const selectedOptionIndex = questionData.selectedOptionIndex;
            const isCorrect = questionData.options[selectedOptionIndex].isCorrect;

            submitBtn.classList.add('hidden');
            nextBtn.classList.remove('hidden');
            feedbackArea.classList.remove('hidden');

            if (isCorrect) {
                score++;
                feedbackText.textContent = 'Correct!';
                feedbackText.classList.remove('text-red-500');
                feedbackText.classList.add('text-green-500');
                selectedOption.classList.add('correct');
            } else {
                feedbackText.textContent = 'Incorrect.';
                feedbackText.classList.remove('text-green-500');
                feedbackText.classList.add('text-red-500');
                selectedOption.classList.add('wrong');
                // Highlight correct answer
                const correctOption = questionData.options.findIndex(opt => opt.isCorrect);
                optionsContainer.children[correctOption].classList.add('correct');
            }
            explanationArea.textContent = questionData.explanation;

            // Disable all option buttons after submission
            Array.from(optionsContainer.children).forEach(button => button.disabled = true);
        } else {
            alert('Please select an option.');
        }
    });

    nextBtn.addEventListener('click', () => {
        currentQuestionIndex++;
        loadQuestion();
    });

    restartBtn.addEventListener('click', () => {
        initializeQuiz(); // Reset quiz state and load first question
    });

    function showResults() {
        quizContainer.classList.add('hidden');
        scoreArea.classList.remove('hidden');
        currentScoreSpan.textContent = score;
        totalQuestionsSpan.textContent = currentQuestions.length;
    }

    // Event listener for chapter selection
    chapterSelect.addEventListener('change', (event) => {
        const selectedChapter = event.target.value;
        fetchQuestions(selectedChapter);
    });

    // Initial load: fetch questions for the default selected chapter (Chapter 4)
    fetchQuestions(chapterSelect.value); 
});
