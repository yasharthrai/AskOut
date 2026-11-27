(function () {
  'use strict';

  const C = window.SITE_CONTENT;
  if (!C) return;

  const SCREEN_ORDER = [
    'loader',
    'certificate',
    'terms',
    'pitchVsReality',
    'miniGame',
    'fortune',
    'rateMe',
    'finale',
  ];

  const state = {
    currentIndex: 0,
    laughs: 0,
    certStamped: false,
    loaderDone: false,
    termsState: {},
    stickyWarningShown: false,
    fortuneTapped: false,
    lastFortuneIdx: -1,
    ratings: {},
    ratingAdjusted: false,
    dodgeCount: 0,
    finaleAccepted: false,
  };

  C.screens.rateMe.categories.forEach((cat) => {
    state.ratings[cat.id] = cat.initial;
  });

  // Initialize default checkbox states from content.js
  C.screens.terms.checkboxes.forEach((item) => {
    state.termsState[item.id] = Boolean(item.preChecked);
  });

  // DOM References
  const stageEl = document.getElementById('screen-stage');
  const stepPillEl = document.getElementById('hud-step-pill');
  const laughsPillEl = document.getElementById('hud-laughs-pill');
  const laughsEmojiEl = document.getElementById('laughs-emoji');
  const laughsLabelEl = document.getElementById('laughs-label');
  const laughsCountEl = document.getElementById('laughs-count');
  const progressFillEl = document.getElementById('progress-track-fill');
  const devStepBarEl = document.getElementById('dev-step-bar');
  const confettiLayerEl = document.getElementById('confetti-layer');

  let loaderTimer = null;
  let activeGameCleanup = null;

  function initMeta() {
    document.title = C.meta.pageTitle;
    laughsEmojiEl.textContent = C.meta.laughsEmoji;
    laughsLabelEl.textContent = C.meta.laughsLabel;
    devStepBarEl.setAttribute('aria-label', C.meta.navAriaLabel);
  }

  function addLaugh(amount = 1) {
    state.laughs += amount;
    laughsCountEl.textContent = String(state.laughs);
    laughsPillEl.classList.remove('bump');
    void laughsPillEl.offsetWidth;
    laughsPillEl.classList.add('bump');
  }

  function burstConfetti(count = 24) {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const colors = ['#FFE27A', '#FF7A66', '#BFEBD8', '#CDE8FF'];
    for (let i = 0; i < count; i += 1) {
      const piece = document.createElement('span');
      piece.className = 'confetti-piece';
      piece.style.left = `${Math.random() * 100}%`;
      piece.style.backgroundColor = colors[i % colors.length];
      piece.style.setProperty('--dx', `${(Math.random() - 0.5) * 140}px`);
      piece.style.setProperty('--rot', `${Math.random() * 720 - 360}deg`);
      piece.style.animationDelay = `${Math.random() * 0.25}s`;
      confettiLayerEl.appendChild(piece);
      piece.addEventListener('animationend', () => piece.remove());
    }
  }

  function updateHud() {
    const current = state.currentIndex + 1;
    const total = SCREEN_ORDER.length;
    stepPillEl.textContent = C.meta.stepFormat
      .replace('{current}', String(current))
      .replace('{total}', String(total));
    progressFillEl.style.width = `${(current / total) * 100}%`;

    devStepBarEl.innerHTML = '';
    SCREEN_ORDER.forEach((key, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `dev-step-dot${idx === state.currentIndex ? ' active' : ''}`;
      btn.textContent = String(idx + 1);
      btn.addEventListener('click', () => goToScreen(idx));
      devStepBarEl.appendChild(btn);
    });
  }

  function goToScreen(index) {
    if (loaderTimer) {
      clearTimeout(loaderTimer);
      loaderTimer = null;
    }
    if (activeGameCleanup) {
      activeGameCleanup();
      activeGameCleanup = null;
    }
    state.currentIndex = Math.max(0, Math.min(SCREEN_ORDER.length - 1, index));
    updateHud();
    renderCurrentScreen();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function nextScreen() {
    if (state.currentIndex < SCREEN_ORDER.length - 1) {
      goToScreen(state.currentIndex + 1);
    }
  }

  function createEl(tag, className, text) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text !== undefined) el.textContent = text;
    return el;
  }

  function renderHeader(screenData, tagVariant = '') {
    const frag = document.createDocumentFragment();
    frag.appendChild(createEl('span', `sticker-tag ${tagVariant}`.trim(), screenData.tag));
    frag.appendChild(createEl('h1', 'screen-title', screenData.title));
    if (screenData.subtitle) {
      frag.appendChild(createEl('p', 'screen-subtitle', screenData.subtitle));
    }
    return frag;
  }

  /* 1. Fake Loading Screen */
  function renderLoader() {
    const data = C.screens.loader;
    const card = createEl('section', 'screen-card');
    card.appendChild(renderHeader(data));

    const box = createEl('div', 'loader-box');
    const percentEl = createEl('div', 'loader-percent', '0%');
    const barOuter = createEl('div', 'loader-bar-outer');
    const barInner = createEl('div', 'loader-bar-inner');
    barOuter.appendChild(barInner);
    const statusEl = createEl('p', 'loader-status', '');
    box.append(percentEl, barOuter, statusEl);
    card.appendChild(box);

    const revealBtn = createEl('button', 'btn btn-primary btn-full', data.revealButton);
    revealBtn.type = 'button';
    revealBtn.disabled = !state.loaderDone;
    revealBtn.addEventListener('click', () => {
      addLaugh(1);
      burstConfetti(18);
      nextScreen();
    });
    card.appendChild(revealBtn);

    stageEl.innerHTML = '';
    stageEl.appendChild(card);

    if (state.loaderDone) {
      const last = data.statusLines[data.statusLines.length - 1];
      percentEl.textContent = `${last.pct}%`;
      barInner.style.width = `${last.pct}%`;
      statusEl.textContent = last.text;
      revealBtn.disabled = false;
      return;
    }

    let step = 0;
    const runStep = () => {
      if (step >= data.statusLines.length) {
        state.loaderDone = true;
        revealBtn.disabled = false;
        revealBtn.classList.add('wobble');
        return;
      }
      const item = data.statusLines[step];
      percentEl.textContent = `${item.pct}%`;
      barInner.style.width = `${item.pct}%`;
      statusEl.textContent = item.text;
      step += 1;
      loaderTimer = setTimeout(runStep, 850);
    };
    runStep();
  }

  /* 2. Official Certificate */
  function renderCertificate() {
    const data = C.screens.certificate;
    const card = createEl('section', 'screen-card bg-sky');
    card.appendChild(renderHeader(data, 'coral'));

    const paper = createEl('div', 'certificate-paper');
    paper.appendChild(createEl('small', '', data.headerText));
    paper.appendChild(createEl('div', 'cert-recipient', C.names.her));
    paper.appendChild(createEl('p', '', data.awardText));
    paper.appendChild(createEl('small', '', data.signedBy));

    const stamp = createEl(
      'div',
      `cert-stamp${state.certStamped ? ' stamped' : ''}`,
      data.stampText
    );
    paper.appendChild(stamp);
    card.appendChild(paper);

    const feedback = createEl(
      'p',
      'sticky-note-msg',
      state.certStamped ? data.stampedFeedback : ''
    );
    card.appendChild(feedback);

    const stampBtn = createEl('button', 'btn btn-yellow btn-full', data.stampButton);
    stampBtn.type = 'button';
    stampBtn.addEventListener('click', () => {
      if (!state.certStamped) {
        state.certStamped = true;
        addLaugh(1);
        burstConfetti(20);
      }
      stamp.classList.add('stamped');
      paper.classList.remove('wobble');
      void paper.offsetWidth;
      paper.classList.add('wobble');
      feedback.textContent = data.stampedFeedback;
      nextBtn.disabled = false;
    });

    const nextBtn = createEl('button', 'btn btn-primary btn-full', data.nextButton);
    nextBtn.type = 'button';
    nextBtn.disabled = !state.certStamped;
    nextBtn.addEventListener('click', nextScreen);

    card.append(stampBtn, nextBtn);
    stageEl.innerHTML = '';
    stageEl.appendChild(card);
  }

  /* 3. Terms & Conditions Gag */
  function renderTerms() {
    const data = C.screens.terms;
    const card = createEl('section', 'screen-card');
    card.appendChild(renderHeader(data, 'mint'));

    const scrollBox = createEl('div', 'terms-scroll-box');
    data.scrollClauses.forEach((line) => {
      scrollBox.appendChild(createEl('p', '', line));
    });
    card.appendChild(scrollBox);

    const checksWrap = createEl('div', 'terms-checks');
    const msgEl = createEl('p', 'sticky-note-msg', '');
    const nextBtn = createEl('button', 'btn btn-primary btn-full', data.nextButton);
    nextBtn.type = 'button';

    const syncNextState = () => {
      const allChecked = data.checkboxes.every((c) => state.termsState[c.id]);
      nextBtn.disabled = !allChecked;
      if (!allChecked && !msgEl.textContent) {
        msgEl.textContent = data.incompleteHint;
      } else if (allChecked && msgEl.textContent === data.incompleteHint) {
        msgEl.textContent = '';
      }
    };

    data.checkboxes.forEach((item) => {
      const row = createEl('label', 'term-check-row');
      const input = document.createElement('input');
      input.type = 'checkbox';
      input.checked = Boolean(state.termsState[item.id]);

      input.addEventListener('change', () => {
        if (item.sticky && state.termsState[item.id] && !input.checked) {
          // Cannot be un-ticked once ticked!
          input.checked = true;
          state.termsState[item.id] = true;
          msgEl.textContent = item.stickyWarning;
          row.classList.remove('wobble');
          void row.offsetWidth;
          row.classList.add('wobble');
          if (!state.stickyWarningShown) {
            state.stickyWarningShown = true;
            addLaugh(1);
          }
        } else {
          state.termsState[item.id] = input.checked;
          if (input.checked) {
            addLaugh(1);
          }
        }
        syncNextState();
      });

      row.append(input, createEl('span', '', item.label));
      checksWrap.appendChild(row);
    });

    nextBtn.addEventListener('click', nextScreen);
    syncNextState();

    card.append(checksWrap, msgEl, nextBtn);
    stageEl.innerHTML = '';
    stageEl.appendChild(card);
  }

  /* 4. The Pitch vs Reality */
  function renderPitchVsReality() {
    const data = C.screens.pitchVsReality;
    const card = createEl('section', 'screen-card bg-mint');
    card.appendChild(renderHeader(data));

    const grid = createEl('div', 'vs-grid');
    const leftCol = createEl('div', 'vs-col pitch');
    leftCol.appendChild(createEl('div', 'vs-col-head', data.leftHeader));
    const rightCol = createEl('div', 'vs-col reality');
    rightCol.appendChild(createEl('div', 'vs-col-head', data.rightHeader));

    data.pairs.forEach((pair) => {
      leftCol.appendChild(createEl('div', 'vs-item', pair.pitch));
      rightCol.appendChild(createEl('div', 'vs-item', pair.reality));
    });

    grid.append(leftCol, rightCol);
    card.appendChild(grid);

    const nextBtn = createEl('button', 'btn btn-primary btn-full', data.nextButton);
    nextBtn.type = 'button';
    nextBtn.addEventListener('click', () => {
      addLaugh(1);
      nextScreen();
    });
    card.appendChild(nextBtn);

    stageEl.innerHTML = '';
    stageEl.appendChild(card);
  }

  /* 5. Mini-game: Dodge the Red Flag */
  function renderMiniGame() {
    const data = C.screens.miniGame;
    const card = createEl('section', 'screen-card bg-yellow');
    card.appendChild(renderHeader(data, 'coral'));

    const hud = createEl('div', 'game-hud');
    const scoreStat = createEl('div', 'game-stat');
    scoreStat.append(createEl('span', '', data.scoreLabel));
    const scoreVal = createEl('strong', '', `0 / ${TARGET_SCORE}`);
    scoreStat.appendChild(scoreVal);

    const timeStat = createEl('div', 'game-stat');
    timeStat.append(createEl('span', '', data.timeLabel));
    const timeVal = createEl('strong', '', `${ROUND_SECONDS}${data.secondsSuffix}`);
    timeStat.appendChild(timeVal);

    const livesStat = createEl('div', 'game-stat');
    livesStat.append(createEl('span', '', data.livesLabel));
    const livesVal = createEl('strong', '', data.heartEmoji.repeat(MAX_LIVES));
    livesStat.appendChild(livesVal);

    hud.append(scoreStat, timeStat, livesStat);
    card.appendChild(hud);

    const boardWrap = createEl('div', 'game-board-wrap');
    const canvas = document.createElement('canvas');
    canvas.className = 'game-canvas';
    boardWrap.appendChild(canvas);

    const overlay = createEl('div', 'game-overlay');
    const overlayTitle = createEl('h2', 'game-result-title', data.title);
    const overlayText = createEl('p', 'screen-subtitle', data.instructions);
    const startBtn = createEl('button', 'btn btn-primary', data.startButton);
    startBtn.type = 'button';
    overlay.append(overlayTitle, overlayText, startBtn);
    boardWrap.appendChild(overlay);
    card.appendChild(boardWrap);

    const statusLine = createEl('p', 'sticky-note-msg', '');
    card.appendChild(statusLine);

    const nextBtn = createEl('button', 'btn btn-mint btn-full', data.nextButton);
    nextBtn.type = 'button';
    nextBtn.disabled = true;
    nextBtn.addEventListener('click', nextScreen);
    card.appendChild(nextBtn);

    stageEl.innerHTML = '';
    stageEl.appendChild(card);

    const ctx = canvas.getContext('2d');
    const TARGET_SCORE = data.targetScore || 8;
    const ROUND_SECONDS = data.roundSeconds || 18;
    const MAX_LIVES = data.maxLives || 3;

    let animId = null;
    let running = false;
    let width = 320;
    let height = 310;
    let playerX = 160;
    const playerWidth = 76;
    const playerHeight = 32;
    let score = 0;
    let lives = MAX_LIVES;
    let timeLeft = ROUND_SECONDS;
    let lastTime = 0;
    let spawnTimer = 0;
    let items = [];
    let pops = [];

    function resizeCanvas() {
      const rect = boardWrap.getBoundingClientRect();
      width = Math.max(240, Math.floor(rect.width));
      height = Math.max(240, Math.floor(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      playerX = Math.max(playerWidth / 2, Math.min(width - playerWidth / 2, playerX));
    }

    function updateHudStats() {
      scoreVal.textContent = `${score} / ${TARGET_SCORE}`;
      timeVal.textContent = `${Math.max(0, Math.ceil(timeLeft))}${data.secondsSuffix}`;
      livesVal.textContent = lives > 0 ? data.heartEmoji.repeat(lives) : data.brokenHeartEmoji;
    }

    function spawnItem() {
      const isFlag = Math.random() < 0.44;
      if (isFlag) {
        const label = data.redFlags[Math.floor(Math.random() * data.redFlags.length)];
        const pillW = Math.min(width - 24, Math.max(118, label.length * 7.2 + 34));
        items.push({
          type: 'flag',
          text: `${data.flagEmoji} ${label}`,
          x: pillW / 2 + 8 + Math.random() * Math.max(10, width - pillW - 16),
          y: -20,
          w: pillW,
          h: 30,
          vy: 120 + Math.random() * 55,
        });
      } else {
        const good = data.goodItems[Math.floor(Math.random() * data.goodItems.length)];
        items.push({
          type: 'good',
          text: `${good.emoji} ${good.label}`,
          x: 48 + Math.random() * Math.max(10, width - 96),
          y: -20,
          w: 84,
          h: 32,
          vy: 110 + Math.random() * 50,
        });
      }
    }

    function drawRoundRect(x, y, w, h, r, fill, stroke) {
      const radius = Math.min(r, w / 2, h / 2);
      ctx.beginPath();
      ctx.moveTo(x + radius, y);
      ctx.lineTo(x + w - radius, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
      ctx.lineTo(x + w, y + h - radius);
      ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
      ctx.lineTo(x + radius, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
      ctx.lineTo(x, y + radius);
      ctx.quadraticCurveTo(x, y, x + radius, y);
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = stroke;
      ctx.stroke();
    }

    function drawFrame() {
      ctx.clearRect(0, 0, width, height);

      // Falling items
      items.forEach((it) => {
        const left = it.x - it.w / 2;
        const top = it.y - it.h / 2;
        const bg = it.type === 'flag' ? '#FF7A66' : '#BFEBD8';
        drawRoundRect(left, top, it.w, it.h, 14, bg, '#2B2B3A');
        ctx.fillStyle = it.type === 'flag' ? '#FFFFFF' : '#2B2B3A';
        ctx.font = '700 12px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(it.text, it.x, it.y + 0.5);
      });

      // Player catcher
      const py = height - 42;
      drawRoundRect(
        playerX - playerWidth / 2,
        py,
        playerWidth,
        playerHeight,
        16,
        '#FFE27A',
        '#2B2B3A'
      );
      ctx.fillStyle = '#2B2B3A';
      ctx.font = '700 13px Fredoka, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(data.catcherLabel, playerX, py + playerHeight / 2 + 0.5);

      // Floating pops
      pops.forEach((p) => {
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.fillStyle = p.color;
        ctx.font = '700 14px Fredoka, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(p.text, p.x, p.y);
        ctx.globalAlpha = 1;
      });
    }

    function endGame(won) {
      running = false;
      if (animId) {
        cancelAnimationFrame(animId);
        animId = null;
      }
      overlayTitle.textContent = won ? data.winTitle : data.loseTitle;
      overlayText.textContent = won ? data.winText : data.loseText;
      startBtn.textContent = data.replayButton;
      overlay.classList.remove('hidden');
      nextBtn.disabled = false;
      addLaugh(1);
      if (won) {
        burstConfetti(22);
      } else {
        boardWrap.classList.remove('wobble');
        void boardWrap.offsetWidth;
        boardWrap.classList.add('wobble');
      }
    }

    function tick(ts) {
      if (!running) return;
      const dt = Math.min(0.05, (ts - lastTime) / 1000);
      lastTime = ts;

      timeLeft -= dt;
      spawnTimer -= dt;
      if (spawnTimer <= 0) {
        spawnItem();
        spawnTimer = 0.68;
      }

      const py = height - 42;
      const pLeft = playerX - playerWidth / 2;
      const pRight = playerX + playerWidth / 2;
      const pBottom = py + playerHeight;

      const remaining = [];
      for (let i = 0; i < items.length; i += 1) {
        const it = items[i];
        it.y += it.vy * dt;

        const iLeft = it.x - it.w / 2;
        const iRight = it.x + it.w / 2;
        const iTop = it.y - it.h / 2;
        const iBottom = it.y + it.h / 2;

        const hit =
          iRight > pLeft && iLeft < pRight && iBottom > py && iTop < pBottom;

        if (hit) {
          if (it.type === 'good') {
            score += 1;
            pops.push({ text: data.plusOneText, x: it.x, y: py - 8, life: 1, color: '#2B2B3A' });
          } else {
            lives -= 1;
            statusLine.textContent = `${data.hitFlashPrefix}${it.text}`;
            pops.push({ text: data.flagEmoji, x: it.x, y: py - 8, life: 1, color: '#FF7A66' });
            boardWrap.classList.remove('wobble');
            void boardWrap.offsetWidth;
            boardWrap.classList.add('wobble');
          }
          continue;
        }

        if (iTop < height + 20) {
          remaining.push(it);
        }
      }
      items = remaining;

      pops = pops
        .map((p) => ({ ...p, y: p.y - 35 * dt, life: p.life - 1.8 * dt }))
        .filter((p) => p.life > 0);

      updateHudStats();
      drawFrame();

      if (lives <= 0) {
        endGame(false);
        return;
      }
      if (score >= TARGET_SCORE || timeLeft <= 0) {
        endGame(true);
        return;
      }
      animId = requestAnimationFrame(tick);
    }

    function startGame() {
      resizeCanvas();
      score = 0;
      lives = MAX_LIVES;
      timeLeft = ROUND_SECONDS;
      spawnTimer = 0.2;
      items = [];
      pops = [];
      statusLine.textContent = '';
      overlay.classList.add('hidden');
      running = true;
      lastTime = performance.now();
      updateHudStats();
      animId = requestAnimationFrame(tick);
    }

    function movePlayerFromClientX(clientX) {
      if (!running) return;
      const rect = canvas.getBoundingClientRect();
      const relX = clientX - rect.left;
      playerX = Math.max(playerWidth / 2, Math.min(width - playerWidth / 2, relX));
    }

    const onPointerDown = (e) => {
      if (!running) return;
      canvas.setPointerCapture?.(e.pointerId);
      movePlayerFromClientX(e.clientX);
    };
    const onPointerMove = (e) => {
      if (!running) return;
      if (e.buttons > 0 || e.pointerType === 'touch' || e.pointerType === 'mouse') {
        movePlayerFromClientX(e.clientX);
      }
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    window.addEventListener('resize', resizeCanvas);
    startBtn.addEventListener('click', startGame);

    resizeCanvas();
    drawFrame();

    activeGameCleanup = () => {
      running = false;
      if (animId) cancelAnimationFrame(animId);
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', resizeCanvas);
    };
  }

  /* 6. Fortune Teller */
  function renderFortune() {
    const data = C.screens.fortune;
    const card = createEl('section', 'screen-card bg-sky');
    card.appendChild(renderHeader(data, 'coral'));

    const stage = createEl('div', 'crystal-stage');
    const ballBtn = createEl('button', 'crystal-ball-btn');
    ballBtn.type = 'button';
    ballBtn.appendChild(createEl('span', 'crystal-ball-emoji', data.ballEmoji));
    const ballHint = createEl(
      'span',
      'crystal-ball-hint',
      state.fortuneTapped ? data.tapAgainPrompt : data.ballPrompt
    );
    ballBtn.appendChild(ballHint);
    const stand = createEl('div', 'crystal-stand');
    stage.append(ballBtn, stand);
    card.appendChild(stage);

    const initialText =
      state.lastFortuneIdx >= 0
        ? data.fortunes[state.lastFortuneIdx]
        : data.initialSlipText;
    const slip = createEl('div', 'fortune-slip', initialText);
    card.appendChild(slip);

    const nextBtn = createEl('button', 'btn btn-primary btn-full', data.nextButton);
    nextBtn.type = 'button';
    nextBtn.disabled = !state.fortuneTapped;
    nextBtn.addEventListener('click', nextScreen);
    card.appendChild(nextBtn);

    ballBtn.addEventListener('click', () => {
      let nextIdx = Math.floor(Math.random() * data.fortunes.length);
      if (data.fortunes.length > 1 && nextIdx === state.lastFortuneIdx) {
        nextIdx = (nextIdx + 1) % data.fortunes.length;
      }
      state.lastFortuneIdx = nextIdx;

      if (!state.fortuneTapped) {
        state.fortuneTapped = true;
        addLaugh(1);
      }

      ballBtn.classList.remove('crystal-shake');
      void ballBtn.offsetWidth;
      ballBtn.classList.add('crystal-shake');

      slip.textContent = data.fortunes[nextIdx];
      slip.classList.remove('wobble');
      void slip.offsetWidth;
      slip.classList.add('wobble');

      ballHint.textContent = data.tapAgainPrompt;
      nextBtn.disabled = false;
      burstConfetti(10);
    });

    stageEl.innerHTML = '';
    stageEl.appendChild(card);
  }

  /* 7. Rate Me Sliders */
  function getRatingReaction(cat, val) {
    let template = cat.reactions.mid;
    if (val <= 4) template = cat.reactions.low;
    else if (val >= 8) template = cat.reactions.high;
    return template.replace('{score}', String(val));
  }

  function renderRateMe() {
    const data = C.screens.rateMe;
    const card = createEl('section', 'screen-card bg-mint');
    card.appendChild(renderHeader(data, 'yellow'));

    const list = createEl('div', 'rating-list');
    data.categories.forEach((cat) => {
      const box = createEl('div', 'rating-item');
      const head = createEl('div', 'rating-head');
      const label = createEl('span', '', cat.label);
      const val = state.ratings[cat.id];
      const badge = createEl('span', 'rating-badge', `${val}/${data.scaleMax}`);
      head.append(label, badge);

      const slider = document.createElement('input');
      slider.type = 'range';
      slider.className = 'rating-slider';
      slider.min = '1';
      slider.max = String(data.scaleMax);
      slider.value = String(val);
      slider.setAttribute('aria-label', cat.label);

      const reaction = createEl('p', 'rating-reaction', getRatingReaction(cat, val));

      slider.addEventListener('input', () => {
        const nextVal = Number(slider.value);
        state.ratings[cat.id] = nextVal;
        badge.textContent = `${nextVal}/${data.scaleMax}`;
        reaction.textContent = getRatingReaction(cat, nextVal);
        if (!state.ratingAdjusted) {
          state.ratingAdjusted = true;
          addLaugh(1);
        }
      });

      box.append(head, slider, reaction);
      list.appendChild(box);
    });
    card.appendChild(list);

    const nextBtn = createEl('button', 'btn btn-primary btn-full', data.nextButton);
    nextBtn.type = 'button';
    nextBtn.addEventListener('click', () => {
      if (!state.ratingAdjusted) {
        addLaugh(1);
      }
      burstConfetti(14);
      nextScreen();
    });
    card.appendChild(nextBtn);

    stageEl.innerHTML = '';
    stageEl.appendChild(card);
  }

  /* 8. Finale */
  function buildWhatsAppUrl() {
    const cleanNumber = String(C.whatsapp.numberWithCountryCode || '').replace(/\D/g, '');
    const text = encodeURIComponent(C.whatsapp.prefilledMessage || '');
    return `https://wa.me/${cleanNumber}?text=${text}`;
  }

  function renderFinale() {
    const data = C.screens.finale;
    const card = createEl('section', 'screen-card bg-cream');
    card.appendChild(createEl('span', 'sticker-tag yellow', data.tag));

    const banner = createEl('div', 'breaking-banner');
    banner.appendChild(createEl('span', 'breaking-live-pill', data.tickerLabel));
    banner.appendChild(createEl('h1', 'screen-title', data.title));
    card.appendChild(banner);

    card.appendChild(createEl('p', 'screen-subtitle', data.subtitle));
    card.appendChild(createEl('p', 'callback-note', C.callback.finaleMention));

    if (state.finaleAccepted) {
      const acceptedBox = createEl('div', 'accepted-box');
      acceptedBox.appendChild(createEl('h2', 'screen-title', data.acceptedTitle));
      acceptedBox.appendChild(createEl('p', 'screen-subtitle', data.acceptedSubtitle));

      const waLink = createEl('a', 'btn btn-primary btn-full', data.openWhatsappButton);
      waLink.href = buildWhatsAppUrl();
      waLink.target = '_blank';
      waLink.rel = 'noopener noreferrer';
      acceptedBox.appendChild(waLink);

      const replayBtn = createEl('button', 'btn btn-white btn-full', data.restartButton);
      replayBtn.type = 'button';
      replayBtn.addEventListener('click', () => {
        state.finaleAccepted = false;
        state.dodgeCount = 0;
        state.loaderDone = false;
        goToScreen(0);
      });
      acceptedBox.appendChild(replayBtn);

      card.appendChild(acceptedBox);
      stageEl.innerHTML = '';
      stageEl.appendChild(card);
      return;
    }

    const acceptBtn = createEl('button', 'btn btn-primary btn-full', data.acceptButton);
    acceptBtn.type = 'button';
    acceptBtn.addEventListener('click', () => {
      state.finaleAccepted = true;
      addLaugh(2);
      burstConfetti(42);
      const waUrl = buildWhatsAppUrl();
      renderFinale();
      window.open(waUrl, '_blank', 'noopener,noreferrer');
    });
    card.appendChild(acceptBtn);

    const arena = createEl('div', 'dodge-arena');
    const dodgeBtn = createEl(
      'button',
      'btn btn-white btn-dodge',
      data.dodgeCaptions[Math.min(state.dodgeCount, data.dodgeCaptions.length - 1)]
    );
    dodgeBtn.type = 'button';
    arena.appendChild(dodgeBtn);
    card.appendChild(arena);

    const trailEl = createEl(
      'p',
      'dodge-trail',
      state.dodgeCount > 0
        ? `${data.dodgeTrailPrefix.replace('{count}', String(state.dodgeCount))}${
            data.dodgeCaptions[Math.min(state.dodgeCount, data.dodgeCaptions.length - 1)]
          }`
        : ''
    );
    card.appendChild(trailEl);

    let lastDodgeTime = 0;
    const triggerDodge = (e) => {
      if (e) {
        e.preventDefault();
        e.stopPropagation();
      }
      const now = Date.now();
      if (now - lastDodgeTime < 90) return;
      lastDodgeTime = now;

      state.dodgeCount += 1;
      if (state.dodgeCount === 1 || state.dodgeCount === 4) {
        addLaugh(1);
      }

      const captionIdx = Math.min(state.dodgeCount, data.dodgeCaptions.length - 1);
      const nextCaption = data.dodgeCaptions[captionIdx];
      dodgeBtn.textContent = nextCaption;
      trailEl.textContent = `${data.dodgeTrailPrefix.replace(
        '{count}',
        String(state.dodgeCount)
      )}${nextCaption}`;

      // Compute safe bounds after text update
      const arenaRect = arena.getBoundingClientRect();
      const btnRect = dodgeBtn.getBoundingClientRect();
      const pad = 8;
      const maxX = Math.max(pad, arenaRect.width - btnRect.width - pad);
      const maxY = Math.max(pad, arenaRect.height - btnRect.height - pad);

      const curLeft = btnRect.left - arenaRect.left;
      const curTop = btnRect.top - arenaRect.top;

      let nextX = pad + Math.random() * (maxX - pad);
      let nextY = pad + Math.random() * (maxY - pad);

      // Ensure meaningful jump distance from current spot
      for (let attempt = 0; attempt < 6; attempt += 1) {
        const dist = Math.hypot(nextX - curLeft, nextY - curTop);
        if (dist >= 48 || (maxX - pad < 40 && maxY - pad < 30)) break;
        nextX = pad + Math.random() * (maxX - pad);
        nextY = pad + Math.random() * (maxY - pad);
      }

      dodgeBtn.style.transform = 'none';
      dodgeBtn.style.left = `${Math.round(nextX)}px`;
      dodgeBtn.style.top = `${Math.round(nextY)}px`;
    };

    dodgeBtn.addEventListener('pointerdown', triggerDodge);
    dodgeBtn.addEventListener('touchstart', triggerDodge, { passive: false });
    dodgeBtn.addEventListener('mouseenter', (e) => {
      // Only dodge on mouse hover, not emulated touch hover
      if (window.matchMedia('(hover: hover)').matches) {
        triggerDodge(e);
      }
    });
    dodgeBtn.addEventListener('click', triggerDodge);

    stageEl.innerHTML = '';
    stageEl.appendChild(card);
  }

  function renderCurrentScreen() {
    const key = SCREEN_ORDER[state.currentIndex];
    switch (key) {
      case 'loader':
        renderLoader();
        break;
      case 'certificate':
        renderCertificate();
        break;
      case 'terms':
        renderTerms();
        break;
      case 'pitchVsReality':
        renderPitchVsReality();
        break;
      case 'miniGame':
        renderMiniGame();
        break;
      case 'fortune':
        renderFortune();
        break;
      case 'rateMe':
        renderRateMe();
        break;
      case 'finale':
        renderFinale();
        break;
      default:
        renderLoader();
    }
  }

  initMeta();
  updateHud();
  renderCurrentScreen();
})();
