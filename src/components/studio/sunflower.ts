export function drawSunflower(context: CanvasRenderingContext2D, radius: number) {
  for (let index = 0; index < 20; index++) {
    context.save();
    context.rotate(index * Math.PI / 10);
    context.fillStyle = index % 2 ? "#f3ae27" : "#ffd45b";
    context.beginPath();
    context.moveTo(0, -radius * 0.35);
    context.quadraticCurveTo(-radius * 0.25, -radius * 0.76, 0, -radius);
    context.quadraticCurveTo(radius * 0.22, -radius * 0.82, 0, -radius * 0.35);
    context.fill();
    context.restore();
  }
  context.fillStyle = "#53301b";
  context.beginPath();
  context.arc(0, 0, radius * 0.43, 0, Math.PI * 2);
  context.fill();
  for (let index = 0; index < 45; index++) {
    const distance = Math.sqrt(index / 45) * radius * 0.39;
    const angle = index * 2.39996;
    context.fillStyle = index % 3 ? "#855024" : "#af752e";
    context.fillRect(Math.cos(angle) * distance, Math.sin(angle) * distance, radius * 0.06, radius * 0.06);
  }
}
