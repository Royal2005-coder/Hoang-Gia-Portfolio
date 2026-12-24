"use client";

import { useEffect, useRef } from "react";

/* Transformer pipeline, illustrated in the portfolio's own visual language:
   a Text-to-SQL question is tokenised, embedded, attended to, pushed
   through a feed-forward block and decoded into next-token probabilities.
   Attention weights and probabilities are illustrative values for the
   animation — not measurements from a live model. */

const TOKENS = ["top", "customers", "by", "revenue", "this", "quarter"];

/* Illustrative attention weights, row = query token, column = key token. */
const ATTENTION: number[][] = [
  [0.1, 0.52, 0.04, 0.18, 0.04, 0.12],
  [0.24, 0.08, 0.06, 0.4, 0.06, 0.16],
  [0.06, 0.3, 0.1, 0.34, 0.05, 0.15],
  [0.06, 0.42, 0.08, 0.1, 0.06, 0.28],
  [0.05, 0.1, 0.05, 0.22, 0.08, 0.5],
  [0.08, 0.18, 0.06, 0.3, 0.3, 0.08],
];

/* Query highlight order: revenue → customers → quarter → top. */
const QUERY_ORDER = [3, 1, 5, 0];

const OUTPUTS = [
  { token: "SELECT", p: 0.62 },
  { token: "FROM", p: 0.14 },
  { token: "WHERE", p: 0.09 },
  { token: "GROUP BY", p: 0.08 },
  { token: "ORDER BY", p: 0.04 },
  { token: "LIMIT", p: 0.03 },
];

const EMB_DIMS = 8;
const MLP_NODES = 4;
const LOOP = 14;

/* Phase timing (seconds within the loop). */
const PH = {
  tokens: { start: 0.2, dur: 0.55, stagger: 0.16 },
  emb: { start: 1.6, dur: 1.3, stagger: 0.12 },
  att: { start: 3.2, slot: 1.3 },
  mlp: { start: 8.6, dur: 1.8 },
  out: { start: 10.4, dur: 1.1, stagger: 0.12 },
  fadeOut: 13.2,
};

const PAPER = "#f5f3ef";
const MUTED = "#858585";
const ACCENT = "#b5cb79";
const HAIRLINE = "rgba(216, 213, 207, 0.28)";
const MONO = "ui-monospace, 'SF Mono', Menlo, monospace";

function clamp01(v: number): number {
  return Math.min(1, Math.max(0, v));
}

function easeOut(v: number): number {
  const t = clamp01(v);
  return 1 - Math.pow(1 - t, 3);
}

function easeInOut(v: number): number {
  const t = clamp01(v);
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function phase(t: number, start: number, dur: number): number {
  return clamp01((t - start) / dur);
}

function rand(n: number): number {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

type TokenBox = { x: number; y: number; w: number; h: number; cx: number };

type Layout = {
  padX: number;
  tokenFont: number;
  labelFont: number;
  outFont: number;
  tokens: TokenBox[];
  tokenTop: number;
  tokenBottom: number;
  arcApexMin: number;
  embTop: number;
  embH: number;
  mlp: { x1: number; x2: number; ys: number[]; labelY: number };
  out: { x: number; w: number; ys: number[]; rowH: number; labelY: number };
  attLabelY: number;
  tokLabelY: number;
  embLabelY: number;
};

function computeLayout(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
): Layout {
  const narrow = w < 560;
  const padX = Math.max(16, w * 0.045);
  const availW = w - padX * 2;

  /* Fit the token row: shrink the mono font until every block fits. */
  let tokenFont = Math.min(15, Math.max(10, w * 0.02));
  let widths: number[] = [];
  for (let attempt = 0; attempt < 4; attempt++) {
    ctx.font = `${tokenFont}px ${MONO}`;
    widths = TOKENS.map((tk) => ctx.measureText(tk).width + tokenFont * 1.7);
    const gap = Math.max(6, w * 0.014);
    const total = widths.reduce((a, b) => a + b, 0) + gap * (TOKENS.length - 1);
    if (total <= availW || tokenFont <= 8) break;
    tokenFont *= availW / total;
  }
  const gap = Math.max(6, w * 0.014);
  const totalW = widths.reduce((a, b) => a + b, 0) + gap * (TOKENS.length - 1);
  const tokenH = Math.min(38, Math.max(26, h * 0.085));
  const tokenCenterY = narrow ? h * 0.22 : h * 0.34;
  const tokenTop = tokenCenterY - tokenH / 2;
  const tokenBottom = tokenCenterY + tokenH / 2;

  let cursor = (w - totalW) / 2;
  const tokens: TokenBox[] = TOKENS.map((_, i) => {
    const box = { x: cursor, y: tokenTop, w: widths[i], h: tokenH, cx: cursor + widths[i] / 2 };
    cursor += widths[i] + gap;
    return box;
  });

  const embTop = tokenBottom + 8;
  const embH = narrow ? h * 0.09 : h * 0.11;

  const mlpTop = narrow ? h * 0.46 : h * 0.64;
  const mlpBottom = narrow ? h * 0.62 : h * 0.9;
  const mlpYs = Array.from(
    { length: MLP_NODES },
    (_, i) => mlpTop + (i / (MLP_NODES - 1)) * (mlpBottom - mlpTop),
  );
  const mlp = narrow
    ? { x1: w * 0.3, x2: w * 0.7, ys: mlpYs, labelY: mlpTop - 14 }
    : { x1: padX + 34, x2: w * 0.42 - 10, ys: mlpYs, labelY: mlpTop - 14 };

  const outTop = narrow ? h * 0.72 : h * 0.64;
  const outBottom = narrow ? h * 0.94 : h * 0.9;
  const outYs = OUTPUTS.map((_, i) => outTop + (i / (OUTPUTS.length - 1)) * (outBottom - outTop));
  const out = narrow
    ? { x: padX, w: availW, ys: outYs, rowH: Math.min(16, (outBottom - outTop) / OUTPUTS.length), labelY: outTop - 16 }
    : { x: w * 0.54, w: w - padX - w * 0.54, ys: outYs, rowH: Math.min(16, (outBottom - outTop) / OUTPUTS.length), labelY: outTop - 16 };

  return {
    padX,
    tokenFont,
    labelFont: Math.min(11, Math.max(8, w * 0.014)),
    outFont: Math.min(12, Math.max(9, w * 0.016)),
    tokens,
    tokenTop,
    tokenBottom,
    arcApexMin: narrow ? h * 0.05 : h * 0.07,
    embTop,
    embH,
    mlp,
    out,
    attLabelY: 16,
    tokLabelY: tokenTop - (narrow ? h * 0.09 : h * 0.13),
    embLabelY: embTop + embH + 16,
  };
}

function quadPoint(
  p0: { x: number; y: number },
  c: { x: number; y: number },
  p1: { x: number; y: number },
  s: number,
): { x: number; y: number } {
  const u = 1 - s;
  return {
    x: u * u * p0.x + 2 * u * s * c.x + s * s * p1.x,
    y: u * u * p0.y + 2 * u * s * c.y + s * s * p1.y,
  };
}

function drawLabel(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  font: number,
  alpha: number,
  align: CanvasTextAlign = "left",
) {
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.font = `${font}px ${MONO}`;
  ctx.fillStyle = MUTED;
  ctx.textAlign = align;
  ctx.textBaseline = "alphabetic";
  ctx.fillText(text, x, y);
  ctx.restore();
}

function drawScene(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  layout: Layout,
  staticQuery: number | null,
) {
  ctx.clearRect(0, 0, w, h);

  /* Global fade so the loop restarts invisibly. */
  const fadeIn = staticQuery !== null ? 1 : easeOut(phase(t, 0, 0.4));
  const fadeOut = staticQuery !== null ? 1 : 1 - easeInOut(phase(t, PH.fadeOut, LOOP - PH.fadeOut));
  ctx.globalAlpha = Math.min(fadeIn, fadeOut);

  const { tokens, tokenTop, embTop, embH, mlp, out } = layout;

  /* ---- Stage labels ---- */
  const tokLabelP = staticQuery !== null ? 1 : easeOut(phase(t, 0, 0.6));
  const attLabelP = staticQuery !== null ? 1 : easeOut(phase(t, PH.att.start - 0.3, 0.6));
  const embLabelP = staticQuery !== null ? 1 : easeOut(phase(t, PH.emb.start, 0.6));
  const mlpLabelP = staticQuery !== null ? 1 : easeOut(phase(t, PH.mlp.start, 0.6));
  const outLabelP = staticQuery !== null ? 1 : easeOut(phase(t, PH.out.start, 0.6));

  drawLabel(ctx, "MULTI-HEAD ATTENTION", layout.padX, layout.attLabelY + layout.labelFont, layout.labelFont, attLabelP * 0.9);
  drawLabel(ctx, "INPUT TOKENS", layout.padX, layout.tokLabelY, layout.labelFont, tokLabelP * 0.9);
  drawLabel(ctx, "EMBEDDINGS", layout.padX, layout.embLabelY, layout.labelFont, embLabelP * 0.9);
  drawLabel(ctx, "FEED-FORWARD", mlp.x1 - 34, mlp.labelY, layout.labelFont, mlpLabelP * 0.9);
  drawLabel(ctx, "NEXT-TOKEN PROBABILITIES", out.x, out.labelY, layout.labelFont, outLabelP * 0.9);

  /* ---- Attention state for this frame ---- */
  let query = -1;
  let queryLocal = 0; // progress inside the current query slot
  if (staticQuery !== null) {
    query = staticQuery;
    queryLocal = 1;
  } else if (t >= PH.att.start && t < PH.att.start + PH.att.slot * QUERY_ORDER.length) {
    const slotIdx = Math.floor((t - PH.att.start) / PH.att.slot);
    query = QUERY_ORDER[slotIdx];
    queryLocal = ((t - PH.att.start) % PH.att.slot) / PH.att.slot;
  }
  const attActive = query >= 0;

  /* ---- Attention arcs (above the token row) ---- */
  if (attActive) {
    const drawP = staticQuery !== null ? 1 : easeOut(phase(queryLocal, 0, 0.35));
    const src = tokens[query];
    const p0 = { x: src.cx, y: tokenTop - 2 };
    for (let j = 0; j < TOKENS.length; j++) {
      if (j === query) continue;
      const weight = ATTENTION[query][j];
      if (weight < 0.08) continue;
      const dst = tokens[j];
      const p1 = { x: dst.cx, y: tokenTop - 2 };
      const dist = Math.abs(p1.x - p0.x);
      const arch = Math.min(tokenTop - layout.arcApexMin, 26 + dist * 0.42);
      const c = { x: (p0.x + p1.x) / 2, y: tokenTop - arch };
      const strong = weight >= 0.25;

      ctx.save();
      ctx.globalAlpha *= drawP * (0.25 + weight * 1.1);
      ctx.strokeStyle = strong ? ACCENT : PAPER;
      ctx.lineWidth = 0.6 + weight * 3.2;
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      ctx.quadraticCurveTo(c.x, c.y, p1.x, p1.y);
      ctx.stroke();
      ctx.restore();

      /* Pulse travelling query → key along strong arcs. */
      if (strong && staticQuery === null) {
        const s = (queryLocal * 1.6 + j * 0.17) % 1;
        const pt = quadPoint(p0, c, p1, s);
        ctx.save();
        ctx.globalAlpha *= drawP * 0.9;
        ctx.fillStyle = ACCENT;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 2.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    /* Query readout. */
    drawLabel(
      ctx,
      `query: ${TOKENS[query]}`,
      w - layout.padX,
      layout.attLabelY + layout.labelFont,
      layout.labelFont,
      drawP,
      "right",
    );
  }

  /* ---- Token blocks ---- */
  tokens.forEach((box, i) => {
    const p = staticQuery !== null ? 1 : easeOut(phase(t, PH.tokens.start + i * PH.tokens.stagger, PH.tokens.dur));
    if (p <= 0) return;
    const isQuery = attActive && query === i;
    const attended = attActive && query !== i && ATTENTION[query][i] >= 0.25;
    const rise = (1 - p) * 10;

    ctx.save();
    ctx.globalAlpha *= p;
    ctx.fillStyle = isQuery ? "rgba(181, 203, 121, 0.16)" : "rgba(245, 243, 239, 0.05)";
    ctx.strokeStyle = isQuery || attended ? ACCENT : HAIRLINE;
    ctx.lineWidth = isQuery ? 1.4 : 1;
    ctx.beginPath();
    ctx.rect(box.x, box.y + rise, box.w, box.h);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = isQuery ? ACCENT : PAPER;
    ctx.font = `${layout.tokenFont}px ${MONO}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(TOKENS[i], box.cx, box.y + rise + box.h / 2 + 1);
    ctx.restore();
  });

  /* ---- Embedding vectors ---- */
  tokens.forEach((box, i) => {
    const p = staticQuery !== null ? 1 : easeOut(phase(t, PH.emb.start + i * PH.emb.stagger, PH.emb.dur));
    if (p <= 0) return;
    const barW = Math.max(2, box.w / EMB_DIMS - 2);
    const step = box.w / EMB_DIMS;
    for (let d = 0; d < EMB_DIMS; d++) {
      const v = 0.18 + rand(i * 31 + d * 7) * 0.82;
      const bh = embH * v * p;
      const bx = box.x + d * step + 1;
      ctx.save();
      ctx.globalAlpha *= 0.35 + v * 0.55;
      ctx.fillStyle = v > 0.72 ? ACCENT : PAPER;
      ctx.fillRect(bx, embTop + embH - bh, barW, bh);
      ctx.restore();
    }
    /* Baseline under the vector. */
    ctx.save();
    ctx.globalAlpha *= p * 0.5;
    ctx.strokeStyle = HAIRLINE;
    ctx.beginPath();
    ctx.moveTo(box.x, embTop + embH + 0.5);
    ctx.lineTo(box.x + box.w, embTop + embH + 0.5);
    ctx.stroke();
    ctx.restore();
  });

  /* ---- Flow connectors: embeddings → feed-forward ---- */
  const mlpP = staticQuery !== null ? 1 : phase(t, PH.mlp.start, PH.mlp.dur);
  if (mlpP > 0) {
    const busY = embTop + embH + 14;
    tokens.forEach((box, i) => {
      const lp = staticQuery !== null ? 1 : easeOut(phase(t, PH.mlp.start + i * 0.08, 0.7));
      if (lp <= 0) return;
      ctx.save();
      ctx.globalAlpha *= lp * 0.3;
      ctx.strokeStyle = PAPER;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(box.cx, embTop + embH + 2);
      ctx.lineTo(box.cx, busY);
      ctx.stroke();
      ctx.restore();
      if (staticQuery === null) {
        const s = (mlpP * 1.4 + i * 0.13) % 1;
        ctx.save();
        ctx.globalAlpha *= lp * 0.8;
        ctx.fillStyle = ACCENT;
        ctx.beginPath();
        ctx.arc(box.cx, embTop + embH + 2 + s * (busY - embTop - embH - 2), 1.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    });
    /* Bus into the first MLP layer. */
    ctx.save();
    ctx.globalAlpha *= easeOut(mlpP) * 0.3;
    ctx.strokeStyle = PAPER;
    ctx.beginPath();
    ctx.moveTo(tokens[0].cx, busY);
    ctx.lineTo(tokens[tokens.length - 1].cx, busY);
    ctx.lineTo(mlp.x1, busY);
    ctx.lineTo(mlp.x1, mlp.ys[0]);
    ctx.stroke();
    ctx.restore();
  }

  /* ---- Feed-forward block ---- */
  if (mlpP > 0) {
    const layer2P = staticQuery !== null ? 1 : easeOut(phase(t, PH.mlp.start + 0.7, 0.8));
    /* Connections layer1 → layer2. */
    mlp.ys.forEach((y1, a) => {
      mlp.ys.forEach((y2, b) => {
        const wgt = 0.25 + rand(a * 13 + b * 29) * 0.75;
        ctx.save();
        ctx.globalAlpha *= layer2P * wgt * 0.28;
        ctx.strokeStyle = PAPER;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(mlp.x1, y1);
        ctx.lineTo(mlp.x2, y2);
        ctx.stroke();
        ctx.restore();
        if (staticQuery === null && wgt > 0.72) {
          const s = (mlpP * 1.2 + (a * 4 + b) * 0.09) % 1;
          ctx.save();
          ctx.globalAlpha *= layer2P * 0.85;
          ctx.fillStyle = ACCENT;
          ctx.beginPath();
          ctx.arc(mlp.x1 + (mlp.x2 - mlp.x1) * s, y1 + (y2 - y1) * s, 1.8, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      });
    });
    /* Nodes. */
    const drawNodes = (x: number, p: number, offset: number) => {
      mlp.ys.forEach((y, i) => {
        const glow = staticQuery !== null ? 0.75 : 0.45 + 0.4 * Math.sin(t * 2.2 + i * 1.3 + offset);
        ctx.save();
        ctx.globalAlpha *= p;
        ctx.fillStyle = "rgba(16, 16, 16, 0.9)";
        ctx.strokeStyle = ACCENT;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(x, y, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.globalAlpha *= p * glow;
        ctx.fillStyle = ACCENT;
        ctx.beginPath();
        ctx.arc(x, y, 2.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });
    };
    drawNodes(mlp.x1, easeOut(mlpP), 0);
    drawNodes(mlp.x2, layer2P, 2.1);

    /* Link from feed-forward to the output bars. */
    const midY = (mlp.ys[0] + mlp.ys[mlp.ys.length - 1]) / 2;
    ctx.save();
    ctx.globalAlpha *= layer2P * 0.3;
    ctx.strokeStyle = PAPER;
    ctx.beginPath();
    ctx.moveTo(mlp.x2 + 8, midY);
    ctx.lineTo(out.x - 14, midY);
    ctx.stroke();
    ctx.restore();
  }

  /* ---- Output probabilities ---- */
  const labelW = out.w * 0.34;
  const pctW = out.w * 0.14;
  const barX = out.x + labelW;
  const barMaxW = out.w - labelW - pctW;
  OUTPUTS.forEach((o, i) => {
    const p = staticQuery !== null ? 1 : easeOut(phase(t, PH.out.start + i * PH.out.stagger, PH.out.dur));
    if (p <= 0) return;
    const y = out.ys[i];
    const top = i === 0;

    ctx.save();
    ctx.globalAlpha *= p;
    ctx.font = `${layout.outFont}px ${MONO}`;
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillStyle = top ? ACCENT : PAPER;
    ctx.fillText(o.token, out.x, y);
    /* Track + fill. */
    ctx.fillStyle = "rgba(245, 243, 239, 0.08)";
    ctx.fillRect(barX, y - out.rowH / 2, barMaxW, out.rowH);
    ctx.fillStyle = top ? ACCENT : "rgba(245, 243, 239, 0.55)";
    ctx.fillRect(barX, y - out.rowH / 2, barMaxW * o.p * p, out.rowH);
    /* Percentage. */
    ctx.textAlign = "right";
    ctx.fillStyle = top ? ACCENT : MUTED;
    ctx.fillText(`${Math.round(o.p * 100 * p)}%`, out.x + out.w, y);
    ctx.restore();
  });

  ctx.globalAlpha = 1;
}

export function TransformerExplainer() {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const host = hostRef.current;
    const canvas = canvasRef.current;
    if (!host || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let layout: Layout | null = null;
    let cssW = 0;
    let cssH = 0;

    const resize = () => {
      const rect = host.getBoundingClientRect();
      cssW = Math.max(1, rect.width);
      cssH = Math.max(1, rect.height);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      layout = computeLayout(ctx, cssW, cssH);
      if (reduced) {
        drawScene(ctx, cssW, cssH, 12.9, layout, 3);
      }
    };
    resize();

    const ro = new ResizeObserver(resize);
    ro.observe(host);

    if (reduced) {
      return () => ro.disconnect();
    }

    let raf = 0;
    let running = false;
    let start = 0;
    let pausedAt = 0;

    const tick = (now: number) => {
      if (!running) return;
      raf = requestAnimationFrame(tick);
      if (!layout) return;
      const t = ((now - start) / 1000) % LOOP;
      drawScene(ctx, cssW, cssH, t, layout, null);
    };

    const play = () => {
      if (running) return;
      running = true;
      start = performance.now() - pausedAt;
      raf = requestAnimationFrame(tick);
    };
    const pause = () => {
      if (!running) return;
      running = false;
      pausedAt = performance.now() - start;
      cancelAnimationFrame(raf);
    };

    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && !document.hidden) play();
        else pause();
      },
      { threshold: 0.05 },
    );
    io.observe(host);

    const onVisibility = () => {
      if (document.hidden) pause();
      else if (host.getBoundingClientRect().bottom > 0) play();
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      pause();
      io.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return (
    <figure className="transformer-figure">
      <div
        ref={hostRef}
        className="transformer-frame"
        role="img"
        aria-label="Illustrated transformer pipeline: the question 'top customers by revenue this quarter' is split into tokens, embedded, processed with multi-head attention and a feed-forward block, then decoded into next-token probabilities favouring SELECT."
      >
        <canvas ref={canvasRef} aria-hidden="true" />
      </div>
      <figcaption className="transformer-caption">
        Transformer pipeline, illustrated — how a Text-to-SQL model attends to a
        question before it writes SQL. The mechanism behind the TLC semantic
        layer above: 31 capabilities at 97.3% accuracy. Weights and
        probabilities shown are illustrative, not live model output.
      </figcaption>
    </figure>
  );
}
