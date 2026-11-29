 //Nav Bar Buttons
// Handle submenu toggle
const sidebar = document.getElementById('sidebar');
const collapseBtn = document.getElementById('collapseBtn');

collapseBtn.addEventListener('click', () => {
  sidebar.classList.toggle('collapsed');
  collapseBtn.textContent = sidebar.classList.contains('collapsed') ? '≫' : '≪';
});

const submenuButtons = document.querySelectorAll('.submenu-btn');
submenuButtons.forEach(button => {
  button.addEventListener('click', () => {
    const submenu = button.nextElementSibling;
    submenu.style.display = submenu.style.display === 'block' ? 'none' : 'block';
  });
});

// selecting course dropdown menu - When clicked outside dropdown will close
function choose() {
  document.getElementById("courseSelect").classList.toggle("show");
}

window.onclick = function (event) {
  if (!event.target.matches(".courseSelect")) {
    var dropdowns = document.getElementsByClassName("allcourses");
    for (let i = 0; i < dropdowns.length; i++) {
      let drop = dropdowns[i];
      if (drop.classList.contains("show")) {
        drop.classList.remove("show")
      }
    }
  }
}

// Quiz Button 
function openQuiz() {
  const quizButton = document.getElementById('check');
  if (!quizButton) return;
  quizButton.addEventListener("click", function (event) {
    event.preventDefault();

    setTimeout(() => {


      const currentPage = window.location.pathname;

      if (currentPage.includes('sheet_phys1411.html')) {
        window.location.href = 'quiz_phys1411.html';
      }
      else if (currentPage.includes('sheet_math1300.html')) {
        window.location.href = 'quiz_math1300.html';
      }
      else if (currentPage.includes('sheet_math1311.html')) {
        window.location.href = 'quiz_math1311.html';
      }
      else if (currentPage.includes('sheet_math1019.html')) {
        window.location.href = 'quiz_math1019.html';
      }
      else {
        window.location.href = quizButton.href;
      }
    }, 400);     // <-- this delays the page turn by 0.4 seconds
  });
}

openQuiz();

function openTimer() {
  const openTimerButton = document.getElementById('toTimerPage');
  if (!openTimerButton) return;

  openTimerButton.addEventListener('click', function (event){
    event.preventDefault();
    
    setTimeout(() => {
    window.location.href = 'timer.html';
    }, 800);
  });
}

openTimer();


// Quiz Progress
function initializeProgress() {
  const questionContainers = document.querySelectorAll('.questions');
  if (!questionContainers.length) return;

  const total = document.getElementById('totalQuestions');
  const done = document.getElementById('questionsDone');
  const remaining = document.getElementById('questionsRemaining') || document.getElementById('quetionsRemaining');
  const progress = document.querySelector('.progress');

  const answeredCorrect = new Map();

  if (total) total.textContent = questionContainers.length;

  questionContainers.forEach((qContainer, index) => {
    const inputs = qContainer.querySelectorAll('input[type="radio"]');
    const output = qContainer.querySelector('.feedback');
    const feedbackT = output ? output.dataset.feedback || '' : '';

    inputs.forEach(input => {
      input.name = 'q' + (index + 1);

      input.addEventListener('change', () => {
        if (!input.checked) return;
        const isCorrect = input.dataset.correct === 'true';

        if (isCorrect) {
          output.value = 'Answer: Correct' + '\n' + 'Feedback: ' + feedbackT;
        } else {
          output.value = 'Answer: Incorrect' + '\n' + 'Feedback: ' + feedbackT;
        }
        
        answeredCorrect.set(index, !!isCorrect || !isCorrect);
        updateProgress();
      });
    });
  });


  
function updateProgress() {
    const total = questionContainers.length;
    const correctCount = Array.from(answeredCorrect.values()).filter(Boolean).length;

    if (done) done.textContent = correctCount;
    if (remaining) remaining.textContent = total - correctCount;
    if (progress) progress.style.width = Math.round((correctCount / total) * 100) + '%';
}
    // quiz data is stored in the server.js 
    fetch(`/addquiz?correct=${correctCount}&total=${total}`)
      .then(res => res.json())
      .then(data => console.log('Quiz saved:', data))
      .catch(err => console.error('Error saving quiz:', err));
}
  

initializeProgress();


//Study Timer
let mode = "stopwatch";

let stopwatchRunning = false;
let ms = 0;
let sec = 0;
let min = 0;
let hr = 0;
let stopwatchTimer;

let countdownTime = 0;
let countdownTimer;

const display = document.getElementById("time-display");
const minutesInput = document.getElementById("minutes-input");
const toggleBtn = document.getElementById("toggle-mode");

function updateDisplay() {
    if (mode === "stopwatch") {
        const h = hr.toString().padStart(2, "0");
        const m = min.toString().padStart(2, "0");
        const s = sec.toString().padStart(2, "0");
        const milli = ms.toString().padStart(2, "0");
        display.textContent = `${h}:${m}:${s}:${milli}`;
    } else {
        const m = Math.floor(countdownTime / 60).toString().padStart(2, "0");
        const s = (countdownTime % 60).toString().padStart(2, "0");
        display.textContent = `${m}:${s}`;
    }
}

function runStopwatch() {
    if (!stopwatchRunning) return;
    ms++;
    if (ms === 100) { 
      sec++; 
      ms = 0; 
    }
    if (sec === 60) { 
      min++; 
      sec = 0; 
    }
    if (min === 60) { 
      hr++; 
      min = 0; 
      sec = 0; 
    }
    updateDisplay();
    stopwatchTimer = setTimeout(runStopwatch, 10);
}

function startStopwatch() {
    if (!stopwatchRunning) {
        stopwatchRunning = true;
        runStopwatch();
    }
}

function stopStopwatch() {
    stopwatchRunning = false;
    clearTimeout(stopwatchTimer);

    const duration = hr*3600 + min*60 + sec; // in seconds
    fetch(`/addtimer?mode=stopwatch&duration=${duration}`)
      .then(res => res.json())
      .then(data => console.log('Stopwatch saved:', data))
      .catch(err => console.error('Error saving stopwatch:', err));
}



function resetStopwatch() {
    stopStopwatch();
    ms = sec = min = hr = 0;
    updateDisplay();
}

// Add this at the top with your other globals
const timerSound = new Audio('lo-fi-alarm-clock-243766.mp3'); 

function startCountdown() {
    clearInterval(countdownTimer);
    if (countdownTime <= 0) return;
    countdownTimer = setInterval(() => {
        countdownTime--;
        updateDisplay();

        if (countdownTime <= 0) {
            clearInterval(countdownTimer);

            // Play sound at the end of the timer
            timerSound.play().catch(err => console.log("Sound couldn't play:", err));
        }
    }, 1000);
}

function pauseCountdown() {
    clearInterval(countdownTimer);

    fetch(`/addtimer?mode=timer&duration=${countdownTime}`)
      .then(res => res.json())
      .then(data => console.log('Timer saved:', data))
      .catch(err => console.error('Error saving timer:', err));
}

function resetCountdown() {
    clearInterval(countdownTimer);
    countdownTime = 0;
    updateDisplay();
}

function setCountdown() {
    const mins = parseInt(minutesInput.value);
    if (!isNaN(mins) && mins >= 0) {
        countdownTime = mins * 60;
        updateDisplay();
    }
}

toggleBtn.addEventListener("click", () => {
    if (mode === "stopwatch") {
        stopStopwatch();
        mode = "timer";
        display.textContent = "00:00";
    } else {
        pauseCountdown();
        mode = "stopwatch";
        updateDisplay();
    }
});

document.getElementById("start-btn").addEventListener("click", () => {
    if (mode === "stopwatch") startStopwatch();
    else startCountdown();
});

document.getElementById("pause-btn").addEventListener("click", () => {
    if (mode === "stopwatch") stopStopwatch();
    else pauseCountdown();
});

document.getElementById("reset-btn").addEventListener("click", () => {
    if (mode === "stopwatch") resetStopwatch();
    else resetCountdown();
});

document.getElementById("set-btn").addEventListener("click", () => {
    if (mode === "timer") setCountdown();
});



// Vitest Testing, comment out this line if you are not using Vitest!
export { runStopwatch, setCountdown, updateDisplay, startStopwatch, stopStopwatch };
