// Global State
let targetFPS = 60;
let isMotionBlurEnabled = false;
let isPlaying = true;

// DOM Elements
const canvas = document.getElementById('visualizerCanvas');
const ctx = canvas.getContext('2d');
const fpsDisplay = document.getElementById('fps-display');
const realFpsDisplay = document.getElementById('real-fps');
const fpsButtons = document.querySelectorAll('.fps-btn:not(#play-pause-btn):not(#step-back-btn):not(#step-forward-btn)');
const motionBlurToggle = document.getElementById('motion-blur-toggle');
const playPauseBtn = document.getElementById('play-pause-btn');
const stepBackBtn = document.getElementById('step-back-btn');
const stepForwardBtn = document.getElementById('step-forward-btn');

// Dimensions
const width = canvas.width;
const height = canvas.height;

// Visualizer Object
const ball = {
  radius: 20,
  x: 40,
  y: height / 2,
  speed: 400, // pixels per second
  direction: 1
};

// Animation variables
let lastTime = performance.now();
let lastFrameTime = performance.now();
let frameCount = 0;
let lastFpsUpdateTime = performance.now();

// Calculate interval for rendering
function getInterval() {
  return 1000 / targetFPS;
}

function updateState(dt) {
  // Update animation clock only when state updates to sync with FPS
  ball.animationClock = (ball.animationClock || 0) + Math.abs(dt);

  // Keep the horse strictly in the center
  ball.x = width / 2;
  ball.y = height / 2;
}

function drawGrid() {
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
  ctx.lineWidth = 1;
  for (let x = 0; x <= width; x += 40) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }
  for (let y = 0; y <= height; y += 40) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }
}

function render() {
  // Clear or apply motion blur
  if (isMotionBlurEnabled) {
    // Fill with slight transparency to leave a trail
    ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
    ctx.fillRect(0, 0, width, height);
  } else {
    // Clear completely
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, width, height);
  }

  // Only draw grid if no blur to avoid smearing the grid itself
  if (!isMotionBlurEnabled) {
      drawGrid();
  }

  // Load the horse frames
  if (!ball.frames) {
    ball.frames = [];
    ball.totalFrames = 15;
    for (let i = 0; i < ball.totalFrames; i++) {
      const img = new Image();
      img.src = `frame_${i}.png`;
      ball.frames.push(img);
    }
  }

  // Determine current frame based on the animation clock
  const msPerSpriteFrame = 50; // Controls how fast the horse's legs move
  const currentSpriteIndex = Math.floor((ball.animationClock || 0) / msPerSpriteFrame) % ball.totalFrames;
  const currentImg = ball.frames[currentSpriteIndex];

  // Draw the moving object (animated horse)
  // Scale it nicely based on the radius variable
  const sizeX = ball.radius * 6; 
  const sizeY = ball.radius * 4.5; 

  if (currentImg && currentImg.complete) {
    ctx.save();
    
    // The original GIF has a yellowish/light background and dark horse.
    // Invert it to get a white horse on dark background.
    // Adding 'screen' composite mode makes the dark background transparent against our black canvas!
    ctx.filter = 'invert(1) drop-shadow(0 0 5px #06b6d4)';
    ctx.globalCompositeOperation = 'screen';
    
    // Draw the horse fixed in the center
    ctx.drawImage(currentImg, ball.x - sizeX/2, ball.y - sizeY/2, sizeX, sizeY);
    
    ctx.restore();
  } else {
    // Fallback if image not loaded yet
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
    ctx.fillStyle = '#06b6d4';
    ctx.shadowColor = '#06b6d4';
    ctx.shadowBlur = 15;
    ctx.fill();
    ctx.closePath();
  }
  
  // Reset shadow for next frame just in case
  ctx.shadowBlur = 0;
  
  // Draw a center line
  ctx.beginPath();
  ctx.moveTo(width / 2, 0);
  ctx.lineTo(width / 2, height);
  ctx.strokeStyle = 'rgba(217, 70, 239, 0.5)'; // Magenta line
  ctx.lineWidth = 2;
  ctx.stroke();
}

function gameLoop(timestamp) {
  if (!lastTime) {
    lastTime = timestamp;
    lastFrameTime = timestamp;
    lastFpsUpdateTime = timestamp;
  }

  // Calculate delta time
  const dt = timestamp - lastTime;
  
  const timeSinceLastFrame = timestamp - lastFrameTime;
  const interval = getInterval();
  
  if (isPlaying) {
    if (timeSinceLastFrame >= interval) {
      // We update state predicting where it should be NOW based on the time since last render
      updateState(timeSinceLastFrame);
      
      render();
      frameCount++;
      
      // Adjust lastFrameTime to account for slight delays over the interval, keeping steady rhythm
      lastFrameTime = timestamp - (timeSinceLastFrame % interval);
    }
  } else {
    // If paused, just keep pushing lastFrameTime forward so it doesn't suddenly speed up on resume
    lastFrameTime = timestamp;
  }

  // Update Real FPS counter once a second
  if (timestamp - lastFpsUpdateTime >= 1000) {
    realFpsDisplay.textContent = frameCount;
    frameCount = 0;
    lastFpsUpdateTime = timestamp;
  }

  lastTime = timestamp;
  requestAnimationFrame(gameLoop);
}

function stepFrame(forward = true) {
  if (isPlaying) return; // Sólo avanza si está pausado
  
  const interval = getInterval();
  const dt = forward ? interval : -interval;
  
  updateState(dt);
  render();
}

// Event Listeners
fpsButtons.forEach(btn => {
  btn.addEventListener('click', (e) => {
    fpsButtons.forEach(b => b.classList.remove('active'));
    e.target.classList.add('active');
    
    const newFPS = parseInt(e.target.dataset.fps);
    targetFPS = newFPS;
    fpsDisplay.textContent = newFPS;
  });
});

playPauseBtn.addEventListener('click', () => {
  isPlaying = !isPlaying;
  playPauseBtn.innerHTML = isPlaying ? '⏸️ Pausa' : '▶️ Jugar';
  if (!isPlaying) {
    playPauseBtn.classList.remove('text-gradient');
    playPauseBtn.style.color = 'var(--text-main)';
  } else {
    playPauseBtn.classList.add('text-gradient');
    playPauseBtn.style.color = '';
  }
});

stepBackBtn.addEventListener('click', () => stepFrame(false));
stepForwardBtn.addEventListener('click', () => stepFrame(true));

motionBlurToggle.addEventListener('change', (e) => {
  isMotionBlurEnabled = e.target.checked;
});

// Start loop
requestAnimationFrame((timestamp) => {
  lastTime = timestamp;
  lastFrameTime = timestamp;
  lastFpsUpdateTime = timestamp;
  
  // Initial draw
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, width, height);
  drawGrid();
  
  requestAnimationFrame(gameLoop);
});
