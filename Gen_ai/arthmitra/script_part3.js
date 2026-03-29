// FIRE Calculator & Chart
let fireChartInstance = null;
function triggerFIRE() {
  const age = parseInt(document.getElementById('fire-age').value);
  const targetAge = parseInt(document.getElementById('fire-target-age').value);
  const inc = parseInt(document.getElementById('fire-income').value);
  const exp = parseInt(document.getElementById('fire-expenses').value);
  const corpus = parseInt(document.getElementById('fire-corpus').value);
  const ret = parseFloat(document.getElementById('fire-return').value);
  const inf = parseFloat(document.getElementById('fire-inflation').value);

  const res = calculateFIRE({ currentAge: age, retirementAge: targetAge, monthlyIncome: inc, monthlyExpenses: exp, currentCorpus: corpus, expectedReturn: ret, inflation: inf });
  
  document.querySelector('[data-target="24000000"]').innerText = formatIndian(res.fireNumber);
  document.getElementById('fire-sip-res').innerText = formatIndian(res.sipNeeded) + '/mo';
  
  const statusEl = document.getElementById('fire-status');
  if(res.isAchievable) {
    statusEl.innerText = 'On Track ✓'; statusEl.className = 'value text-green';
  } else {
    statusEl.innerText = 'Increase Savings/Return ⚠'; statusEl.className = 'value text-red';
  }
  
  renderFireChart(res.monthlyTimeline, res.fireNumber, age, targetAge);
  showToast("FIRE calculation updated!");
}

function calculateFIRE(inputs) {
  const { currentAge, retirementAge, monthlyIncome, monthlyExpenses, currentCorpus, expectedReturn, inflation } = inputs;
  const years = retirementAge - currentAge;
  const annualExpenses = monthlyExpenses * 12;
  const inflationAdjustedExpenses = annualExpenses * Math.pow(1 + inflation/100, years);
  const fireNumber = inflationAdjustedExpenses * 25; 
  
  const monthlyReturn = expectedReturn / 100 / 12;
  const months = years * 12;
  
  const fvCurrentCorpus = currentCorpus * Math.pow(1 + monthlyReturn, months);
  const remaining = fireNumber - fvCurrentCorpus;
  const sipNeeded = remaining > 0 ? (remaining * monthlyReturn / (Math.pow(1 + monthlyReturn, months) - 1)) : 0;
  
  const monthlySavings = monthlyIncome - monthlyExpenses;
  
  return {
    fireNumber: fireNumber,
    sipNeeded: sipNeeded,
    isAchievable: sipNeeded <= monthlySavings,
    monthlyTimeline: generateTimeline(currentCorpus, sipNeeded, monthlyReturn, months)
  };
}

function generateTimeline(startCorpus, monthlyInvestment, monthlyReturn, months) {
  const timeline = [];
  let corpus = startCorpus;
  for (let m = 0; m <= months; m += 12) {
    timeline.push(corpus);
    for (let i = 0; i < 12; i++) corpus = corpus * (1 + monthlyReturn) + monthlyInvestment;
  }
  return timeline;
}

function renderFireChart(data, target, startAge, endAge) {
  const ctx = document.getElementById('fireChart');
  if(!ctx) return;
  if(fireChartInstance) fireChartInstance.destroy();
  
  const labels = data.map((_, i) => `Age ${startAge + i}`);
  const targetLine = data.map(() => target);
  
  fireChartInstance = new Chart(ctx, {
    type: 'line',
    data: {
      labels: labels,
      datasets: [
        { label: 'Projected Corpus', data: data, borderColor: '#D4A853', backgroundColor: 'rgba(212, 168, 83, 0.2)', fill: true, tension: 0.4 },
        { label: 'FIRE Target', data: targetLine, borderColor: '#F5EDD8', borderDash: [5, 5], fill: false, pointRadius: 0 }
      ]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      scales: {
        y: { ticks: { callback: function(val) { return '₹' + (val/10000000).toFixed(1) + 'Cr'; } } }
      },
      plugins: { legend: { labels: { color: '#F5EDD8' } } }
    }
  });
}

// Ensure chart draws initially
document.addEventListener('DOMContentLoaded', () => { setTimeout(triggerFIRE, 500); });

// Health Score Quiz Logic
function updateRangeLabel(id, labelId, isMoney, suffix='') {
  const val = document.getElementById(id).value;
  document.getElementById(labelId).innerText = (isMoney ? formatIndian(parseInt(val)) : val) + suffix;
}

function simulateHealthUpdate() {
  const income = parseInt(document.getElementById('q-income').value);
  const exp = parseInt(document.getElementById('q-expenses').value);
  const emg = parseInt(document.getElementById('q-emergency').value);
  const term = parseInt(document.getElementById('q-term').value);
  const eq = parseInt(document.getElementById('q-equity').value);
  const emi = parseInt(document.getElementById('q-emi').value);
  const ret = parseInt(document.getElementById('q-retire').value);
  
  let scoreEmg = Math.min(20, (emg/6)*20);
  let scoreIns = term >= 10 ? 15 : (term/10)*15;
  let scoreDiv = (eq >= 40 && eq <= 80) ? 20 : 10;
  let scoreDebt = emi < 30 ? 20 : (emi < 50 ? 10 : 0);
  let scoreRet = Math.min(15, ((40-ret)/40)*15 + 5); 
  let total = Math.round(scoreEmg + scoreIns + scoreDiv + scoreDebt + scoreRet + 10); // +10 base tax eff
  
  document.getElementById('health-score-txt').innerHTML = `${total}<span>/100</span>`;
  document.getElementById('bar-emergency').style.width = `${(scoreEmg/20)*100}%`;
  document.getElementById('val-emergency').innerText = `${Math.round(scoreEmg)}/20`;

  document.getElementById('bar-insurance').style.width = `${(scoreIns/15)*100}%`;
  document.getElementById('val-insurance').innerText = `${Math.round(scoreIns)}/15`;

  document.getElementById('bar-diversity').style.width = `${(scoreDiv/20)*100}%`;
  document.getElementById('val-diversity').innerText = `${Math.round(scoreDiv)}/20`;

  document.getElementById('bar-debt').style.width = `${(scoreDebt/20)*100}%`;
  document.getElementById('val-debt').innerText = `${Math.round(scoreDebt)}/20`;

  document.getElementById('bar-retirement').style.width = `${(scoreRet/15)*100}%`;
  document.getElementById('val-retirement').innerText = `${Math.round(scoreRet)}/15`;
  
  const ring = document.getElementById('health-ring');
  const maxDash = 628;
  const offset = maxDash - (maxDash * (total/100));
  ring.style.strokeDashoffset = offset;
  
  const statusEl = document.getElementById('health-status-txt');
  if(total > 80) { statusEl.innerText = "Excellent"; statusEl.className = "score-label text-green"; ring.style.stroke = "var(--green)"; }
  else if(total > 50) { statusEl.innerText = "Fair Health"; statusEl.className = "score-label text-gold"; ring.style.stroke = "var(--gold)"; }
  else { statusEl.innerText = "Needs Action"; statusEl.className = "score-label text-red"; ring.style.stroke = "var(--red)"; }
}

async function generateHealthActionPlan() {
  const box = document.getElementById('health-ai-insight');
  box.classList.remove('hidden');
  box.innerText = "🤖 Analyzing your financial profile...";
  
  const score = document.getElementById('health-score-txt').innerText;
  const reply = await callArthMitra(`My financial health score is ${score}. My details: Income ₹${document.getElementById('q-income').value}, Expenses ₹${document.getElementById('q-expenses').value}, EMI ${document.getElementById('q-emi').value}%. Give me 2 bullet points on what I should prioritize immediately. Keep it extremely brief.`);
  
  if(reply) box.innerHTML = `<strong>🤖 ArthMitra Insight:</strong><br>${reply.replace(/\\n/g, '<br>')}`;
  else box.innerText = "Please add API key to get personalized AI insights.";
}
