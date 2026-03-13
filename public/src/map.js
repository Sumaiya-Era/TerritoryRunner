export function drawRouteMap(canvas, runnerId, runnerName) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Set canvas size
  const dpr = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();
  canvas.width = rect.width * dpr;
  canvas.height = rect.height * dpr;
  ctx.scale(dpr, dpr);

  const width = rect.width;
  const height = rect.height;

  // Clear canvas
  ctx.clearRect(0, 0, width, height);

  // Draw map background (grid)
  drawGrid(ctx, width, height);

  // Generate and draw multiple running routes
  const routes = generateRoutes(runnerId, width, height);
  routes.forEach((route, index) => {
    drawRoute(ctx, route, index);
  });

  // Draw legend
  drawLegend(ctx, width, height, runnerName);
}

function drawGrid(ctx, width, height) {
  // Background
  ctx.fillStyle = '#f3f4f6';
  ctx.fillRect(0, 0, width, height);

  // Grid lines
  ctx.strokeStyle = '#e5e7eb';
  ctx.lineWidth = 1;

  const gridSize = 30;

  // Vertical lines
  for (let x = 0; x <= width; x += gridSize) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }

  // Horizontal lines
  for (let y = 0; y <= height; y += gridSize) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }

  // Add some street-like elements
  ctx.strokeStyle = '#d1d5db';
  ctx.lineWidth = 2;

  // Main roads
  ctx.beginPath();
  ctx.moveTo(0, height * 0.3);
  ctx.lineTo(width, height * 0.3);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(width * 0.4, 0);
  ctx.lineTo(width * 0.4, height);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(0, height * 0.7);
  ctx.lineTo(width, height * 0.7);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(width * 0.75, 0);
  ctx.lineTo(width * 0.75, height);
  ctx.stroke();
}

function generateRoutes(runnerId, width, height) {
  const routes = [];
  const seed = runnerId * 12345;

  // Generate 3-5 different running routes
  const numRoutes = 3 + (runnerId % 3);

  for (let routeIndex = 0; routeIndex < numRoutes; routeIndex++) {
    const route = [];
    const numPoints = 15 + ((seed + routeIndex) % 20);

    // Random start position
    let x = (width * 0.1) + ((seed + routeIndex * 100) % (width * 0.8));
    let y = (height * 0.1) + ((seed + routeIndex * 200) % (height * 0.8));

    route.push({ x, y });

    // Generate route points with random walk
    for (let i = 1; i < numPoints; i++) {
      const angle = ((seed + routeIndex * 50 + i * 30) % 360) * (Math.PI / 180);
      const distance = 15 + ((seed + i * 10) % 30);

      x += Math.cos(angle) * distance;
      y += Math.sin(angle) * distance;

      // Keep points within bounds
      x = Math.max(width * 0.05, Math.min(width * 0.95, x));
      y = Math.max(height * 0.05, Math.min(height * 0.95, y));

      route.push({ x, y });
    }

    routes.push(route);
  }

  return routes;
}

function drawRoute(ctx, route, routeIndex) {
  if (route.length < 2) return;

  const colors = [
    { stroke: '#10b981', fill: 'rgba(16, 185, 129, 0.1)' },
    { stroke: '#3b82f6', fill: 'rgba(59, 130, 246, 0.1)' },
    { stroke: '#f59e0b', fill: 'rgba(245, 158, 11, 0.1)' },
    { stroke: '#8b5cf6', fill: 'rgba(139, 92, 246, 0.1)' },
    { stroke: '#ec4899', fill: 'rgba(236, 72, 153, 0.1)' },
  ];

  const color = colors[routeIndex % colors.length];

  // Draw route line
  ctx.strokeStyle = color.stroke;
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Draw shadow
  ctx.shadowColor = 'rgba(0, 0, 0, 0.2)';
  ctx.shadowBlur = 4;
  ctx.shadowOffsetX = 2;
  ctx.shadowOffsetY = 2;

  ctx.beginPath();
  ctx.moveTo(route[0].x, route[0].y);

  for (let i = 1; i < route.length; i++) {
    ctx.lineTo(route[i].x, route[i].y);
  }

  ctx.stroke();

  // Reset shadow
  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 0;

  // Draw start point
  ctx.fillStyle = color.stroke;
  ctx.beginPath();
  ctx.arc(route[0].x, route[0].y, 5, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Draw end point
  const lastPoint = route[route.length - 1];
  ctx.fillStyle = color.stroke;
  ctx.beginPath();
  ctx.arc(lastPoint.x, lastPoint.y, 6, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Add checkered pattern to end point
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(lastPoint.x - 3, lastPoint.y - 3, 3, 3);
  ctx.fillRect(lastPoint.x, lastPoint.y, 3, 3);
}

function drawLegend(ctx, width, height, runnerName) {
  // Legend background
  ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
  roundRect(ctx, 10, 10, 120, 60, 8);
  ctx.fill();

  // Legend border
  ctx.strokeStyle = '#d1d5db';
  ctx.lineWidth = 1;
  ctx.stroke();

  // Legend text
  ctx.fillStyle = '#374151';
  ctx.font = '600 12px system-ui, -apple-system, sans-serif';
  ctx.fillText(`${runnerName}'s Routes`, 20, 28);

  // Start indicator
  ctx.fillStyle = '#10b981';
  ctx.beginPath();
  ctx.arc(20, 45, 4, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#6b7280';
  ctx.font = '400 11px system-ui, -apple-system, sans-serif';
  ctx.fillText('Start', 32, 49);

  // End indicator
  ctx.fillStyle = '#10b981';
  ctx.beginPath();
  ctx.arc(75, 45, 5, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(72, 42, 3, 3);
  ctx.fillRect(75, 45, 3, 3);

  ctx.fillStyle = '#6b7280';
  ctx.fillText('Finish', 87, 49);
}

function roundRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + width - radius, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
  ctx.lineTo(x + width, y + height - radius);
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  ctx.lineTo(x + radius, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}
