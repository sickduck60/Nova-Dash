export function drawPlayerShip(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale = 1,
  rotation = 0,
  alpha = 1
): void {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.scale(scale, scale);
  ctx.translate(-44, -48);

  ctx.fillStyle = 'rgba(14,165,233,0.25)';
  ctx.beginPath();
  ctx.arc(44, 52, 36, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#38bdf8';
  ctx.beginPath();
  ctx.moveTo(44, 4);
  ctx.lineTo(80, 84);
  ctx.lineTo(44, 68);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#7dd3fc';
  ctx.beginPath();
  ctx.moveTo(44, 4);
  ctx.lineTo(8, 84);
  ctx.lineTo(44, 68);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(44, 20);
  ctx.lineTo(58, 60);
  ctx.lineTo(30, 60);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#facc15';
  ctx.beginPath();
  ctx.arc(44, 74, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawShieldAura(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale = 1,
  alpha = 0.3
): void {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = 'rgba(56,189,248,0.14)';
  ctx.beginPath();
  ctx.arc(0, 0, 56, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(56,189,248,0.9)';
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.restore();
}

export function drawLaserBolt(ctx: CanvasRenderingContext2D, x: number, y: number): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = 'rgba(56,189,248,0.45)';
  ctx.beginPath();
  ctx.roundRect(-8, -24, 16, 48, 8);
  ctx.fill();
  ctx.fillStyle = '#e0f2fe';
  ctx.beginPath();
  ctx.roundRect(-4, -20, 8, 40, 4);
  ctx.fill();
  ctx.restore();
}

export function drawEnemyDrone(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  flash = false
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = flash ? 'rgba(255,255,255,0.4)' : 'rgba(244,63,94,0.25)';
  ctx.beginPath();
  ctx.arc(0, 0, 32, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = flash ? '#ffffff' : '#f43f5e';
  ctx.beginPath();
  ctx.moveTo(0, 30);
  ctx.lineTo(30, -10);
  ctx.lineTo(0, -30);
  ctx.lineTo(-30, -10);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = flash ? '#ffffff' : '#fda4af';
  ctx.beginPath();
  ctx.arc(0, -6, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawEnemyCharger(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  flash = false
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = flash ? 'rgba(255,255,255,0.4)' : 'rgba(245,158,11,0.28)';
  ctx.beginPath();
  ctx.arc(0, 0, 30, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = flash ? '#ffffff' : '#f59e0b';
  ctx.beginPath();
  ctx.moveTo(0, 34);
  ctx.lineTo(26, -26);
  ctx.lineTo(0, -14);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = flash ? '#ffffff' : '#fbbf24';
  ctx.beginPath();
  ctx.moveTo(0, 34);
  ctx.lineTo(-26, -26);
  ctx.lineTo(0, -14);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(0, -2, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawEnemySpinner(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  rotation: number,
  flash = false
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.fillStyle = flash ? 'rgba(255,255,255,0.4)' : 'rgba(168,85,247,0.25)';
  ctx.beginPath();
  ctx.arc(0, 0, 44, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = flash ? '#ffffff' : '#c026d3';
  ctx.beginPath();
  ctx.roundRect(-32, -32, 64, 64, 16);
  ctx.fill();
  ctx.strokeStyle = flash ? '#ffffff' : '#f0abfc';
  ctx.lineWidth = 6;
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(0, 0, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawEnemyGunner(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  flash = false,
  charging = false
): void {
  ctx.save();
  ctx.translate(x, y);

  ctx.fillStyle = flash ? 'rgba(255,255,255,0.4)' : 'rgba(16,185,129,0.24)';
  ctx.beginPath();
  ctx.arc(0, 0, 38, 0, Math.PI * 2);
  ctx.fill();

  // Twin side wings & cannon pods
  ctx.fillStyle = flash ? '#ffffff' : '#059669';
  ctx.beginPath();
  ctx.moveTo(-34, -8);
  ctx.lineTo(-14, -28);
  ctx.lineTo(14, -28);
  ctx.lineTo(34, -8);
  ctx.lineTo(26, 22);
  ctx.lineTo(12, 14);
  ctx.lineTo(0, 30);
  ctx.lineTo(-12, 14);
  ctx.lineTo(-26, 22);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = flash ? '#ffffff' : '#6ee7b7';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Twin cannon tips
  ctx.fillStyle = charging ? '#fde047' : '#f43f5e';
  ctx.beginPath();
  ctx.arc(-20, 22, charging ? 6.5 : 4.5, 0, Math.PI * 2);
  ctx.arc(20, 22, charging ? 6.5 : 4.5, 0, Math.PI * 2);
  ctx.fill();

  // Cockpit core
  ctx.fillStyle = charging ? '#f87171' : '#ffffff';
  ctx.beginPath();
  ctx.arc(0, -2, 9, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

export function drawEnemyBoss(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  flash = false
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = flash ? 'rgba(255,255,255,0.4)' : 'rgba(239,68,68,0.25)';
  ctx.beginPath();
  ctx.arc(0, 0, 80, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = flash ? '#ffffff' : '#991b1b';
  ctx.beginPath();
  ctx.arc(0, 0, 60, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = flash ? '#ffffff' : '#f87171';
  ctx.lineWidth = 8;
  ctx.stroke();

  ctx.fillStyle = '#facc15';
  ctx.beginPath();
  ctx.moveTo(0, 48);
  ctx.lineTo(28, -12);
  ctx.lineTo(-28, -12);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(0, -12, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawEnemyOrb(ctx: CanvasRenderingContext2D, x: number, y: number): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = 'rgba(244,63,94,0.35)';
  ctx.beginPath();
  ctx.arc(0, 0, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fda4af';
  ctx.beginPath();
  ctx.arc(0, 0, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawCoinSprite(ctx: CanvasRenderingContext2D, x: number, y: number): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = 'rgba(250,204,21,0.3)';
  ctx.beginPath();
  ctx.arc(0, 0, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#facc15';
  ctx.beginPath();
  ctx.arc(0, 0, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#fef08a';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.fillStyle = '#ca8a04';
  ctx.fillRect(-2, -10, 4, 20);
  ctx.restore();
}
