/* Meu 2026 Wrapped — Renderizadores editoriais 1080x1920 em Canvas 2D */
(function () {
  "use strict";

  const SITE_URL = "guilhermelobo9-cmd.github.io/meu-2026-wrapped";
  const W = 1080;
  const H = 1920;
  const FONT = 'system-ui, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
  const RETRO_FONT = '"Comic Sans MS", "Segoe Print", "Bradley Hand", cursive, ' + FONT;

  const CARD_GLOWS = {
    abertura: ["rgba(255,46,147,0.44)", "rgba(0,245,155,0.34)"],
    palavra: ["rgba(200,255,0,0.32)", "rgba(124,58,237,0.46)"],
    bolo: ["rgba(255,112,67,0.42)", "rgba(184,29,120,0.4)"],
    musica: ["rgba(0,245,155,0.36)", "rgba(37,99,235,0.44)"],
    tempo: ["rgba(56,189,248,0.42)", "rgba(255,46,147,0.34)"],
    comparacao: ["rgba(224,195,252,0.4)", "rgba(0,245,155,0.36)"],
    natal: ["rgba(239,68,68,0.36)", "rgba(34,197,94,0.34)"],
    arquetipo: ["rgba(255,209,102,0.38)", "rgba(219,39,119,0.42)"],
    previsao: ["rgba(168,85,247,0.44)", "rgba(253,224,71,0.32)"],
    resumo: ["rgba(255,46,147,0.4)", "rgba(0,245,155,0.38)"]
  };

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

  /* ==================== HELPERS & PRIMITIVES ==================== */
  let cachedGrainCanvas = null;

  function getGrainPattern(ctx) {
    if (!cachedGrainCanvas) {
      const size = 140;
      const c = document.createElement("canvas");
      c.width = size;
      c.height = size;
      const g = c.getContext("2d");
      const img = g.createImageData(size, size);
      const data = img.data;
      let s = 20261225;
      for (let i = 0; i < data.length; i += 4) {
        s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
        const v = (s >>> 24) & 255;
        data[i] = v;
        data[i + 1] = v;
        data[i + 2] = v;
        data[i + 3] = 255;
      }
      g.putImageData(img, 0, 0);
      cachedGrainCanvas = c;
    }
    return ctx.createPattern(cachedGrainCanvas, "repeat");
  }

  function applyGrain(ctx, alpha) {
    const pat = getGrainPattern(ctx);
    if (!pat) return;
    ctx.save();
    ctx.globalAlpha = alpha == null ? 0.042 : alpha;
    ctx.fillStyle = pat;
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
  }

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

  function drawMeshBg(ctx, c1, c2, c3, orbs, angleRad) {
    const a = angleRad == null ? Math.PI * 0.38 : angleRad;
    const dx = Math.cos(a) * W;
    const dy = Math.sin(a) * H;
    const grad = ctx.createLinearGradient(W / 2 - dx / 2, H / 2 - dy / 2, W / 2 + dx / 2, H / 2 + dy / 2);
    grad.addColorStop(0, c1);
    if (c3) {
      grad.addColorStop(0.52, c2);
      grad.addColorStop(1, c3);
    } else {
      grad.addColorStop(1, c2);
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    if (Array.isArray(orbs)) {
      orbs.forEach((o) => {
        const rg = ctx.createRadialGradient(o.x, o.y, 0, o.x, o.y, o.r);
        rg.addColorStop(0, o.color);
        rg.addColorStop(1, "rgba(0,0,0,0)");
        ctx.save();
        ctx.globalAlpha = o.alpha == null ? 0.5 : o.alpha;
        ctx.fillStyle = rg;
        ctx.fillRect(0, 0, W, H);
        ctx.restore();
      });
    }
  }

  function drawGlassPanel(ctx, x, y, w, h, r, opts) {
    const o = opts || {};
    ctx.save();
    if (o.shadow !== false) {
      ctx.shadowColor = o.shadowColor || "rgba(0,0,0,0.42)";
      ctx.shadowBlur = o.shadowBlur || 42;
      ctx.shadowOffsetY = o.shadowY || 18;
    }
    roundedRect(ctx, x, y, w, h, r);
    ctx.fillStyle = o.fill || "rgba(10, 8, 22, 0.52)";
    ctx.fill();
    ctx.restore();

    // Brilho superior sutil interno
    ctx.save();
    roundedRect(ctx, x, y, w, h, r);
    ctx.clip();
    const sheen = ctx.createLinearGradient(0, y, 0, y + Math.min(h * 0.45, 220));
    sheen.addColorStop(0, o.sheen || "rgba(255,255,255,0.12)");
    sheen.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = sheen;
    ctx.fillRect(x, y, w, h);
    ctx.restore();

    // Borda fina
    ctx.save();
    roundedRect(ctx, x, y, w, h, r);
    ctx.lineWidth = o.lineWidth || 2.5;
    ctx.strokeStyle = o.stroke || "rgba(255,255,255,0.22)";
    ctx.stroke();
    ctx.restore();
  }

  function drawCornerMarks(ctx, color) {
    const c = color || "rgba(255,255,255,0.42)";
    const m = 58;
    const len = 14;
    ctx.save();
    ctx.strokeStyle = c;
    ctx.lineWidth = 2.5;
    ctx.lineCap = "round";

    const pts = [
      [m, 84],
      [W - m, 84],
      [m, H - 84],
      [W - m, H - 84]
    ];
    pts.forEach(([px, py]) => {
      ctx.beginPath();
      ctx.moveTo(px - len / 2, py);
      ctx.lineTo(px + len / 2, py);
      ctx.moveTo(px, py - len / 2);
      ctx.lineTo(px, py + len / 2);
      ctx.stroke();
    });

    ctx.fillStyle = c;
    ctx.font = `800 22px ${FONT}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("EDIÇÃO 2026", W / 2, 84);
    ctx.restore();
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

  function drawDots(ctx, seed, count, color, alpha, areaTop, areaHeight, maxR) {
    ctx.save();
    ctx.fillStyle = color;
    ctx.globalAlpha = alpha;
    const top = areaTop || 0;
    const ah = areaHeight || H;
    const mr = maxR || 5.5;
    let s = seed >>> 0;
    function rnd() {
      s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
      return s / 4294967296;
    }
    for (let i = 0; i < count; i++) {
      const x = rnd() * W;
      const y = top + rnd() * ah;
      const r = 1.6 + rnd() * mr;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawSparkle(ctx, x, y, size, color, alpha) {
    ctx.save();
    ctx.translate(x, y);
    ctx.globalAlpha = alpha == null ? 0.92 : alpha;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, -size);
    ctx.quadraticCurveTo(size * 0.16, -size * 0.16, size, 0);
    ctx.quadraticCurveTo(size * 0.16, size * 0.16, 0, size);
    ctx.quadraticCurveTo(-size * 0.16, size * 0.16, -size, 0);
    ctx.quadraticCurveTo(-size * 0.16, -size * 0.16, 0, -size);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawTopTag(ctx, label, bg, fg, borderColor) {
    ctx.save();
    ctx.font = `800 28px ${FONT}`;
    const tw = ctx.measureText(label).width;
    const pw = tw + 68;
    const ph = 58;
    const px = (W - pw) / 2;
    const py = 140;
    roundedRect(ctx, px, py, pw, ph, 29);
    ctx.fillStyle = bg || "rgba(8,6,18,0.44)";
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = borderColor || "rgba(255,255,255,0.22)";
    ctx.stroke();

    ctx.fillStyle = fg || "#ffffff";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(label, W / 2, py + ph / 2 + 1);
    ctx.restore();
  }

  function drawFooter(ctx, color, muted) {
    ctx.save();
    const y = 1712;
    const lineGrad = ctx.createLinearGradient(140, 0, W - 140, 0);
    lineGrad.addColorStop(0, "rgba(255,255,255,0)");
    lineGrad.addColorStop(0.5, muted || "rgba(255,255,255,0.34)");
    lineGrad.addColorStop(1, "rgba(255,255,255,0)");
    ctx.strokeStyle = lineGrad;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(140, y - 34);
    ctx.lineTo(W - 140, y - 34);
    ctx.stroke();

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = color || "#ffffff";
    ctx.font = `800 30px ${FONT}`;
    ctx.fillText("meu2026wrapped • faça o seu", W / 2, y);

    ctx.fillStyle = muted || "rgba(255,255,255,0.72)";
    ctx.font = `700 24px ${FONT}`;
    ctx.fillText(SITE_URL, W / 2, y + 40);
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
      const zone = i % 3;
      let x = rnd() * W;
      let y = rnd() * 200;
      if (zone === 1) {
        x = 18 + rnd() * 64;
        y = 110 + rnd() * 1490;
      } else if (zone === 2) {
        x = W - 82 + rnd() * 64;
        y = 110 + rnd() * 1490;
      }
      const rot = rnd() * Math.PI * 2 + (1 - p) * 1.4;
      const cw = 11 + rnd() * 15;
      const ch = 6 + rnd() * 7;
      const dropY = y - (1 - p) * (40 + rnd() * 90);
      ctx.save();
      ctx.globalAlpha = (0.55 + rnd() * 0.4) * p;
      ctx.translate(x, dropY);
      ctx.rotate(rot);
      ctx.fillStyle = colors[i % colors.length];
      if (i % 4 === 0) {
        ctx.beginPath();
        ctx.arc(0, 0, ch * 0.85, 0, Math.PI * 2);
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
        { label: "CAOS", value: chaos, c1: "#ff2e93", c2: "#ff7a18" },
        { label: "RESISTÊNCIA", value: resilience, c1: "#00f59b", c2: "#22d3ee" },
        { label: "MAIN CHARACTER", value: mainChar, c1: "#ffd166", c2: "#ff5ca8" }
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
    drawMeshBg(ctx, "#14052e", "#3d0c5c", "#0f0720", [
      { x: 180, y: 340, r: 620, color: "#ff2e93", alpha: 0.56 },
      { x: 920, y: 1440, r: 680, color: "#00f59b", alpha: 0.38 },
      { x: 920, y: 420, r: 460, color: "#ff7a18", alpha: 0.48 }
    ]);
    drawDots(ctx, 2026, 65, "#ffffff", 0.22, 0, H, 3.5);

    // Marca d'água "2026" vazada ao fundo
    ctx.save();
    ctx.font = `900 420px ${FONT}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.lineWidth = 5;
    ctx.strokeStyle = "rgba(255,255,255,0.08)";
    ctx.strokeText("2026", W / 2, 690);
    ctx.restore();

    const p1 = stageProgress(t, 0.0, 0.55);
    const p2 = easeOutBack(clamp((t - 0.12) / 0.55, 0, 1));
    const p3 = stageProgress(t, 0.25, 0.55);

    drawCornerMarks(ctx, "rgba(255,255,255,0.45)");
    drawTopTag(ctx, "RETROSPECTIVA 2026", "rgba(10,6,22,0.52)", "#00f59b", "rgba(0,245,155,0.45)");

    // Anel orbital + foto ou emoji gigante
    const photo = getPhoto(state);
    ctx.save();
    ctx.translate(W / 2, 690);
    ctx.scale(0.6 + 0.4 * p2, 0.6 + 0.4 * p2);
    ctx.globalAlpha = p1;

    // Halo difuso
    const halo = ctx.createRadialGradient(0, 0, 160, 0, 0, 340);
    halo.addColorStop(0, "rgba(0,245,155,0.28)");
    halo.addColorStop(1, "rgba(0,245,155,0)");
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(0, 0, 340, 0, Math.PI * 2);
    ctx.fill();

    // Anel tracejado externo
    ctx.save();
    ctx.setLineDash([16, 18]);
    ctx.beginPath();
    ctx.arc(0, 0, 294, 0, Math.PI * 2);
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = "rgba(255,255,255,0.34)";
    ctx.stroke();
    ctx.restore();

    // Arco neon
    ctx.beginPath();
    ctx.arc(0, 0, 256, -Math.PI * 0.75, Math.PI * 0.65);
    ctx.lineWidth = 8;
    ctx.lineCap = "round";
    const arcG = ctx.createLinearGradient(-256, -256, 256, 256);
    arcG.addColorStop(0, "#00f59b");
    arcG.addColorStop(0.5, "#38bdf8");
    arcG.addColorStop(1, "#ff2e93");
    ctx.strokeStyle = arcG;
    ctx.stroke();

    // Disco de vidro central
    ctx.beginPath();
    ctx.arc(0, 0, 224, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(255,255,255,0.1)";
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = "rgba(255,255,255,0.45)";
    ctx.stroke();

    if (photo) {
      drawCircularPhoto(ctx, photo, 0, 0, 212, "#ffffff", 7);
      ctx.beginPath();
      ctx.arc(164, 154, 68, 0, Math.PI * 2);
      ctx.fillStyle = "#0b0816";
      ctx.fill();
      ctx.lineWidth = 6;
      ctx.strokeStyle = "#00f59b";
      ctx.stroke();
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = `76px ${FONT}`;
      ctx.fillText(state.emoji || "✨", 164, 159);
    } else {
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = `232px ${FONT}`;
      ctx.fillText(state.emoji || "✨", 0, 16);
    }
    ctx.restore();

    drawSparkle(ctx, 200, 520, 38, "#ffd166", p3);
    drawSparkle(ctx, 886, 760, 48, "#00f59b", p3);
    drawSparkle(ctx, 815, 455, 24, "#ffffff", p3);

    // Nome + título com sombra editorial
    ctx.save();
    ctx.translate(0, (1 - p3) * 50);
    ctx.globalAlpha = p3;
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    ctx.shadowColor = "rgba(0,0,0,0.38)";
    ctx.shadowBlur = 24;
    ctx.shadowOffsetY = 10;

    const nome = (state.nome || "Você").trim();
    const fitNome = fitFont(ctx, nome + ",", 900, 114, 42, 900, FONT, 2);
    ctx.fillStyle = "#00f59b";
    ctx.font = `900 ${fitNome.size}px ${FONT}`;
    const lineH = fitNome.size * 1.12;
    const nomeY = 1055;
    const drawnNome = drawWrappedText(ctx, nome + ",", W / 2, nomeY, 900, lineH, 2);

    ctx.fillStyle = "#ffffff";
    ctx.font = `900 96px ${FONT}`;
    const headlineY = nomeY + drawnNome * lineH + 20;
    const drawnHead = drawWrappedText(ctx, "seu 2026 chegou.", W / 2, headlineY, 900, 108, 2);

    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;
    const pillY = headlineY + drawnHead * 108 + 52;
    drawGlassPanel(ctx, 175, pillY, W - 350, 78, 39, {
      fill: "rgba(10,6,22,0.42)",
      stroke: "rgba(255,255,255,0.22)",
      shadow: false
    });
    ctx.fillStyle = "rgba(255,255,255,0.92)";
    ctx.font = `700 32px ${FONT}`;
    ctx.textBaseline = "middle";
    ctx.fillText("100% você  •  zero IA  •  pronto pra postar", W / 2, pillY + 40);
    ctx.restore();

    drawFooter(ctx, "#ffffff", "rgba(255,255,255,0.72)");
    applyGrain(ctx, 0.045);
  }

  /* ==================== CARD 2: PALAVRA DO ANO ==================== */
  function renderPalavra(ctx, state, t) {
    drawMeshBg(ctx, "#031b1a", "#064e3b", "#2e1065", [
      { x: 900, y: 310, r: 640, color: "#c8ff00", alpha: 0.34 },
      { x: 140, y: 1480, r: 680, color: "#ec4899", alpha: 0.36 },
      { x: 540, y: 880, r: 520, color: "#10b981", alpha: 0.25 }
    ], 0.9);

    // Linhas diagonais sutis
    ctx.save();
    ctx.strokeStyle = "rgba(255,255,255,0.065)";
    ctx.lineWidth = 22;
    for (let i = -3; i < 9; i++) {
      ctx.beginPath();
      ctx.moveTo(-200, i * 260);
      ctx.lineTo(W + 200, i * 260 - 420);
      ctx.stroke();
    }
    ctx.restore();

    const p1 = stageProgress(t, 0.0, 0.5);
    const p2 = easeOutBack(clamp((t - 0.14) / 0.55, 0, 1));
    const p3 = stageProgress(t, 0.32, 0.5);

    drawCornerMarks(ctx, "rgba(200,255,0,0.48)");
    drawTopTag(ctx, "2026 EM UMA PALAVRA", "rgba(9,11,20,0.62)", "#c8ff00", "rgba(200,255,0,0.45)");

    const palavra = (state.palavra || "Plot twist").trim().toUpperCase();
    const fitEcho = fitFont(ctx, palavra, 920, 162, 56, 900, FONT, 1);

    // Eco cinético acima e abaixo
    ctx.save();
    ctx.globalAlpha = p1 * 0.22;
    ctx.translate(W / 2, 860);
    ctx.rotate(-0.055);
    ctx.font = `900 ${fitEcho.size}px ${FONT}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.lineWidth = 4;
    ctx.strokeStyle = "#c8ff00";
    ctx.strokeText(palavra, 0, -355);
    ctx.strokeText(palavra, 0, 355);
    ctx.restore();

    // Pôster diagonal central
    ctx.save();
    ctx.translate(W / 2, 860);
    ctx.rotate(-0.055);
    ctx.scale(0.82 + 0.18 * p2, 0.82 + 0.18 * p2);
    ctx.globalAlpha = p1;

    // Sombra neon offset
    roundedRect(ctx, -460, -228, 940, 480, 56);
    ctx.fillStyle = "rgba(200,255,0,0.22)";
    ctx.fill();

    drawGlassPanel(ctx, -472, -242, 944, 484, 56, {
      fill: "#090713",
      stroke: "#c8ff00",
      lineWidth: 9,
      sheen: "rgba(200,255,0,0.08)",
      shadowBlur: 60
    });

    const fit = fitFont(ctx, palavra, 840, 168, 58, 900, FONT, 2);
    ctx.fillStyle = "#c8ff00";
    ctx.font = `900 ${fit.size}px ${FONT}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const lh = fit.size * 1.05;
    const totalH = (Math.min(fit.lines.length, 2) - 1) * lh;
    drawWrappedText(ctx, palavra, 0, -totalH / 2 + 8, 840, lh, 2);
    ctx.restore();

    // Frase irônica + sticker
    ctx.save();
    ctx.globalAlpha = p3;
    ctx.translate(0, (1 - p3) * 38);
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    ctx.fillStyle = "#ffffff";
    ctx.font = `800 50px ${FONT}`;
    drawWrappedText(ctx, "“acho que não fiz muita coisa este ano…”", W / 2, 1300, 880, 64, 2);

    ctx.translate(W / 2, 1506);
    ctx.rotate(0.035);
    roundedRect(ctx, -205, -46, 410, 92, 46);
    const stG = ctx.createLinearGradient(-205, 0, 205, 0);
    stG.addColorStop(0, "#ff2e93");
    stG.addColorStop(1, "#ff7a18");
    ctx.fillStyle = stG;
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = "#ffffff";
    ctx.stroke();

    ctx.fillStyle = "#ffffff";
    ctx.font = `900 44px ${FONT}`;
    ctx.textBaseline = "middle";
    ctx.fillText("mentira 👇", 0, 3);
    ctx.restore();

    drawFooter(ctx, "#ffffff", "rgba(255,255,255,0.72)");
    applyGrain(ctx, 0.04);
  }

  /* ==================== CARD 3: BOLO DE CONQUISTAS ==================== */
  function renderBolo(ctx, state, t, now) {
    drawMeshBg(ctx, "#1e0538", "#7c1659", "#3b0f2c", [
      { x: 180, y: 310, r: 580, color: "#ffd166", alpha: 0.3 },
      { x: 880, y: 900, r: 620, color: "#ff2e93", alpha: 0.42 },
      { x: 540, y: 1520, r: 640, color: "#ff6d3a", alpha: 0.42 }
    ], 0.58);
    drawDots(ctx, 777, 60, "#fff3b0", 0.28, 0, H, 3.8);

    const conquistas = Array.isArray(state.conquistas) ? state.conquistas.filter(Boolean).slice(0, 5) : [];
    const pCake = easeOutBack(clamp(t / 0.55, 0, 1));
    const pList = stageProgress(t, 0.25, 0.55);

    drawCornerMarks(ctx, "rgba(255,209,102,0.5)");
    drawTopTag(ctx, "BOLO DE CONQUISTAS", "rgba(12,6,22,0.5)", "#ffd166", "rgba(255,209,102,0.45)");

    ctx.save();
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    const cakeHeadline = conquistas.length > 0
      ? `${conquistas.length} vela${conquistas.length > 1 ? "s" : ""} acesa${conquistas.length > 1 ? "s" : ""} em 2026`
      : "Sobreviveu. Isso já conta!";
    const fitCakeHead = fitFont(ctx, cakeHeadline, 900, 68, 46, 900, FONT, 1);
    ctx.fillStyle = "#ffffff";
    ctx.font = `900 ${fitCakeHead.size}px ${FONT}`;
    ctx.shadowColor = "rgba(0,0,0,0.35)";
    ctx.shadowBlur = 18;
    drawWrappedText(ctx, cakeHeadline, W / 2, 244, 900, fitCakeHead.size * 1.15, 1);
    ctx.restore();

    // Bolo 3D sombreado
    const cakeCx = W / 2;
    const cakeBaseY = 928;
    const candleCount = Math.max(1, conquistas.length);
    const flicker = t < 0.99 ? Math.sin((now || 0) * 0.015) : 0;

    ctx.save();
    ctx.translate(cakeCx, cakeBaseY);
    ctx.scale(0.72 + 0.28 * pCake, 0.72 + 0.28 * pCake);
    ctx.translate(-cakeCx, -cakeBaseY);

    // Luz quente das velas atrás do bolo
    const ambientLight = ctx.createRadialGradient(cakeCx, cakeBaseY - 470, 20, cakeCx, cakeBaseY - 420, 380);
    ambientLight.addColorStop(0, "rgba(255,220,115,0.38)");
    ambientLight.addColorStop(1, "rgba(255,165,0,0)");
    ctx.fillStyle = ambientLight;
    ctx.beginPath();
    ctx.arc(cakeCx, cakeBaseY - 420, 380, 0, Math.PI * 2);
    ctx.fill();

    // Prato com profundidade
    ctx.beginPath();
    ctx.ellipse(cakeCx, cakeBaseY + 18, 392, 54, 0, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(0,0,0,0.34)";
    ctx.fill();

    const plateG = ctx.createLinearGradient(cakeCx - 375, 0, cakeCx + 375, 0);
    plateG.addColorStop(0, "#e5dcd3");
    plateG.addColorStop(0.5, "#ffffff");
    plateG.addColorStop(1, "#dfd3c8");
    ctx.beginPath();
    ctx.ellipse(cakeCx, cakeBaseY, 376, 46, 0, 0, Math.PI * 2);
    ctx.fillStyle = plateG;
    ctx.fill();

    // Camada inferior com gradiente cilíndrico
    const tier1G = ctx.createLinearGradient(cakeCx - 290, 0, cakeCx + 290, 0);
    tier1G.addColorStop(0, "#3b1734");
    tier1G.addColorStop(0.35, "#743462");
    tier1G.addColorStop(0.65, "#5c254e");
    tier1G.addColorStop(1, "#2f1128");
    roundedRect(ctx, cakeCx - 290, cakeBaseY - 190, 580, 190, 30);
    ctx.fillStyle = tier1G;
    ctx.fill();

    // Recheio brilhante
    ctx.fillStyle = "#ff85b3";
    ctx.fillRect(cakeCx - 290, cakeBaseY - 108, 580, 24);
    ctx.fillStyle = "rgba(255,255,255,0.28)";
    ctx.fillRect(cakeCx - 290, cakeBaseY - 108, 580, 6);

    // Cobertura inferior
    const drip1G = ctx.createLinearGradient(cakeCx - 296, 0, cakeCx + 296, 0);
    drip1G.addColorStop(0, "#f9d5e0");
    drip1G.addColorStop(0.45, "#fff4f7");
    drip1G.addColorStop(1, "#ecc0ce");
    ctx.fillStyle = drip1G;
    roundedRect(ctx, cakeCx - 296, cakeBaseY - 206, 592, 50, 25);
    ctx.fill();
    [-230, -150, -65, 25, 115, 200, 255].forEach((dx, i) => {
      const dh = 42 + ((i * 23) % 44);
      roundedRect(ctx, cakeCx + dx - 18, cakeBaseY - 180, 36, dh, 18);
      ctx.fill();
    });

    // Camada superior cilíndrica
    const tier2G = ctx.createLinearGradient(cakeCx - 210, 0, cakeCx + 210, 0);
    tier2G.addColorStop(0, "#d86b92");
    tier2G.addColorStop(0.35, "#ffadc9");
    tier2G.addColorStop(0.7, "#ee86ac");
    tier2G.addColorStop(1, "#c2587e");
    roundedRect(ctx, cakeCx - 210, cakeBaseY - 340, 420, 150, 26);
    ctx.fillStyle = tier2G;
    ctx.fill();

    // Cobertura branca superior + reflexo da vela
    const drip2G = ctx.createLinearGradient(cakeCx - 216, 0, cakeCx + 216, 0);
    drip2G.addColorStop(0, "#ece7e2");
    drip2G.addColorStop(0.5, "#ffffff");
    drip2G.addColorStop(1, "#e5dcd5");
    ctx.fillStyle = drip2G;
    roundedRect(ctx, cakeCx - 216, cakeBaseY - 356, 432, 46, 23);
    ctx.fill();
    [-165, -90, -10, 75, 150].forEach((dx, i) => {
      const dh = 36 + ((i * 19) % 36);
      roundedRect(ctx, cakeCx + dx - 15, cakeBaseY - 332, 30, dh, 15);
      ctx.fill();
    });

    // Granulado
    const sprinkleColors = ["#00f59b", "#ffd166", "#22d3ee", "#ff2e93", "#a855f7"];
    for (let i = 0; i < 20; i++) {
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

    // Velas
    const candleColors = ["#00f59b", "#ffd166", "#22d3ee", "#a855f7", "#ff2e93"];
    const spacing = candleCount === 1 ? 0 : Math.min(82, 310 / (candleCount - 1));
    const startX = cakeCx - ((candleCount - 1) * spacing) / 2;

    for (let i = 0; i < candleCount; i++) {
      const cx = startX + i * spacing;
      const topY = cakeBaseY - 468;

      roundedRect(ctx, cx - 14, topY, 28, 120, 8);
      ctx.fillStyle = candleColors[i % candleColors.length];
      ctx.fill();

      ctx.strokeStyle = "rgba(255,255,255,0.52)";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(cx - 12, topY + 36);
      ctx.lineTo(cx + 12, topY + 24);
      ctx.moveTo(cx - 12, topY + 72);
      ctx.lineTo(cx + 12, topY + 60);
      ctx.stroke();

      ctx.fillStyle = "#1f1f1f";
      ctx.fillRect(cx - 3, topY - 14, 6, 16);

      const sway = Math.sin(((now || 0) * 0.012) + i * 1.9) * (t < 0.99 ? 5 : 0);
      const glowR = 52 + flicker * 4;
      const glow = ctx.createRadialGradient(cx + sway, topY - 38, 4, cx + sway, topY - 38, glowR);
      glow.addColorStop(0, "rgba(255, 240, 140, 0.95)");
      glow.addColorStop(0.5, "rgba(255, 165, 0, 0.45)");
      glow.addColorStop(1, "rgba(255, 165, 0, 0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(cx + sway, topY - 38, glowR, 0, Math.PI * 2);
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(cx, topY - 14);
      ctx.quadraticCurveTo(cx - 20, topY - 36, cx + sway, topY - 70);
      ctx.quadraticCurveTo(cx + 20, topY - 36, cx, topY - 14);
      ctx.fillStyle = "#ffae00";
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(cx, topY - 18);
      ctx.quadraticCurveTo(cx - 9, topY - 32, cx + sway * 0.5, topY - 50);
      ctx.quadraticCurveTo(cx + 9, topY - 32, cx, topY - 18);
      ctx.fillStyle = "#fff8c4";
      ctx.fill();
    }
    ctx.restore();

    // Lista das conquistas em painéis de vidro
    ctx.save();
    ctx.globalAlpha = pList;
    ctx.translate(0, (1 - pList) * 38);

    if (conquistas.length === 0) {
      drawGlassPanel(ctx, 108, 1082, W - 216, 290, 44, {
        fill: "rgba(10,6,22,0.5)",
        stroke: "rgba(255,209,102,0.45)"
      });

      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      const emptyMsg = "Sobreviveu. Isso já conta!";
      const fitEmpty = fitFont(ctx, emptyMsg, W - 300, 56, 38, 900, FONT, 2);
      ctx.fillStyle = "#ffd166";
      ctx.font = `900 ${fitEmpty.size}px ${FONT}`;
      const emptyLines = drawWrappedText(ctx, emptyMsg, W / 2, 1158, W - 300, fitEmpty.size * 1.18, 2);

      ctx.fillStyle = "rgba(255,255,255,0.88)";
      ctx.font = `600 36px ${FONT}`;
      drawWrappedText(ctx, "E ano que vem tem bolo em dobro.", W / 2, 1158 + emptyLines * fitEmpty.size * 1.18 + 34, W - 300, 46, 2);
    } else {
      let y = 1038;
      const itemH = 104;
      const gap = 18;
      conquistas.forEach((item, idx) => {
        const accent = candleColors[idx % candleColors.length];
        drawGlassPanel(ctx, 104, y, W - 208, itemH, 30, {
          fill: "rgba(11,8,22,0.58)",
          stroke: "rgba(255,255,255,0.2)",
          shadowBlur: 22,
          shadowY: 8
        });

        // Barra lateral colorida
        roundedRect(ctx, 104, y + 20, 9, itemH - 40, 4);
        ctx.fillStyle = accent;
        ctx.fill();

        // Badge número
        ctx.beginPath();
        ctx.arc(172, y + itemH / 2, 28, 0, Math.PI * 2);
        ctx.fillStyle = accent;
        ctx.fill();
        ctx.fillStyle = "#070511";
        ctx.font = `900 30px ${FONT}`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(String(idx + 1), 172, y + itemH / 2 + 1);

        ctx.textAlign = "left";
        ctx.fillStyle = "#ffffff";
        const fit = fitFont(ctx, item, W - 360, 38, 28, 800, FONT, 1);
        ctx.font = `800 ${fit.size}px ${FONT}`;
        drawWrappedText(ctx, item, 222, y + itemH / 2 + 1, W - 360, fit.size * 1.1, 1);
        y += itemH + gap;
      });
    }
    ctx.restore();

    drawFooter(ctx, "#ffffff", "rgba(255,255,255,0.75)");
    applyGrain(ctx, 0.04);
  }

  /* ==================== CARD 4: TRILHA SONORA ==================== */
  function renderMusica(ctx, state, t) {
    drawMeshBg(ctx, "#04142b", "#053657", "#064e3b", [
      { x: 200, y: 380, r: 620, color: "#00f59b", alpha: 0.34 },
      { x: 880, y: 1400, r: 660, color: "#7b2cff", alpha: 0.42 },
      { x: 860, y: 380, r: 460, color: "#22d3ee", alpha: 0.25 }
    ], 0.78);

    const p1 = easeOutBack(clamp(t / 0.55, 0, 1));
    const p2 = stageProgress(t, 0.2, 0.55);

    drawCornerMarks(ctx, "rgba(0,245,155,0.45)");
    drawTopTag(ctx, "TRILHA SONORA DE 2026", "rgba(8,12,28,0.58)", "#00f59b", "rgba(0,245,155,0.45)");

    ctx.save();
    ctx.translate(W / 2, 920);
    ctx.scale(0.86 + 0.14 * p1, 0.86 + 0.14 * p1);
    ctx.translate(-W / 2, -920);

    drawGlassPanel(ctx, 92, 312, W - 184, 1214, 58, {
      fill: "rgba(6, 10, 24, 0.72)",
      stroke: "rgba(255,255,255,0.22)",
      shadowBlur: 60
    });

    const artX = 162;
    const artY = 382;
    const artSize = W - 324;
    const artH = artSize * 0.72;
    const photo = getPhoto(state);

    // Moldura luminosa da capa
    ctx.save();
    roundedRect(ctx, artX, artY, artSize, artH, 42);
    ctx.clip();
    if (photo) {
      drawCoverImage(ctx, photo, artX, artY, artSize, artH);
      const scrim = ctx.createLinearGradient(0, artY, 0, artY + artH);
      scrim.addColorStop(0, "rgba(0,0,0,0.06)");
      scrim.addColorStop(1, "rgba(5,12,28,0.6)");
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

    // Borda de brilho na capa
    ctx.save();
    roundedRect(ctx, artX, artY, artSize, artH, 42);
    ctx.lineWidth = 3;
    ctx.strokeStyle = "rgba(255,255,255,0.28)";
    ctx.stroke();
    ctx.restore();

    if (photo) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(artX + artSize - 70, artY + artH - 70, 50, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(7,5,17,0.84)";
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
      // Vinil detalhado com reflexo diagonal
      ctx.save();
      ctx.translate(W / 2, artY + artH / 2);
      ctx.beginPath();
      ctx.arc(0, 0, 206, 0, Math.PI * 2);
      ctx.fillStyle = "#0f0f16";
      ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.16)";
      ctx.lineWidth = 3;
      [172, 142, 114, 88].forEach((r) => {
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.stroke();
      });
      // Reflexo especular
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, 200, -0.7, -0.15);
      ctx.closePath();
      ctx.fillStyle = "rgba(255,255,255,0.14)";
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, 200, Math.PI - 0.7, Math.PI - 0.15);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.arc(0, 0, 72, 0, Math.PI * 2);
      const lblG = ctx.createLinearGradient(-72, -72, 72, 72);
      lblG.addColorStop(0, "#00f59b");
      lblG.addColorStop(1, "#22d3ee");
      ctx.fillStyle = lblG;
      ctx.fill();
      ctx.font = `74px ${FONT}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(state.emoji || "🎧", 0, 6);
      ctx.restore();
    }

    // Equalizador minimalista + TOCANDO NO REPEAT
    const eqX = artX;
    const eqBaseY = 998;
    const eqHeights = [14, 26, 18, 30, 16];
    ctx.fillStyle = "#00f59b";
    eqHeights.forEach((eh, i) => {
      roundedRect(ctx, eqX + i * 11, eqBaseY - eh, 6, eh, 3);
      ctx.fill();
    });

    ctx.fillStyle = "#00f59b";
    ctx.font = `800 26px ${FONT}`;
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.fillText("TOCANDO NO REPEAT", artX + 70, 974);

    // Nome da música
    const musica = (state.musica || "").trim();
    const fitSong = fitFont(ctx, musica, artSize, 66, 36, 900, FONT, 2);
    ctx.fillStyle = "#ffffff";
    ctx.font = `900 ${fitSong.size}px ${FONT}`;
    const songLines = drawWrappedText(ctx, musica, artX, 1028, artSize, fitSong.size * 1.12, 2);

    ctx.fillStyle = "rgba(255,255,255,0.72)";
    ctx.font = `700 34px ${FONT}`;
    drawWrappedText(ctx, `Trilha de ${(state.nome || "Você").trim()} • 2026`, artX, 1052 + songLines * fitSong.size * 1.12, artSize, 42, 1);

    // Barra de progresso
    const barY = 1280;
    roundedRect(ctx, artX, barY, artSize, 12, 6);
    ctx.fillStyle = "rgba(255,255,255,0.2)";
    ctx.fill();
    roundedRect(ctx, artX, barY, artSize * 0.68, 12, 6);
    const progG = ctx.createLinearGradient(artX, 0, artX + artSize, 0);
    progG.addColorStop(0, "#00f59b");
    progG.addColorStop(1, "#22d3ee");
    ctx.fillStyle = progG;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(artX + artSize * 0.68, barY + 6, 17, 0, Math.PI * 2);
    ctx.fillStyle = "#ffffff";
    ctx.fill();

    ctx.font = `700 25px ${FONT}`;
    ctx.fillStyle = "rgba(255,255,255,0.62)";
    ctx.textAlign = "left";
    ctx.fillText("2:06", artX, barY + 34);
    ctx.textAlign = "right";
    ctx.fillText("3:26", artX + artSize, barY + 34);

    // Controles
    const ctrlY = 1412;
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(W / 2, ctrlY, 58, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#070511";
    roundedRect(ctx, W / 2 - 19, ctrlY - 22, 13, 44, 4);
    ctx.fill();
    roundedRect(ctx, W / 2 + 6, ctrlY - 22, 13, 44, 4);
    ctx.fill();

    ctx.fillStyle = "rgba(255,255,255,0.86)";
    roundedRect(ctx, W / 2 - 178, ctrlY - 22, 8, 44, 4);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(W / 2 - 125, ctrlY - 22);
    ctx.lineTo(W / 2 - 166, ctrlY);
    ctx.lineTo(W / 2 - 125, ctrlY + 22);
    ctx.closePath();
    ctx.fill();

    roundedRect(ctx, W / 2 + 170, ctrlY - 22, 8, 44, 4);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(W / 2 + 125, ctrlY - 22);
    ctx.lineTo(W / 2 + 166, ctrlY);
    ctx.lineTo(W / 2 + 125, ctrlY + 22);
    ctx.closePath();
    ctx.fill();

    ctx.restore();

    ctx.save();
    ctx.globalAlpha = p2;
    ctx.textAlign = "center";
    ctx.fillStyle = "rgba(255,255,255,0.86)";
    ctx.font = `700 33px ${FONT}`;
    ctx.fillText("essa foi o hino do seu ano.", W / 2, 1592);
    ctx.restore();

    drawFooter(ctx, "#ffffff", "rgba(255,255,255,0.72)");
    applyGrain(ctx, 0.04);
  }

  /* ==================== CARD 5: TEMPO DE TELA ==================== */
  function renderTempo(ctx, state, t) {
    drawMeshBg(ctx, "#060e24", "#172554", "#083344", [
      { x: 880, y: 340, r: 640, color: "#38bdf8", alpha: 0.4 },
      { x: 180, y: 1380, r: 660, color: "#7c3aed", alpha: 0.36 },
      { x: 540, y: 980, r: 500, color: "#00f59b", alpha: 0.2 }
    ], 0.5);
    drawDots(ctx, 365, 55, "#e0f2fe", 0.22, 0, H, 3.2);

    const horasDia = clamp(Number(state.horas_celular) || 5, 1, 16);
    const totalHoras = horasDia * 365;
    const diasInteiros = Math.round(totalHoras / 24);
    const pctAno = Math.min(100, Math.round((diasInteiros / 365) * 100));

    const p1 = stageProgress(t, 0.0, 0.65);
    const p2 = stageProgress(t, 0.25, 0.55);

    drawCornerMarks(ctx, "rgba(125,211,252,0.48)");
    drawTopTag(ctx, "TEMPO DE TELA EM 2026", "rgba(7,12,28,0.58)", "#7dd3fc", "rgba(56,189,248,0.45)");

    ctx.save();
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    ctx.fillStyle = "rgba(255,255,255,0.85)";
    ctx.font = `700 38px ${FONT}`;
    ctx.fillText(`Com ${horasDia}h por dia no celular, você somou:`, W / 2, 250);

    const displayHoras = formatNumberBR(totalHoras * p1);
    const numG = ctx.createLinearGradient(0, 320, 0, 520);
    numG.addColorStop(0, "#00f59b");
    numG.addColorStop(1, "#38bdf8");
    ctx.fillStyle = numG;
    ctx.font = `900 176px ${FONT}`;
    ctx.fillText(displayHoras, W / 2, 326);

    ctx.fillStyle = "#ffffff";
    ctx.font = `900 58px ${FONT}`;
    ctx.fillText("horas em 2026", W / 2, 520);
    ctx.restore();

    // Matriz visual de 365 dias!
    const matX = 96;
    const matY = 636;
    const matW = W - 192;
    const matH = 610;
    drawGlassPanel(ctx, matX, matY, matW, matH, 44, {
      fill: "rgba(6, 12, 28, 0.62)",
      stroke: "rgba(56,189,248,0.42)"
    });

    ctx.save();
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.fillStyle = "#ffd166";
    ctx.font = `900 44px ${FONT}`;
    ctx.fillText(`≈ ${diasInteiros} dias inteiros`, matX + 46, matY + 38);
    ctx.fillStyle = "rgba(255,255,255,0.74)";
    ctx.font = `700 28px ${FONT}`;
    ctx.textAlign = "right";
    ctx.fillText(`${pctAno}% DE 2026`, matX + matW - 46, matY + 50);

    // 25 colunas x 15 linhas (365 pontos)
    const cols = 25;
    const totalDays = 365;
    const litDays = Math.round(diasInteiros * p1);
    const gridPadX = 46;
    const gridPadTop = 122;
    const cellW = (matW - gridPadX * 2) / cols;
    const cellH = 29;
    const dotR = 9.5;

    for (let i = 0; i < totalDays; i++) {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const dx = matX + gridPadX + col * cellW + cellW / 2;
      const dy = matY + gridPadTop + row * cellH + cellH / 2;

      ctx.beginPath();
      ctx.arc(dx, dy, dotR, 0, Math.PI * 2);
      if (i < litDays) {
        const ratio = i / Math.max(1, diasInteiros);
        ctx.fillStyle = ratio < 0.5 ? "#00f59b" : ratio < 0.8 ? "#38bdf8" : "#ff2e93";
      } else {
        ctx.fillStyle = "rgba(255,255,255,0.14)";
      }
      ctx.fill();
    }

    // Legenda da matriz
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.font = `700 24px ${FONT}`;
    ctx.fillStyle = "#00f59b";
    ctx.beginPath();
    ctx.arc(matX + 56, matY + matH - 42, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.78)";
    ctx.fillText("1 ponto = 1 dia inteiro no celular", matX + 76, matY + matH - 41);
    ctx.restore();

    // Selo engraçado
    ctx.save();
    ctx.globalAlpha = p2;
    ctx.translate(0, (1 - p2) * 38);
    roundedRect(ctx, 96, 1296, W - 192, 290, 44);
    const tierG = ctx.createLinearGradient(96, 1296, W - 96, 1586);
    tierG.addColorStop(0, "#ff2e93");
    tierG.addColorStop(1, "#7b2cff");
    ctx.fillStyle = tierG;
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = "rgba(255,255,255,0.28)";
    ctx.stroke();

    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    ctx.fillStyle = "rgba(255,255,255,0.88)";
    ctx.font = `800 26px ${FONT}`;
    ctx.fillText("SUA CLASSIFICAÇÃO OFICIAL", W / 2, 1344);

    const tier = tierForHours(horasDia);
    const fitTier = fitFont(ctx, tier, W - 280, 56, 36, 900, FONT, 3);
    ctx.fillStyle = "#ffffff";
    ctx.font = `900 ${fitTier.size}px ${FONT}`;
    drawWrappedText(ctx, tier, W / 2, 1402, W - 280, fitTier.size * 1.15, 3);
    ctx.restore();

    drawFooter(ctx, "#ffffff", "rgba(255,255,255,0.75)");
    applyGrain(ctx, 0.038);
  }

  /* ==================== CARD 6: 2016 VS 2026 ==================== */
  function renderComparacao(ctx, state, t) {
    const splitY = H / 2;
    const p1 = stageProgress(t, 0.0, 0.5);
    const p2 = easeOutBack(clamp((t - 0.18) / 0.5, 0, 1));

    // Metade superior: retrô 2016 pastel com bokeh
    ctx.save();
    const topG = ctx.createLinearGradient(0, 0, W, splitY);
    topG.addColorStop(0, "#ffd6e0");
    topG.addColorStop(0.5, "#e0c3fc");
    topG.addColorStop(1, "#b8f2e6");
    ctx.fillStyle = topG;
    ctx.fillRect(0, 0, W, splitY);

    drawDots(ctx, 2016, 48, "#ffffff", 0.3, 0, splitY, 26);
    drawDots(ctx, 1616, 320, "#6d4c7d", 0.11, 0, splitY, 3);

    // Moldura polaroid inclinada
    ctx.translate(W / 2, 534);
    ctx.rotate(-0.028);

    // Sombra suave da polaroid
    roundedRect(ctx, -396, -244, 804, 520, 18);
    ctx.fillStyle = "rgba(45,30,62,0.18)";
    ctx.fill();

    // Papel polaroid
    roundedRect(ctx, -402, -258, 804, 520, 18);
    ctx.fillStyle = "#fffdf9";
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = "#e6d4ec";
    ctx.stroke();

    // Área interna pastel
    roundedRect(ctx, -366, -222, 732, 360, 10);
    const innerG = ctx.createLinearGradient(-366, -222, 366, 138);
    innerG.addColorStop(0, "#f9e7fe");
    innerG.addColorStop(1, "#e2f7f2");
    ctx.fillStyle = innerG;
    ctx.fill();

    // Fita washi tape no topo
    ctx.save();
    ctx.translate(0, -258);
    ctx.rotate(0.06);
    roundedRect(ctx, -96, -26, 192, 52, 4);
    ctx.fillStyle = "rgba(255, 196, 214, 0.78)";
    ctx.fill();
    ctx.restore();

    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    ctx.fillStyle = "#7b4b94";
    ctx.font = `800 38px ${RETRO_FONT}`;
    ctx.fillText("★ 2016 ★", 0, -186);

    const mood = (state.mood_2016 || "Tumblr core").trim();
    const fitMood = fitFont(ctx, mood, 660, 78, 42, 800, RETRO_FONT, 2);
    ctx.fillStyle = "#2d1e3e";
    ctx.font = `800 ${fitMood.size}px ${RETRO_FONT}`;
    drawWrappedText(ctx, mood, 0, -96, 660, fitMood.size * 1.15, 2);

    // Legenda inferior da polaroid + carimbo de data retrô
    ctx.textAlign = "left";
    ctx.fillStyle = "#8a5a99";
    ctx.font = `700 30px ${RETRO_FONT}`;
    ctx.fillText("filtro valencia • ~sdds~", -356, 178);

    ctx.textAlign = "right";
    ctx.fillStyle = "#ea580c";
    ctx.font = `900 28px monospace`;
    ctx.fillText("DEC • 2016", 356, 182);
    ctx.restore();

    // Metade inferior: 2026 cyber neon
    ctx.save();
    const botG = ctx.createLinearGradient(0, splitY, W, H);
    botG.addColorStop(0, "#090615");
    botG.addColorStop(0.55, "#230a5a");
    botG.addColorStop(1, "#054434");
    ctx.fillStyle = botG;
    ctx.fillRect(0, splitY, W, splitY);

    const rg1 = ctx.createRadialGradient(860, 1280, 0, 860, 1280, 480);
    rg1.addColorStop(0, "rgba(255,46,147,0.42)");
    rg1.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = rg1;
    ctx.fillRect(0, splitY, W, splitY);

    const rg2 = ctx.createRadialGradient(220, 1500, 0, 220, 1500, 460);
    rg2.addColorStop(0, "rgba(0,245,155,0.34)");
    rg2.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = rg2;
    ctx.fillRect(0, splitY, W, splitY);

    // Anéis concêntricos sutis
    ctx.strokeStyle = "rgba(0,245,155,0.14)";
    ctx.lineWidth = 3;
    [135, 195, 260].forEach((r) => {
      ctx.beginPath();
      ctx.arc(W / 2, 1255, r, 0, Math.PI * 2);
      ctx.stroke();
    });

    ctx.globalAlpha = p1;
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    ctx.fillStyle = "#00f59b";
    ctx.font = `900 36px ${FONT}`;
    ctx.fillText("VOCÊ EM 2026", W / 2, 1080);

    const photo = getPhoto(state);
    if (photo) {
      drawCircularPhoto(ctx, photo, W / 2, 1255, 96, "#00f59b", 7);
      ctx.beginPath();
      ctx.arc(W / 2 + 76, 1320, 38, 0, Math.PI * 2);
      ctx.fillStyle = "#090615";
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = "#ffd166";
      ctx.stroke();
      ctx.font = `40px ${FONT}`;
      ctx.textBaseline = "middle";
      ctx.fillText(state.emoji || "✨", W / 2 + 76, 1323);
      ctx.textBaseline = "top";
    } else {
      ctx.font = `148px ${FONT}`;
      ctx.fillText(state.emoji || "✨", W / 2, 1178);
    }

    const palavra = (state.palavra || "Plot twist").trim();
    const fitPal = fitFont(ctx, palavra.toUpperCase(), 860, 112, 52, 900, FONT, 2);
    ctx.fillStyle = "#ffffff";
    ctx.font = `900 ${fitPal.size}px ${FONT}`;
    drawWrappedText(ctx, palavra.toUpperCase(), W / 2, 1396, 860, fitPal.size * 1.08, 2);
    ctx.restore();

    // Linha divisória brilhante
    ctx.fillStyle = "#ffd166";
    ctx.fillRect(0, splitY - 4, W, 8);

    // Pílula central
    ctx.save();
    ctx.translate(W / 2, splitY);
    ctx.scale(0.82 + 0.18 * p2, 0.82 + 0.18 * p2);
    roundedRect(ctx, -396, -64, 792, 128, 64);
    ctx.fillStyle = "#070511";
    ctx.fill();
    ctx.lineWidth = 7;
    ctx.strokeStyle = "#ffd166";
    ctx.stroke();

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#ffd166";
    ctx.font = `900 54px ${FONT}`;
    ctx.fillText("2026 é o novo 2016", 0, 4);
    ctx.restore();

    drawCornerMarks(ctx, "rgba(45,30,62,0.5)");
    drawTopTag(ctx, "NOSTALGIA • 10 ANOS DEPOIS", "rgba(45,30,62,0.82)", "#ffd6e0", "rgba(255,214,224,0.4)");
    drawFooter(ctx, "#ffffff", "rgba(255,255,255,0.72)");
    applyGrain(ctx, 0.042);
  }

  /* ==================== CARD 7: LISTA DE NATAL DE ADULTO ==================== */
  function renderNatal(ctx, state, t) {
    drawMeshBg(ctx, "#07261c", "#114229", "#450a0a", [
      { x: 180, y: 290, r: 620, color: "#ef4444", alpha: 0.34 },
      { x: 920, y: 1460, r: 660, color: "#22c55e", alpha: 0.3 },
      { x: 860, y: 400, r: 460, color: "#fbbf24", alpha: 0.18 }
    ], 0.65);
    drawDots(ctx, 1225, 80, "#ffffff", 0.34, 0, H, 3.8);

    const p1 = easeOutBack(clamp(t / 0.55, 0, 1));
    const itens = Array.isArray(state.natal_adulto) && state.natal_adulto.length > 0
      ? state.natal_adulto.slice(0, 3)
      : ["Uma noite de 8h de sono", "Pix inesperado", "Boleto pago"];

    drawCornerMarks(ctx, "rgba(253,224,71,0.52)");
    drawTopTag(ctx, "HUMOR DE FIM DE ANO", "rgba(10,16,12,0.55)", "#fde047", "rgba(253,224,71,0.45)");

    ctx.save();
    ctx.translate(W / 2, 920);
    ctx.rotate(-0.02);
    ctx.scale(0.85 + 0.15 * p1, 0.85 + 0.15 * p1);
    ctx.translate(-W / 2, -920);

    // Sombra realista
    ctx.save();
    ctx.shadowColor = "rgba(0,0,0,0.45)";
    ctx.shadowBlur = 50;
    ctx.shadowOffsetY = 24;
    roundedRect(ctx, 92, 300, W - 184, 1180, 34);
    ctx.fillStyle = "#fffcf2";
    ctx.fill();
    ctx.restore();

    // Linhas pautadas
    ctx.strokeStyle = "rgba(59, 130, 246, 0.18)";
    ctx.lineWidth = 3;
    for (let ly = 560; ly < 1410; ly += 84) {
      ctx.beginPath();
      ctx.moveTo(118, ly);
      ctx.lineTo(W - 118, ly);
      ctx.stroke();
    }

    // Margem vermelha
    ctx.strokeStyle = "rgba(220, 38, 38, 0.48)";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(205, 320);
    ctx.lineTo(205, 1460);
    ctx.stroke();

    // Espiral metálico duplo
    for (let i = 0; i < 10; i++) {
      const rx = 175 + i * 82;
      ctx.beginPath();
      ctx.arc(rx, 304, 21, 0, Math.PI * 2);
      ctx.fillStyle = "#0f172a";
      ctx.fill();
      roundedRect(ctx, rx - 7, 272, 14, 46, 7);
      const metal = ctx.createLinearGradient(rx - 7, 0, rx + 7, 0);
      metal.addColorStop(0, "#94a3b8");
      metal.addColorStop(0.5, "#f8fafc");
      metal.addColorStop(1, "#64748b");
      ctx.fillStyle = metal;
      ctx.fill();
    }

    drawSparkle(ctx, W - 170, 412, 30, "#eab308", 0.9);
    drawSparkle(ctx, W - 218, 456, 18, "#dc2626", 0.85);

    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.fillStyle = "#b91c1c";
    ctx.font = `900 58px ${FONT}`;
    drawWrappedText(ctx, "Lista de Natal", 232, 378, 660, 68, 1);
    ctx.fillStyle = "#14532d";
    ctx.font = `900 54px ${FONT}`;
    drawWrappedText(ctx, "de adulto 🎄", 232, 446, 660, 64, 1);

    let y = 620;
    itens.forEach((item) => {
      roundedRect(ctx, 232, y + 6, 56, 56, 15);
      const cbG = ctx.createLinearGradient(232, y + 6, 288, y + 62);
      cbG.addColorStop(0, "#16a34a");
      cbG.addColorStop(1, "#14532d");
      ctx.fillStyle = cbG;
      ctx.fill();

      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 8;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(246, y + 36);
      ctx.lineTo(258, y + 48);
      ctx.lineTo(276, y + 22);
      ctx.stroke();

      ctx.fillStyle = "#1e293b";
      const fit = fitFont(ctx, item, 610, 48, 32, 800, FONT, 2);
      ctx.font = `800 ${fit.size}px ${FONT}`;
      drawWrappedText(ctx, item, 314, y + 6, 610, fit.size * 1.15, 2);

      y += 210;
    });

    ctx.fillStyle = "#b91c1c";
    ctx.font = `800 33px ${RETRO_FONT}`;
    ctx.textAlign = "center";
    ctx.fillText("Papai Noel, por favor, nunca te pedi nada.", W / 2 + 40, 1348);
    ctx.restore();

    drawFooter(ctx, "#ffffff", "rgba(255,255,255,0.75)");
    applyGrain(ctx, 0.042);
  }

  /* ==================== CARD 8: ARQUÉTIPO DE 2026 ==================== */
  function renderArquetipo(ctx, state, t) {
    drawMeshBg(ctx, "#120424", "#4c1d95", "#3f0c2e", [
      { x: 180, y: 340, r: 620, color: "#ffd166", alpha: 0.34 },
      { x: 900, y: 1400, r: 680, color: "#00f59b", alpha: 0.28 },
      { x: 820, y: 520, r: 580, color: "#ff2e93", alpha: 0.42 }
    ], 0.6);
    drawDots(ctx, 2626, 70, "#ffffff", 0.24, 0, H, 3.2);

    const p1 = easeOutBack(clamp(t / 0.55, 0, 1));
    const p2 = stageProgress(t, 0.18, 0.55);
    const pBars = stageProgress(t, 0.28, 0.65);

    const arch = computeArchetype(state);

    drawCornerMarks(ctx, "rgba(255,209,102,0.52)");
    drawTopTag(ctx, "ARQUÉTIPO DE 2026", "rgba(11,6,22,0.58)", "#ffd166", "rgba(255,209,102,0.45)");

    // Card colecionável holográfico
    ctx.save();
    ctx.translate(W / 2, 628);
    ctx.scale(0.84 + 0.16 * p1, 0.84 + 0.16 * p1);
    ctx.translate(-W / 2, -628);

    // Moldura externa foil
    const foil = ctx.createLinearGradient(92, 260, W - 92, 990);
    foil.addColorStop(0, "#ffd166");
    foil.addColorStop(0.35, "#ff2e93");
    foil.addColorStop(0.7, "#38bdf8");
    foil.addColorStop(1, "#00f59b");
    drawGlassPanel(ctx, 92, 260, W - 184, 728, 50, {
      fill: "rgba(9, 6, 20, 0.72)",
      stroke: foil,
      lineWidth: 6,
      shadowBlur: 56
    });

    // Reflexo diagonal holográfico
    ctx.save();
    roundedRect(ctx, 92, 260, W - 184, 728, 50);
    ctx.clip();
    const gloss = ctx.createLinearGradient(92, 260, W - 92, 988);
    gloss.addColorStop(0, "rgba(255,255,255,0)");
    gloss.addColorStop(0.45, "rgba(255,255,255,0.08)");
    gloss.addColorStop(0.55, "rgba(255,255,255,0)");
    ctx.fillStyle = gloss;
    ctx.fillRect(92, 260, W - 184, 728);
    ctx.restore();

    // Emblema circular com halo
    const badgeHalo = ctx.createRadialGradient(W / 2, 424, 40, W / 2, 424, 175);
    badgeHalo.addColorStop(0, "rgba(255,209,102,0.38)");
    badgeHalo.addColorStop(1, "rgba(255,209,102,0)");
    ctx.fillStyle = badgeHalo;
    ctx.beginPath();
    ctx.arc(W / 2, 424, 175, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.arc(W / 2, 424, 108, 0, Math.PI * 2);
    const badgeG = ctx.createLinearGradient(W / 2 - 108, 316, W / 2 + 108, 532);
    badgeG.addColorStop(0, "#ff2e93");
    badgeG.addColorStop(1, "#ffd166");
    ctx.fillStyle = badgeG;
    ctx.fill();
    ctx.lineWidth = 5;
    ctx.strokeStyle = "rgba(255,255,255,0.6)";
    ctx.stroke();

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = `112px ${FONT}`;
    ctx.fillText(arch.emoji, W / 2, 432);

    ctx.fillStyle = "#00f59b";
    ctx.font = `900 28px ${FONT}`;
    ctx.textBaseline = "top";
    ctx.fillText(arch.badge, W / 2, 570);

    const fitTitle = fitFont(ctx, arch.title, W - 260, 72, 42, 900, FONT, 2);
    ctx.fillStyle = "#ffffff";
    ctx.font = `900 ${fitTitle.size}px ${FONT}`;
    const titleLines = drawWrappedText(ctx, arch.title, W / 2, 624, W - 260, fitTitle.size * 1.12, 2);

    const descY = 642 + titleLines * fitTitle.size * 1.12 + 18;
    const fitDesc = fitFont(ctx, arch.desc, W - 280, 38, 28, 600, FONT, 3);
    ctx.fillStyle = "rgba(255,255,255,0.88)";
    ctx.font = `600 ${fitDesc.size}px ${FONT}`;
    drawWrappedText(ctx, arch.desc, W / 2, descY, W - 280, fitDesc.size * 1.24, 3);
    ctx.restore();

    // Barras de atributos com gradiente e ponta luminosa
    ctx.save();
    ctx.globalAlpha = p2;
    ctx.translate(0, (1 - p2) * 32);

    drawGlassPanel(ctx, 92, 1028, W - 184, 524, 44, {
      fill: "rgba(9,6,20,0.64)",
      stroke: "rgba(255,255,255,0.22)"
    });

    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.fillStyle = "#ffd166";
    ctx.font = `800 28px ${FONT}`;
    ctx.fillText("SEUS ATRIBUTOS DE 2026", 146, 1076);

    const bx = 146;
    const bw = W - 292;
    let by = 1152;
    arch.stats.forEach((st) => {
      ctx.fillStyle = "#ffffff";
      ctx.font = `800 32px ${FONT}`;
      ctx.textAlign = "left";
      ctx.fillText(st.label, bx, by);
      ctx.textAlign = "right";
      ctx.fillStyle = st.c1;
      ctx.fillText(`${Math.round(st.value * pBars)}%`, bx + bw, by);

      const trackY = by + 48;
      roundedRect(ctx, bx, trackY, bw, 36, 18);
      ctx.fillStyle = "rgba(255,255,255,0.12)";
      ctx.fill();

      const fillW = Math.max(36, bw * (st.value / 100) * pBars);
      roundedRect(ctx, bx, trackY, fillW, 36, 18);
      const barG = ctx.createLinearGradient(bx, 0, bx + fillW, 0);
      barG.addColorStop(0, st.c1);
      barG.addColorStop(1, st.c2);
      ctx.fillStyle = barG;
      ctx.fill();

      // Ponto luminoso na ponta
      ctx.beginPath();
      ctx.arc(bx + fillW - 18, trackY + 18, 9, 0, Math.PI * 2);
      ctx.fillStyle = "#ffffff";
      ctx.fill();

      by += 128;
    });
    ctx.restore();

    drawFooter(ctx, "#ffffff", "rgba(255,255,255,0.75)");
    applyGrain(ctx, 0.04);
  }

  /* ==================== CARD 9: PREVISÃO 2027 ==================== */
  function renderPrevisao(ctx, state, t) {
    drawMeshBg(ctx, "#0b041c", "#2e1065", "#4a044e", [
      { x: 540, y: 540, r: 580, color: "#a855f7", alpha: 0.44 },
      { x: 880, y: 1420, r: 560, color: "#ffd166", alpha: 0.28 },
      { x: 180, y: 1120, r: 520, color: "#ec4899", alpha: 0.3 }
    ], 0.55);

    // Constelação mística sutil
    const stars = [
      [150, 320], [290, 260], [390, 380],
      [740, 290], [890, 340], [940, 500],
      [180, 680], [280, 760]
    ];
    ctx.save();
    ctx.strokeStyle = "rgba(254,240,138,0.22)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(stars[0][0], stars[0][1]);
    ctx.lineTo(stars[1][0], stars[1][1]);
    ctx.lineTo(stars[2][0], stars[2][1]);
    ctx.moveTo(stars[3][0], stars[3][1]);
    ctx.lineTo(stars[4][0], stars[4][1]);
    ctx.lineTo(stars[5][0], stars[5][1]);
    ctx.moveTo(stars[6][0], stars[6][1]);
    ctx.lineTo(stars[7][0], stars[7][1]);
    ctx.stroke();
    stars.forEach(([sx, sy]) => drawSparkle(ctx, sx, sy, 12, "#fef08a", 0.75));
    ctx.restore();
    drawDots(ctx, 2027, 75, "#fef08a", 0.38, 0, H, 3);

    // Moldura dourada dupla estilo tarô
    ctx.save();
    roundedRect(ctx, 44, 54, W - 88, H - 108, 42);
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = "rgba(253,224,71,0.38)";
    ctx.stroke();
    roundedRect(ctx, 58, 68, W - 116, H - 136, 34);
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = "rgba(253,224,71,0.18)";
    ctx.stroke();
    ctx.restore();

    const p1 = easeOutBack(clamp(t / 0.55, 0, 1));
    const p2 = stageProgress(t, 0.22, 0.55);

    drawTopTag(ctx, "PREVISÃO 2027", "rgba(12,6,28,0.62)", "#fde047", "rgba(253,224,71,0.5)");

    // Bola de cristal com nebulosa interna
    ctx.save();
    ctx.translate(W / 2, 535);
    ctx.scale(0.68 + 0.32 * p1, 0.68 + 0.32 * p1);

    const orbGlow = ctx.createRadialGradient(0, 0, 90, 0, 0, 260);
    orbGlow.addColorStop(0, "rgba(192,132,252,0.45)");
    orbGlow.addColorStop(1, "rgba(192,132,252,0)");
    ctx.fillStyle = orbGlow;
    ctx.beginPath();
    ctx.arc(0, 0, 260, 0, Math.PI * 2);
    ctx.fill();

    // Base dourada
    roundedRect(ctx, -112, 138, 224, 48, 18);
    ctx.fillStyle = "#b45309";
    ctx.fill();
    roundedRect(ctx, -138, 174, 276, 38, 18);
    const baseG = ctx.createLinearGradient(-138, 0, 138, 0);
    baseG.addColorStop(0, "#f59e0b");
    baseG.addColorStop(0.5, "#fef08a");
    baseG.addColorStop(1, "#d97706");
    ctx.fillStyle = baseG;
    ctx.fill();

    const orbG = ctx.createRadialGradient(-58, -62, 16, 0, 0, 172);
    orbG.addColorStop(0, "#fdf4ff");
    orbG.addColorStop(0.28, "#c084fc");
    orbG.addColorStop(0.72, "#4c1d95");
    orbG.addColorStop(1, "#1e1b4b");
    ctx.beginPath();
    ctx.arc(0, 0, 170, 0, Math.PI * 2);
    ctx.fillStyle = orbG;
    ctx.fill();
    ctx.lineWidth = 5;
    ctx.strokeStyle = "rgba(253,224,71,0.65)";
    ctx.stroke();

    // Brilho crescente
    ctx.beginPath();
    ctx.ellipse(-62, -70, 40, 17, -0.68, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(255,255,255,0.65)";
    ctx.fill();

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#fde047";
    ctx.font = `900 76px ${FONT}`;
    ctx.fillText("2027", 0, 8);
    ctx.restore();

    drawSparkle(ctx, 250, 415, 38, "#fde047", p2);
    drawSparkle(ctx, 830, 450, 32, "#00f59b", p2);

    // Meta nº 1 + Oráculo
    ctx.save();
    ctx.globalAlpha = p2;
    ctx.translate(0, (1 - p2) * 32);

    drawGlassPanel(ctx, 98, 822, W - 196, 294, 42, {
      fill: "rgba(9,6,22,0.6)",
      stroke: "#00f59b",
      lineWidth: 3.5
    });

    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    ctx.fillStyle = "#00f59b";
    ctx.font = `800 28px ${FONT}`;
    ctx.fillText("SUA META Nº 1", W / 2, 872);

    const meta = (state.meta_2027 || "Cuidar mais de mim").trim();
    const fitMeta = fitFont(ctx, meta, W - 276, 60, 34, 900, FONT, 2);
    ctx.fillStyle = "#ffffff";
    ctx.font = `900 ${fitMeta.size}px ${FONT}`;
    drawWrappedText(ctx, meta, W / 2, 934, W - 276, fitMeta.size * 1.12, 2);

    const idx = hashString(state.nome || "2026") % PREVISOES_2027.length;
    const profecia = PREVISOES_2027[idx];

    drawGlassPanel(ctx, 98, 1164, W - 196, 370, 42, {
      fill: "rgba(255,255,255,0.09)",
      stroke: "rgba(253,224,71,0.55)",
      lineWidth: 3
    });

    ctx.fillStyle = "#fde047";
    const oracleTitle = `ORÁCULO PARA ${(state.nome || "VOCÊ").trim().toUpperCase()}`;
    const fitOracle = fitFont(ctx, oracleTitle, W - 276, 28, 22, 800, FONT, 1);
    ctx.font = `800 ${fitOracle.size}px ${FONT}`;
    ctx.fillText(oracleTitle, W / 2, 1216);

    const fitProf = fitFont(ctx, `“${profecia}”`, W - 276, 44, 30, 700, FONT, 4);
    ctx.fillStyle = "#ffffff";
    ctx.font = `700 ${fitProf.size}px ${FONT}`;
    drawWrappedText(ctx, `“${profecia}”`, W / 2, 1284, W - 276, fitProf.size * 1.24, 4);
    ctx.restore();

    drawFooter(ctx, "#ffffff", "rgba(255,255,255,0.75)");
    applyGrain(ctx, 0.042);
  }

  /* ==================== CARD 10: RESUMO FINAL ==================== */
  function renderResumo(ctx, state, t) {
    drawMeshBg(ctx, "#070511", "#160d34", "#062320", [
      { x: 160, y: 240, r: 620, color: "#ff2e93", alpha: 0.38 },
      { x: 940, y: 1220, r: 660, color: "#00f59b", alpha: 0.32 },
      { x: 860, y: 260, r: 480, color: "#7b2cff", alpha: 0.36 }
    ], 0.7);
    drawDots(ctx, 999, 50, "#ffffff", 0.2, 0, H, 3);

    // Moldura holográfica sutil externa
    ctx.save();
    const frameG = ctx.createLinearGradient(34, 44, W - 34, H - 44);
    frameG.addColorStop(0, "rgba(0,245,155,0.45)");
    frameG.addColorStop(0.5, "rgba(255,46,147,0.35)");
    frameG.addColorStop(1, "rgba(255,209,102,0.45)");
    roundedRect(ctx, 34, 44, W - 68, H - 88, 44);
    ctx.lineWidth = 3;
    ctx.strokeStyle = frameG;
    ctx.stroke();
    ctx.restore();

    // Confetes nas bordas
    drawConfetti(ctx, 2026 + hashString(state.nome || "2026"), 40, t);

    const p1 = stageProgress(t, 0.0, 0.5);
    const p2 = easeOutBack(clamp((t - 0.14) / 0.5, 0, 1));

    // Cabeçalho
    ctx.save();
    ctx.globalAlpha = p1;
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    ctx.fillStyle = "#00f59b";
    ctx.font = `900 30px ${FONT}`;
    ctx.fillText("✦  MEU 2026 WRAPPED  ✦", W / 2, 130);

    const nome = (state.nome || "Você").trim();
    const photo = getPhoto(state);
    if (photo) {
      const fitNome = fitFont(ctx, nome, 720, 74, 42, 900, FONT, 1);
      ctx.font = `900 ${fitNome.size}px ${FONT}`;
      const nw = ctx.measureText(nome).width;
      const avatarR = 48;
      const gapHeader = 26;
      const totalW = avatarR * 2 + gapHeader + nw;
      const startX = (W - totalW) / 2;
      const centerY = 248;
      drawCircularPhoto(ctx, photo, startX + avatarR, centerY, avatarR, "#00f59b", 5);
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "#ffffff";
      ctx.fillText(nome, startX + avatarR * 2 + gapHeader, centerY + 2);
    } else {
      const fitNome = fitFont(ctx, `${state.emoji || "✨"} ${nome}`, 900, 82, 46, 900, FONT, 1);
      ctx.fillStyle = "#ffffff";
      ctx.font = `900 ${fitNome.size}px ${FONT}`;
      drawWrappedText(ctx, `${state.emoji || "✨"} ${nome}`, W / 2, 200, 900, fitNome.size * 1.1, 1);
    }
    ctx.restore();

    // Grade Bento de vidro
    ctx.save();
    ctx.globalAlpha = clamp(p2, 0, 1);

    const pad = 74;
    const gap = 22;
    const fullW = W - pad * 2;
    const halfW = (fullW - gap) / 2;

    // Linha 1: Palavra do ano
    roundedRect(ctx, pad, 340, fullW, 216, 42);
    const gWord = ctx.createLinearGradient(pad, 340, pad + fullW, 556);
    gWord.addColorStop(0, "#ff2e93");
    gWord.addColorStop(1, "#7b2cff");
    ctx.fillStyle = gWord;
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = "rgba(255,255,255,0.28)";
    ctx.stroke();

    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    ctx.fillStyle = "rgba(255,255,255,0.88)";
    ctx.font = `800 26px ${FONT}`;
    ctx.fillText("PALAVRA DO ANO", W / 2, 376);

    const palavra = (state.palavra || "Plot twist").trim().toUpperCase();
    const fitWord = fitFont(ctx, palavra, fullW - 80, 96, 48, 900, FONT, 1);
    ctx.fillStyle = "#ffffff";
    ctx.font = `900 ${fitWord.size}px ${FONT}`;
    ctx.textBaseline = "middle";
    ctx.fillText(palavra, W / 2, 480);

    // Linha 2: Nota + Tempo de tela
    drawGlassPanel(ctx, pad, 580, halfW, 260, 40, {
      fill: "rgba(255,255,255,0.08)",
      stroke: "rgba(255,209,102,0.7)",
      lineWidth: 3
    });

    const nota = clamp(Number(state.nota) || 7, 1, 10);
    ctx.textBaseline = "top";
    ctx.fillStyle = "#ffd166";
    ctx.font = `800 25px ${FONT}`;
    ctx.fillText("NOTA DE 2026", pad + halfW / 2, 616);

    ctx.fillStyle = "#ffffff";
    ctx.font = `900 92px ${FONT}`;
    ctx.fillText(`${nota}/10`, pad + halfW / 2, 658);

    const starFilled = Math.round(nota / 2);
    for (let i = 0; i < 5; i++) {
      drawStar(ctx, pad + halfW / 2 - 96 + i * 48, 790, 18, 8, i < starFilled ? "#ffd166" : "rgba(255,255,255,0.2)");
    }

    const horasDia = clamp(Number(state.horas_celular) || 5, 1, 16);
    const totalHoras = horasDia * 365;
    const dias = Math.round(totalHoras / 24);

    drawGlassPanel(ctx, pad + halfW + gap, 580, halfW, 260, 40, {
      fill: "rgba(255,255,255,0.08)",
      stroke: "rgba(56,189,248,0.7)",
      lineWidth: 3
    });

    ctx.fillStyle = "#38bdf8";
    ctx.font = `800 25px ${FONT}`;
    ctx.fillText("TEMPO DE TELA", pad + halfW + gap + halfW / 2, 616);

    ctx.fillStyle = "#ffffff";
    ctx.font = `900 72px ${FONT}`;
    ctx.fillText(`${formatNumberBR(totalHoras)}h`, pad + halfW + gap + halfW / 2, 668);

    ctx.fillStyle = "rgba(255,255,255,0.82)";
    ctx.font = `700 29px ${FONT}`;
    ctx.fillText(`≈ ${dias} dias inteiros`, pad + halfW + gap + halfW / 2, 768);

    // Linha 3: Top 3 conquistas
    drawGlassPanel(ctx, pad, 864, fullW, 330, 40, {
      fill: "rgba(255,255,255,0.075)",
      stroke: "rgba(255,255,255,0.22)",
      lineWidth: 2.5
    });

    ctx.textAlign = "left";
    ctx.fillStyle = "#00f59b";
    ctx.font = `800 25px ${FONT}`;
    ctx.fillText("TOP CONQUISTAS", pad + 42, 900);

    const top3 = Array.isArray(state.conquistas) ? state.conquistas.filter(Boolean).slice(0, 3) : [];
    if (top3.length === 0) {
      ctx.fillStyle = "#ffffff";
      ctx.font = `800 44px ${FONT}`;
      drawWrappedText(ctx, "Sobreviveu a 2026 inteiro. Isso já conta!", pad + 42, 996, fullW - 84, 56, 2);
    } else {
      let cy = 960;
      top3.forEach((c) => {
        ctx.fillStyle = "#ffd166";
        ctx.font = `900 36px ${FONT}`;
        ctx.fillText("✓", pad + 42, cy);
        ctx.fillStyle = "#ffffff";
        const fc = fitFont(ctx, c, fullW - 144, 36, 26, 800, FONT, 1);
        ctx.font = `800 ${fc.size}px ${FONT}`;
        drawWrappedText(ctx, c, pad + 90, cy + 2, fullW - 144, fc.size * 1.15, 1);
        cy += 72;
      });
    }

    // Linha 4: Meta 2027
    roundedRect(ctx, pad, 1218, fullW, 200, 40);
    const gMeta = ctx.createLinearGradient(pad, 1218, pad + fullW, 1418);
    gMeta.addColorStop(0, "#00f59b");
    gMeta.addColorStop(1, "#00a8ff");
    ctx.fillStyle = gMeta;
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = "rgba(255,255,255,0.4)";
    ctx.stroke();

    ctx.textAlign = "center";
    ctx.fillStyle = "#070511";
    ctx.font = `900 25px ${FONT}`;
    ctx.fillText("META Nº 1 PRA 2027", W / 2, 1252);

    const meta = (state.meta_2027 || "Cuidar mais de mim").trim();
    const fitMeta = fitFont(ctx, meta, fullW - 80, 52, 30, 900, FONT, 2);
    ctx.font = `900 ${fitMeta.size}px ${FONT}`;
    drawWrappedText(ctx, meta, W / 2, 1300, fullW - 80, fitMeta.size * 1.1, 2);

    // CTA viral luminoso
    ctx.save();
    ctx.shadowColor = "rgba(255,209,102,0.42)";
    ctx.shadowBlur = 32;
    roundedRect(ctx, pad + 40, 1474, fullW - 80, 108, 54);
    const ctaG = ctx.createLinearGradient(pad + 40, 0, pad + fullW - 40, 0);
    ctaG.addColorStop(0, "#ffd166");
    ctaG.addColorStop(1, "#ff9f1c");
    ctx.fillStyle = ctaG;
    ctx.fill();
    ctx.restore();

    ctx.fillStyle = "#070511";
    ctx.font = `900 40px ${FONT}`;
    ctx.textBaseline = "middle";
    ctx.fillText("Faça o seu antes da virada →", W / 2, 1529);
    ctx.restore();

    drawFooter(ctx, "#ffffff", "rgba(255,255,255,0.75)");
    applyGrain(ctx, 0.038);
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
    CARD_GLOWS,
    buildDeck,
    renderCard(ctx, card, state, t, now) {
      ctx.save();
      ctx.clearRect(0, 0, W, H);
      card.render(ctx, state, t == null ? 1 : t, now || 0);
      ctx.restore();
    }
  };
})();
