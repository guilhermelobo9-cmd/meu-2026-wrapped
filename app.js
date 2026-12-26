/* Meu 2026 Wrapped — Fluxo do quiz, estado, Story viewer e export/share */
(function () {
  "use strict";

  const STORAGE_KEY = "wrapped2026";
  const STORY_DURATION_MS = 5000;
  const INTRO_ANIM_MS = 650;
  const prefersReducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const DEFAULT_STATE = {
    nome: "",
    foto: "",
    palavra: "",
    conquistas: [],
    musica: "",
    emoji: "✨",
    horas_celular: 5,
    mood_2016: "",
    natal_adulto: [],
    meta_2027: "",
    nota: 8
  };

  const QUESTIONS = [
    {
      id: "nome",
      eyebrow: "Pra começar",
      title: "Como você quer aparecer?",
      hint: "Seu nome ou apelido (até 20 caracteres).",
      type: "text",
      placeholder: "Ex: Gui, Mari, Duda…",
      maxLength: 20,
      required: true
    },
    {
      id: "foto",
      eyebrow: "Toque pessoal (opcional)",
      title: "Quer colocar uma foto sua?",
      hint: "Fica só no seu celular e aparece nos seus cards. Pode pular se preferir!",
      type: "photo",
      required: false
    },
    {
      id: "palavra",
      eyebrow: "Resumo rápido",
      title: "2026 em uma palavra",
      hint: "Escolhe uma ou escreve a sua.",
      type: "chips-text",
      options: ["Caos", "Evolução", "Sobrevivi", "Plot twist", "Glow up", "Cansaço", "Gratidão", "Aleatório"],
      placeholder: "Outra palavra…",
      maxLength: 22,
      required: true
    },
    {
      id: "conquistas",
      eyebrow: "Bolo de conquistas 🎂",
      title: "Conquistas do ano (até 5)",
      hint: "Cada conquista vira uma vela acesa no seu bolo. Pode deixar vazio também!",
      type: "multi",
      max: 5,
      allowCustom: true,
      placeholder: "Adicionar outra conquista…",
      maxLength: 36,
      options: [
        "Bebi mais água",
        "Mudei de emprego",
        "Comecei academia",
        "Viajei",
        "Terminei/comecei namoro",
        "Aprendi algo novo",
        "Sobrevivi a dezembro",
        "Cuidei da saúde mental",
        "Juntei dinheiro",
        "Assisti a Copa inteira",
        "Fiz o morango do amor",
        "Larguei alguém tóxico"
      ]
    },
    {
      id: "musica",
      eyebrow: "Trilha sonora",
      title: "A música que foi trilha sonora do seu ano",
      hint: "Opcional — se deixar em branco, a gente pula esse card.",
      type: "text",
      placeholder: "Ex: Nome da música – Artista",
      maxLength: 80,
      required: false
    },
    {
      id: "emoji",
      eyebrow: "Vibe oficial",
      title: "Seu emoji de 2026",
      hint: "Aquele que você usou até cansar.",
      type: "emoji",
      options: ["✨", "😭", "😂", "🔥", "💀", "😎", "❤️", "🚀", "😴", "💅", "🤡", "🧠", "🌈", "🎉", "☕", "👀"]
    },
    {
      id: "horas_celular",
      eyebrow: "Momento verdade",
      title: "Quantas horas por dia no celular? (seja honesto 👀)",
      hint: "A gente faz a conta de quantos dias inteiros deu no ano.",
      type: "slider-hours",
      min: 1,
      max: 16
    },
    {
      id: "mood_2016",
      eyebrow: "2026 é o novo 2016",
      title: "Seu eu de 2016 era…",
      hint: "Faz 10 anos! Qual era a sua era?",
      type: "chips",
      options: [
        "Tumblr core",
        "Fã de Pokémon GO",
        "Rei/rainha do Snapchat",
        "Emo tardio",
        "Fitness de Instagram",
        "Viciado em memes de Vine"
      ],
      required: true
    },
    {
      id: "natal_adulto",
      eyebrow: "Sincerão de dezembro",
      title: "Lista de Natal de adulto 🎄",
      hint: "Escolhe até 3 coisas que fariam seu coração bater mais forte.",
      type: "multi",
      max: 3,
      options: [
        "Uma noite de 8h de sono",
        "Air fryer nova",
        "Pix inesperado",
        "Silêncio",
        "Férias de verdade",
        "Boleto pago",
        "Paz no grupo da família",
        "Um travesseiro bom"
      ]
    },
    {
      id: "meta_2027",
      eyebrow: "Próximo capítulo",
      title: "Meta nº 1 pra 2027",
      hint: "Escolhe uma ou escreve a sua.",
      type: "chips-text",
      options: [
        "Dormir melhor",
        "Juntar dinheiro",
        "Viajar mais",
        "Treinar de verdade",
        "Menos celular",
        "Cuidar da mente",
        "Mudar de área"
      ],
      placeholder: "Outra meta pra 2027…",
      maxLength: 48,
      required: true
    },
    {
      id: "nota",
      eyebrow: "Fechando a conta",
      title: "Nota final pro seu 2026",
      hint: "De 1 (esquece esse ano) a 10 (lendário).",
      type: "rating",
      min: 1,
      max: 10
    }
  ];

  /* ==================== DOM ==================== */
  const screenLanding = document.getElementById("screen-landing");
  const screenQuiz = document.getElementById("screen-quiz");
  const screenStory = document.getElementById("screen-story");

  const countdownBadge = document.getElementById("countdown-badge");
  const btnStart = document.getElementById("btn-start");
  const btnResume = document.getElementById("btn-resume");

  const btnBack = document.getElementById("btn-back");
  const btnNext = document.getElementById("btn-next");
  const quizProgressFill = document.getElementById("quiz-progress-fill");
  const quizStepLabel = document.getElementById("quiz-step-label");
  const questionStage = document.getElementById("question-stage");
  const quizError = document.getElementById("quiz-error");

  const storyAmbient = document.getElementById("story-ambient");
  const storyCanvas = document.getElementById("story-canvas");

  const SVG_ICONS = {
    soundOn: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>',
    soundOff: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>',
    pause: '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="4" width="4" height="16" rx="1.5"/><rect x="14" y="4" width="4" height="16" rx="1.5"/></svg>',
    play: '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4.5v15a1 1 0 0 0 1.5.86l12-7.5a1 1 0 0 0 0-1.72l-12-7.5A1 1 0 0 0 7 4.5z"/></svg>',
    camera: '<svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>'
  };
  const storyCtx = storyCanvas.getContext("2d");
  const storyBars = document.getElementById("story-progress-bars");
  const storyCardTitle = document.getElementById("story-card-title");
  const storyTapLayer = document.getElementById("story-tap-layer");
  const storyPausePill = document.getElementById("story-pause-pill");
  const btnToggleSound = document.getElementById("btn-toggle-sound");
  const btnTogglePause = document.getElementById("btn-toggle-pause");
  const btnStoryClose = document.getElementById("btn-story-close");
  const btnSaveCard = document.getElementById("btn-save-card");
  const btnShareCard = document.getElementById("btn-share-card");
  const btnDownloadAll = document.getElementById("btn-download-all");
  const btnCopyLink = document.getElementById("btn-copy-link");
  const btnRestart = document.getElementById("btn-restart");
  const toastEl = document.getElementById("toast");

  /* ==================== STATE ==================== */
  let state = loadState();
  let photoImage = null;
  let stepIndex = 0;
  let deck = [];
  let currentCard = 0;
  let rafId = null;
  let elapsedMs = 0;
  let animElapsedMs = 0;
  let lastFrameTs = 0;
  let userPaused = false;
  let holdPaused = false;
  let holdTimer = null;
  let didHold = false;
  let toastTimer = null;

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return cloneDefault();
      const parsed = JSON.parse(raw);
      return {
        ...cloneDefault(),
        ...parsed,
        conquistas: Array.isArray(parsed.conquistas) ? parsed.conquistas.slice(0, 5) : [],
        natal_adulto: Array.isArray(parsed.natal_adulto) ? parsed.natal_adulto.slice(0, 3) : []
      };
    } catch (_) {
      return cloneDefault();
    }
  }

  function cloneDefault() {
    return {
      ...DEFAULT_STATE,
      conquistas: [],
      natal_adulto: []
    };
  }

  function saveState() {
    const clean = {
      nome: state.nome,
      foto: state.foto,
      palavra: state.palavra,
      conquistas: state.conquistas,
      musica: state.musica,
      emoji: state.emoji,
      horas_celular: state.horas_celular,
      mood_2016: state.mood_2016,
      natal_adulto: state.natal_adulto,
      meta_2027: state.meta_2027,
      nota: state.nota
    };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(clean));
    } catch (_) {
      // Se localStorage estourar por causa da foto, salva o resto sem a foto
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...clean, foto: "" }));
      } catch (__) {
        // ignore storage errors
      }
    }
  }

  function preloadPhoto(dataUrl, onReady) {
    if (!dataUrl) {
      photoImage = null;
      if (onReady) onReady(null);
      return;
    }
    const img = new Image();
    img.onload = () => {
      photoImage = img;
      if (onReady) onReady(img);
    };
    img.onerror = () => {
      photoImage = null;
      if (onReady) onReady(null);
    };
    img.src = dataUrl;
  }

  function getRenderState() {
    return {
      ...state,
      _photoImg: photoImage
    };
  }

  function sfxTap() {
    if (window.WrappedAudio) window.WrappedAudio.playTap();
  }

  function sfxWhoosh() {
    if (window.WrappedAudio) window.WrappedAudio.playCardWhoosh();
  }

  function updateSoundUI() {
    if (!btnToggleSound || !window.WrappedAudio) return;
    const isMuted = window.WrappedAudio.isMuted();
    btnToggleSound.innerHTML = isMuted ? SVG_ICONS.soundOff : SVG_ICONS.soundOn;
    btnToggleSound.setAttribute("aria-label", isMuted ? "Ativar som" : "Desativar som");
    btnToggleSound.classList.toggle("muted", isMuted);
  }

  function hasSavedProgress() {
    return Boolean(state.nome && state.nome.trim().length > 0);
  }

  /* ==================== UI HELPERS ==================== */
  function showScreen(target) {
    [screenLanding, screenQuiz, screenStory].forEach((el) => {
      el.classList.toggle("active", el === target);
    });
    if (target !== screenStory) {
      stopStoryLoop();
      if (window.WrappedAudio) window.WrappedAudio.stopMusic();
    }
    if (target === screenLanding) {
      btnResume.classList.toggle("hidden", !hasSavedProgress());
    }
  }

  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove("show");
    }, 2600);
  }

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  /* ==================== COUNTDOWN ==================== */
  function updateCountdown() {
    const now = new Date();
    const target = new Date(2027, 0, 1, 0, 0, 0);
    const diff = target.getTime() - now.getTime();

    if (diff <= 0) {
      countdownBadge.textContent = "🎉 Feliz 2027! Ainda dá tempo do seu Wrapped";
      return;
    }

    const totalHours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(totalHours / 24);
    const hours = totalHours % 24;
    if (days > 0) {
      countdownBadge.textContent = `Faltam ${days} dia${days > 1 ? "s" : ""}, ${hours} h pra 2027`;
    } else {
      const mins = Math.floor((diff / (1000 * 60)) % 60);
      countdownBadge.textContent = `Faltam ${hours} h, ${mins} min pra 2027`;
    }
  }

  /* ==================== QUIZ RENDER ==================== */
  function renderQuestion(direction) {
    const q = QUESTIONS[stepIndex];
    quizError.textContent = "";
    quizStepLabel.textContent = `${stepIndex + 1}/${QUESTIONS.length}`;
    quizProgressFill.style.width = `${((stepIndex + 1) / QUESTIONS.length) * 100}%`;
    btnNext.textContent = stepIndex === QUESTIONS.length - 1 ? "Ver meu Wrapped ✨" : "Próxima";

    questionStage.innerHTML = "";
    questionStage.classList.remove("reverse");
    // força reflow para reiniciar animação
    void questionStage.offsetWidth;
    if (direction === "back") questionStage.classList.add("reverse");

    questionStage.appendChild(el("p", "q-eyebrow", q.eyebrow));
    const titleEl = el("h2", "q-title", q.title);
    titleEl.id = "q-title-" + q.id;
    questionStage.appendChild(titleEl);
    if (q.hint) questionStage.appendChild(el("p", "q-hint", q.hint));

    if (q.type === "text") {
      const input = el("input", "text-input");
      input.type = "text";
      input.maxLength = q.maxLength;
      input.placeholder = q.placeholder || "";
      input.value = state[q.id] || "";
      input.setAttribute("aria-labelledby", titleEl.id);
      input.autocomplete = q.id === "nome" ? "given-name" : "off";

      const counter = el("p", "char-counter", `${input.value.length}/${q.maxLength}`);
      input.addEventListener("input", () => {
        state[q.id] = input.value;
        counter.textContent = `${input.value.length}/${q.maxLength}`;
        quizError.textContent = "";
        saveState();
      });
      input.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          handleNext();
        }
      });

      questionStage.appendChild(input);
      questionStage.appendChild(counter);
      setTimeout(() => input.focus({ preventScroll: true }), 180);
    } else if (q.type === "photo") {
      const wrap = el("div", "photo-picker");
      const fileInput = el("input", "photo-file-input");
      fileInput.type = "file";
      fileInput.accept = "image/*";
      fileInput.id = "photo-upload-input";
      fileInput.setAttribute("aria-label", "Escolher foto");

      const ringWrap = el("div", "photo-ring-wrap");
      const dropBtn = el("button", "photo-drop");
      dropBtn.type = "button";
      dropBtn.setAttribute("aria-label", "Escolher ou trocar foto");
      ringWrap.appendChild(dropBtn);

      const actions = el("div", "photo-actions");
      const chooseBtn = el("button", "photo-btn", state.foto ? "Trocar foto" : "Escolher foto");
      chooseBtn.type = "button";
      const removeBtn = el("button", "photo-remove", "Remover foto");
      removeBtn.type = "button";

      function refreshPreview() {
        dropBtn.innerHTML = "";
        if (state.foto) {
          dropBtn.classList.add("has-photo");
          const img = el("img", "photo-preview");
          img.src = state.foto;
          img.alt = "Sua foto selecionada";
          dropBtn.appendChild(img);
          chooseBtn.textContent = "Trocar foto";
          removeBtn.classList.remove("hidden");
        } else {
          dropBtn.classList.remove("has-photo");
          const ph = el("div", "photo-placeholder");
          const camWrap = el("span", "");
          camWrap.innerHTML = SVG_ICONS.camera;
          ph.appendChild(camWrap);
          ph.appendChild(el("span", "", "Toque pra enviar"));
          dropBtn.appendChild(ph);
          chooseBtn.textContent = "Escolher foto";
          removeBtn.classList.add("hidden");
        }
      }

      function triggerPicker() {
        sfxTap();
        fileInput.click();
      }

      dropBtn.addEventListener("click", triggerPicker);
      chooseBtn.addEventListener("click", triggerPicker);
      removeBtn.addEventListener("click", () => {
        sfxTap();
        state.foto = "";
        photoImage = null;
        fileInput.value = "";
        saveState();
        refreshPreview();
        showToast("Foto removida");
      });

      fileInput.addEventListener("change", () => {
        const file = fileInput.files && fileInput.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          const img = new Image();
          img.onload = () => {
            const size = 512;
            const c = document.createElement("canvas");
            c.width = size;
            c.height = size;
            const cctx = c.getContext("2d");
            const side = Math.min(img.naturalWidth, img.naturalHeight);
            const sx = (img.naturalWidth - side) / 2;
            const sy = (img.naturalHeight - side) / 2;
            cctx.drawImage(img, sx, sy, side, side, 0, 0, size, size);
            const dataUrl = c.toDataURL("image/jpeg", 0.82);
            state.foto = dataUrl;
            preloadPhoto(dataUrl);
            saveState();
            refreshPreview();
            showToast("Foto adicionada! 📸");
          };
          img.onerror = () => {
            showToast("Não consegui abrir essa imagem.");
          };
          img.src = String(reader.result || "");
        };
        reader.onerror = () => {
          showToast("Não consegui ler o arquivo.");
        };
        reader.readAsDataURL(file);
      });

      actions.appendChild(chooseBtn);
      actions.appendChild(removeBtn);
      wrap.appendChild(fileInput);
      wrap.appendChild(ringWrap);
      wrap.appendChild(actions);
      questionStage.appendChild(wrap);
      refreshPreview();
    } else if (q.type === "chips") {
      const grid = el("div", "chips-grid");
      q.options.forEach((opt) => {
        const b = el("button", "chip" + (state[q.id] === opt ? " selected" : ""), opt);
        b.type = "button";
        b.setAttribute("aria-pressed", String(state[q.id] === opt));
        b.addEventListener("click", () => {
          sfxTap();
          state[q.id] = opt;
          saveState();
          grid.querySelectorAll(".chip").forEach((c) => {
            const sel = c === b;
            c.classList.toggle("selected", sel);
            c.setAttribute("aria-pressed", String(sel));
          });
          quizError.textContent = "";
        });
        grid.appendChild(b);
      });
      questionStage.appendChild(grid);
    } else if (q.type === "chips-text") {
      const grid = el("div", "chips-grid");
      const input = el("input", "text-input");
      input.type = "text";
      input.maxLength = q.maxLength;
      input.placeholder = q.placeholder || "";
      input.setAttribute("aria-label", q.placeholder || q.title);
      input.value = q.options.includes(state[q.id]) ? "" : (state[q.id] || "");

      function syncChips() {
        grid.querySelectorAll(".chip").forEach((c) => {
          const sel = state[q.id] === c.textContent;
          c.classList.toggle("selected", sel);
          c.setAttribute("aria-pressed", String(sel));
        });
      }

      q.options.forEach((opt) => {
        const b = el("button", "chip", opt);
        b.type = "button";
        b.addEventListener("click", () => {
          sfxTap();
          state[q.id] = opt;
          input.value = "";
          saveState();
          syncChips();
          quizError.textContent = "";
        });
        grid.appendChild(b);
      });

      input.addEventListener("input", () => {
        state[q.id] = input.value;
        saveState();
        syncChips();
        quizError.textContent = "";
      });
      input.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          handleNext();
        }
      });

      syncChips();
      questionStage.appendChild(grid);
      questionStage.appendChild(input);
    } else if (q.type === "multi") {
      const selected = Array.isArray(state[q.id]) ? state[q.id] : [];
      state[q.id] = selected;

      const countHint = el("p", "char-counter", `${selected.length}/${q.max} selecionada${selected.length === 1 ? "" : "s"}`);
      const grid = el("div", "chips-grid");

      function getAllOptions() {
        const extras = selected.filter((item) => !q.options.includes(item));
        return [...q.options, ...extras];
      }

      function renderChips() {
        grid.innerHTML = "";
        getAllOptions().forEach((opt) => {
          const isSel = selected.includes(opt);
          const b = el("button", "chip" + (isSel ? " selected" : ""), opt);
          b.type = "button";
          b.setAttribute("aria-pressed", String(isSel));
          b.addEventListener("click", () => {
            sfxTap();
            const idx = selected.indexOf(opt);
            if (idx >= 0) {
              selected.splice(idx, 1);
            } else {
              if (selected.length >= q.max) {
                showToast(`Máximo de ${q.max} opções`);
                return;
              }
              selected.push(opt);
            }
            saveState();
            renderChips();
            countHint.textContent = `${selected.length}/${q.max} selecionada${selected.length === 1 ? "" : "s"}`;
            quizError.textContent = "";
          });
          grid.appendChild(b);
        });
      }

      renderChips();
      questionStage.appendChild(grid);

      if (q.allowCustom) {
        const row = el("div", "custom-row");
        const input = el("input", "text-input");
        input.type = "text";
        input.maxLength = q.maxLength;
        input.placeholder = q.placeholder || "Adicionar outra…";
        input.setAttribute("aria-label", q.placeholder || "Adicionar item");

        const addBtn = el("button", "btn-add-chip", "+ Add");
        addBtn.type = "button";

        function addCustom() {
          const val = input.value.trim();
          if (!val) return;
          if (selected.includes(val)) {
            input.value = "";
            return;
          }
          if (selected.length >= q.max) {
            showToast(`Máximo de ${q.max} opções`);
            return;
          }
          selected.push(val);
          input.value = "";
          saveState();
          renderChips();
          countHint.textContent = `${selected.length}/${q.max} selecionada${selected.length === 1 ? "" : "s"}`;
        }

        addBtn.addEventListener("click", addCustom);
        input.addEventListener("keydown", (e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            addCustom();
          }
        });

        row.appendChild(input);
        row.appendChild(addBtn);
        questionStage.appendChild(row);
      }

      questionStage.appendChild(countHint);
    } else if (q.type === "emoji") {
      const grid = el("div", "emoji-grid");
      q.options.forEach((em) => {
        const b = el("button", "emoji-btn" + (state.emoji === em ? " selected" : ""), em);
        b.type = "button";
        b.setAttribute("aria-label", `Emoji ${em}`);
        b.setAttribute("aria-pressed", String(state.emoji === em));
        b.addEventListener("click", () => {
          sfxTap();
          state.emoji = em;
          saveState();
          grid.querySelectorAll(".emoji-btn").forEach((c) => {
            const sel = c === b;
            c.classList.toggle("selected", sel);
            c.setAttribute("aria-pressed", String(sel));
          });
        });
        grid.appendChild(b);
      });
      questionStage.appendChild(grid);
    } else if (q.type === "slider-hours") {
      const card = el("div", "slider-card");
      const val = Number(state.horas_celular) || 5;
      const big = el("div", "slider-big-value", `${val}h/dia`);
      const sub = el("p", "slider-sub");
      const tierPill = el("span", "slider-tier-pill");
      const range = el("input", "range-input");

      function tierLabel(h) {
        if (h <= 2) return "monge digital";
        if (h <= 4) return "equilibrado (será?)";
        if (h <= 7) return "scroll profissional";
        if (h <= 10) return "cronicamente online";
        return "o celular te carrega";
      }

      function updateHoursText(h) {
        const total = h * 365;
        const dias = Math.round(total / 24);
        big.textContent = `${h}h/dia`;
        sub.textContent = `≈ ${total.toLocaleString("pt-BR")} h no ano (${dias} dias inteiros!)`;
        tierPill.textContent = tierLabel(h);
        const pct = ((h - q.min) / (q.max - q.min)) * 100;
        range.style.setProperty("--pct", `${pct}%`);
      }

      range.type = "range";
      range.min = String(q.min);
      range.max = String(q.max);
      range.step = "1";
      range.value = String(val);
      range.setAttribute("aria-labelledby", titleEl.id);
      updateHoursText(val);
      range.addEventListener("input", () => {
        const h = Number(range.value);
        state.horas_celular = h;
        updateHoursText(h);
        saveState();
      });

      const labels = el("div", "range-labels");
      labels.appendChild(el("span", "", "1h (zen)"));
      labels.appendChild(el("span", "", "16h (socorro)"));

      card.appendChild(big);
      card.appendChild(sub);
      card.appendChild(tierPill);
      card.appendChild(range);
      card.appendChild(labels);
      questionStage.appendChild(card);
    } else if (q.type === "rating") {
      const card = el("div", "slider-card");
      const current = Number(state.nota) || 8;
      const big = el("div", "slider-big-value", `${current}/10`);
      const sub = el("p", "slider-sub");
      const ratingRow = el("div", "rating-row");
      const range = el("input", "range-input");

      function ratingText(n) {
        if (n <= 3) return "Olha… ainda bem que já tá acabando.";
        if (n <= 5) return "Teve perrengue, mas você chegou inteiro!";
        if (n <= 7) return "Saldo positivo com uns plot twists.";
        if (n <= 9) return "Ano forte demais, respeita sua história!";
        return "Simplesmente lendário. Emoldura 2026!";
      }

      function setNota(n) {
        state.nota = n;
        big.textContent = `${n}/10`;
        sub.textContent = ratingText(n);
        range.value = String(n);
        range.style.setProperty("--pct", `${((n - 1) / 9) * 100}%`);
        ratingRow.querySelectorAll(".rating-btn").forEach((b) => {
          const sel = Number(b.textContent) === n;
          b.classList.toggle("selected", sel);
          b.setAttribute("aria-pressed", String(sel));
        });
        saveState();
      }

      range.type = "range";
      range.min = "1";
      range.max = "10";
      range.step = "1";
      range.setAttribute("aria-labelledby", titleEl.id);
      range.addEventListener("input", () => setNota(Number(range.value)));

      for (let i = 1; i <= 10; i++) {
        const b = el("button", "rating-btn", String(i));
        b.type = "button";
        b.addEventListener("click", () => {
          sfxTap();
          setNota(i);
        });
        ratingRow.appendChild(b);
      }

      setNota(current);
      card.appendChild(big);
      card.appendChild(sub);
      card.appendChild(range);
      card.appendChild(ratingRow);
      questionStage.appendChild(card);
    }
  }

  function validateStep() {
    const q = QUESTIONS[stepIndex];
    if (!q.required) return true;
    const val = state[q.id];
    if (typeof val !== "string" || val.trim().length === 0) {
      quizError.textContent = q.id === "nome" ? "Coloca um nome ou apelido pra gente montar seu Wrapped!" : "Escolhe ou escreve uma opção pra continuar.";
      return false;
    }
    return true;
  }

  function handleNext() {
    if (!validateStep()) return;
    sfxTap();
    if (stepIndex < QUESTIONS.length - 1) {
      stepIndex++;
      renderQuestion("next");
    } else {
      openStories();
    }
  }

  function handleBack() {
    sfxTap();
    if (stepIndex > 0) {
      stepIndex--;
      renderQuestion("back");
    } else {
      showScreen(screenLanding);
    }
  }

  /* ==================== STORY VIEWER ==================== */
  function buildBars() {
    storyBars.innerHTML = "";
    deck.forEach((card, i) => {
      const btn = el("button", "story-bar");
      btn.type = "button";
      btn.setAttribute("aria-label", `Card ${i + 1}: ${card.title}`);
      const fill = el("span", "story-bar-fill");
      btn.appendChild(fill);
      btn.addEventListener("click", () => goToCard(i));
      storyBars.appendChild(btn);
    });
  }

  function updateBarsUI(progress) {
    const fills = storyBars.querySelectorAll(".story-bar-fill");
    fills.forEach((fill, i) => {
      if (i < currentCard) fill.style.width = "100%";
      else if (i === currentCard) fill.style.width = `${Math.min(100, progress * 100)}%`;
      else fill.style.width = "0%";
    });
  }

  function updatePauseUI() {
    const paused = userPaused || holdPaused;
    btnTogglePause.innerHTML = userPaused ? SVG_ICONS.play : SVG_ICONS.pause;
    btnTogglePause.setAttribute("aria-label", userPaused ? "Retomar apresentação" : "Pausar apresentação");
    storyPausePill.classList.toggle("hidden", !paused);
  }

  function updateAmbientGlow(card) {
    if (!storyAmbient || !card || !window.WrappedCards.CARD_GLOWS) return;
    const pair = window.WrappedCards.CARD_GLOWS[card.id] || ["rgba(255,46,147,0.36)", "rgba(0,245,155,0.28)"];
    storyAmbient.style.setProperty("--glow-a", pair[0]);
    storyAmbient.style.setProperty("--glow-b", pair[1]);
  }

  function goToCard(index, silent) {
    if (deck.length === 0) return;
    const nextIdx = Math.max(0, Math.min(deck.length - 1, index));
    const changed = nextIdx !== currentCard;
    currentCard = nextIdx;
    elapsedMs = 0;
    animElapsedMs = userPaused ? INTRO_ANIM_MS : 0;
    lastFrameTs = performance.now();
    storyCardTitle.textContent = `${deck[currentCard].title} • ${currentCard + 1}/${deck.length}`;
    updateAmbientGlow(deck[currentCard]);
    updateBarsUI(0);
    if (!silent && changed) sfxWhoosh();
    renderCurrentFrame(performance.now());
  }

  function renderCurrentFrame(now) {
    const card = deck[currentCard];
    if (!card) return;
    const t = prefersReducedMotion || userPaused ? 1 : Math.min(1, animElapsedMs / INTRO_ANIM_MS);
    window.WrappedCards.renderCard(storyCtx, card, getRenderState(), t, now);
  }

  function loop(now) {
    if (!screenStory.classList.contains("active")) return;
    const dt = lastFrameTs ? Math.min(100, now - lastFrameTs) : 0;
    lastFrameTs = now;

    if (!userPaused && !holdPaused) {
      elapsedMs += dt;
      animElapsedMs += dt;
      if (elapsedMs >= STORY_DURATION_MS) {
        if (currentCard < deck.length - 1) {
          goToCard(currentCard + 1);
        } else {
          // Para no último card (resumo final) com barra cheia
          elapsedMs = STORY_DURATION_MS;
          animElapsedMs = INTRO_ANIM_MS;
          userPaused = true;
          updatePauseUI();
          if (window.WrappedAudio) window.WrappedAudio.stopMusic();
        }
      }
    }

    updateBarsUI(Math.min(1, elapsedMs / STORY_DURATION_MS));
    renderCurrentFrame(now);
    rafId = requestAnimationFrame(loop);
  }

  function startStoryLoop() {
    stopStoryLoop();
    lastFrameTs = performance.now();
    rafId = requestAnimationFrame(loop);
  }

  function stopStoryLoop() {
    if (rafId != null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  function openStories() {
    saveState();
    deck = window.WrappedCards.buildDeck(state);
    currentCard = 0;
    elapsedMs = 0;
    userPaused = false;
    holdPaused = false;
    buildBars();
    updatePauseUI();
    updateSoundUI();
    showScreen(screenStory);
    goToCard(0, true);
    if (window.WrappedAudio && !window.WrappedAudio.isMuted()) {
      window.WrappedAudio.startMusic();
      sfxWhoosh();
    }
    startStoryLoop();
  }

  /* ==================== EXPORT / SHARE ==================== */
  function renderCardToBlob(index) {
    return new Promise((resolve, reject) => {
      const card = deck[index];
      if (!card) return reject(new Error("Card não encontrado"));
      const off = document.createElement("canvas");
      off.width = window.WrappedCards.CARD_WIDTH;
      off.height = window.WrappedCards.CARD_HEIGHT;
      const octx = off.getContext("2d");
      window.WrappedCards.renderCard(octx, card, getRenderState(), 1, 0);
      off.toBlob((blob) => {
        if (blob) resolve(blob);
        else reject(new Error("Não foi possível gerar a imagem"));
      }, "image/png");
    });
  }

  function triggerDownload(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  }

  async function copyLink(silent) {
    const url = window.location.href;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(url);
        if (!silent) showToast("Link copiado! Manda pros amigos 🔗");
        return true;
      }
    } catch (_) {
      // fallback abaixo
    }
    try {
      const ta = document.createElement("textarea");
      ta.value = url;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      document.execCommand("copy");
      ta.remove();
      if (!silent) showToast("Link copiado! Manda pros amigos 🔗");
      return true;
    } catch (_) {
      if (!silent) showToast("Não deu pra copiar o link");
      return false;
    }
  }

  async function saveCurrentCard() {
    try {
      const blob = await renderCardToBlob(currentCard);
      const n = currentCard + 1;
      triggerDownload(blob, `meu-2026-${n}.png`);
      showToast(`Card ${n} salvo! Pronto pro Story ✨`);
    } catch (_) {
      showToast("Erro ao salvar o card");
    }
  }

  async function shareCurrentCard() {
    try {
      const blob = await renderCardToBlob(currentCard);
      const n = currentCard + 1;
      const filename = `meu-2026-${n}.png`;
      const file = new File([blob], filename, { type: "image/png" });

      if (navigator.canShare && navigator.canShare({ files: [file] }) && navigator.share) {
        await navigator.share({
          files: [file],
          title: "Meu 2026 Wrapped",
          text: "Fiz o meu 2026 Wrapped 👀 faz o seu: " + window.location.href
        });
        showToast("Compartilhado! 🎉");
        return;
      }

      // Fallback: baixar imagem + copiar link
      triggerDownload(blob, filename);
      await copyLink(true);
      showToast("Imagem salva e link copiado! Posta lá 📲");
    } catch (err) {
      if (err && err.name === "AbortError") return;
      showToast("Salvei o card pra você postar!");
      try {
        const blob = await renderCardToBlob(currentCard);
        triggerDownload(blob, `meu-2026-${currentCard + 1}.png`);
      } catch (_) {
        // ignore
      }
    }
  }

  async function downloadAllCards() {
    btnDownloadAll.disabled = true;
    showToast(`Baixando ${deck.length} cards…`);
    for (let i = 0; i < deck.length; i++) {
      try {
        const blob = await renderCardToBlob(i);
        triggerDownload(blob, `meu-2026-${i + 1}.png`);
      } catch (_) {
        // continue
      }
      if (i < deck.length - 1) {
        await new Promise((r) => setTimeout(r, 300));
      }
    }
    btnDownloadAll.disabled = false;
    showToast("Todos os cards baixados! 🎉");
  }

  /* ==================== EVENTOS ==================== */
  btnStart.addEventListener("click", () => {
    sfxTap();
    stepIndex = 0;
    showScreen(screenQuiz);
    renderQuestion("next");
  });

  btnResume.addEventListener("click", () => {
    sfxTap();
    if (state.palavra && state.mood_2016 && state.meta_2027) {
      openStories();
    } else {
      stepIndex = 0;
      showScreen(screenQuiz);
      renderQuestion("next");
    }
  });

  btnBack.addEventListener("click", handleBack);
  btnNext.addEventListener("click", handleNext);

  if (btnToggleSound) {
    btnToggleSound.addEventListener("click", () => {
      if (!window.WrappedAudio) return;
      const isMuted = window.WrappedAudio.toggleMute();
      updateSoundUI();
      if (!isMuted && screenStory.classList.contains("active") && !userPaused) {
        window.WrappedAudio.startMusic();
      }
      showToast(isMuted ? "Som desativado 🔇" : "Som ativado 🔊");
    });
  }

  btnTogglePause.addEventListener("click", () => {
    userPaused = !userPaused;
    if (userPaused) {
      animElapsedMs = INTRO_ANIM_MS;
      if (window.WrappedAudio) window.WrappedAudio.stopMusic();
    } else if (window.WrappedAudio && !window.WrappedAudio.isMuted()) {
      window.WrappedAudio.startMusic();
    }
    updatePauseUI();
    renderCurrentFrame(performance.now());
  });

  btnStoryClose.addEventListener("click", () => {
    stepIndex = QUESTIONS.length - 1;
    showScreen(screenQuiz);
    renderQuestion("back");
  });

  btnSaveCard.addEventListener("click", saveCurrentCard);
  btnShareCard.addEventListener("click", shareCurrentCard);
  btnDownloadAll.addEventListener("click", downloadAllCards);
  btnCopyLink.addEventListener("click", () => copyLink(false));

  btnRestart.addEventListener("click", () => {
    sfxTap();
    state = cloneDefault();
    photoImage = null;
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (_) {
      // ignore
    }
    stepIndex = 0;
    showScreen(screenQuiz);
    renderQuestion("next");
  });

  // Gestos de toque no Story viewer: esquerda/direita navega, segurar pausa
  function startHold() {
    didHold = false;
    clearTimeout(holdTimer);
    holdTimer = setTimeout(() => {
      didHold = true;
      holdPaused = true;
      updatePauseUI();
    }, 180);
  }

  function endHold(clientX) {
    clearTimeout(holdTimer);
    if (didHold) {
      holdPaused = false;
      updatePauseUI();
      didHold = false;
      return;
    }
    if (typeof clientX !== "number") return;
    const rect = storyTapLayer.getBoundingClientRect();
    const relX = (clientX - rect.left) / rect.width;
    if (relX < 0.35) {
      goToCard(currentCard - 1);
    } else {
      goToCard(currentCard + 1);
    }
  }

  storyTapLayer.addEventListener("pointerdown", (e) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    startHold();
  });

  storyTapLayer.addEventListener("pointerup", (e) => {
    endHold(e.clientX);
  });

  storyTapLayer.addEventListener("pointercancel", () => {
    clearTimeout(holdTimer);
    holdPaused = false;
    didHold = false;
    updatePauseUI();
  });

  storyTapLayer.addEventListener("pointerleave", () => {
    clearTimeout(holdTimer);
    if (holdPaused) {
      holdPaused = false;
      didHold = false;
      updatePauseUI();
    }
  });

  // Navegação por teclado
  document.addEventListener("keydown", (e) => {
    if (!screenStory.classList.contains("active")) return;
    if (e.key === "ArrowRight") {
      goToCard(currentCard + 1);
    } else if (e.key === "ArrowLeft") {
      goToCard(currentCard - 1);
    } else if (e.key === " ") {
      e.preventDefault();
      userPaused = !userPaused;
      if (userPaused) {
        animElapsedMs = INTRO_ANIM_MS;
        if (window.WrappedAudio) window.WrappedAudio.stopMusic();
      } else if (window.WrappedAudio && !window.WrappedAudio.isMuted()) {
        window.WrappedAudio.startMusic();
      }
      updatePauseUI();
      renderCurrentFrame(performance.now());
    } else if (e.key === "Escape") {
      stepIndex = QUESTIONS.length - 1;
      showScreen(screenQuiz);
      renderQuestion("back");
    }
  });

  // Init
  if (state.foto) {
    preloadPhoto(state.foto);
  }
  updateSoundUI();
  updateCountdown();
  setInterval(updateCountdown, 60000);
  btnResume.classList.toggle("hidden", !hasSavedProgress());
})();
