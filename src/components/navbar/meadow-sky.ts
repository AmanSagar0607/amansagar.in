type Point = { x: number; y: number };

function paintCloud() {
  const image = document.createElement("canvas");
  image.width = 400;
  image.height = 110;
  const ctx = image.getContext("2d")!;
  for (let i = 0; i < 42; i++) {
    const x = 40 + (i * 79) % 320;
    const r = 16 + (i * 17) % 14 + Math.sin((x - 40) / 320 * Math.PI) * 17;
    const y = 84 - r * 0.65 + Math.sin(i * 4) * 8;
    const mist = ctx.createRadialGradient(x, y, 0, x, y, r);
    mist.addColorStop(0, "#fffef9dd");
    mist.addColorStop(0.65, "#fffaf080");
    mist.addColorStop(1, "#ffffff00");
    ctx.fillStyle = mist;
    ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
  return image;
}

export function createSky() {
  const cloud = paintCloud();
  let shootingStar = -Infinity;

  function draw(ctx: CanvasRenderingContext2D, width: number, height: number, time: number, night: number) {
    const sky = ctx.createLinearGradient(0, 0, 0, height * 0.7);
    sky.addColorStop(0, "#91c2e4");
    sky.addColorStop(0.65, "#fbe5bd");
    sky.addColorStop(1, "#9ba765");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, height);

    ctx.save();
    ctx.globalAlpha = night;
    const dusk = ctx.createLinearGradient(0, 0, 0, height * 0.7);
    dusk.addColorStop(0, "#0b1122");
    dusk.addColorStop(0.62, "#273655");
    dusk.addColorStop(0.86, "#614857");
    dusk.addColorStop(1, "#172c2a");
    ctx.fillStyle = dusk;
    ctx.fillRect(0, 0, width, height);
    for (let i = 1; i < width / 17; i++) {
      ctx.globalAlpha = night * (0.52 + 0.3 * Math.sin(i + time));
      ctx.fillStyle = "#fffbe0";
      const radius = 0.65 + (i % 5) * 0.24;
      ctx.fillRect((i * 1307.3) % width, height * (0.06 + (i * 0.1317) % 0.32), radius, radius);
    }
    // The crescent is drawn as a closed path to preserve the sky in its shadow.
    ctx.globalAlpha = night;
    ctx.save();
    ctx.translate(width * 0.78, height * 0.23);
    const moon = height * 0.053;
    ctx.fillStyle = "#fff7d3";
    ctx.shadowColor = "#ffdfaa";
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.arc(0, 0, moon, -1.28, 0.8, true);
    ctx.bezierCurveTo(-moon * 0.52, moon, -moon, -moon * 0.46, moon * Math.cos(-1.28), moon * Math.sin(-1.28));
    ctx.fill();
    ctx.restore();

    const age = time - shootingStar;
    if (age < 1) {
      const x = width * (0.68 - age * 0.4);
      const y = height * (0.14 + age * 0.24);
      const trail = ctx.createLinearGradient(x, y, x + width * 0.12, y - height * 0.072);
      trail.addColorStop(0, "white");
      trail.addColorStop(1, "transparent");
      ctx.globalAlpha = night * Math.sin(age * Math.PI);
      ctx.strokeStyle = trail;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + width * 0.12, y - height * 0.072);
      ctx.stroke();
    }

    ctx.globalAlpha = 1 - night;
    const sun = ctx.createRadialGradient(width * 0.24, height * 0.28, 0, width * 0.24, height * 0.28, height * 0.38);
    sun.addColorStop(0, "#fffce5");
    sun.addColorStop(0.14, "#fffbd6");
    sun.addColorStop(0.17, "#ffeab78c");
    sun.addColorStop(1, "#ffeabc00");
    ctx.fillStyle = sun;
    ctx.fillRect(0, 0, width, height);
    ctx.globalAlpha = (1 - night) * 0.65;
    const clouds = Math.ceil((width + 400) / 370);
    for (let i = 0; i < clouds; i++) {
      const size = height * (0.7 + (i % 3) * 0.31);
      const x = (i * (width + 400) / clouds + time * 4 + 102) % (width + 400) - 400;
      ctx.drawImage(cloud, x, height * (0.045 + (i % 3) * 0.045), size, size * 0.27);
    }
    ctx.restore();
  }
  function shoot(time: number) { shootingStar = time; }
  return { draw, shoot };
}

export function fireflies(ctx: CanvasRenderingContext2D, width: number, height: number, time: number, pointer?: Point) {
  for (let i = 1; i <= Math.min(18, width / 70); i++) {
    const x = width * ((i * 0.618) % 1) + 21 * Math.sin(time * 0.55 + i);
    const y = height * (0.38 + (i * 0.173) % 0.48) + 13 * Math.sin(time + i * 3);
    const near = pointer && Math.hypot(pointer.x - x, pointer.y - y) < 65;
    const light = near ? 1 : (0.48 + 0.45 * Math.cos(time * 1.6 + i * 7));
    const radius = 5 + light * 10;
    const glow = ctx.createRadialGradient(x, y, 0, x, y, radius);
    glow.addColorStop(0, "#fffbc3");
    glow.addColorStop(0.11, "#edfe92");
    glow.addColorStop(0.2, "#d1f86c75");
    glow.addColorStop(1, "#a9ea5800");
    ctx.save();
    ctx.globalAlpha *= light;
    ctx.fillStyle = glow;
    ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
    ctx.restore();
  }
}
