// API Key Management Removed

// Toast System
function showToast(message, isError = false) {
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.innerHTML = (isError ? '❌ ' : '✓ ') + message;
  if(isError) toast.style.borderColor = 'var(--red)';
  container.appendChild(toast);
  setTimeout(() => toast.remove(), 4000);
}

// Format Indian Currency
function formatIndian(num) {
  if (num >= 10000000) return `₹${(num/10000000).toFixed(2)} Cr`;
  if (num >= 100000) return `₹${(num/100000).toFixed(2)} L`;
  if (num >= 1000) return `₹${(num/1000).toFixed(0)}K`;
  return `₹${num.toLocaleString('en-IN')}`;
}

// Scroll Reveals
const observerOptions = { threshold: 0.1, rootMargin: "0px 0px -50px 0px" };
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('is-visible');
      if (entry.target.classList.contains('counter') && !entry.target.dataset.counted) {
        startCounter(entry.target);
        entry.target.dataset.counted = "true";
      }
    }
  });
}, observerOptions);

document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.animate-in, .counter').forEach(el => observer.observe(el));
  initParticles();
});

// Number Counters
function startCounter(el) {
  const target = parseFloat(el.getAttribute('data-target') || 0);
  const prefix = el.getAttribute('data-prefix') || '';
  const suffix = el.getAttribute('data-suffix') || '';
  const duration = 2000;
  const startTime = performance.now();
  
  function update(currentTime) {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 4); // easeOutQuart
    const current = Math.floor(eased * target);
    
    if(target >= 1000000) {
      el.textContent = prefix + (current/10000000).toFixed(2) + ' Cr' + suffix;
    } else {
      el.textContent = prefix + current.toLocaleString('en-IN') + suffix;
    }
    
    if (progress < 1) requestAnimationFrame(update);
    else el.textContent = prefix + (target >= 10000000 ? (target/10000000).toFixed(1)+' Cr' : target.toLocaleString('en-IN')) + suffix;
  }
  requestAnimationFrame(update);
}

// Magnetic Buttons
document.querySelectorAll('.magnetic-btn').forEach(btn => {
  btn.addEventListener('mousemove', e => {
    const rect = btn.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;
    btn.style.transform = `translate(${x * 0.3}px, ${y * 0.3}px)`;
  });
  btn.addEventListener('mouseleave', () => {
    btn.style.transform = 'translate(0px, 0px)';
  });
});

// Navbar Scroll Morph
window.addEventListener('scroll', () => {
  const nav = document.getElementById('navbar');
  if (window.scrollY > 50) {
    nav.classList.add('nav-scrolled');
    nav.classList.remove('nav-transparent');
  } else {
    nav.classList.remove('nav-scrolled');
    nav.classList.add('nav-transparent');
  }
});
