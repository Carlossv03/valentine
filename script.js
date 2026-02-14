// ========================================
// CREATIVE CODING - VALENTINE'S CARD
// VERSIÓN FINAL: PC & MÓVIL CORREGIDO
// ========================================

const canvas = document.getElementById("treeCanvas");
const ctx = canvas.getContext("2d");

// === VARIABLES GLOBALES ===
let dpr = window.devicePixelRatio || 1;
let trunkHeight = 0;
let maxTrunkHeight = 250; 
let rosePoints = [];
let currentRoseIndex = 0;
let animationPhase = 'trunk';

// Variables de interacción
let yesScale = 1; 
let noClickCount = 0;
const phrases = [
  "¿Segura?",
  "¡Mira que te amo!",
  "¡Piénsalo bien!",
  "¡Me romperás el corazón! 💔",
  "¡Mira que lloro! 😭",
  "¡No seas así! 🥺",
  "¡Di que sí por favor! ❤️",
  "¡Soy tu mejor opción! 😎",
  "¡Te haré taquitos! 🌮",
  "¡Te amo demasiado! 😍"
];

// Off-screen canvas para las rosas (Cache)
let roseImageCache = null;
const ROSE_SIZE = 70; 

// ========================================
// 1. CONFIGURACIÓN DEL CANVAS
// ========================================

function setupCanvas() {
  const screenWidth = Math.min(window.innerWidth - 30, 500); 
  const screenHeight = 600;

  canvas.width = screenWidth * dpr;
  canvas.height = screenHeight * dpr;
  canvas.style.width = screenWidth + 'px';
  canvas.style.height = screenHeight + 'px';
  
  ctx.scale(dpr, dpr);
  
  return { width: screenWidth, height: screenHeight };
}

// ========================================
// 2. GENERACIÓN DE ROSA (Gráficos)
// ========================================

// ========================================
// 2. GENERACIÓN DE ROSA BLANCA REALISTA
// ========================================

function createRoseImage() {
  // Configuración del canvas invisible
  const offscreenCanvas = document.createElement('canvas');
  // Hacemos el canvas un poco más grande que el tamaño base para que quepan los pétalos externos
  const canvasSize = ROSE_SIZE * 1.2; 
  offscreenCanvas.width = canvasSize;
  offscreenCanvas.height = canvasSize;
  const ctx = offscreenCanvas.getContext('2d');
  
  const cx = canvasSize / 2;
  const cy = canvasSize / 2;
  
  // Función auxiliar para dibujar una capa de pétalos
  // radius: qué tan lejos del centro están
  // count: cuántos pétalos en esta capa
  // color: color de relleno
  // angleOffset: rotación inicial para intercalar capas
  // scaleY: aplasta el círculo para hacer un óvalo
  function drawPetalLayer(radius, count, color, angleOffset, scaleY) {
    ctx.fillStyle = color;
    // Un borde gris muy claro ayuda a definir los pétalos blancos
    ctx.strokeStyle = "rgba(200, 200, 200, 0.3)"; 
    ctx.lineWidth = 1;

    for (let i = 0; i < count; i++) {
      ctx.save();
      ctx.translate(cx, cy);
      // Rotar cada pétalo alrededor del centro
      const angle = (i * (Math.PI * 2) / count) + angleOffset;
      ctx.rotate(angle);
      
      ctx.beginPath();
      // Escalar para crear forma ovalada
      ctx.scale(1, scaleY); 
      // Dibujar el pétalo desplazado del centro
      ctx.arc(0, radius * 0.6, radius * 0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }

  // --- DIBUJO DE LAS CAPAS DE LA ROSA ---
  
  // Capa 1: Pétalos exteriores grandes (Blanco puro)
  drawPetalLayer(ROSE_SIZE * 0.5, 7, "#FFFFFF", 0, 0.8);
  
  // Capa 2: Pétalos medios (Blanco hueso/crema muy claro)
  // Se rotan un poco para que no queden alineados con los de abajo
  drawPetalLayer(ROSE_SIZE * 0.35, 6, "#F8F8FF", Math.PI/7, 0.85);

  // Capa 3: Pétalos interiores (Un tono crema más cálido para el centro)
  drawPetalLayer(ROSE_SIZE * 0.2, 5, "#FFFDD0", Math.PI/5, 0.9);

  // Capa 4: El capullo central (Más cerrado y oscuro)
  ctx.save();
  ctx.translate(cx, cy);
  ctx.beginPath();
  ctx.fillStyle = "#F0EAD6"; // Crema oscuro
  ctx.arc(0, 0, ROSE_SIZE * 0.15, 0, Math.PI * 2);
  ctx.fill();
  
  // Un pequeño remolino en el centro para simular el capullo cerrado
  ctx.beginPath();
  ctx.strokeStyle = "#E6D7BD";
  ctx.lineWidth = 2;
  ctx.arc(0, 0, ROSE_SIZE * 0.08, 0, Math.PI * 1.5);
  ctx.stroke();
  ctx.restore();

  return offscreenCanvas;
}
// ========================================
// 3. LÓGICA DEL ÁRBOL
// ========================================

function generateHeartPoints(canvasDims) {
  const points = [];
  const centerX = canvasDims.width / 2;
  const canvasHeight = canvasDims.height;
  const trunkTop = canvasHeight - maxTrunkHeight;
  const centerY = trunkTop - 80; 
  const scale = 11; 
  
  for (let i = 0; i < 350; i++) {
    const t = Math.random() * Math.PI * 2;
    const r = Math.sqrt(Math.random());
    const xParams = 16 * Math.pow(Math.sin(t), 3);
    const yParams = -(13 * Math.cos(t) - 5 * Math.cos(2*t) - 2 * Math.cos(3*t) - Math.cos(4*t));
    
    const x = centerX + (xParams * scale * r) + (Math.random()-0.5)*10;
    const y = centerY + (yParams * scale * r) + (Math.random()-0.5)*10;

    points.push({
      x: x, y: y,
      size: 0, targetSize: 0.5 + Math.random() * 0.5,
      rotation: Math.random() * Math.PI * 2, alpha: 0
    });
  }
  return points.sort((a, b) => a.y - b.y);
}

function drawTrunk(canvasDims) {
  const trunkX = canvasDims.width / 2;
  const trunkBottom = canvasDims.height;
  const trunkWidth = 30;

  const gradient = ctx.createLinearGradient(trunkX - 15, 0, trunkX + 15, 0);
  gradient.addColorStop(0, '#4E342E');
  gradient.addColorStop(1, '#3E2723');

  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.moveTo(trunkX - trunkWidth/2, trunkBottom);
  ctx.quadraticCurveTo(trunkX - trunkWidth/3, trunkBottom - trunkHeight/2, trunkX, trunkBottom - trunkHeight);
  ctx.quadraticCurveTo(trunkX + trunkWidth/3, trunkBottom - trunkHeight/2, trunkX + trunkWidth/2, trunkBottom);
  ctx.fill();
}

let dims = setupCanvas();

function animateTree() {
  ctx.clearRect(0, 0, dims.width, dims.height);
  
  if (animationPhase === 'trunk') {
    drawTrunk(dims);
    if (trunkHeight < maxTrunkHeight) {
      trunkHeight += 3;
    } else {
      animationPhase = 'roses';
    }
  } 
  else if (animationPhase === 'roses') {
    drawTrunk(dims);
    for (let i = 0; i <= currentRoseIndex && i < rosePoints.length; i++) {
      const rose = rosePoints[i];
      if (rose.size < rose.targetSize) rose.size += 0.05;
      if (rose.alpha < 1) rose.alpha += 0.05;
      
      ctx.save();
      ctx.globalAlpha = rose.alpha;
      ctx.translate(rose.x, rose.y);
      ctx.rotate(rose.rotation);
      const s = ROSE_SIZE * rose.size;
      ctx.drawImage(roseImageCache, -s/2, -s/2, s, s);
      ctx.restore();
    }
    if (currentRoseIndex < rosePoints.length) currentRoseIndex += 3;
  }
  requestAnimationFrame(animateTree);
}

roseImageCache = createRoseImage();
rosePoints = generateHeartPoints(dims);
animateTree();

window.addEventListener('resize', () => {
  dims = setupCanvas();
  rosePoints = generateHeartPoints(dims);
  currentRoseIndex = rosePoints.length;
  trunkHeight = maxTrunkHeight;
});

// ========================================
// 4. CRONÓMETRO
// ========================================

const startDate = new Date('2025-10-01T00:00:00'); 

function updateTimer() {
  const now = new Date();
  const diff = now - startDate;
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);

  const timeDisplay = document.getElementById("timeDisplay");
  if (timeDisplay) {
    timeDisplay.innerHTML = `${days} días, ${hours}h ${minutes}m ${seconds}s`;
  }
}
setInterval(updateTimer, 1000);
updateTimer(); 

// ========================================
// 5. LLUVIA DE CORAZONES (SOLUCIÓN DEFINITIVA)
// ========================================

function createHeartRain() {
  const heart = document.createElement('div');
  heart.classList.add('rain-heart');
  
  // 1. Aleatorio: Rojo o Blanco
  const isRed = Math.random() > 0.5;
  heart.innerText = isRed ? '❤️' : '🤍';
  heart.setAttribute('data-type', isRed ? 'red' : 'white');
  
  // 2. Posición (evitando desbordamiento horizontal)
  // Usamos 95vw para que no toque el borde derecho
  heart.style.left = Math.random() * 95 + "vw"; 
  heart.style.top = "-60px"; // Empieza fuera de la pantalla arriba
  
  // 3. Estilos dinámicos
  heart.style.fontSize = (Math.random() * 1.5 + 1.5) + "rem"; // Tamaño visible
  heart.style.zIndex = "10000"; // ¡IMPORTANTE! Encima de todo
  
  // 4. Animación
  const duration = Math.random() * 2 + 3; // Entre 3s y 5s
  heart.style.animationDuration = duration + "s";
  
  document.body.appendChild(heart);

  // Limpieza
  setTimeout(() => {
    heart.remove();
  }, duration * 1000);
}

// Iniciar lluvia constante
setInterval(createHeartRain, 200); 


// ========================================
// 6. BOTÓN "NO" (LÓGICA ANTI-ESCAPE PC)
// ========================================

const btnNo = document.getElementById('btnNo');
const btnYes = document.getElementById('btnYes');
const funnyMessage = document.getElementById('funnyMessage');
const celebrationOverlay = document.getElementById('celebrationOverlay');

function moveNoButton() {
  // 1. Obtener dimensiones de la ventana
  const winWidth = window.innerWidth;
  const winHeight = window.innerHeight;
  
  // 2. Obtener dimensiones del botón
  // Usamos getBoundingClientRect para precisión
  const rect = btnNo.getBoundingClientRect();
  const btnWidth = rect.width;
  const btnHeight = rect.height;

  // 3. Margen de seguridad (50px) para que no quede pegado al borde
  const margin = 50;

  // 4. Calcular el área máxima segura
  // Restamos el tamaño del botón y el margen al tamaño de la pantalla
  const maxX = winWidth - btnWidth - margin;
  const maxY = winHeight - btnHeight - margin;

  // 5. Generar posición aleatoria segura
  // Math.max(margin, ...) asegura que no se salga por la izquierda/arriba
  const randomX = Math.max(margin, Math.random() * maxX);
  const randomY = Math.max(margin, Math.random() * maxY);

  // 6. Aplicar nueva posición
  btnNo.style.position = 'fixed'; 
  btnNo.style.left = randomX + 'px';
  btnNo.style.top = randomY + 'px';
  btnNo.style.zIndex = "10001"; // Aseguramos que esté por encima de la lluvia
  
  // 7. Feedback visual (Mensajes y crecimiento)
  funnyMessage.innerText = phrases[noClickCount % phrases.length];
  noClickCount++;

  yesScale += 0.2; 
  btnYes.style.transform = `scale(${yesScale})`;
}

// Evento para PC (MouseOver es más rápido y difícil de atrapar)
btnNo.addEventListener('mouseover', moveNoButton);

// Evento para Móvil (TouchStart evita el zoom)
btnNo.addEventListener('touchstart', (e) => {
  e.preventDefault(); 
  moveNoButton();
});

// Click por si acaso (fallback)
btnNo.addEventListener('click', moveNoButton);


// ========================================
// 7. CELEBRACIÓN (BOTÓN SÍ)
// ========================================

btnYes.addEventListener('click', () => {
  celebrationOverlay.classList.add('active');
  // Lluvia torrencial de alegría
  setInterval(createHeartRain, 50);
});

// Cerrar overlay al hacer click afuera
if(celebrationOverlay) {
  celebrationOverlay.addEventListener('click', (e) => {
    if (e.target === celebrationOverlay) {
      celebrationOverlay.classList.remove('active');
    }
  });
}