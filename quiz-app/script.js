
const questions = [
  {
    question: "Which language is used to structure web pages?",
    options: ["CSS", "HTML", "JavaScript", "Python"],
    answer: 1
  },
  {
    question: "Which language is used to style web pages?",
    options: ["HTML", "Python", "CSS", "Java"],
    answer: 2
  },
  {
    question: "Which keyword declares a variable in JavaScript?",
    options: ["let", "print", "style", "echo"],
    answer: 0
  },
  {
    question: "Which company developed JavaScript?",
    options: ["Google", "Microsoft", "Netscape", "Apple"],
    answer: 2
  },
  {
    question: "What does CSS stand for?",
    options: [
      "Computer Style Sheets",
      "Cascading Style Sheets",
      "Creative Style System",
      "Colorful Style Sheets"
    ],
    answer: 1
  },
  {
    question: "Which HTML tag creates a hyperlink?",
    options: ["<link>", "<href>", "<a>", "<url>"],
    answer: 2
  },
  {
    question: "Which method selects an element by ID?",
    options: [
      "getElementById()",
      "queryByClass()",
      "getElement()",
      "selectId()"
    ],
    answer: 0
  },
  {
    question: "Which symbol is used for comments in JavaScript?",
    options: ["<!-- -->", "//", "**", "##"],
    answer: 1
  },
  {
    question: "Which CSS property changes text color?",
    options: ["background", "font-size", "color", "text-style"],
    answer: 2
  },
  {
    question: "Which method adds an element at the end of an array?",
    options: ["push()", "pop()", "shift()", "join()"],
    answer: 0
  }
];

const startScreen = document.getElementById("start-screen");
const quizScreen = document.getElementById("quiz-screen");
const resultScreen = document.getElementById("result-screen");

const questionElement = document.getElementById("question");
const optionsElement = document.getElementById("options");

const nextBtn = document.getElementById("next-btn");
const previousBtn = document.getElementById("previous-btn");

let currentQuestion = 0;
let userAnswers = new Array(questions.length).fill(null);
let timeLeft = 900;
let timerInterval = null;

document.getElementById("start-btn").addEventListener("click", startQuiz);

function startQuiz() {
  currentQuestion = 0;
  userAnswers.fill(null);
  timeLeft = 900;

  startScreen.classList.add("hidden");
  resultScreen.classList.add("hidden");
  quizScreen.classList.remove("hidden");

  clearInterval(timerInterval);
  renderQuestion();
  startTimer();
}

function renderQuestion() {
  const q = questions[currentQuestion];

  questionElement.textContent = q.question;

  document.getElementById("question-count").textContent =
    `Question ${currentQuestion + 1} of ${questions.length}`;

  const progress = ((currentQuestion + 1) / questions.length) * 100;

  document.getElementById("progress-bar").style.width = progress + "%";
  document.getElementById("progress-text").textContent =
    Math.round(progress) + "%";

  optionsElement.innerHTML = "";

  q.options.forEach((option, index) => {
    const button = document.createElement("button");

    button.className = "option";
    button.textContent = `${String.fromCharCode(65 + index)}. ${option}`;

    if (userAnswers[currentQuestion] === index) {
      button.classList.add("selected");
    }

    button.addEventListener("click", () => {
      userAnswers[currentQuestion] = index;
      renderQuestion();
    });

    optionsElement.appendChild(button);
  });

  previousBtn.disabled = currentQuestion === 0;

  nextBtn.textContent =
    currentQuestion === questions.length - 1
      ? "Submit Quiz"
      : "Next →";

  renderNavigation();
}

function renderNavigation() {
  const navigation = document.getElementById("question-navigation");

  navigation.innerHTML = "";

  questions.forEach((_, index) => {
    const button = document.createElement("button");

    button.className = "nav-question";
    button.textContent = index + 1;

    if (index === currentQuestion) {
      button.classList.add("active");
    }

    if (userAnswers[index] !== null) {
      button.classList.add("answered");
    }

    button.addEventListener("click", () => {
      currentQuestion = index;
      renderQuestion();
    });

    navigation.appendChild(button);
  });
}

nextBtn.addEventListener("click", () => {
  if (currentQuestion < questions.length - 1) {
    currentQuestion++;
    renderQuestion();
  } else {
    finishQuiz();
  }
});

previousBtn.addEventListener("click", () => {
  if (currentQuestion > 0) {
    currentQuestion--;
    renderQuestion();
  }
});

function startTimer() {
  updateTimerDisplay();

  timerInterval = setInterval(() => {
    timeLeft--;

    updateTimerDisplay();

    if (timeLeft <= 0) {
      finishQuiz();
    }
  }, 1000);
}

function updateTimerDisplay() {
  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;

  document.getElementById("timer").textContent =
    `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

function finishQuiz() {
  clearInterval(timerInterval);

  const score = questions.reduce((total, question, index) => {
    return total + (userAnswers[index] === question.answer ? 1 : 0);
  }, 0);

  const wrong = questions.length - score;

  quizScreen.classList.add("hidden");
  resultScreen.classList.remove("hidden");

  document.getElementById("final-score").textContent =
    `${score}/${questions.length}`;

  document.getElementById("correct-count").textContent = score;
  document.getElementById("wrong-count").textContent = wrong;

  let message = "Keep Practicing!";

  if (score >= 9) {
    message = "Excellent Performance! 🏆";
  } else if (score >= 7) {
    message = "Great Job! 🎉";
  } else if (score >= 5) {
    message = "Good Effort! 👍";
  }

  document.getElementById("result-message").textContent = message;
}

document.getElementById("restart-btn").addEventListener("click", startQuiz);
