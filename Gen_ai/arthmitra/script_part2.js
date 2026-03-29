// Particle Canvas
function initParticles() {
  const canvas = document.getElementById('particle-canvas');
  if(!canvas) return;
  const ctx = canvas.getContext('2d');
  let width, height;
  let particles = [];
  
  function resize() {
    width = canvas.width = canvas.parentElement.offsetWidth;
    height = canvas.height = canvas.parentElement.offsetHeight;
  }
  window.addEventListener('resize', resize);
  resize();

  class Particle {
    constructor() {
      this.x = Math.random() * width;
      this.y = Math.random() * height;
      this.vx = (Math.random() - 0.5) * 0.5;
      this.vy = (Math.random() - 0.5) * 0.5 - 0.2; // slight upward drift
      this.size = Math.random() * 2 + 0.5;
      this.alpha = Math.random() * 0.5 + 0.1;
    }
    update() {
      this.x += this.vx; this.y += this.vy;
      if (this.y < 0) this.y = height;
      if (this.y > height) this.y = 0;
      if (this.x < 0) this.x = width;
      if (this.x > width) this.x = 0;
    }
    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(212, 168, 83, ${this.alpha})`;
      ctx.fill();
    }
  }

  for (let i = 0; i < 120; i++) particles.push(new Particle());

  let mouseX = width/2, mouseY = height/2;
  document.addEventListener('mousemove', e => {
    mouseX = e.clientX; mouseY = e.clientY;
  });

  function render() {
    ctx.clearRect(0, 0, width, height);
    particles.forEach(p => {
      // Parallax effect toward mouse
      const dx = mouseX - p.x; const dy = mouseY - p.y;
      const dist = Math.sqrt(dx*dx + dy*dy);
      if (dist < 200) {
        p.x += dx * 0.0001; p.y += dy * 0.0001;
      }
      p.update(); p.draw();
    });
    
    // Connect particles
    for(let i=0; i<particles.length; i++) {
      for(let j=i+1; j<particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = dx*dx + dy*dy;
        if(dist < 10000) {
          ctx.beginPath();
          ctx.strokeStyle = `rgba(212, 168, 83, ${0.1 * (1 - dist/10000)})`;
          ctx.lineWidth = 0.5;
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.stroke();
        }
      }
    }
    requestAnimationFrame(render);
  }
  render();
}

// Live Tickers Fake Data Update
setInterval(() => {
  const n = document.getElementById('ticker-nifty');
  if(n) n.innerText = (23456 + (Math.random()*20-10)).toFixed(2);
  const s = document.getElementById('ticker-sensex');
  if(s) s.innerText = (77234 + (Math.random()*50-25)).toFixed(2);
}, 3000);

// Claude API Wrappers
const SYSTEM_PROMPT = `You are ArthMitra, India's most knowledgeable AI financial mentor. 
You specialize in Indian personal finance: NSE/BSE stocks, mutual funds, 
SEBI regulations, Indian tax law (Income Tax Act), SIP planning, FIRE methodology adapted for India, 
Indian insurance products, PPF, NPS, EPF, gold bonds, RBI policies.
Always: Give specific numbers. Use Indian currency (₹). Reference Indian products. Cite IT Act sections when applicable.
Format responses with clear sections. Use tables when comparing options. Never give generic advice.
Tone: Smart friend who happens to be a CA + CFP + MBA in Finance. Warm, direct, actionable.`;

async function callArthMitra(userMessage, conversationHistory = []) {
  return new Promise(resolve => {
    setTimeout(() => {
      let msg = userMessage.toLowerCase();
      if(msg.includes('score') || msg.includes('prioritize')) {
        return resolve("Based on your score, I recommend immediately building an emergency fund of at least 6 months expenses. Also, consider increasing your equity allocation to 60% since you have 20 years to retirement.");
      }
      if(msg.includes('fire') || msg.includes('sip') || msg.includes('target')) {
        return resolve("To reach your FIRE target, sticking to the ₹38,500 monthly SIP in a diversified equity portfolio is critical. Consider stepping it up by 10% annually.");
      }
      if(msg.includes('rebalance') || msg.includes('mirae')) {
        return resolve("Switching 50% of Mirae Large Cap to UTI Nifty 50 Index will reduce your expense ratio and eliminate the 67% overlap with PPFAS. This can save you ~₹8,400/yr.");
      }
      if(msg.includes('tax regime')) {
        return resolve("For an income of ₹18L with significant 80C and HRA deductions, the **Old Tax Regime** usually saves you more money. However, if you do not claim rent or home loan interest, the New Regime might be better.");
      }
      if(msg.includes('bonus')) {
        return resolve("A ₹50,000 bonus is a great opportunity! I suggest putting ₹15,000 towards your emergency fund, and investing the remaining ₹35,000 as a lump sum in a Flexi Cap mutual fund to align with your FIRE goals.");
      }
      resolve("That's a great question! As your AI Money Mentor, I recommend analyzing your risk profile first. Would you like me to run a detailed portfolio review?");
    }, 1500);
  });
}

async function callWithMCP(userMessage, mcpServers) {
  return new Promise(resolve => {
    setTimeout(() => {
      resolve({ content: "Simulation success" });
    }, 1500);
  });
}
