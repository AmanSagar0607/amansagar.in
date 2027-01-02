function indiaGate(ctx: CanvasRenderingContext2D, x: number, y: number, height: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(height / 60, height / 60);
  ctx.beginPath();
  ctx.moveTo(-22, 0);
  ctx.lineTo(-20, -42);
  ctx.lineTo(20, -42);
  ctx.lineTo(22, 0);
  ctx.lineTo(9, 0);
  ctx.lineTo(9, -23);
  ctx.arc(0, -23, 9, 0, Math.PI, true);
  ctx.lineTo(-9, 0);
  ctx.fill();
  ctx.fillRect(-23, -45, 46, 4);
  ctx.fillRect(-18, -51, 36, 6);
  ctx.fillRect(-12, -55, 24, 5);
  ctx.fillRect(-6, -58, 12, 4);
  ctx.fillRect(-25, -5, 16, 5);
  ctx.fillRect(9, -5, 16, 5);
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

function metro(ctx: CanvasRenderingContext2D, width: number, height: number, time: number, night: number) {
  const scale = height / 288;
  ctx.save();
  ctx.translate(0, height * 0.48);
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
  const t = (time % 72) / 13;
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
  const bridge = height * 0.48;
  const pillarSpacing = height * 0.48;

  // Rooftops sit behind the gate and the treetops beside the tracks.
  ctx.fillStyle = "#536476";
  ctx.globalAlpha = 0.26;
  for (let x = 0, i = 0; x < width; i++) {
    const block = 11 + (i * 37) % 33;
    const roof = height * (0.38 + Math.sin(i * 13) * 0.03 + Math.sin(i * 2) * 0.035);
    ctx.fillRect(x, roof, block, height * 0.3);
    ctx.fillRect(x + block / 4, roof - 4, block / 4, 5);
    x += block + 1;
  }
  ctx.globalAlpha = 0.46;
  ctx.fillStyle = "#625557";
  indiaGate(ctx, width * 0.355, bridge, height * 0.23);
  ctx.fillStyle = "#374c51";
  ctx.beginPath();
  ctx.moveTo(0, height * 0.7);
  for (let x = 0; x <= width + 12; x += 8) {
    const ridge = 0.5 + 0.024 * Math.sin(x / 51) + 0.013 * Math.cos(x / 13);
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
  metro(ctx, width, height, time, night);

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
