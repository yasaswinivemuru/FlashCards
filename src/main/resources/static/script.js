// Typing effect
function typeEffect(element, text, speed = 50) {
  let i = 0;
  element.innerHTML = "";
  function typing() {
    if (i < text.length) {
      element.innerHTML += text.charAt(i);
      i++;
      setTimeout(typing, speed);
    }
  }
  typing();
}

// Create flashcard
function createCard(term, def) {
  const card = document.createElement("div");
  card.className = "card";

  const inner = document.createElement("div");
  inner.className = "card-inner";
  card.appendChild(inner);

  const front = document.createElement("div");
  front.className = "card-front";
  inner.appendChild(front);

  const back = document.createElement("div");
  back.className = "card-back";
  inner.appendChild(back);

  // typing animation
  typeEffect(front, term, 40);
  typeEffect(back, def, 40);

  // flip card
  card.onclick = () => card.classList.toggle("flipped");

  // delete button
  const del = document.createElement("button");
  del.className = "delete-btn";
  del.innerHTML = "✖";
  del.onclick = e => {
    e.stopPropagation();
    card.remove();
  };
  card.appendChild(del);

  document.getElementById("cards").appendChild(card);
}

// Add single flashcard
document.getElementById("addBtn").onclick = () => {
  const term = document.getElementById("term").value.trim();
  const def = document.getElementById("definition").value.trim();
  if (!term || !def) return;
  createCard(term, def);
  document.getElementById("term").value = "";
  document.getElementById("definition").value = "";
};

// Bulk flashcards
document.getElementById("generateBtn").onclick = () => {
  const lines = document.getElementById("bulkInput").value.trim().split("\n");
  lines.forEach(line => {
    const [term, def] = line.split("-");
    if (term && def) createCard(term.trim(), def.trim());
  });
};

// AI flashcards (calls backend if available)
document.getElementById("aiBtn").onclick = async () => {
  const topic = document.getElementById("bulkInput").value.trim();
  if (!topic) return alert("Enter a topic first!");
  try {
    const res = await fetch(`/api/ai/generate?topic=${encodeURIComponent(topic)}`);
    const data = await res.json();
    data.forEach(item => createCard(item.term, item.definition));
  } catch (e) {
    createCard("Error", "AI service not available");
  }
};

// Particle background
const particleCanvas = document.getElementById("particleCanvas");
const ctx = particleCanvas.getContext("2d");
particleCanvas.width = window.innerWidth;
particleCanvas.height = window.innerHeight;
const particles = Array.from({length:100}, () => ({
  x: Math.random()*particleCanvas.width,
  y: Math.random()*particleCanvas.height,
  dx: (Math.random()-0.5)*2,
  dy: (Math.random()-0.5)*2,
  size: Math.random()*3+1
}));
function drawParticles() {
  ctx.clearRect(0,0,particleCanvas.width,particleCanvas.height);
  ctx.fillStyle = "rgba(255,255,255,0.8)";
  particles.forEach(p => {
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI*2);
    ctx.fill();
    p.x += p.dx; p.y += p.dy;
    if (p.x<0 || p.x>particleCanvas.width) p.dx*=-1;
    if (p.y<0 || p.y>particleCanvas.height) p.dy*=-1;
  });
  requestAnimationFrame(drawParticles);
}
drawParticles();

// Three.js cube
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth/window.innerHeight, 0.1, 1000);
const renderer = new THREE.WebGLRenderer({canvas: document.getElementById("threeCanvas"), alpha: true});
renderer.setSize(window.innerWidth, window.innerHeight);
const geometry = new THREE.BoxGeometry(1.5,1.5,1.5);
const material = new THREE.MeshStandardMaterial({color:0x7873f5, metalness:0.6, roughness:0.3});
const cube = new THREE.Mesh(geometry, material);
scene.add(cube);
const light = new THREE.PointLight(0xffffff, 1);
light.position.set(5,5,5);
scene.add(light);
camera.position.z = 5;
function animate() {
  requestAnimationFrame(animate);
  cube.rotation.x += 0.01;
  cube.rotation.y += 0.01;
  renderer.render(scene, camera);
}
animate();
