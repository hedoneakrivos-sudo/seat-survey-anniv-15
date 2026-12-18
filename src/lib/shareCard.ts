import { CAT_CONFIG, EVENT, getCatInfo } from '../config/catConfig';
import { PLAN_SIZE, PLAN_STAGE, PLAN_ZONES, parsePlanPoints } from '../config/seatZones2d';
import { gridOf } from '../components/CategorySeatMap';
import { getCategory } from './layout';
import type { PublicSeat } from './types';

export type ShareSize = 'story' | 'square';

const DIM: Record<ShareSize, { w: number; h: number }> = {
  story: { w: 1080, h: 1920 },
  square: { w: 1080, h: 1080 },
};

const FONT = '"Plus Jakarta Sans", ui-sans-serif, system-ui, sans-serif';

/**
 * Gambar share card ke canvas, lalu kembalikan Blob PNG.
 * Peta memakai layout 2D yang sama persis dengan tampilan di web (gridOf + PLAN_ZONES).
 */
export async function renderShareCard(seat: PublicSeat, size: ShareSize): Promise<Blob> {
  const { w, h } = DIM[size];
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d')!;
  const info = getCatInfo(seat.category)!;

  /* ---------- latar langit ke awan (sesuai web) ---------- */
  const sky = g.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, '#1d74d8');
  sky.addColorStop(0.45, '#74baf7');
  sky.addColorStop(0.85, '#e6f2fc');
  sky.addColorStop(1, '#f4f9fe');
  g.fillStyle = sky;
  g.fillRect(0, 0, w, h);

  /* ---------- judul ---------- */
  const titleY = size === 'story' ? 195 : 135;
  g.textAlign = 'center';
  g.font = `700 ${size === 'story' ? 92 : 78}px ${FONT}`;
  g.lineJoin = 'round';
  g.lineWidth = size === 'story' ? 14 : 12;
  g.strokeStyle = '#2c1e00';
  g.strokeText(EVENT.title.toUpperCase(), w / 2, titleY);
  g.fillStyle = '#ffd23f';
  g.fillText(EVENT.title.toUpperCase(), w / 2, titleY);

  g.font = `600 ${size === 'story' ? 32 : 28}px ${FONT}`;
  g.fillStyle = '#ffffff';
  g.fillText(EVENT.subtitle, w / 2, titleY + 54);

  /* ---------- peta 2D (sama dengan web) ---------- */
  const mapTop = size === 'story' ? 305 : 220;
  const mapH = size === 'story' ? 780 : 530;
  const pad = 44;
  drawMap(g, seat, { x: pad, y: mapTop, w: w - pad * 2, h: mapH });

  /* ---------- kartu info ---------- */
  const cardY = mapTop + mapH + (size === 'story' ? 56 : 36);
  const cardH = size === 'story' ? 430 : 250;
  roundRect(g, pad, cardY, w - pad * 2, cardH, 44);
  g.fillStyle = 'rgba(255,255,255,0.96)';
  g.fill();
  g.lineWidth = 3;
  g.strokeStyle = 'rgba(29,116,216,0.16)';
  g.stroke();

  // chip CAT
  const chipW = 210;
  const chipH = 68;
  roundRect(g, w / 2 - chipW / 2, cardY + 38, chipW, chipH, chipH / 2);
  g.fillStyle = info.color;
  g.fill();
  g.fillStyle = info.textColor;
  g.font = `700 40px ${FONT}`;
  g.fillText(`CAT ${seat.category}`, w / 2, cardY + 38 + chipH / 2 + 14);

  g.fillStyle = '#0d223f';
  g.font = `700 ${size === 'story' ? 58 : 48}px ${FONT}`;
  g.fillText(`Row ${seat.row_label} · No. ${seat.seat_number}`, w / 2, cardY + 184);
  g.font = `600 ${size === 'story' ? 36 : 30}px ${FONT}`;
  g.fillStyle = '#4a6282';
  g.fillText(`Gate ${seat.gate} · ${seat.nickname}`, w / 2, cardY + 240);

  if (size === 'story') {
    g.font = `700 40px ${FONT}`;
    g.fillStyle = '#0d223f';
    g.fillText('Sebelahku siapa?', w / 2, cardY + 332);
    g.font = `500 24px ${FONT}`;
    g.fillStyle = '#4a6282';
    g.fillText('Susunan seat hanya perkiraan, bukan posisi pasti.', w / 2, cardY + 378);
  }

  /* ---------- footer ---------- */
  g.font = `700 ${size === 'story' ? 28 : 24}px ${FONT}`;
  g.fillStyle = '#0d223f';
  const fy = h - (size === 'story' ? 140 : 78);
  g.fillText(`${EVENT.venue.toUpperCase()} · ${EVENT.dateLabel.toUpperCase()}`, w / 2, fy);
  g.font = `500 ${size === 'story' ? 22 : 19}px ${FONT}`;
  g.fillStyle = '#4a6282';
  g.fillText('Fan project tidak resmi · Seat Survey', w / 2, fy + 38);

  return await new Promise<Blob>((resolve, reject) =>
    c.toBlob((b) => (b ? resolve(b) : reject(new Error('CANVAS_EMPTY'))), 'image/png'),
  );
}

/** Peta 2D tampak atas: sama persis dengan CategorySeatMap di web */
function drawMap(
  g: CanvasRenderingContext2D,
  seat: PublicSeat,
  box: { x: number; y: number; w: number; h: number },
) {
  const layout = getCategory(seat.category, seat.gate);
  const grid = layout ? gridOf(layout) : null;
  const mine = grid?.seats.find((s) => s.row === seat.row_label && s.n === seat.seat_number);
  const info = getCatInfo(seat.category)!;

  const focus = grid
    ? grid.bbox
    : { x: 0, y: 0, width: PLAN_SIZE.width, height: PLAN_SIZE.height };
  const scale = Math.min(box.w / focus.width, box.h / focus.height);
  const ox = box.x + (box.w - focus.width * scale) / 2 - focus.x * scale;
  const oy = box.y + (box.h - focus.height * scale) / 2 - focus.y * scale;
  const X = (x: number) => ox + x * scale;
  const Y = (y: number) => oy + y * scale;

  roundRect(g, box.x, box.y, box.w, box.h, 36);
  g.save();
  g.clip();

  const mapBg = g.createLinearGradient(0, box.y, 0, box.y + box.h);
  mapBg.addColorStop(0, '#eff7fe');
  mapBg.addColorStop(1, '#ffffff');
  g.fillStyle = mapBg;
  g.fillRect(box.x, box.y, box.w, box.h);

  // CAT lain (redup) untuk konteks letak
  for (const z of PLAN_ZONES) {
    if (z.category === seat.category) continue;
    path(g, parsePlanPoints(z.points), X, Y);
    g.fillStyle = getCatInfo(z.category)!.color;
    g.globalAlpha = 0.16;
    g.fill();
  }
  g.globalAlpha = 1;

  // panggung (sama dengan web)
  path(g, parsePlanPoints(PLAN_STAGE), X, Y);
  g.fillStyle = '#1d74d8';
  g.globalAlpha = 0.9;
  g.fill();
  g.globalAlpha = 1;

  // zona CAT ini
  for (const z of PLAN_ZONES) {
    if (z.category !== seat.category) continue;
    path(g, parsePlanPoints(z.points), X, Y);
    g.fillStyle = info.color;
    g.globalAlpha = 0.14;
    g.fill();
    g.globalAlpha = 1;
    g.strokeStyle = info.color;
    g.lineWidth = 2.5;
    g.stroke();
  }

  // kursi CAT ini (dari gridOf)
  if (grid) {
    for (const s of grid.seats) {
      const sz = Math.max(3, s.size * scale);
      g.save();
      g.translate(X(s.x), Y(s.y));
      g.rotate((s.angle * Math.PI) / 180);
      roundRect(g, -sz / 2, -sz / 2, sz, sz, sz * 0.25);
      if (s === mine) {
        g.fillStyle = '#2563eb';
        g.fill();
        g.strokeStyle = '#0d223f';
        g.lineWidth = Math.max(1.5, sz * 0.18);
        g.stroke();
      } else {
        g.fillStyle = info.color;
        g.globalAlpha = 0.32;
        g.fill();
        g.globalAlpha = 1;
      }
      g.restore();
    }
  }

  // pin lokasi user
  if (mine) {
    const pinSize = Math.max(38, Math.min(64, (grid?.seat ?? 5) * scale * 2.6));
    drawPin(g, X(mine.x), Y(mine.y) - (grid?.seat ?? 5) * scale * 0.6, pinSize);
  }

  g.restore();
  roundRect(g, box.x, box.y, box.w, box.h, 36);
  g.strokeStyle = 'rgba(29,116,216,0.16)';
  g.lineWidth = 4;
  g.stroke();
}

function drawPin(g: CanvasRenderingContext2D, x: number, y: number, size: number) {
  const s = size / 40;
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  g.beginPath();
  g.moveTo(0, 0);
  g.bezierCurveTo(-14, -22, -18, -30, -18, -40);
  g.arc(0, -40, 18, Math.PI, 0);
  g.bezierCurveTo(18, -30, 14, -22, 0, 0);
  g.closePath();
  g.fillStyle = '#ffd23f';
  g.fill();
  g.lineWidth = 2.5;
  g.strokeStyle = '#2c1e00';
  g.stroke();
  g.beginPath();
  g.arc(0, -40, 6.5, 0, Math.PI * 2);
  g.fillStyle = '#2c1e00';
  g.fill();
  g.restore();
}

function path(g: CanvasRenderingContext2D, pts: [number, number][], X: (n: number) => number, Y: (n: number) => number) {
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y))));
  g.closePath();
}

function roundRect(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}

export const shareFileName = (seat: PublicSeat, size: ShareSize) =>
  `ayo-senyumlah-cat${seat.category}-row${seat.row_label}-${seat.seat_number}-${size === 'story' ? '1080x1920' : '1080x1080'}.png`;

/** Hanya untuk memastikan semua CAT punya konfigurasi saat render */
export const SHARE_CATS = CAT_CONFIG.map((c) => c.category);
