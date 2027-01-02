import { crossingInterval, crossingSeconds } from "./metro-sound";

function indiaGate(ctx: CanvasRenderingContext2D, night: number) {
  ctx.fillStyle = "#976851";
  ctx.beginPath();
  ctx.moveTo(-25, 0);
  ctx.lineTo(-22, -53);
  ctx.lineTo(22, -53);
  ctx.lineTo(25, 0);
  ctx.lineTo(10, 0);
  ctx.lineTo(10, -26);
  ctx.arc(0, -26, 10, 0, Math.PI, true);
  ctx.lineTo(-10, 0);
  ctx.fill();
  ctx.fillStyle = "#d2aa7b";
  ctx.fillRect(-24, -54, 48, 7);
  ctx.fillRect(-19, -61, 38, 7);
  ctx.fillRect(-13, -64, 26, 3);
  ctx.fillRect(-6, -67, 12, 3);
  ctx.fillStyle = "#734c39";
  ctx.fillRect(-24, -54, 48, 1.8);
  ctx.fillRect(-20, -61, 40, 1.2);
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.scale(side, 1);
    ctx.fillStyle = "#c79769";
    ctx.fillRect(12, -46, 9, 42);
    ctx.fillRect(9, -6, 17, 6);
    ctx.fillStyle = "#805740";
    ctx.fillRect(11, -27, 12, 2);
    ctx.fillRect(15, -21, 3, 13);
    ctx.fillStyle = `rgba(255,194,99,${night * 0.9})`;
    ctx.fillRect(12, -42, 8, 16);
    ctx.fillRect(11, -23, 3, 19);
    ctx.restore();
  }
  ctx.strokeStyle = "#f2d0a0";
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.arc(0, -26, 11.5, Math.PI, 2 * Math.PI);
  ctx.stroke();
}

function qutubMinar(ctx: CanvasRenderingContext2D, night: number) {
  const stone = ctx.createLinearGradient(-10, 0, 10, 0);
  stone.addColorStop(0, "#f4b583");
  stone.addColorStop(0.48, "#ae6950");
  stone.addColorStop(1, "#643c39");
  ctx.fillStyle = stone;
  ctx.beginPath();
  ctx.moveTo(-11, 0);
  ctx.lineTo(-3.4, -103);
  ctx.lineTo(3.4, -103);
  ctx.lineTo(11, 0);
  ctx.fill();
  for (const level of [36, 60, 80, 94, 103]) {
    const radius = 13 - level * 0.074;
    ctx.fillStyle = "#74473c";
    ctx.fillRect(-radius, -level, radius * 2, 3);
    ctx.fillStyle = night > 0.5 ? "#ffbc69" : "#ebc09e";
    ctx.fillRect(-radius - 0.5, -level - 1, radius * 2 + 1, 1.6);
  }
  ctx.fillStyle = "#995947";
  ctx.fillRect(-2.5, -108, 5, 5);
}

function lotusTemple(ctx: CanvasRenderingContext2D, night: number) {
  // Overlapping marble shells fan out from the central bud.
  for (let layer = 0; layer < 4; layer++) {
    for (const direction of [-1, 1]) {
      ctx.save();
      ctx.scale(direction, 1);
      const x = 6 + layer * 21;
      const y = -53 + layer * 10;
      const stone = ctx.createLinearGradient(x - 23, 0, x + 8, 0);
      stone.addColorStop(0, "#817e82");
      stone.addColorStop(0.7, "#e6dbc7");
      stone.addColorStop(1, "#fff5de");
      ctx.fillStyle = stone;
      ctx.beginPath();
      ctx.moveTo(layer * 12 - 9, 0);
      ctx.quadraticCurveTo(layer * 9 - 11, y + 14, x, y);
      ctx.quadraticCurveTo(x - 4, y + 10, layer * 14 + 13, 0);
      ctx.fill();
      ctx.strokeStyle = `rgba(255,231,183,${0.38 + night * 0.55})`;
      ctx.lineWidth = 0.9;
      ctx.stroke();
      ctx.restore();
    }
  }
}

function skyline(ctx: CanvasRenderingContext2D, width: number, height: number, bridge: number, night: number) {
  ctx.save();
  for (let layer = 0; layer < 2; layer++) {
    ctx.globalAlpha = layer ? 0.35 : 0.19;
    for (let x = 0, i = 0; x < width; i++) {
      const block = 9 + (i * 37 + layer * 13) % 29;
      const rise = Math.sin(i * 5.72) + Math.sin(x / 74);
      const roofY = bridge - height * (0.09 + rise * 0.035 - layer * 0.052);
      ctx.fillStyle = layer ? "#4c515a" : "#6a6576";
      ctx.fillRect(x, roofY, block, height * 0.27);
      ctx.fillRect(x + 3, roofY - 3, block / 3, 4);
      if (night && i % 3) {
        ctx.fillStyle = `rgba(255,206,120,${night})`;
        for (let column = 3; column < block - 2; column += 6) {
          ctx.fillRect(x + column, roofY + 4 + (column % 4) * 2, 2.3, 1.5);
        }
      }
      x += block + 1;
    }
  }
  const scale = Math.min(height / 288, width / 540);
  function place(at: number, paint: typeof indiaGate) {
    ctx.save();
    ctx.translate(width * at, bridge + 1);
    ctx.scale(scale, scale);
    ctx.globalAlpha = 0.87 - 0.23 * night;
    paint(ctx, night);
    ctx.restore();
  }
  place(0.125, qutubMinar);
  place(0.485, indiaGate);
  place(0.845, lotusTemple);
  const haze = ctx.createLinearGradient(0, bridge - 65 * scale, 0, bridge);
  haze.addColorStop(0, "transparent");
  haze.addColorStop(1, night > 0.5 ? "#29334b8c" : "#ffe4bf8c");
  ctx.globalAlpha = 0.8;
  ctx.fillStyle = haze;
  ctx.fillRect(0, bridge - 65 * scale, width, 65 * scale);
  ctx.restore();
}

const carriage = 144;
const roof = -30;
const wire = -44;

function cab(ctx: CanvasRenderingContext2D, front: boolean, night: number) {
  ctx.save();
  if (!front) {
    ctx.translate(carriage, 0);
    ctx.scale(-1, 1);
  }
  // A shallow three-quarter view of the end car, with the gangway between the windscreens.
  const face = ctx.createLinearGradient(126, 0, 145, 0);
  face.addColorStop(0, "#78858b");
  face.addColorStop(0.5, "#e1e3df");
  face.addColorStop(1, "#98a4aa");
  ctx.fillStyle = face;
  ctx.beginPath();
  ctx.moveTo(120, roof);
  ctx.bezierCurveTo(138, roof - 1, 141, roof + 1, 143, -15);
  ctx.quadraticCurveTo(146, -4, 139, -4);
  ctx.lineTo(125, -4);
  ctx.quadraticCurveTo(121, -10, 120, roof);
  ctx.fill();
  ctx.fillStyle = `rgba(24,35,53,${night * 0.44})`;
  ctx.fill();
  ctx.fillStyle = "#162938";
  ctx.beginPath();
  ctx.moveTo(124, -25);
  ctx.lineTo(131, -26);
  ctx.lineTo(132, -8);
  ctx.lineTo(125, -8);
  ctx.closePath();
  ctx.moveTo(136, -26);
  ctx.quadraticCurveTo(141, -25, 142, -9);
  ctx.lineTo(137, -9);
  ctx.fill();
  ctx.fillStyle = "#557383";
  ctx.fillRect(125, -22, 5, 7);
  ctx.fillRect(137, -22, 2, 7);
  ctx.fillStyle = "#ffbb59";
  ctx.fillRect(125, -24.5, 5, 1.5);
  ctx.fillStyle = "#263440";
  ctx.fillRect(131, -6, 7, 4);
  ctx.fillStyle = front ? "#fff9c2" : "#ff4734";
  ctx.shadowColor = ctx.fillStyle;
  ctx.shadowBlur = 3 + 5 * night;
  for (const x of [128, 139.5]) {
    ctx.beginPath();
    ctx.arc(x, -10.5, 1.25, 0, 7);
    ctx.fill();
  }
  ctx.restore();
}

function metro(ctx: CanvasRenderingContext2D, width: number, height: number, time: number, night: number, bridge: number) {
  const scale = Math.min(height / 288, width / 500);
  ctx.save();
  ctx.translate(0, bridge);
  ctx.scale(scale, scale);
  const span = width / scale;
  ctx.strokeStyle = "rgba(46,58,73,.5)";
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.moveTo(0, wire);
  ctx.lineTo(span, wire);
  for (let x = 44; x < span; x += 217) {
    ctx.moveTo(x, 0);
    ctx.lineTo(x, wire - 8);
    ctx.lineTo(x + 11, wire);
    ctx.lineTo(x, wire);
  }
  ctx.stroke();

  // A short crossing followed by a quiet interval. Time advances only in view.
  const t = (time % crossingInterval) / crossingSeconds;
  if (t > 1) {
    ctx.restore();
    return;
  }
  const cars = width < 600 ? 4 : 6;
  const length = cars * carriage;
  ctx.translate((span + length) * t - length, 0);
  const steel = ctx.createLinearGradient(0, roof, 0, -4);
  steel.addColorStop(0, "#687983");
  steel.addColorStop(0.13, "#f3f3ed");
  steel.addColorStop(0.75, "#abb5b9");
  steel.addColorStop(1, "#697983");

  for (let i = 0; i < cars; i++) {
    const start = i === 0 ? 20 : 2;
    const end = i === cars - 1 ? carriage - 20 : carriage - 2;
    ctx.fillStyle = "#26343c";
    if (i > 0) ctx.fillRect(-3, -27, 6, 21);
    ctx.fillRect(21, -5, 102, 3);
    for (const axle of [20, 115]) {
      ctx.fillRect(axle - 5, -5, 16, 3);
      for (const x of [axle - 2, axle + 8]) {
        ctx.beginPath();
        ctx.arc(x, -2.4, 2.4, 0, 7);
        ctx.fill();
      }
    }
    ctx.fillStyle = "#63737a";
    ctx.fillRect(23, roof - 3, 32, 4);
    ctx.fillRect(89, roof - 3, 32, 4);
    if (i === 1 || i === cars - 2) {
      ctx.strokeStyle = "#384954";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(76, roof);
      ctx.lineTo(61, -38);
      ctx.lineTo(74, wire);
      ctx.moveTo(67, wire);
      ctx.lineTo(80, wire);
      ctx.stroke();
    }
    ctx.fillStyle = steel;
    ctx.fillRect(start, roof, end - start, 26);
    ctx.fillStyle = `rgba(25,42,63,${night * 0.53})`;
    ctx.fillRect(start, roof, end - start, 26);
    const pitch = (end - start - 23) / 3;
    for (let pair = 0; pair < 4; pair++) {
      const x = start + 6 + pair * pitch;
      ctx.fillStyle = "#65727a";
      ctx.fillRect(x, -26, 12, 21);
      ctx.fillStyle = "#c3ccce";
      ctx.fillRect(x + 0.7, -25, 10.6, 19);
      ctx.fillStyle = "#233e4d";
      ctx.fillRect(x + 1.5, -24, 9, 10);
      if (pair < 3) {
        ctx.beginPath();
        ctx.roundRect(x + 15, -24, pitch - 18, 10, 1.5);
        ctx.fill();
      }
      ctx.fillStyle = `rgba(255,211,131,${night * 0.92})`;
      ctx.fillRect(x + 1.5, -24, 9, 10);
      if (pair < 3) ctx.fillRect(x + 15, -24, pitch - 18, 10);
      ctx.fillStyle = "#556169";
      ctx.fillRect(x + 5.5, -25, 1, 20);
      if (pair < 3) ctx.fillRect(x + 6 + pitch / 2, -24, 1, 10);
    }
    ctx.fillStyle = "#bf2839";
    ctx.fillRect(start, -12, end - start, 3);
    if (i === 0 || i === cars - 1) cab(ctx, i === cars - 1, night);
    ctx.translate(carriage, 0);
  }
  ctx.restore();
}

export function drawDelhi(ctx: CanvasRenderingContext2D, width: number, height: number, time: number, night: number) {
  ctx.save();
  const bridge = height * 0.535;
  const pillarSpacing = height * 0.48;

  skyline(ctx, width, height, bridge, night);
  ctx.globalAlpha = 0.46;


  ctx.fillStyle = "#374c51";
  ctx.beginPath();
  ctx.moveTo(0, height * 0.7);
  for (let x = 0; x <= width + 12; x += 8) {
    const ridge = 0.565 + 0.024 * Math.sin(x / 51) + 0.013 * Math.cos(x / 13);
    const y = height * ridge + 2 * Math.sin(x * 1.72);
    ctx.quadraticCurveTo(x - 4, y - 6, x, y);
  }
  ctx.lineTo(width, height * 0.7);
  ctx.fill();

  ctx.globalAlpha = 0.68;
  ctx.fillStyle = "#414956";
  ctx.fillRect(0, bridge, width, height * 0.025);
  for (let x = pillarSpacing * 0.32; x < width; x += pillarSpacing) {
    ctx.fillRect(x - 4, bridge, 8, height * 0.18);
    ctx.fillRect(x - 12, bridge + height * 0.022, 24, 4);
  }
  ctx.globalAlpha = 0.9;
  metro(ctx, width, height, time, night, bridge);

  ctx.globalAlpha = 0.62 * (1 - night);
  ctx.strokeStyle = "#263c47";
  ctx.lineWidth = 1.25;
  const flock = width - (time * 19 + width * 0.32) % (width + 100);
  for (let i = 0; i < 4; i++) {
    const x = flock + i * 20;
    const y = height * 0.22 + Math.sin(i * 2 + time * 0.8) * 10;
    const tip = 3 * Math.cos(time * 4 + i);
    ctx.beginPath();
    ctx.moveTo(x - 6, y + tip);
    ctx.quadraticCurveTo(x - 2, y - 2, x, y + 1);
    ctx.quadraticCurveTo(x + 2, y - 2, x + 6, y + tip);
    ctx.stroke();
  }
  ctx.restore();
}
