export function drawSunflower(ctx: CanvasRenderingContext2D, radius: number) {
  ctx.save();
  ctx.scale(radius / 50, radius / 50);
  for (let ring = 0; ring < 2; ring++) {
    for (let i = 0; i < 23; i++) {
      ctx.save();
      ctx.rotate((i + ring * 0.48) * 2 * Math.PI / 23 + Math.sin(i * 17) * 0.045);
      const length = 46 - ring * 4 + 3 * Math.sin(i * 7 + ring);
      const curl = 3 * Math.cos(i * 11);
      const color = ctx.createLinearGradient(0, -16, 3, -length);
      color.addColorStop(0, "#97410b");
      color.addColorStop(0.46, ring ? "#ffb00d" : "#df7707");
      color.addColorStop(1, ring ? "#fff08a" : "#ffcc35");
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(0, -14);
      ctx.bezierCurveTo(-6, -25, -8, -37, curl, -length);
      ctx.bezierCurveTo(7 + curl, -35, 5, -23, 0, -14);
      ctx.fill();
      ctx.fillStyle = "#93410036";
      ctx.beginPath();
      ctx.moveTo(-1, -19);
      ctx.lineTo(curl, -length + 3);
      ctx.lineTo(1, -19);
      ctx.fill();
      ctx.restore();
    }
  }
  const disk = ctx.createRadialGradient(-3, -4, 1, 0, 0, 21);
  disk.addColorStop(0, "#392312");
  disk.addColorStop(0.68, "#28180f");
  disk.addColorStop(1, "#985013");
  ctx.fillStyle = disk;
  ctx.beginPath();
  ctx.arc(0, 0, 21, 0, 7);
  ctx.fill();
  for (let i = 0; i < 360; i++) {
    const r = Math.sqrt(i) * 1.08;
    const angle = i * 2.399963;
    ctx.fillStyle = r > 18 ? "#ffc24f" : i % 3 ? "#a4673188" : "#df974e88";
    ctx.beginPath();
    ctx.arc(Math.cos(angle) * r, Math.sin(angle) * r, r > 18 ? 0.81 : 0.58, 0, 7);
    ctx.fill();
  }
  ctx.restore();
}

// A nodding head shows a foreshortened disk with the green calyx above it.
export function flowerHead(ctx: CanvasRenderingContext2D, image: HTMLCanvasElement, diameter: number, turn: number, nod: number) {
  ctx.save();
  ctx.scale(diameter, diameter);
  if (nod > 0) {
    ctx.fillStyle = "#445c29";
    ctx.beginPath();
    ctx.ellipse(0, -0.12 * nod, 0.32, 0.21 * nod, 0, 0, 7);
    ctx.fill();
  }
  ctx.scale(1, Math.cos(nod * 1.13));
  ctx.rotate(turn);
  ctx.drawImage(image, -0.5, -0.5, 1, 1);
  ctx.restore();
}

// The petiole starts at the origin and the tip points upward.
export function drawLeaf(ctx: CanvasRenderingContext2D, base: string, tip: string) {
  const fill = ctx.createLinearGradient(-9, 0, 7, -15);
  fill.addColorStop(0, "#142b16");
  fill.addColorStop(0.5, base);
  fill.addColorStop(1, tip);
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(-12, 1, -9, -12, 2, -19);
  ctx.bezierCurveTo(2, -15, 13, -7, 0, 0);
  ctx.fill();
  ctx.strokeStyle = "#dfec8759";
  ctx.lineWidth = 0.42;
  ctx.beginPath();
  ctx.moveTo(0, 1);
  ctx.quadraticCurveTo(-2, -8, 2, -18);
  for (let i = 1; i <= 4; i++) {
    for (const side of [-1, 1]) {
      ctx.moveTo(-0.6, -i * 3);
      ctx.quadraticCurveTo(3 * side, -i * 3 - 1, (7 - i) * side, -i * 3 - 3);
    }
  }
  ctx.stroke();
}
