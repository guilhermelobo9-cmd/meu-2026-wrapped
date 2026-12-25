/* Meu 2026 Wrapped — Renderizadores de cards 1080x1920 em Canvas 2D */
(function () {
  "use strict";

  const SITE_URL = "guilhermelobo9-cmd.github.io/meu-2026-wrapped";
  const W = 1080;
  const H = 1920;
  const FONT = 'system-ui, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
  const RETRO_FONT = '"Comic Sans MS", "Segoe Print", "Bradley Hand", cursive, ' + FONT;

  const PREVISOES_2027 = [
    "Em março você vai finalmente responder aquele áudio de 7 minutos.",
    "Seu próximo plot twist vai começar com um 'nada demais, só…'.",
    "Um pix inesperado (ou reembolso esquecido) vai salvar um domingo seu.",
    "Você vai começar um hobby novo em fevereiro e amar de verdade até maio.",
    "Aquele plano adiado 4 vezes vai sair do papel num sábado aleatório.",
    "Você vai virar a pessoa do grupo que dorme cedo — e vai se orgulhar.",
    "Sua maior sorte de 2027 vai ser dizer 'não' sem escrever um TCC.",
    "Uma música de 2016 vai tocar num lugar inesperado e te emocionar.",
    "Seu feed vai melhorar 300% depois de um unfollow silencioso e libertador.",
    "Você vai descobrir uma receita boba que vira sua assinatura do ano.",
    "Um reencontro aleatório vai render a melhor história de 2027.",
    "Sua paz mental vai subir mais rápido que sua sequência no Duolingo.",
    "Em 2027 você vai parar de prometer e simplesmente ir fazer (de verdade!).",
    "Um elogio sincero de um desconhecido vai melhorar a sua semana inteira.",
    "Você vai finalmente beber água sem precisar de um alarme no celular.",
    "2027 vai te devolver em dobro toda a paciência que você gastou em 2026."
  ];

  /* ==================== HELPERS ==================== */
  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  function easeOutCubic(t) {
    const x = clamp(t, 0, 1);
    return 1 - Math.pow(1 - x, 3);
  }

  function easeOutBack(t) {
    const x = clamp(t, 0, 1);
    const c1 = 1.70158;
    const c3 = c1 + 1;
    return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
  }

  function stageProgress(t, start, dur) {
    return easeOutCubic(clamp((t - start) / dur, 0, 1));
  }

  function hashString(str) {
    const s = String(str || "2026").trim().toLowerCase();
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return Math.abs(h >>> 0);
  }

  function roundedRect(ctx, x, y, w, h, r) {
    const radius = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.arcTo(x + w, y, x + w, y + h, radius);
    ctx.arcTo(x + w, y + h, x, y + h, radius);
    ctx.arcTo(x, y + h, x, y, radius);
    ctx.arcTo(x, y, x + w, y, radius);
    ctx.closePath();
  }

  function breakLongWord(ctx, word, maxWidth) {
    if (ctx.measureText(word).width <= maxWidth) return [word];
    const parts = [];
    let current = "";
    for (const ch of Array.from(word)) {
      const test = current + ch;
      if (ctx.measureText(test).width > maxWidth && current) {
        parts.push(current);
        current = ch;
      } else {
        current = test;
      }
    }
    if (current) parts.push(current);
    return parts;
  }

  function wrapLines(ctx, text, maxWidth) {
    const clean = String(text || "").replace(/\s+/g, " ").trim();
    if (!clean) return [""];
    const words = clean.split(" ");
    const lines = [];
    let line = "";

    for (const rawWord of words) {
      const chunks = breakLongWord(ctx, rawWord, maxWidth);
      for (const word of chunks) {
        const test = line ? line + " " + word : word;
        if (ctx.measureText(test).width > maxWidth && line) {
          lines.push(line);
          line = word;
        } else {
          line = test;
        }
      }
    }
    if (line) lines.push(line);
    return lines;
  }

  function drawWrappedText(ctx, text, x, y, maxWidth, lineHeight, maxLines) {
    let lines = wrapLines(ctx, text, maxWidth);
    if (maxLines && lines.length > maxLines) {
      lines = lines.slice(0, maxLines);
      let last = lines[maxLines - 1];
      while (last.length > 1 && ctx.measureText(last + "…").width > maxWidth) {
        last = last.slice(0, -1);
      }
      lines[maxLines - 1] = last.trimEnd() + "…";
    }
    lines.forEach((ln, i) => {
      ctx.fillText(ln, x, y + i * lineHeight);
    });
    return lines.length;
  }

  function fitFont(ctx, text, maxWidth, startSize, minSize, weight, family, maxLines) {
    let size = startSize;
    const fam = family || FONT;
    const wt = weight || 900;
    const limit = maxLines || 3;
    const clean = String(text || "").replace(/\s+/g, " ").trim();
    const rawWords = clean ? clean.split(" ") : [""];

    while (size > minSize) {
      ctx.font = `${wt} ${size}px ${fam}`;
      const anyWordTooWide = rawWords.some((w) => ctx.measureText(w).width > maxWidth);
      if (!anyWordTooWide) {
        const lines = wrapLines(ctx, clean, maxWidth);
        const widest = lines.reduce((m, ln) => Math.max(m, ctx.measureText(ln).width), 0);
        if (lines.length <= limit && widest <= maxWidth + 2) {
          return { size, lines };
        }
      }
      size -= 2;
    }
    ctx.font = `${wt} ${minSize}px ${fam}`;
    return { size: minSize, lines: wrapLines(ctx, clean, maxWidth) };
  }

  function drawLinearBg(ctx, c1, c2, c3, angleRad) {
    const a = angleRad == null ? Math.PI * 0.35 : angleRad;
    const dx = Math.cos(a) * W;
    const dy = Math.sin(a) * H;
    const grad = ctx.createLinearGradient(W / 2 - dx / 2, H / 2 - dy / 2, W / 2 + dx / 2, H / 2 + dy / 2);
    grad.addColorStop(0, c1);
    if (c3) {
      grad.addColorStop(0.5, c2);
      grad.addColorStop(1, c3);
    } else {
      grad.addColorStop(1, c2);
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);
  }

  function drawBlob(ctx, cx, cy, r, color, alpha, seed) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.beginPath();
    const steps = 28;
    for (let i = 0; i <= steps; i++) {
      const ang = (i / steps) * Math.PI * 2;
      const wobble = 1 + 0.14 * Math.sin(ang * 3 + seed) + 0.08 * Math.cos(ang * 5 - seed * 1.7);
      const px = cx + Math.cos(ang) * r * wobble;
      const py = cy + Math.sin(ang) * r * wobble;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawDots(ctx, seed, count, color, alpha, areaTop, areaHeight) {
    ctx.save();
    ctx.fillStyle = color;
    ctx.globalAlpha = alpha;
    const top = areaTop || 0;
    const ah = areaHeight || H;
    let s = seed >>> 0;
    function rnd() {
      s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
      return s / 4294967296;
    }
    for (let i = 0; i < count; i++) {
      const x = rnd() * W;
      const y = top + rnd() * ah;
      const r = 2 + rnd() * 6;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawSparkle(ctx, x, y, size, color, alpha) {
    ctx.save();
    ctx.translate(x, y);
    ctx.globalAlpha = alpha == null ? 0.9 : alpha;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, -size);
    ctx.quadraticCurveTo(size * 0.18, -size * 0.18, size, 0);
    ctx.quadraticCurveTo(size * 0.18, size * 0.18, 0, size);
    ctx.quadraticCurveTo(-size * 0.18, size * 0.18, -size, 0);
    ctx.quadraticCurveTo(-size * 0.18, -size * 0.18, 0, -size);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawTopTag(ctx, label, bg, fg) {
    ctx.save();
    ctx.font = `800 32px ${FONT}`;
    const tw = ctx.measureText(label).width;
    const pw = tw + 68;
    const ph = 66;
    const px = (W - pw) / 2;
    const py = 148;
    roundedRect(ctx, px, py, pw, ph, 33);
    ctx.fillStyle = bg || "rgba(0,0,0,0.28)";
    ctx.fill();
    ctx.fillStyle = fg || "#ffffff";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(label, W / 2, py + ph / 2 + 2);
    ctx.restore();
  }

  function drawFooter(ctx, color, muted) {
    ctx.save();
    // Fica acima da área segura dos botões no Story viewer
    const y = 1690;
    ctx.strokeStyle = muted || "rgba(255,255,255,0.25)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(140, y - 34);
    ctx.lineTo(W - 140, y - 34);
    ctx.stroke();

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = color || "#ffffff";
    ctx.font = `800 32px ${FONT}`;
    ctx.fillText("meu2026wrapped • faça o seu", W / 2, y);

    ctx.fillStyle = muted || "rgba(255,255,255,0.75)";
    ctx.font = `700 26px ${FONT}`;
    ctx.fillText(SITE_URL, W / 2, y + 44);
    ctx.restore();
  }

  function drawStar(ctx, cx, cy, outerR, innerR, color) {
    ctx.save();
    ctx.fillStyle = color;
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const ang = -Math.PI / 2 + (i * Math.PI) / 5;
      const r = i % 2 === 0 ? outerR : innerR;
      const px = cx + Math.cos(ang) * r;
      const py = cy + Math.sin(ang) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function getPhoto(state) {
    const img = state && state._photoImg;
    return img && img.complete && img.naturalWidth > 0 ? img : null;
  }

  function drawCoverImage(ctx, img, x, y, w, h) {
    const iw = img.naturalWidth;
    const ih = img.naturalHeight;
    const scale = Math.max(w / iw, h / ih);
    const sw = w / scale;
    const sh = h / scale;
    const sx = (iw - sw) / 2;
    const sy = (ih - sh) / 2;
    ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
  }

  function drawCircularPhoto(ctx, img, cx, cy, r, borderColor, borderWidth) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();
    drawCoverImage(ctx, img, cx - r, cy - r, r * 2, r * 2);
    ctx.restore();

    if (borderColor && borderWidth) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.lineWidth = borderWidth;
      ctx.strokeStyle = borderColor;
      ctx.stroke();
      ctx.restore();
    }
  }

  function drawConfetti(ctx, seed, count, t) {
    const colors = ["#00f59b", "#ff2e93", "#ffd166", "#38bdf8", "#a855f7", "#ffffff"];
    let s = seed >>> 0;
    function rnd() {
      s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
      return s / 4294967296;
    }
    const p = easeOutCubic(clamp(t, 0, 1));
    ctx.save();
    for (let i = 0; i < count; i++) {
      // Concentra confetes nas bordas e no topo pra não atrapalhar leitura
      const zone = i % 3;
      let x = rnd() * W;
      let y = rnd() * 210;
      if (zone === 1) {
        x = 18 + rnd() * 68;
        y = 110 + rnd() * 1480;
      } else if (zone === 2) {
        x = W - 86 + rnd() * 68;
        y = 110 + rnd() * 1480;
      }
      const rot = rnd() * Math.PI * 2 + (1 - p) * 1.4;
      const cw = 12 + rnd() * 16;
      const ch = 6 + rnd() * 8;
      const dropY = y - (1 - p) * (40 + rnd() * 90);
      ctx.save();
      ctx.globalAlpha = (0.55 + rnd() * 0.4) * p;
      ctx.translate(x, dropY);
      ctx.rotate(rot);
      ctx.fillStyle = colors[i % colors.length];
      if (i % 4 === 0) {
        ctx.beginPath();
        ctx.arc(0, 0, ch * 0.9, 0, Math.PI * 2);
        ctx.fill();
      } else {
        roundedRect(ctx, -cw / 2, -ch / 2, cw, ch, 3);
        ctx.fill();
      }
      ctx.restore();
    }
    ctx.restore();
  }

  function computeArchetype(state) {
    const h = clamp(Number(state.horas_celular) || 5, 1, 16);
    const nota = clamp(Number(state.nota) || 7, 1, 10);
    const cq = Array.isArray(state.conquistas) ? state.conquistas.filter(Boolean).length : 0;
    const pal = String(state.palavra || "").toLowerCase();
    const seed = hashString(state.nome || "2026");

    let arch;
    if (pal.includes("caos") || pal.includes("aleat")) {
      arch = {
        badge: "CAOS CONTROLADO",
        emoji: "🌪️",
        title: "CEO do Caos Organizado",
        desc: "Nada saiu exatamente como planejado — e mesmo assim você entregou tudo com estilo."
      };
    } else if (h >= 9) {
      arch = {
        badge: "ONLINE 24/7",
        emoji: "📱",
        title: "Cronicamente Online de Elite",
        desc: "Seu dedo já sabe onde fica o Reels no escuro. Você viu cada meme antes de virar trend."
      };
    } else if (pal.includes("sobrev") || (nota <= 5 && cq <= 2)) {
      arch = {
        badge: "MODO GUERREIRO",
        emoji: "🛡️",
        title: "Sobrevivente Nível Hard",
        desc: "2026 jogou no difícil, você desviou de quase tudo e chegou inteiro no boss final."
      };
    } else if (pal.includes("glow") || pal.includes("evolu") || (nota >= 8 && cq >= 3)) {
      arch = {
        badge: "EM ASCENSÃO",
        emoji: "👑",
        title: "Lenda em Glow Up",
        desc: "Você fechou ciclos, bateu metas e deixou sua versão de 2025 no chinelo."
      };
    } else if (h <= 3) {
      arch = {
        badge: "RARIDADE DE 2026",
        emoji: "🧘",
        title: "Monge Digital Zen",
        desc: "Você literalmente saiu de casa, viu o sol e não abriu o TikTok a cada 4 minutos."
      };
    } else if (pal.includes("plot")) {
      arch = {
        badge: "ROTEIRO A24",
        emoji: "🎬",
        title: "Protagonista de Plot Twist",
        desc: "Quando todo mundo achava que a temporada ia acabar calma, você lançou um episódio duplo."
      };
    } else {
      const fallbacks = [
        {
          badge: "ROTEIRO PRÓPRIO",
          emoji: "✨",
          title: "Colecionador(a) de Histórias",
          desc: "Entre risadas, perrengues e áudios longos, seu 2026 rendeu uma temporada memorável."
        },
        {
          badge: "ROTEIRO A24",
          emoji: "🎬",
          title: "Protagonista de Plot Twist",
          desc: "Quando todo mundo achava que a temporada ia acabar calma, você lançou um episódio duplo."
        }
      ];
      arch = fallbacks[seed % fallbacks.length];
    }

    const chaos = clamp(Math.round(35 + (h / 16) * 45 + (pal.includes("caos") ? 20 : 0) + (seed % 11)), 18, 99);
    const resilience = clamp(Math.round(42 + cq * 8 + (nota <= 5 ? 18 : 6) + ((seed >> 2) % 9)), 28, 99);
    const mainChar = clamp(Math.round(45 + nota * 4.2 + (pal.includes("plot") || pal.includes("glow") ? 12 : 0) + ((seed >> 4) % 8)), 35, 99);

    return {
      ...arch,
      stats: [
        { label: "CAOS", value: chaos, color: "#ff2e93" },
        { label: "RESISTÊNCIA", value: resilience, color: "#00f59b" },
        { label: "MAIN CHARACTER", value: mainChar, color: "#ffd166" }
      ]
    };
  }

  function tierForHours(h) {
    if (h <= 2) return "monge digital • ainda lê livro de papel";
    if (h <= 4) return "equilibrado (ou mentindo um pouquinho)";
    if (h <= 7) return "scroll profissional certificado";
    if (h <= 10) return "cronicamente online nível Haaland blogueirinho";
    return "o celular é que te carrega no bolso";
  }

  function formatNumberBR(n) {
    return Math.round(n).toLocaleString("pt-BR");
  }

  /* ==================== CARD 1: ABERTURA ==================== */
  function renderAbertura(ctx, state, t) {
    drawLinearBg(ctx, "#23074d", "#a61c82", "#ff6a00", 0.65);
    drawBlob(ctx, 180, 360, 300, "#ff2e93", 0.42, 1.2);
    drawBlob(ctx, 900, 1460, 340, "#00f59b", 0.28, 3.7);
    drawBlob(ctx, 930, 420, 200, "#ffd166", 0.35, 2.4);
    drawDots(ctx, 2026, 70, "#ffffff", 0.25);

    const p1 = stageProgress(t, 0.0, 0.55);
    const p2 = easeOutBack(clamp((t - 0.12) / 0.55, 0, 1));
    const p3 = stageProgress(t, 0.25, 0.55);

    drawTopTag(ctx, "RETROSPECTIVA 2026", "rgba(0,0,0,0.32)", "#00f59b");

    // Anel decorativo + foto (se houver) ou emoji gigante
    const photo = getPhoto(state);
    ctx.save();
    ctx.translate(W / 2, 700);
    ctx.scale(0.55 + 0.45 * p2, 0.55 + 0.45 * p2);
    ctx.globalAlpha = p1;

    ctx.beginPath();
    ctx.arc(0, 0, 232, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(255,255,255,0.12)";
    ctx.fill();
    ctx.lineWidth = 10;
    ctx.strokeStyle = "rgba(255,255,255,0.55)";
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, 0, 276, 0, Math.PI * 1.4);
    ctx.lineWidth = 6;
    ctx.strokeStyle = "#00f59b";
    ctx.stroke();

    if (photo) {
      drawCircularPhoto(ctx, photo, 0, 0, 214, "#ffffff", 8);
      // Badge flutuante com emoji
      ctx.beginPath();
      ctx.arc(165, 155, 68, 0, Math.PI * 2);
      ctx.fillStyle = "#0b0816";
      ctx.fill();
      ctx.lineWidth = 6;
      ctx.strokeStyle = "#00f59b";
      ctx.stroke();
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = `76px ${FONT}`;
      ctx.fillText(state.emoji || "✨", 165, 160);
    } else {
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = `240px ${FONT}`;
      ctx.fillText(state.emoji || "✨", 0, 18);
    }
    ctx.restore();

    drawSparkle(ctx, 210, 560, 42, "#ffd166", p3);
    drawSparkle(ctx, 880, 770, 52, "#00f59b", p3);
    drawSparkle(ctx, 810, 490, 28, "#ffffff", p3);

    // Nome + título
    ctx.save();
    ctx.translate(0, (1 - p3) * 55);
    ctx.globalAlpha = p3;
    ctx.textAlign = "center";
    ctx.textBaseline = "top";

    const nome = (state.nome || "Você").trim();
    const fitNome = fitFont(ctx, nome + ",", 900, 114, 42, 900, FONT, 2);
    ctx.fillStyle = "#00f59b";
    ctx.font = `900 ${fitNome.size}px ${FONT}`;
    const lineH = fitNome.size * 1.12;
    const nomeY = 1045;
    const drawnNome = drawWrappedText(ctx, nome + ",", W / 2, nomeY, 900, lineH, 2);

    ctx.fillStyle = "#ffffff";
    ctx.font = `900 96px ${FONT}`;
    const headlineY = nomeY + drawnNome * lineH + 22;
    const drawnHead = drawWrappedText(ctx, "seu 2026 chegou.", W / 2, headlineY, 900, 108, 2);

    ctx.fillStyle = "rgba(255,255,255,0.88)";
    ctx.font = `600 40px ${FONT}`;
    drawWrappedText(ctx, "100% você • zero IA • pronto pra postar", W / 2, headlineY + drawnHead * 108 + 56, 860, 54, 2);
    ctx.restore();

    drawFooter(ctx, "#ffffff", "rgba(255,255,255,0.72)");
  }

  /* ==================== CARD 2: PALAVRA DO ANO ==================== */
  function renderPalavra(ctx, state, t) {
    drawLinearBg(ctx, "#042f2e", "#10b981", "#7c3aed", 0.9);
    drawBlob(ctx, 900, 320, 360, "#c8ff00", 0.32, 4.1);
    drawBlob(ctx, 140, 1480, 380, "#ec4899", 0.32, 2.2);

    // Linhas diagonais estilo Wrapped
    ctx.save();
    ctx.strokeStyle = "rgba(255,255,255,0.12)";
    ctx.lineWidth = 28;
    for (let i = -3; i < 8; i++) {
      ctx.beginPath();
      ctx.moveTo(-200, i * 280);
      ctx.lineTo(W + 200, i * 280 - 420);
      ctx.stroke();
    }
    ctx.restore();

    const p1 = stageProgress(t, 0.0, 0.5);
    const p2 = easeOutBack(clamp((t - 0.14) / 0.55, 0, 1));
    const p3 = stageProgress(t, 0.32, 0.5);

    drawTopTag(ctx, "2026 EM UMA PALAVRA", "rgba(11,8,22,0.55)", "#c8ff00");

    // Cartão diagonal de fundo da palavra
    const palavra = (state.palavra || "Plot twist").trim().toUpperCase();
    ctx.save();
    ctx.translate(W / 2, 860);
    ctx.rotate(-0.06);
    ctx.scale(0.8 + 0.2 * p2, 0.8 + 0.2 * p2);
    ctx.globalAlpha = p1;

    roundedRect(ctx, -470, -250, 940, 500, 56);
    ctx.fillStyle = "#0b0816";
    ctx.fill();
    ctx.lineWidth = 10;
    ctx.strokeStyle = "#c8ff00";
    ctx.stroke();

    const fit = fitFont(ctx, palavra, 840, 168, 60, 900, FONT, 2);
    ctx.fillStyle = "#c8ff00";
    ctx.font = `900 ${fit.size}px ${FONT}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const lh = fit.size * 1.05;
    const totalH = (Math.min(fit.lines.length, 2) - 1) * lh;
    drawWrappedText(ctx, palavra, 0, -totalH / 2 + 8, 840, lh, 2);
    ctx.restore();

    // Linha irônica
    ctx.save();
    ctx.globalAlpha = p3;
    ctx.translate(0, (1 - p3) * 40);
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    ctx.fillStyle = "#ffffff";
    ctx.font = `800 54px ${FONT}`;
    drawWrappedText(ctx, "“acho que não fiz muita coisa este ano…”", W / 2, 1270, 880, 68, 2);

    roundedRect(ctx, W / 2 - 200, 1450, 400, 88, 44);
    ctx.fillStyle = "#ff2e93";
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.font = `900 44px ${FONT}`;
    ctx.textBaseline = "middle";
    ctx.fillText("mentira 👇", W / 2, 1495);
    ctx.restore();

    drawFooter(ctx, "#ffffff", "rgba(255,255,255,0.75)");
  }

  /* ==================== CARD 3: BOLO DE CONQUISTAS ==================== */
  function renderBolo(ctx, state, t, now) {
    drawLinearBg(ctx, "#2e0854", "#b81d78", "#ff6d3a", 0.55);
    drawBlob(ctx, 180, 310, 260, "#ffd166", 0.25, 0.9);
    drawBlob(ctx, 900, 1250, 300, "#7b2cff", 0.35, 3.1);
    drawDots(ctx, 777, 65, "#fff3b0", 0.28);

    const conquistas = Array.isArray(state.conquistas) ? state.conquistas.filter(Boolean).slice(0, 5) : [];
    const pCake = easeOutBack(clamp(t / 0.55, 0, 1));
    const pList = stageProgress(t, 0.25, 0.55);

    drawTopTag(ctx, "BOLO DE CONQUISTAS", "rgba(0,0,0,0.34)", "#ffd166");

    ctx.save();
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    const cakeHeadline = conquistas.length > 0
      ? `${conquistas.length} vela${conquistas.length > 1 ? "s" : ""} acesa${conquistas.length > 1 ? "s" : ""} em 2026`
      : "Sobreviveu. Isso já conta!";
    const fitCakeHead = fitFont(ctx, cakeHeadline, 900, 66, 46, 900, FONT, 1);
    ctx.fillStyle = "#ffffff";
    ctx.font = `900 ${fitCakeHead.size}px ${FONT}`;
    drawWrappedText(ctx, cakeHeadline, W / 2, 260, 900, fitCakeHead.size * 1.15, 1);
    ctx.restore();

    // Desenho do bolo
    const cakeCx = W / 2;
    const cakeBaseY = 930;
    const candleCount = Math.max(1, conquistas.length);
    const flicker = t < 0.99 ? Math.sin((now || 0) * 0.015) : 0;

    ctx.save();
    ctx.translate(cakeCx, cakeBaseY);
    ctx.scale(0.7 + 0.3 * pCake, 0.7 + 0.3 * pCake);
    ctx.translate(-cakeCx, -cakeBaseY);

    // Prato
    ctx.beginPath();
    ctx.ellipse(cakeCx, cakeBaseY + 14, 385, 52, 0, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(0,0,0,0.28)";
    ctx.fill();

    ctx.beginPath();
    ctx.ellipse(cakeCx, cakeBaseY, 370, 46, 0, 0, Math.PI * 2);
    ctx.fillStyle = "#fff8ee";
    ctx.fill();

    // Camada inferior
    roundedRect(ctx, cakeCx - 290, cakeBaseY - 190, 580, 190, 28);
    ctx.fillStyle = "#5c2a4d";
    ctx.fill();

    // Faixa de recheio
    ctx.fillStyle = "#ff85b3";
    ctx.fillRect(cakeCx - 290, cakeBaseY - 108, 580, 26);

    // Cobertura inferior escorrendo
    ctx.fillStyle = "#ffe5ec";
    roundedRect(ctx, cakeCx - 296, cakeBaseY - 205, 592, 48, 24);
    ctx.fill();
    const drips1 = [-230, -150, -65, 25, 115, 200, 255];
    drips1.forEach((dx, i) => {
      const dh = 42 + ((i * 23) % 44);
      roundedRect(ctx, cakeCx + dx - 18, cakeBaseY - 180, 36, dh, 18);
      ctx.fill();
    });

    // Camada superior
    roundedRect(ctx, cakeCx - 210, cakeBaseY - 340, 420, 150, 26);
    ctx.fillStyle = "#f48fb1";
    ctx.fill();

    // Cobertura branca superior
    ctx.fillStyle = "#ffffff";
    roundedRect(ctx, cakeCx - 216, cakeBaseY - 356, 432, 46, 23);
    ctx.fill();
    const drips2 = [-165, -90, -10, 75, 150];
    drips2.forEach((dx, i) => {
      const dh = 36 + ((i * 19) % 36);
      roundedRect(ctx, cakeCx + dx - 15, cakeBaseY - 332, 30, dh, 15);
      ctx.fill();
    });

    // Granulado colorido
    const sprinkleColors = ["#00f59b", "#ffd166", "#22d3ee", "#ff2e93", "#a855f7"];
    for (let i = 0; i < 18; i++) {
      ctx.save();
      const sx = cakeCx - 175 + ((i * 59) % 350);
      const sy = cakeBaseY - 336 + ((i * 13) % 24);
      ctx.translate(sx, sy);
      ctx.rotate(((i * 37) % 180) * (Math.PI / 180));
      ctx.fillStyle = sprinkleColors[i % sprinkleColors.length];
      roundedRect(ctx, -10, -4, 20, 8, 4);
      ctx.fill();
      ctx.restore();
    }

    // Velas (1 por conquista, ou 1 vela simbólica se 0)
    const candleColors = ["#00f59b", "#ffd166", "#22d3ee", "#a855f7", "#ff2e93"];
    const spacing = candleCount === 1 ? 0 : Math.min(82, 310 / (candleCount - 1));
    const startX = cakeCx - ((candleCount - 1) * spacing) / 2;

    for (let i = 0; i < candleCount; i++) {
      const cx = startX + i * spacing;
      const topY = cakeBaseY - 468;

      // Corpo da vela
      roundedRect(ctx, cx - 14, topY, 28, 120, 8);
      ctx.fillStyle = candleColors[i % candleColors.length];
      ctx.fill();

      // Listras
      ctx.strokeStyle = "rgba(255,255,255,0.5)";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(cx - 12, topY + 36);
      ctx.lineTo(cx + 12, topY + 24);
      ctx.moveTo(cx - 12, topY + 72);
      ctx.lineTo(cx + 12, topY + 60);
      ctx.stroke();

      // Pavio
      ctx.fillStyle = "#222";
      ctx.fillRect(cx - 3, topY - 14, 6, 16);

      // Chama com animação sutil
      const sway = Math.sin(((now || 0) * 0.012) + i * 1.9) * (t < 0.99 ? 5 : 0);
      const glowR = 46 + flicker * 4;
      const glow = ctx.createRadialGradient(cx + sway, topY - 38, 4, cx + sway, topY - 38, glowR);
      glow.addColorStop(0, "rgba(255, 238, 130, 0.95)");
      glow.addColorStop(0.5, "rgba(255, 165, 0, 0.45)");
      glow.addColorStop(1, "rgba(255, 165, 0, 0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(cx + sway, topY - 38, glowR, 0, Math.PI * 2);
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(cx, topY - 14);
      ctx.quadraticCurveTo(cx - 20, topY - 36, cx + sway, topY - 68);
      ctx.quadraticCurveTo(cx + 20, topY - 36, cx, topY - 14);
      ctx.fillStyle = "#ffae00";
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(cx, topY - 18);
      ctx.quadraticCurveTo(cx - 9, topY - 32, cx + sway * 0.5, topY - 50);
      ctx.quadraticCurveTo(cx + 9, topY - 32, cx, topY - 18);
      ctx.fillStyle = "#fff8b8";
      ctx.fill();
    }

    ctx.restore();

    // Lista das conquistas abaixo do bolo
    ctx.save();
    ctx.globalAlpha = pList;
    ctx.translate(0, (1 - pList) * 40);

    if (conquistas.length === 0) {
      roundedRect(ctx, 110, 1080, W - 220, 290, 44);
      ctx.fillStyle = "rgba(0,0,0,0.34)";
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = "rgba(255,255,255,0.3)";
      ctx.stroke();

      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      const emptyMsg = "Sobreviveu. Isso já conta!";
      const fitEmpty = fitFont(ctx, emptyMsg, W - 300, 56, 38, 900, FONT, 2);
      ctx.fillStyle = "#ffd166";
      ctx.font = `900 ${fitEmpty.size}px ${FONT}`;
      const emptyLines = drawWrappedText(ctx, emptyMsg, W / 2, 1152, W - 300, fitEmpty.size * 1.18, 2);

      ctx.fillStyle = "rgba(255,255,255,0.86)";
      ctx.font = `600 36px ${FONT}`;
      drawWrappedText(ctx, "E ano que vem tem bolo em dobro.", W / 2, 1152 + emptyLines * fitEmpty.size * 1.18 + 34, W - 300, 46, 2);
    } else {
      let y = 1040;
      const itemH = 102;
      const gap = 18;
      conquistas.forEach((item, idx) => {
        roundedRect(ctx, 110, y, W - 220, itemH, 30);
        ctx.fillStyle = "rgba(11,8,22,0.48)";
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.strokeStyle = "rgba(255,255,255,0.22)";
        ctx.stroke();

        // Badge número
        ctx.beginPath();
        ctx.arc(174, y + itemH / 2, 28, 0, Math.PI * 2);
        ctx.fillStyle = candleColors[idx % candleColors.length];
        ctx.fill();
        ctx.fillStyle = "#0b0816";
        ctx.font = `900 30px ${FONT}`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(String(idx + 1), 174, y + itemH / 2 + 2);

        // Texto da conquista
        ctx.textAlign = "left";
        ctx.fillStyle = "#ffffff";
        const fit = fitFont(ctx, item, W - 360, 38, 28, 800, FONT, 1);
        ctx.font = `800 ${fit.size}px ${FONT}`;
        drawWrappedText(ctx, item, 224, y + itemH / 2 + 2, W - 360, fit.size * 1.1, 1);
        y += itemH + gap;
      });
    }
    ctx.restore();

    drawFooter(ctx, "#ffffff", "rgba(255,255,255,0.75)");
  }

  /* ==================== CARD 4: TRILHA SONORA ==================== */
  function renderMusica(ctx, state, t) {
    drawLinearBg(ctx, "#051937", "#004d7a", "#00bf72", 0.78);
    drawBlob(ctx, 200, 380, 320, "#00f59b", 0.25, 1.5);
    drawBlob(ctx, 880, 1400, 340, "#7b2cff", 0.3, 4.4);

    const p1 = easeOutBack(clamp(t / 0.55, 0, 1));
    const p2 = stageProgress(t, 0.2, 0.55);

    drawTopTag(ctx, "TRILHA SONORA DE 2026", "rgba(0,0,0,0.34)", "#00f59b");

    // Card do player
    ctx.save();
    ctx.translate(W / 2, 920);
    ctx.scale(0.86 + 0.14 * p1, 0.86 + 0.14 * p1);
    ctx.translate(-W / 2, -920);

    roundedRect(ctx, 96, 320, W - 192, 1200, 58);
    ctx.fillStyle = "rgba(8, 12, 28, 0.72)";
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = "rgba(255,255,255,0.18)";
    ctx.stroke();

    // Capa do álbum com foto (se houver) ou disco de vinil
    const artX = 166;
    const artY = 390;
    const artSize = W - 332;
    const artH = artSize * 0.72;
    const photo = getPhoto(state);

    ctx.save();
    roundedRect(ctx, artX, artY, artSize, artH, 42);
    ctx.clip();
    if (photo) {
      drawCoverImage(ctx, photo, artX, artY, artSize, artH);
      const scrim = ctx.createLinearGradient(0, artY, 0, artY + artH);
      scrim.addColorStop(0, "rgba(0,0,0,0.08)");
      scrim.addColorStop(1, "rgba(5,12,28,0.55)");
      ctx.fillStyle = scrim;
      ctx.fillRect(artX, artY, artSize, artH);
    } else {
      const artGrad = ctx.createLinearGradient(artX, artY, artX + artSize, artY + artH);
      artGrad.addColorStop(0, "#ff2e93");
      artGrad.addColorStop(0.5, "#7b2cff");
      artGrad.addColorStop(1, "#00f59b");
      ctx.fillStyle = artGrad;
      ctx.fillRect(artX, artY, artSize, artH);
    }
    ctx.restore();

    if (photo) {
      // Badge de emoji + selo de álbum no canto
      ctx.save();
      ctx.beginPath();
      ctx.arc(artX + artSize - 70, artY + artH - 70, 48, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(11,8,22,0.8)";
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = "#00f59b";
      ctx.stroke();
      ctx.font = `48px ${FONT}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(state.emoji || "🎧", artX + artSize - 70, artY + artH - 66);
      ctx.restore();
    } else {
      // Disco
      ctx.save();
      ctx.translate(W / 2, artY + artH / 2);
      ctx.beginPath();
      ctx.arc(0, 0, 200, 0, Math.PI * 2);
      ctx.fillStyle = "#111";
      ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.18)";
      ctx.lineWidth = 4;
      [155, 120, 88].forEach((r) => {
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.stroke();
      });
      ctx.beginPath();
      ctx.arc(0, 0, 68, 0, Math.PI * 2);
      ctx.fillStyle = "#00f59b";
      ctx.fill();
      ctx.font = `76px ${FONT}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(state.emoji || "🎧", 0, 6);
      ctx.restore();
    }

    // Badge TOCANDO AGORA
    ctx.fillStyle = "#00f59b";
    ctx.font = `800 28px ${FONT}`;
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.fillText("●  TOCANDO NO REPEAT", artX, 976);

    // Nome da música
    const musica = (state.musica || "").trim();
    const fitSong = fitFont(ctx, musica, artSize, 66, 36, 900, FONT, 2);
    ctx.fillStyle = "#ffffff";
    ctx.font = `900 ${fitSong.size}px ${FONT}`;
    const songLines = drawWrappedText(ctx, musica, artX, 1028, artSize, fitSong.size * 1.12, 2);

    ctx.fillStyle = "rgba(255,255,255,0.72)";
    ctx.font = `700 36px ${FONT}`;
    drawWrappedText(ctx, `Trilha de ${(state.nome || "Você").trim()} • 2026`, artX, 1052 + songLines * fitSong.size * 1.12, artSize, 44, 1);

    // Barra de progresso
    const barY = 1280;
    roundedRect(ctx, artX, barY, artSize, 14, 7);
    ctx.fillStyle = "rgba(255,255,255,0.22)";
    ctx.fill();
    roundedRect(ctx, artX, barY, artSize * 0.68, 14, 7);
    ctx.fillStyle = "#00f59b";
    ctx.fill();
    ctx.beginPath();
    ctx.arc(artX + artSize * 0.68, barY + 7, 18, 0, Math.PI * 2);
    ctx.fillStyle = "#ffffff";
    ctx.fill();

    ctx.font = `700 26px ${FONT}`;
    ctx.fillStyle = "rgba(255,255,255,0.65)";
    ctx.textAlign = "left";
    ctx.fillText("2:06", artX, barY + 34);
    ctx.textAlign = "right";
    ctx.fillText("3:26", artX + artSize, barY + 34);

    // Controles do player
    const ctrlY = 1410;
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(W / 2, ctrlY, 58, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#0b0816";
    ctx.fillRect(W / 2 - 18, ctrlY - 22, 13, 44);
    ctx.fillRect(W / 2 + 5, ctrlY - 22, 13, 44);

    // Prev / Next
    ctx.fillStyle = "rgba(255,255,255,0.85)";
    // Prev
    ctx.fillRect(W / 2 - 175, ctrlY - 22, 8, 44);
    ctx.beginPath();
    ctx.moveTo(W / 2 - 125, ctrlY - 22);
    ctx.lineTo(W / 2 - 165, ctrlY);
    ctx.lineTo(W / 2 - 125, ctrlY + 22);
    ctx.closePath();
    ctx.fill();
    // Next
    ctx.fillRect(W / 2 + 167, ctrlY - 22, 8, 44);
    ctx.beginPath();
    ctx.moveTo(W / 2 + 125, ctrlY - 22);
    ctx.lineTo(W / 2 + 165, ctrlY);
    ctx.lineTo(W / 2 + 125, ctrlY + 22);
    ctx.closePath();
    ctx.fill();

    ctx.restore();

    ctx.save();
    ctx.globalAlpha = p2;
    ctx.textAlign = "center";
    ctx.fillStyle = "rgba(255,255,255,0.85)";
    ctx.font = `700 34px ${FONT}`;
    ctx.fillText("essa foi o hino do seu ano.", W / 2, 1585);
    ctx.restore();

    drawFooter(ctx, "#ffffff", "rgba(255,255,255,0.75)");
  }

  /* ==================== CARD 5: TEMPO DE TELA ==================== */
  function renderTempo(ctx, state, t) {
    drawLinearBg(ctx, "#0b132b", "#1d4ed8", "#06b6d4", 0.5);
    drawBlob(ctx, 880, 340, 340, "#38bdf8", 0.3, 2.5);
    drawBlob(ctx, 180, 1380, 360, "#7c3aed", 0.32, 0.7);
    drawDots(ctx, 365, 60, "#e0f2fe", 0.25);

    const horasDia = clamp(Number(state.horas_celular) || 5, 1, 16);
    const totalHoras = horasDia * 365;
    const diasInteiros = Math.round(totalHoras / 24);
    const pctAno = Math.min(100, Math.round((diasInteiros / 365) * 100));

    const p1 = stageProgress(t, 0.0, 0.65);
    const p2 = stageProgress(t, 0.25, 0.55);

    drawTopTag(ctx, "TEMPO DE TELA EM 2026", "rgba(0,0,0,0.34)", "#7dd3fc");

    ctx.save();
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    ctx.fillStyle = "rgba(255,255,255,0.85)";
    ctx.font = `700 42px ${FONT}`;
    ctx.fillText(`Com ${horasDia}h por dia no celular, você somou:`, W / 2, 310);

    // Número animado
    const displayHoras = formatNumberBR(totalHoras * p1);
    ctx.fillStyle = "#00f59b";
    ctx.font = `900 176px ${FONT}`;
    ctx.fillText(displayHoras, W / 2, 430);
    ctx.fillStyle = "#ffffff";
    ctx.font = `900 66px ${FONT}`;
    ctx.fillText("horas em 2026", W / 2, 628);

    // Destaque dias inteiros
    roundedRect(ctx, 120, 770, W - 240, 210, 44);
    ctx.fillStyle = "rgba(11,8,22,0.48)";
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = "#38bdf8";
    ctx.stroke();

    ctx.fillStyle = "#ffd166";
    ctx.font = `900 68px ${FONT}`;
    ctx.fillText(`≈ ${diasInteiros} dias inteiros`, W / 2, 814);
    ctx.fillStyle = "rgba(255,255,255,0.85)";
    ctx.font = `700 36px ${FONT}`;
    ctx.fillText(`olhando pra tela (${pctAno}% do seu ano!)`, W / 2, 902);
    ctx.restore();

    // Barra visual do ano
    ctx.save();
    const bx = 130;
    const by = 1070;
    const bw = W - 260;
    ctx.textAlign = "left";
    ctx.fillStyle = "rgba(255,255,255,0.8)";
    ctx.font = `800 30px ${FONT}`;
    ctx.fillText("SEU ANO", bx, by - 26);
    ctx.textAlign = "right";
    ctx.fillText("365 DIAS", bx + bw, by - 26);

    roundedRect(ctx, bx, by, bw, 54, 27);
    ctx.fillStyle = "rgba(255,255,255,0.16)";
    ctx.fill();
    const fillW = Math.max(54, bw * (diasInteiros / 365) * p1);
    roundedRect(ctx, bx, by, fillW, 54, 27);
    const barG = ctx.createLinearGradient(bx, 0, bx + bw, 0);
    barG.addColorStop(0, "#00f59b");
    barG.addColorStop(1, "#ff2e93");
    ctx.fillStyle = barG;
    ctx.fill();
    ctx.restore();

    // Selo engraçado
    ctx.save();
    ctx.globalAlpha = p2;
    ctx.translate(0, (1 - p2) * 40);
    roundedRect(ctx, 110, 1210, W - 220, 310, 44);
    ctx.fillStyle = "#ff2e93";
    ctx.fill();

    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    ctx.fillStyle = "rgba(255,255,255,0.9)";
    ctx.font = `800 30px ${FONT}`;
    ctx.fillText("SUA CLASSIFICAÇÃO OFICIAL", W / 2, 1262);

    const tier = tierForHours(horasDia);
    const fitTier = fitFont(ctx, tier, W - 300, 56, 36, 900, FONT, 3);
    ctx.fillStyle = "#ffffff";
    ctx.font = `900 ${fitTier.size}px ${FONT}`;
    drawWrappedText(ctx, tier, W / 2, 1326, W - 300, fitTier.size * 1.15, 3);
    ctx.restore();

    drawFooter(ctx, "#ffffff", "rgba(255,255,255,0.75)");
  }

  /* ==================== CARD 6: 2016 VS 2026 ==================== */
  function renderComparacao(ctx, state, t) {
    const splitY = H / 2;
    const p1 = stageProgress(t, 0.0, 0.5);
    const p2 = easeOutBack(clamp((t - 0.18) / 0.5, 0, 1));

    // Metade superior: retrô 2016 Tumblr pastel
    ctx.save();
    const topG = ctx.createLinearGradient(0, 0, W, splitY);
    topG.addColorStop(0, "#ffd6e0");
    topG.addColorStop(0.5, "#e0c3fc");
    topG.addColorStop(1, "#b8f2e6");
    ctx.fillStyle = topG;
    ctx.fillRect(0, 0, W, splitY);

    // Efeito granulado retrô 2016
    drawDots(ctx, 2016, 420, "#6d4c7d", 0.12, 0, splitY);
    drawDots(ctx, 1616, 260, "#ffffff", 0.25, 0, splitY);

    // Moldura polaroid inclinada
    ctx.translate(W / 2, 520);
    ctx.rotate(-0.025);
    roundedRect(ctx, -400, -255, 800, 510, 20);
    ctx.fillStyle = "rgba(255,255,255,0.92)";
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = "#d8b4e2";
    ctx.stroke();

    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    ctx.fillStyle = "#7b4b94";
    ctx.font = `800 44px ${RETRO_FONT}`;
    ctx.fillText("★ 2016 ★", 0, -214);

    const mood = (state.mood_2016 || "Tumblr core").trim();
    const fitMood = fitFont(ctx, mood, 700, 82, 44, 800, RETRO_FONT, 2);
    ctx.fillStyle = "#2d1e3e";
    ctx.font = `800 ${fitMood.size}px ${RETRO_FONT}`;
    drawWrappedText(ctx, mood, 0, -100, 700, fitMood.size * 1.15, 2);

    ctx.fillStyle = "#9b6aa8";
    ctx.font = `700 32px ${RETRO_FONT}`;
    ctx.fillText("filtro valencia • ~sdds~", 0, 166);
    ctx.restore();

    // Metade inferior: 2026 neon moderno
    ctx.save();
    const botG = ctx.createLinearGradient(0, splitY, W, H);
    botG.addColorStop(0, "#0b0816");
    botG.addColorStop(0.55, "#2b0c6e");
    botG.addColorStop(1, "#00b478");
    ctx.fillStyle = botG;
    ctx.fillRect(0, splitY, W, splitY);

    drawBlob(ctx, 880, 1280, 280, "#ff2e93", 0.3, 5.2);
    drawBlob(ctx, 200, 1490, 260, "#00f59b", 0.25, 1.8);

    ctx.globalAlpha = p1;
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    ctx.fillStyle = "#00f59b";
    ctx.font = `900 40px ${FONT}`;
    ctx.fillText("VOCÊ EM 2026", W / 2, 1086);

    const photo = getPhoto(state);
    if (photo) {
      drawCircularPhoto(ctx, photo, W / 2, 1255, 92, "#00f59b", 7);
      ctx.beginPath();
      ctx.arc(W / 2 + 72, 1318, 36, 0, Math.PI * 2);
      ctx.fillStyle = "#0b0816";
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = "#ffd166";
      ctx.stroke();
      ctx.font = `40px ${FONT}`;
      ctx.textBaseline = "middle";
      ctx.fillText(state.emoji || "✨", W / 2 + 72, 1321);
      ctx.textBaseline = "top";
    } else {
      ctx.font = `148px ${FONT}`;
      ctx.fillText(state.emoji || "✨", W / 2, 1185);
    }

    const palavra = (state.palavra || "Plot twist").trim();
    const fitPal = fitFont(ctx, palavra.toUpperCase(), 860, 112, 52, 900, FONT, 2);
    ctx.fillStyle = "#ffffff";
    ctx.font = `900 ${fitPal.size}px ${FONT}`;
    drawWrappedText(ctx, palavra.toUpperCase(), W / 2, 1388, 860, fitPal.size * 1.08, 2);
    ctx.restore();

    // Divisor central com manchete
    ctx.save();
    ctx.translate(W / 2, splitY);
    ctx.scale(0.8 + 0.2 * p2, 0.8 + 0.2 * p2);
    roundedRect(ctx, -390, -64, 780, 128, 64);
    ctx.fillStyle = "#0b0816";
    ctx.fill();
    ctx.lineWidth = 8;
    ctx.strokeStyle = "#ffd166";
    ctx.stroke();

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#ffd166";
    ctx.font = `900 54px ${FONT}`;
    ctx.fillText("2026 é o novo 2016", 0, 4);
    ctx.restore();

    drawTopTag(ctx, "NOSTALGIA • 10 ANOS DEPOIS", "rgba(45,30,62,0.75)", "#ffd6e0");
    drawFooter(ctx, "#ffffff", "rgba(255,255,255,0.72)");
  }

  /* ==================== CARD 7: LISTA DE NATAL DE ADULTO ==================== */
  function renderNatal(ctx, state, t) {
    drawLinearBg(ctx, "#0b3b2c", "#14532d", "#7f1d1d", 0.65);
    drawBlob(ctx, 180, 290, 280, "#ef4444", 0.28, 1.3);
    drawBlob(ctx, 920, 1460, 320, "#22c55e", 0.22, 4.0);
    drawDots(ctx, 1225, 70, "#ffffff", 0.35);

    const p1 = easeOutBack(clamp(t / 0.55, 0, 1));
    const itens = Array.isArray(state.natal_adulto) && state.natal_adulto.length > 0
      ? state.natal_adulto.slice(0, 3)
      : ["Uma noite de 8h de sono", "Pix inesperado", "Boleto pago"];

    drawTopTag(ctx, "HUMOR DE FIM DE ANO", "rgba(0,0,0,0.34)", "#fde047");

    // Caderno / bloco de notas
    ctx.save();
    ctx.translate(W / 2, 920);
    ctx.rotate(-0.02);
    ctx.scale(0.85 + 0.15 * p1, 0.85 + 0.15 * p1);
    ctx.translate(-W / 2, -920);

    // Sombra
    roundedRect(ctx, 108, 316, W - 200, 1180, 36);
    ctx.fillStyle = "rgba(0,0,0,0.32)";
    ctx.fill();

    // Folha
    roundedRect(ctx, 92, 300, W - 184, 1180, 36);
    ctx.fillStyle = "#fffdf5";
    ctx.fill();

    // Linhas pautadas
    ctx.strokeStyle = "rgba(59, 130, 246, 0.2)";
    ctx.lineWidth = 3;
    for (let ly = 560; ly < 1410; ly += 84) {
      ctx.beginPath();
      ctx.moveTo(118, ly);
      ctx.lineTo(W - 118, ly);
      ctx.stroke();
    }

    // Linha de margem vermelha
    ctx.strokeStyle = "rgba(239, 68, 68, 0.45)";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(205, 320);
    ctx.lineTo(205, 1460);
    ctx.stroke();

    // Argolas do espiral no topo
    for (let i = 0; i < 10; i++) {
      const rx = 175 + i * 82;
      ctx.beginPath();
      ctx.arc(rx, 302, 20, 0, Math.PI * 2);
      ctx.fillStyle = "#1f2937";
      ctx.fill();
      ctx.beginPath();
      ctx.arc(rx, 302, 10, 0, Math.PI * 2);
      ctx.fillStyle = "#14532d";
      ctx.fill();
    }

    // Título da folha
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.fillStyle = "#b91c1c";
    ctx.font = `900 58px ${FONT}`;
    drawWrappedText(ctx, "Lista de Natal", 232, 378, 660, 68, 1);
    ctx.fillStyle = "#14532d";
    ctx.font = `900 54px ${FONT}`;
    drawWrappedText(ctx, "de adulto 🎄", 232, 446, 660, 64, 1);

    // Itens com checkboxes
    let y = 620;
    itens.forEach((item) => {
      // Box
      roundedRect(ctx, 232, y + 6, 56, 56, 14);
      ctx.fillStyle = "#15803d";
      ctx.fill();
      // Check
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 8;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(246, y + 36);
      ctx.lineTo(258, y + 48);
      ctx.lineTo(276, y + 22);
      ctx.stroke();

      // Texto
      ctx.fillStyle = "#1f2937";
      const fit = fitFont(ctx, item, 620, 48, 32, 800, FONT, 2);
      ctx.font = `800 ${fit.size}px ${FONT}`;
      drawWrappedText(ctx, item, 314, y + 6, 620, fit.size * 1.15, 2);

      y += 210;
    });

    // Rodapé do bilhete
    ctx.fillStyle = "#b91c1c";
    ctx.font = `800 34px ${RETRO_FONT}`;
    ctx.textAlign = "center";
    ctx.fillText("Papai Noel, por favor, nunca te pedi nada.", W / 2 + 40, 1345);
    ctx.restore();

    drawFooter(ctx, "#ffffff", "rgba(255,255,255,0.75)");
  }

  /* ==================== CARD 8: ARQUÉTIPO DE 2026 ==================== */
  function renderArquetipo(ctx, state, t) {
    drawLinearBg(ctx, "#1e0836", "#7e22ce", "#db2777", 0.6);
    drawBlob(ctx, 180, 340, 290, "#ffd166", 0.28, 3.6);
    drawBlob(ctx, 900, 1400, 340, "#00f59b", 0.25, 1.1);
    drawDots(ctx, 2626, 75, "#ffffff", 0.26);

    const p1 = easeOutBack(clamp(t / 0.55, 0, 1));
    const p2 = stageProgress(t, 0.18, 0.55);
    const pBars = stageProgress(t, 0.28, 0.65);

    const arch = computeArchetype(state);

    drawTopTag(ctx, "ARQUÉTIPO DE 2026", "rgba(0,0,0,0.36)", "#ffd166");

    // Card principal do arquétipo
    ctx.save();
    ctx.translate(W / 2, 650);
    ctx.scale(0.84 + 0.16 * p1, 0.84 + 0.16 * p1);
    ctx.translate(-W / 2, -650);

    roundedRect(ctx, 92, 268, W - 184, 710, 48);
    ctx.fillStyle = "rgba(11,8,22,0.58)";
    ctx.fill();
    ctx.lineWidth = 5;
    ctx.strokeStyle = "rgba(255,209,102,0.75)";
    ctx.stroke();

    // Emblema com ícone
    ctx.beginPath();
    ctx.arc(W / 2, 430, 108, 0, Math.PI * 2);
    const badgeG = ctx.createLinearGradient(W / 2 - 108, 322, W / 2 + 108, 538);
    badgeG.addColorStop(0, "#ff2e93");
    badgeG.addColorStop(1, "#ffd166");
    ctx.fillStyle = badgeG;
    ctx.fill();

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = `112px ${FONT}`;
    ctx.fillText(arch.emoji, W / 2, 438);

    // Selo categoria
    ctx.fillStyle = "#00f59b";
    ctx.font = `900 30px ${FONT}`;
    ctx.textBaseline = "top";
    ctx.fillText(arch.badge, W / 2, 574);

    // Título do arquétipo
    const fitTitle = fitFont(ctx, arch.title, W - 260, 74, 42, 900, FONT, 2);
    ctx.fillStyle = "#ffffff";
    ctx.font = `900 ${fitTitle.size}px ${FONT}`;
    const titleLines = drawWrappedText(ctx, arch.title, W / 2, 628, W - 260, fitTitle.size * 1.12, 2);

    // Descrição
    const descY = 648 + titleLines * fitTitle.size * 1.12 + 18;
    const fitDesc = fitFont(ctx, arch.desc, W - 280, 38, 28, 600, FONT, 3);
    ctx.fillStyle = "rgba(255,255,255,0.88)";
    ctx.font = `600 ${fitDesc.size}px ${FONT}`;
    drawWrappedText(ctx, arch.desc, W / 2, descY, W - 280, fitDesc.size * 1.24, 3);
    ctx.restore();

    // Barras de status
    ctx.save();
    ctx.globalAlpha = p2;
    ctx.translate(0, (1 - p2) * 32);

    roundedRect(ctx, 92, 1020, W - 184, 520, 44);
    ctx.fillStyle = "rgba(11,8,22,0.52)";
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = "rgba(255,255,255,0.22)";
    ctx.stroke();

    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.fillStyle = "#ffd166";
    ctx.font = `800 30px ${FONT}`;
    ctx.fillText("SEUS ATRIBUTOS DE 2026", 146, 1068);

    const bx = 146;
    const bw = W - 292;
    let by = 1146;
    arch.stats.forEach((st) => {
      ctx.fillStyle = "#ffffff";
      ctx.font = `800 32px ${FONT}`;
      ctx.textAlign = "left";
      ctx.fillText(st.label, bx, by);
      ctx.textAlign = "right";
      ctx.fillStyle = st.color;
      ctx.fillText(`${Math.round(st.value * pBars)}%`, bx + bw, by);

      const trackY = by + 48;
      roundedRect(ctx, bx, trackY, bw, 36, 18);
      ctx.fillStyle = "rgba(255,255,255,0.16)";
      ctx.fill();

      const fillW = Math.max(36, bw * (st.value / 100) * pBars);
      roundedRect(ctx, bx, trackY, fillW, 36, 18);
      ctx.fillStyle = st.color;
      ctx.fill();

      by += 126;
    });
    ctx.restore();

    drawFooter(ctx, "#ffffff", "rgba(255,255,255,0.75)");
  }

  /* ==================== CARD 9: PREVISÃO 2027 ==================== */
  function renderPrevisao(ctx, state, t) {
    drawLinearBg(ctx, "#0f0524", "#4c1d95", "#be185d", 0.55);
    drawBlob(ctx, 540, 620, 320, "#a855f7", 0.36, 2.8);
    drawBlob(ctx, 880, 1420, 260, "#ffd166", 0.25, 0.4);
    drawDots(ctx, 2027, 90, "#fef08a", 0.45);

    const p1 = easeOutBack(clamp(t / 0.55, 0, 1));
    const p2 = stageProgress(t, 0.22, 0.55);

    drawTopTag(ctx, "PREVISÃO 2027", "rgba(0,0,0,0.38)", "#fde047");

    // Bola de cristal
    ctx.save();
    ctx.translate(W / 2, 545);
    ctx.scale(0.65 + 0.35 * p1, 0.65 + 0.35 * p1);

    // Base
    roundedRect(ctx, -110, 138, 220, 48, 18);
    ctx.fillStyle = "#d97706";
    ctx.fill();
    roundedRect(ctx, -136, 174, 272, 38, 18);
    ctx.fillStyle = "#fbbf24";
    ctx.fill();

    // Esfera
    const orbG = ctx.createRadialGradient(-55, -55, 18, 0, 0, 175);
    orbG.addColorStop(0, "#fdf4ff");
    orbG.addColorStop(0.32, "#c084fc");
    orbG.addColorStop(0.75, "#4c1d95");
    orbG.addColorStop(1, "#1e1b4b");
    ctx.beginPath();
    ctx.arc(0, 0, 170, 0, Math.PI * 2);
    ctx.fillStyle = orbG;
    ctx.fill();
    ctx.lineWidth = 6;
    ctx.strokeStyle = "rgba(255,255,255,0.4)";
    ctx.stroke();

    // Brilho
    ctx.beginPath();
    ctx.ellipse(-62, -68, 38, 18, -0.65, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(255,255,255,0.65)";
    ctx.fill();

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#fde047";
    ctx.font = `900 76px ${FONT}`;
    ctx.fillText("2027", 0, 8);
    ctx.restore();

    drawSparkle(ctx, 250, 420, 40, "#fde047", p2);
    drawSparkle(ctx, 825, 450, 34, "#00f59b", p2);
    drawSparkle(ctx, 790, 670, 26, "#ffffff", p2);

    // Meta nº 1
    ctx.save();
    ctx.globalAlpha = p2;
    ctx.translate(0, (1 - p2) * 35);

    roundedRect(ctx, 100, 830, W - 200, 290, 44);
    ctx.fillStyle = "rgba(11,8,22,0.56)";
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = "#00f59b";
    ctx.stroke();

    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    ctx.fillStyle = "#00f59b";
    ctx.font = `800 30px ${FONT}`;
    ctx.fillText("SUA META Nº 1", W / 2, 876);

    const meta = (state.meta_2027 || "Cuidar mais de mim").trim();
    const fitMeta = fitFont(ctx, meta, W - 280, 60, 34, 900, FONT, 2);
    ctx.fillStyle = "#ffffff";
    ctx.font = `900 ${fitMeta.size}px ${FONT}`;
    drawWrappedText(ctx, meta, W / 2, 938, W - 280, fitMeta.size * 1.12, 2);

    // Previsão determinística baseada no nome
    const idx = hashString(state.nome || "2026") % PREVISOES_2027.length;
    const profecia = PREVISOES_2027[idx];

    roundedRect(ctx, 100, 1170, W - 200, 360, 44);
    ctx.fillStyle = "rgba(255,255,255,0.12)";
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = "rgba(253,224,71,0.55)";
    ctx.stroke();

    ctx.fillStyle = "#fde047";
    ctx.font = `800 30px ${FONT}`;
    const oracleTitle = `ORÁCULO PARA ${(state.nome || "VOCÊ").trim().toUpperCase()}`;
    const fitOracle = fitFont(ctx, oracleTitle, W - 280, 30, 22, 800, FONT, 1);
    ctx.font = `800 ${fitOracle.size}px ${FONT}`;
    ctx.fillText(oracleTitle, W / 2, 1218);

    const fitProf = fitFont(ctx, `“${profecia}”`, W - 280, 44, 30, 700, FONT, 4);
    ctx.fillStyle = "#ffffff";
    ctx.font = `700 ${fitProf.size}px ${FONT}`;
    drawWrappedText(ctx, `“${profecia}”`, W / 2, 1284, W - 280, fitProf.size * 1.24, 4);
    ctx.restore();

    drawFooter(ctx, "#ffffff", "rgba(255,255,255,0.75)");
  }

  /* ==================== CARD 9: RESUMO FINAL ==================== */
  function renderResumo(ctx, state, t) {
    drawLinearBg(ctx, "#0b0816", "#1e1145", "#092c2a", 0.7);
    drawBlob(ctx, 160, 260, 300, "#ff2e93", 0.34, 1.9);
    drawBlob(ctx, 940, 1240, 340, "#00f59b", 0.28, 3.3);
    drawDots(ctx, 999, 55, "#ffffff", 0.22);

    const p1 = stageProgress(t, 0.0, 0.5);
    const p2 = easeOutBack(clamp((t - 0.14) / 0.5, 0, 1));

    // Confete de celebração nas margens e no topo
    drawConfetti(ctx, 2026 + hashString(state.nome || "2026"), 38, t);

    // Cabeçalho com moldura (com foto circular opcional)
    ctx.save();
    ctx.globalAlpha = p1;
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    ctx.fillStyle = "#00f59b";
    ctx.font = `900 34px ${FONT}`;
    ctx.fillText("MEU 2026 WRAPPED", W / 2, 138);

    const nome = (state.nome || "Você").trim();
    const photo = getPhoto(state);
    if (photo) {
      const fitNome = fitFont(ctx, nome, 720, 74, 42, 900, FONT, 1);
      ctx.font = `900 ${fitNome.size}px ${FONT}`;
      const nw = ctx.measureText(nome).width;
      const avatarR = 46;
      const gapHeader = 26;
      const totalW = avatarR * 2 + gapHeader + nw;
      const startX = (W - totalW) / 2;
      const centerY = 250;
      drawCircularPhoto(ctx, photo, startX + avatarR, centerY, avatarR, "#00f59b", 5);
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "#ffffff";
      ctx.fillText(nome, startX + avatarR * 2 + gapHeader, centerY + 2);
    } else {
      const fitNome = fitFont(ctx, `${state.emoji || "✨"} ${nome}`, 900, 82, 46, 900, FONT, 1);
      ctx.fillStyle = "#ffffff";
      ctx.font = `900 ${fitNome.size}px ${FONT}`;
      drawWrappedText(ctx, `${state.emoji || "✨"} ${nome}`, W / 2, 206, 900, fitNome.size * 1.1, 1);
    }
    ctx.restore();

    // Grade Bento compacta
    ctx.save();
    ctx.globalAlpha = clamp(p2, 0, 1);

    const pad = 76;
    const gap = 22;
    const fullW = W - pad * 2;
    const halfW = (fullW - gap) / 2;

    // Linha 1: Palavra do ano (destaque)
    roundedRect(ctx, pad, 340, fullW, 220, 42);
    const gWord = ctx.createLinearGradient(pad, 340, pad + fullW, 560);
    gWord.addColorStop(0, "#ff2e93");
    gWord.addColorStop(1, "#7b2cff");
    ctx.fillStyle = gWord;
    ctx.fill();

    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    ctx.fillStyle = "rgba(255,255,255,0.86)";
    ctx.font = `800 28px ${FONT}`;
    ctx.fillText("PALAVRA DO ANO", W / 2, 376);

    const palavra = (state.palavra || "Plot twist").trim().toUpperCase();
    const fitWord = fitFont(ctx, palavra, fullW - 80, 96, 48, 900, FONT, 1);
    ctx.fillStyle = "#ffffff";
    ctx.font = `900 ${fitWord.size}px ${FONT}`;
    ctx.textBaseline = "middle";
    ctx.fillText(palavra, W / 2, 484);

    // Linha 2: Nota + Horas de tela
    // Nota
    roundedRect(ctx, pad, 582, halfW, 260, 40);
    ctx.fillStyle = "rgba(255,255,255,0.1)";
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = "#ffd166";
    ctx.stroke();

    const nota = clamp(Number(state.nota) || 7, 1, 10);
    ctx.textBaseline = "top";
    ctx.fillStyle = "#ffd166";
    ctx.font = `800 26px ${FONT}`;
    ctx.fillText("NOTA DE 2026", pad + halfW / 2, 616);

    ctx.fillStyle = "#ffffff";
    ctx.font = `900 92px ${FONT}`;
    ctx.fillText(`${nota}/10`, pad + halfW / 2, 658);

    // 5 estrelas representando nota/2
    const starFilled = Math.round(nota / 2);
    for (let i = 0; i < 5; i++) {
      drawStar(ctx, pad + halfW / 2 - 96 + i * 48, 790, 18, 8, i < starFilled ? "#ffd166" : "rgba(255,255,255,0.22)");
    }

    // Horas
    const horasDia = clamp(Number(state.horas_celular) || 5, 1, 16);
    const totalHoras = horasDia * 365;
    const dias = Math.round(totalHoras / 24);

    roundedRect(ctx, pad + halfW + gap, 582, halfW, 260, 40);
    ctx.fillStyle = "rgba(255,255,255,0.1)";
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = "#38bdf8";
    ctx.stroke();

    ctx.fillStyle = "#38bdf8";
    ctx.font = `800 26px ${FONT}`;
    ctx.fillText("TEMPO DE TELA", pad + halfW + gap + halfW / 2, 616);

    ctx.fillStyle = "#ffffff";
    ctx.font = `900 72px ${FONT}`;
    ctx.fillText(`${formatNumberBR(totalHoras)}h`, pad + halfW + gap + halfW / 2, 668);

    ctx.fillStyle = "rgba(255,255,255,0.82)";
    ctx.font = `700 30px ${FONT}`;
    ctx.fillText(`≈ ${dias} dias inteiros`, pad + halfW + gap + halfW / 2, 768);

    // Linha 3: Top 3 conquistas
    roundedRect(ctx, pad, 864, fullW, 330, 40);
    ctx.fillStyle = "rgba(255,255,255,0.1)";
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = "rgba(255,255,255,0.22)";
    ctx.stroke();

    ctx.textAlign = "left";
    ctx.fillStyle = "#00f59b";
    ctx.font = `800 26px ${FONT}`;
    ctx.fillText("TOP CONQUISTAS", pad + 40, 898);

    const top3 = Array.isArray(state.conquistas) ? state.conquistas.filter(Boolean).slice(0, 3) : [];
    if (top3.length === 0) {
      ctx.fillStyle = "#ffffff";
      ctx.font = `800 44px ${FONT}`;
      drawWrappedText(ctx, "Sobreviveu a 2026 inteiro. Isso já conta 🕯️", pad + 40, 990, fullW - 80, 56, 2);
    } else {
      let cy = 958;
      top3.forEach((c) => {
        ctx.fillStyle = "#ffd166";
        ctx.font = `900 36px ${FONT}`;
        ctx.fillText("✓", pad + 40, cy);
        ctx.fillStyle = "#ffffff";
        const fc = fitFont(ctx, c, fullW - 140, 36, 26, 800, FONT, 1);
        ctx.font = `800 ${fc.size}px ${FONT}`;
        drawWrappedText(ctx, c, pad + 88, cy + 2, fullW - 140, fc.size * 1.15, 1);
        cy += 72;
      });
    }

    // Linha 4: Meta 2027
    roundedRect(ctx, pad, 1216, fullW, 200, 40);
    const gMeta = ctx.createLinearGradient(pad, 1216, pad + fullW, 1416);
    gMeta.addColorStop(0, "#00f59b");
    gMeta.addColorStop(1, "#00a8ff");
    ctx.fillStyle = gMeta;
    ctx.fill();

    ctx.textAlign = "center";
    ctx.fillStyle = "#0b0816";
    ctx.font = `900 26px ${FONT}`;
    ctx.fillText("META Nº 1 PRA 2027", W / 2, 1248);

    const meta = (state.meta_2027 || "Cuidar mais de mim").trim();
    const fitMeta = fitFont(ctx, meta, fullW - 80, 52, 30, 900, FONT, 2);
    ctx.font = `900 ${fitMeta.size}px ${FONT}`;
    drawWrappedText(ctx, meta, W / 2, 1296, fullW - 80, fitMeta.size * 1.1, 2);

    // CTA viral
    roundedRect(ctx, pad + 40, 1468, fullW - 80, 108, 54);
    ctx.fillStyle = "#ffd166";
    ctx.fill();
    ctx.fillStyle = "#0b0816";
    ctx.font = `900 40px ${FONT}`;
    ctx.textBaseline = "middle";
    ctx.fillText("Faça o seu antes da virada →", W / 2, 1524);
    ctx.restore();

    drawFooter(ctx, "#ffffff", "rgba(255,255,255,0.75)");
  }

  /* ==================== DECK ==================== */
  function buildDeck(state) {
    const deck = [
      { id: "abertura", title: "Abertura", render: renderAbertura },
      { id: "palavra", title: "Palavra do ano", render: renderPalavra },
      { id: "bolo", title: "Bolo de Conquistas", render: renderBolo }
    ];

    if (state && typeof state.musica === "string" && state.musica.trim().length > 0) {
      deck.push({ id: "musica", title: "Trilha sonora", render: renderMusica });
    }

    deck.push(
      { id: "tempo", title: "Tempo de tela", render: renderTempo },
      { id: "comparacao", title: "2016 vs 2026", render: renderComparacao },
      { id: "natal", title: "Lista de Natal", render: renderNatal },
      { id: "arquetipo", title: "Arquétipo de 2026", render: renderArquetipo },
      { id: "previsao", title: "Previsão 2027", render: renderPrevisao },
      { id: "resumo", title: "Resumo final", render: renderResumo }
    );

    return deck;
  }

  window.WrappedCards = {
    SITE_URL,
    CARD_WIDTH: W,
    CARD_HEIGHT: H,
    buildDeck,
    renderCard(ctx, card, state, t, now) {
      ctx.save();
      ctx.clearRect(0, 0, W, H);
      card.render(ctx, state, t == null ? 1 : t, now || 0);
      ctx.restore();
    }
  };
})();
