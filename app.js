const emojis = ['😈', '💋', '🥵', '❤️🔥', '🤡', '💀', '🫦', '🍷', '🔥'];

const questions = [
  {
    text: "How fast does she usually reply?",
    answers: [
      { text: "Replies after 8 business days", points: 5 },
      { text: "Replies in 1-2 hours", points: 15 },
      { text: "Double texts me sometimes", points: 25 }
    ],
    multiplier: 1.0
  },
  {
    text: "Who starts conversations most of the time?",
    answers: [
      { text: "Always me bro", points: 5 },
      { text: "50-50", points: 15 },
      { text: "She sends reels first", points: 25 }
    ],
    multiplier: 1.0
  },
  {
    text: "What’s the max physical interaction so far?",
    answers: [
      { text: "Accidental hand touch 💀", points: 10 },
      { text: "Hugs and playful hitting", points: 20 },
      { text: "She rests her head on me", points: 30 }
    ],
    multiplier: 1.4
  },
  {
    text: "Does she text/call late at night?",
    answers: [
      { text: "Not really", points: 5 },
      { text: "Sometimes after 11", points: 15 },
      { text: "3AM trauma dumping sessions", points: 30 }
    ],
    multiplier: 1.5
  },
  {
    text: "Has she mentioned future plans together?",
    answers: [
      { text: "Never", points: 5 },
      { text: "Maybe someday", points: 15 },
      { text: "Already planning trips/restaurants", points: 30 }
    ],
    multiplier: 1.6
  }
];

const minPossibleScore = (5*1) + (5*1) + (10*1.4) + (5*1.5) + (5*1.6); // 5 + 5 + 14 + 7.5 + 8 = 39.5
const maxPossibleScore = (25*1) + (25*1) + (30*1.4) + (30*1.5) + (30*1.6); // 25 + 25 + 42 + 45 + 48 = 185

let currentQuestionIndex = 0;
let userScore = 0;
let aiMessagesInterval;

function initEmojis() {
  const layer = document.getElementById('emoji-layer');
  for (let i = 0; i < 15; i++) {
    const el = document.createElement('div');
    el.className = 'floating-emoji';
    el.innerText = emojis[Math.floor(Math.random() * emojis.length)];
    el.style.left = Math.random() * 100 + 'vw';
    el.style.animationDuration = (15 + Math.random() * 20) + 's';
    el.style.animationDelay = '-' + (Math.random() * 20) + 's';
    el.style.fontSize = (1.5 + Math.random() * 1.5) + 'rem';
    layer.appendChild(el);
  }
}

function switchScreen(screenId) {
  const screens = document.querySelectorAll('.screen');
  screens.forEach(s => {
    s.classList.remove('active');
    setTimeout(() => {
      if(!s.classList.contains('active')) s.style.display = 'none';
    }, 400); // Wait for transition
  });

  setTimeout(() => {
    const target = document.getElementById(screenId);
    if(target) {
      target.style.display = 'flex';
      // Trigger reflow
      void target.offsetWidth;
      target.classList.add('active');
    }
  }, 450);
}

function startQuiz() {
  currentQuestionIndex = 0;
  userScore = 0;
  renderQuestion();
  switchScreen('quiz-screen');
}

function renderQuestion() {
  const q = questions[currentQuestionIndex];
  document.getElementById('q-counter').innerText = `QUESTION ${currentQuestionIndex + 1} OF ${questions.length}`;
  document.getElementById('q-text').innerText = q.text;
  
  const progress = ((currentQuestionIndex) / questions.length) * 100;
  document.getElementById('progress-bar').style.width = progress + '%';

  const answersContainer = document.getElementById('answers-container');
  answersContainer.innerHTML = '';

  q.answers.forEach((ans) => {
    const btn = document.createElement('button');
    btn.className = 'answer-btn';
    btn.innerText = ans.text;
    btn.onclick = () => handleAnswer(btn, ans.points, q.multiplier);
    answersContainer.appendChild(btn);
  });
}

function handleAnswer(btn, points, multiplier) {
  // Disable all buttons temporarily
  const buttons = document.querySelectorAll('.answer-btn');
  buttons.forEach(b => b.style.pointerEvents = 'none');
  
  btn.classList.add('selected');
  userScore += (points * multiplier);

  setTimeout(() => {
    currentQuestionIndex++;
    if (currentQuestionIndex < questions.length) {
      // Small fade out effect for card
      const card = document.getElementById('quiz-card');
      card.style.opacity = '0';
      card.style.transform = 'translateY(10px)';
      
      setTimeout(() => {
        renderQuestion();
        card.style.opacity = '1';
        card.style.transform = 'translateY(0)';
      }, 300);
    } else {
      startAnalysis();
    }
  }, 600);
}

function startAnalysis() {
  switchScreen('ai-screen');
  const messages = [
    "Analyzing eye contact...",
    "Checking attachment levels...",
    "Reading delusion index...",
    "Scanning 'hehe' frequency...",
    "Calculating situationship probability...",
    userScore > 100 ? "Strong attachment signals detected..." : "Conversation imbalance detected...",
    userScore > 100 ? "Mutual interest levels increasing..." : "Risk of bro-zone increasing...",
    "Finalizing results..."
  ];
  
  let msgIdx = 0;
  const msgEl = document.getElementById('ai-msg');
  msgEl.innerText = messages[msgIdx];

  aiMessagesInterval = setInterval(() => {
    msgIdx++;
    if(msgIdx < messages.length) {
      msgEl.innerText = messages[msgIdx];
    }
  }, 600);

  setTimeout(() => {
    clearInterval(aiMessagesInterval);
    showResult();
  }, 4000);
}

function showResult() {
  switchScreen('result-screen');
  
  // Calculate percentage
  let percentage = ((userScore - minPossibleScore) / (maxPossibleScore - minPossibleScore)) * 100;
  
  // Add controlled randomness (-6 to +6)
  const randomBonus = Math.floor(Math.random() * 13) - 6;
  percentage += randomBonus;
  
  // Clamp
  percentage = Math.max(0, Math.min(100, Math.round(percentage)));
  
  animateValue("score-val", 0, percentage, 2000);
  
  setTimeout(() => {
    document.getElementById('result-content').classList.add('shake-it');
    setResultTier(percentage);
  }, 2100);
}

function animateValue(id, start, end, duration) {
  if (start === end) return;
  const obj = document.getElementById(id);
  let startTimestamp = null;
  const step = (timestamp) => {
    if (!startTimestamp) startTimestamp = timestamp;
    const progress = Math.min((timestamp - startTimestamp) / duration, 1);
    // Ease out cubic
    const easeOut = 1 - Math.pow(1 - progress, 3);
    obj.innerHTML = Math.floor(easeOut * (end - start) + start);
    if (progress < 1) {
      window.requestAnimationFrame(step);
    } else {
      obj.innerHTML = end;
    }
  };
  window.requestAnimationFrame(step);
}

function setResultTier(pct) {
  const titleEl = document.getElementById('res-title');
  const descEl = document.getElementById('res-desc');
  const resultContainer = document.getElementById('result-screen');
  
  // Reset classes
  resultContainer.className = 'screen active tier-0';
  
  if (pct <= 20) {
    titleEl.innerText = "💀 NAHI DEGI";
    descEl.innerText = "Bhai tu motivational reels dekh.";
    resultContainer.className = 'screen active tier-0';
  } else if (pct <= 40) {
    titleEl.innerText = "🤡 LAILA TERI LELEGI";
    descEl.innerText = "You are her emotional support animal.";
    resultContainer.className = 'screen active tier-1';
  } else if (pct <= 60) {
    titleEl.innerText = "📚 ITNI MEHNAT PADHAYI MEIN LAGALE";
    descEl.innerText = "Scope exists. But IIT easier lag raha.";
    resultContainer.className = 'screen active tier-2';
  } else if (pct <= 80) {
    titleEl.innerText = "😈 KUCH BHI HOSAKTA BABAJI";
    descEl.innerText = "Cook carefully. Game alive hai.";
    resultContainer.className = 'screen active tier-3';
  } else {
    titleEl.innerText = "🔥 BRO IS GETTING LAID";
    descEl.innerText = "Respectfully... start shopping for perfume.";
    resultContainer.className = 'screen active tier-4';
    createConfetti();
  }
}

function createConfetti() {
  const container = document.getElementById('result-screen');
  for (let i = 0; i < 50; i++) {
    const conf = document.createElement('div');
    conf.className = 'confetti';
    conf.style.left = Math.random() * 100 + '%';
    conf.style.top = '-10%';
    conf.style.backgroundColor = ['#ff4d8d', '#ff3b3b', '#ffffff', '#f2d74e'][Math.floor(Math.random() * 4)];
    
    // Animate via web animations API
    conf.animate([
      { transform: `translate3d(0,0,0) rotate(0deg)`, opacity: 1 },
      { transform: `translate3d(${Math.random()*200 - 100}px, 100vh, 0) rotate(${Math.random()*720}deg)`, opacity: 0 }
    ], {
      duration: Math.random() * 2000 + 1500,
      easing: 'cubic-bezier(.37,0,.63,1)',
      fill: 'forwards'
    });
    container.appendChild(conf);
  }
}

async function shareResult() {
  const score = document.getElementById('score-val').innerText;
  const title = document.getElementById('res-title').innerText;
  const desc = document.getElementById('res-desc').innerText;
  
  const shareText = `DEGI YA NAHI? 🤔\nResult: ${score}%\n${title}\n${desc}\n\nCheck your situationship probability now!`;
  
  if (navigator.share) {
    try {
      await navigator.share({
        title: 'DEGI YA NAHI?',
        text: shareText,
        url: window.location.href
      });
    } catch (err) {
      console.log('Error sharing', err);
    }
  } else {
    alert("Share this: \n\n" + shareText);
  }
}

// Build DOM structure
document.getElementById('app').innerHTML = `
  <!-- Home Screen -->
  <div id="home-screen" class="screen active">
    <h1 style="position:relative; z-index: 2;">DEGI<br>YA NAHI?</h1>
    <div class="subtitle" style="position:relative; z-index: 2;">India's most scientific situationship analyzer</div>
    <div class="disclaimer" style="position:relative; z-index: 2;">Results may emotionally damage you.</div>
    <button class="btn-primary" onclick="startQuiz()" style="position:relative; z-index: 2;">FIND OUT</button>
  </div>

  <!-- Quiz Screen -->
  <div id="quiz-screen" class="screen">
    <div class="progress-container">
      <div id="progress-bar" class="progress-bar"></div>
    </div>
    <div id="q-counter" class="question-counter"></div>
    <div id="quiz-card" class="glass-card" style="transition: all 0.3s ease;">
      <div id="q-text" class="question-text"></div>
      <div id="answers-container" style="display:flex; flex-direction:column; gap:1rem;"></div>
    </div>
  </div>

  <!-- AI Analysis Screen -->
  <div id="ai-screen" class="screen">
    <div class="ai-scanner">
      <div class="scanner-ring">
        <div class="scan-line"></div>
      </div>
      <div id="ai-msg" class="ai-message">Initializing...</div>
    </div>
  </div>

  <!-- Result Screen -->
  <div id="result-screen" class="screen" style="position:relative;">
    <div id="result-content" class="result-content">
      <div class="score-circle">
        <div style="text-align:center;">
          <span id="score-val" class="score-number">0</span><span class="score-percent">%</span>
        </div>
      </div>
      <div id="res-title" class="result-title"></div>
      <div id="res-desc" class="result-desc"></div>
      
      <div style="width:100%; margin-top:2rem;">
        <button class="btn-primary" onclick="shareResult()" style="margin-bottom:1rem; width:100%;">SHARE RESULT</button>
        <button class="btn-secondary" onclick="switchScreen('home-screen')">TRY AGAIN</button>
      </div>
    </div>
  </div>
`;

window.onload = initEmojis;
