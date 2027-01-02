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

function metro(ctx: CanvasRenderingContext2D, width: number, height: number, time: number, night: number) {
  // A short crossing followed by a quiet interval. Time advances only in view.
  const t = (time % 72) / 13;
  if (t > 1) return;
  const scale = height / 288;
  const cars = width < 600 ? 4 : 6;
  const length = cars * 91;
  ctx.save();
  ctx.translate((width + length * scale) * t - length * scale, height * 0.48);
  ctx.scale(scale, scale);

  for (let i = 0; i < cars; i++) {
    ctx.fillStyle = "#384650";
    ctx.fillRect(4, -5, 82, 5);
    ctx.fillRect(9, -26, 24, 3);
    ctx.fillRect(58, -26, 24, 3);
    if (i > 0) ctx.fillRect(-2, -21, 4, 16);
    ctx.fillStyle = "#d4d7ce";
    ctx.beginPath();
    ctx.roundRect(0, -24, 90, 21, [i === 0 ? 9 : 2, i === cars - 1 ? 9 : 2, 3, 3]);
    ctx.fill();
    ctx.fillStyle = `rgba(104,118,132,${night})`;
    ctx.fill();
    ctx.fillStyle = "#b43230";
    ctx.fillRect(1, -9, 88, 3);
    for (let door = 12; door < 90; door += 28) {
      ctx.fillStyle = "#3d515c";
      ctx.fillRect(door, -21, 10, 17);
      if (door < 68) ctx.fillRect(door + 12, -20, 14, 8);
      ctx.fillStyle = "#92adba";
      ctx.fillRect(door + 1, -20, 8, 9);
      ctx.fillStyle = `rgba(255,215,142,${night})`;
      ctx.fillRect(door + 1, -20, 8, 9);
      if (door < 68) ctx.fillRect(door + 12, -20, 14, 8);
      ctx.fillStyle = "#404f55";
      ctx.fillRect(door + 5, -20, 1, 16);
    }
    if (i === 0 || i === cars - 1) {
      ctx.fillStyle = "#273946";
      ctx.fillRect(i === 0 ? 2 : 80, -19, 8, 10);
      ctx.fillStyle = i === 0 ? "#ff7054" : "#ffffcb";
      ctx.fillRect(i === 0 ? 1 : 85, -8, 4, 2);
    }
    ctx.translate(91, 0);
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
