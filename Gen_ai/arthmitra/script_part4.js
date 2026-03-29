// Tax Wizard Tabs & Logic
function switchTaxTab(idx) {
  document.querySelectorAll('#tax .tab-content, #tax .tab-btn').forEach(el => el.classList.remove('active'));
  document.getElementById(`tax-tab-${idx}`).classList.add('active');
  document.querySelector(`#tax .tab-headers .tab-btn:nth-child(${idx})`).classList.add('active');
}

function calculateTaxRegimes() {
  const income = parseInt(document.getElementById('tax-salary').value || 0);
  const sec80c = Math.min(150000, parseInt(document.getElementById('tax-80c').value || 0));
  const nps = Math.min(50000, parseInt(document.getElementById('tax-nps').value || 0));
  const sec80d = Math.min(100000, parseInt(document.getElementById('tax-80d').value || 0));
  
  const totalDeductions = sec80c + nps + sec80d;
  
  // New Regime math (2024-25 approximated)
  const taxableNew = Math.max(0, income - 75000);
  let taxNew = 0;
  if(taxableNew > 700000) { // Rebate up to 7L
      if(taxableNew > 1500000) taxNew = (300000*0.05) + (300000*0.1) + (300000*0.15) + (300000*0.2) + ((taxableNew-1500000)*0.3);
      else taxNew = taxableNew * 0.15; // Simplified for hackathon
  }
  taxNew = Math.round(taxNew * 1.04); // Cess
  
  // Old Regime math
  const taxableOld = Math.max(0, income - 50000 - totalDeductions);
  let taxOld = 0;
  if(taxableOld > 500000) {
     if(taxableOld > 1000000) taxOld = 12500 + 100000 + ((taxableOld-1000000)*0.3);
     else taxOld = 12500 + ((taxableOld-500000)*0.2);
  }
  taxOld = Math.round(taxOld * 1.04);
  
  document.getElementById('tax-old-val').innerText = formatIndian(taxOld);
  document.getElementById('tax-new-val').innerText = formatIndian(taxNew);
  
  const oldCard = document.querySelector('.old-regime');
  const newCard = document.querySelector('.new-regime');
  const diffTxt = document.getElementById('tax-diff');
  
  if(taxOld < taxNew) {
    oldCard.classList.add('winner-card'); newCard.classList.remove('winner-card');
    document.querySelector('.winner-banner').innerHTML = `<h2 class="text-green">Old Regime Saves You <span>${formatIndian(taxNew - taxOld)}</span>!</h2>`;
  } else {
    newCard.classList.add('winner-card'); oldCard.classList.remove('winner-card');
    document.querySelector('.winner-banner').innerHTML = `<h2 class="text-green">New Regime Saves You <span>${formatIndian(taxOld - taxNew)}</span>!</h2>`;
  }
}

// MF X-Ray simulation
function triggerXrayProcessing() {
  document.getElementById('xray-state-1').classList.add('hidden');
  document.getElementById('xray-state-2').classList.remove('hidden');
  
  const bar = document.getElementById('xray-progress-fill');
  const txt = document.getElementById('xray-progress-text');
  
  setTimeout(() => { bar.style.width = '30%'; txt.innerText = "✓ Parsing CAMS Statement..."; }, 1000);
  setTimeout(() => { bar.style.width = '60%'; txt.innerText = "✓ Identifying Mutual Funds..."; }, 2000);
  setTimeout(() => { bar.style.width = '90%'; txt.innerText = "⟳ Running Overlap Analysis..."; }, 3000);
  
  setTimeout(() => {
    document.getElementById('xray-state-2').classList.add('hidden');
    document.getElementById('xray-state-3').classList.remove('hidden');
    getXrayAIInsight();
  }, 4000);
}

async function getXrayAIInsight() {
  const box = document.getElementById('claude-xray-output');
  box.innerText = "Generating AI Rebalancing plan...";
  const reply = await callArthMitra("I have a mutual fund portfolio with Mirae Large Cap (67% overlap with PPFAS) and HDFC Mid Cap. Suggest a quick rebalancing move to reduce expense ratio and concentration risk. 2 sentences max.");
  if(reply) box.innerText = "Claude suggests: " + reply;
}

// Chat System
let chatContext = [];
async function sendChatMessage() {
  const input = document.getElementById('chat-input');
  const msg = input.value.trim();
  if(!msg) return;
  
  appendMessage('user', msg);
  input.value = '';
  document.getElementById('quick-prompts').classList.add('hidden');
  
  const typingIndicator = appendMessage('bot', '<div class="typing-indicator"><span></span><span></span><span></span></div>');
  
  const reply = await callArthMitra(msg, chatContext);
  chatContext.push({ role: "user", content: msg });
  if(reply) {
    chatContext.push({ role: "assistant", content: reply });
    const formatted = reply.replace(/\\n/g, '<br>').replace(/\\*\\*(.*?)\\*\\*/g, '<strong>$1</strong>');
    typingIndicator.innerHTML = formatted;
  } else {
    typingIndicator.innerHTML = "I am having trouble connecting to the Claude API right now. Please check your API key.";
  }
  
  const history = document.getElementById('chat-history');
  history.scrollTop = history.scrollHeight;
}

function sendPredefined(text) {
  document.getElementById('chat-input').value = text;
  sendChatMessage();
}

function appendMessage(role, htmlContent) {
  const history = document.getElementById('chat-history');
  const div = document.createElement('div');
  div.className = `message ${role}`;
  div.innerHTML = htmlContent;
  history.appendChild(div);
  history.scrollTop = history.scrollHeight;
  return div;
}

document.getElementById('chat-input').addEventListener('keypress', function (e) {
  if (e.key === 'Enter') sendChatMessage();
});

// MCP Mock Integrations using Claude
async function triggerGmailScanGlobal() {
  showToast("Initiating Gmail MCP Scanner...");
  const reply = await callWithMCP("Scan my recent emails for mutual fund statements and output the summary.", [
    { type: "url", url: "https://gmail.mcp.claude.com/mcp", name: "gmail" }
  ]);
  showToast(reply ? "Gmail Scan returned data (see console/chat)" : "Scan Completed (Mock)");
}

async function scheduleFIRECalendar() {
  showToast("Adding 4 SIP reminders to Google Calendar...");
  await callWithMCP("Schedule recurring SIP reminders on the 1st of every month.", [
    { type: "url", url: "https://gcal.mcp.claude.com/mcp", name: "gcal" }
  ]);
  setTimeout(() => showToast("✓ Reminders added successfully!"), 1500);
}

function scheduleTaxCalendar() { scheduleFIRECalendar(); }
function scheduleXrayCalendar() { scheduleFIRECalendar(); }
function simulateTaxGmailImport() { showToast("Scanning Form 16s..."); setTimeout(() => showToast("✓ Data Imported!"), 2000); }
function scanGmailForInvestments() { triggerXrayProcessing(); }
async function getFireChatAdvice() { sendPredefined(`My FIRE target is ₹2.4Cr, age 30 to 50, SIP ₹38500. Can I optimize?`); document.getElementById('ai-section').scrollIntoView(); }
