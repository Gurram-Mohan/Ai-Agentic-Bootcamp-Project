// ============================================================
// EduMind — Application Logic + Claude AI Integration
// ============================================================

// ---- State ----
let selectedElectives = [];
let conversationHistory = [];
let isTyping = false;
const MAX_ELECTIVES = 2;

// ---- DOM Ready ----
document.addEventListener("DOMContentLoaded", () => {
  renderElectives();
  setupInputAutoResize();
  setupEnterKey();
  setupSidebar();
  setupSidebarOverlay();
});

// ============================================================
// NAVIGATION
// ============================================================

function switchSection(name) {
  document.querySelectorAll(".section").forEach(s => s.classList.remove("active"));
  document.querySelectorAll(".nav-item").forEach(n => n.classList.remove("active"));

  const sec = document.getElementById("section-" + name);
  if (sec) sec.classList.add("active");

  const nav = document.querySelector(`[data-section="${name}"]`);
  if (nav) nav.classList.add("active");

  // Close sidebar on mobile
  if (window.innerWidth <= 900) closeSidebar();

  window.scrollTo(0, 0);
}

document.querySelectorAll(".nav-item").forEach(item => {
  item.addEventListener("click", (e) => {
    e.preventDefault();
    switchSection(item.dataset.section);
  });
});

// ============================================================
// SIDEBAR (mobile)
// ============================================================

function setupSidebar() {
  const hamburger = document.getElementById("hamburger");
  hamburger.addEventListener("click", () => {
    const sidebar = document.getElementById("sidebar");
    sidebar.classList.toggle("open");
    const overlay = document.getElementById("sidebarOverlay");
    if (overlay) overlay.classList.toggle("show");
  });
}

function closeSidebar() {
  document.getElementById("sidebar").classList.remove("open");
  const overlay = document.getElementById("sidebarOverlay");
  if (overlay) overlay.classList.remove("show");
}

function setupSidebarOverlay() {
  const overlay = document.createElement("div");
  overlay.className = "sidebar-overlay";
  overlay.id = "sidebarOverlay";
  overlay.addEventListener("click", closeSidebar);
  document.body.appendChild(overlay);
}

// ============================================================
// CHAT — Claude AI Integration
// ============================================================

async function sendMessage() {
  const input = document.getElementById("chatInput");
  const text = input.value.trim();
  if (!text || isTyping) return;

  input.value = "";
  resizeTextarea(input);

  // Hide quick chips after first message
  const chips = document.getElementById("quickChips");
  if (chips) chips.style.display = "none";

  appendMessage("user", text);

  conversationHistory.push({ role: "user", content: text });

  await getAIResponse(text);
}

function sendChip(btn) {
  const input = document.getElementById("chatInput");
  input.value = btn.textContent.replace(/^[^\w]+/, "").trim();
  // Hide chips
  const chips = document.getElementById("quickChips");
  if (chips) chips.style.display = "none";
  sendMessage();
}

function appendMessage(role, content) {
  const container = document.getElementById("chatMessages");

  const wrapper = document.createElement("div");
  wrapper.className = `message ${role === "user" ? "user-message" : "bot-message"}`;

  const avatar = document.createElement("div");
  avatar.className = `message-avatar ${role === "user" ? "user-avatar" : "bot-avatar"}`;

  if (role === "user") {
    avatar.textContent = "AK";
  } else {
    avatar.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" width="18" height="18"><circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7"/></svg>`;
  }

  const msgContent = document.createElement("div");
  msgContent.className = "message-content";

  const bubble = document.createElement("div");
  bubble.className = "message-bubble";

  if (role === "bot") {
    bubble.innerHTML = formatMarkdown(content);
  } else {
    bubble.textContent = content;
  }

  msgContent.appendChild(bubble);
  wrapper.appendChild(avatar);
  wrapper.appendChild(msgContent);
  container.appendChild(wrapper);

  container.scrollTop = container.scrollHeight;
  return wrapper;
}

function showTypingIndicator() {
  const indicator = document.getElementById("typingIndicator");
  indicator.style.display = "flex";
  document.getElementById("chatMessages").scrollTop = 99999;
}

function hideTypingIndicator() {
  document.getElementById("typingIndicator").style.display = "none";
}

async function getAIResponse(userText) {
  isTyping = true;
  showTypingIndicator();

  try {
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "anthropic-dangerous-direct-browser-access": "true"
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-20250514",
        max_tokens: 1000,
        system: buildSystemPrompt(),
        messages: conversationHistory
      })
    });

    const data = await response.json();
    hideTypingIndicator();

    if (data.content && data.content[0] && data.content[0].text) {
      const reply = data.content[0].text;
      conversationHistory.push({ role: "assistant", content: reply });
      appendMessage("bot", reply);

      // Check if response mentions electives — offer navigation
      if (/elective|register/i.test(userText)) {
        setTimeout(() => addNavigationChip("electives", "📚 Go to Electives"), 600);
      } else if (/exam|schedule|timetable/i.test(userText)) {
        setTimeout(() => addNavigationChip("schedule", "📅 View Full Schedule"), 600);
      } else if (/deadline|due|assignment/i.test(userText)) {
        setTimeout(() => addNavigationChip("deadlines", "⏰ Open Deadlines Tracker"), 600);
      } else if (/policy|policies|rule/i.test(userText)) {
        setTimeout(() => addNavigationChip("policies", "📋 View Policies"), 600);
      }
    } else if (data.error) {
      handleOfflineResponse(userText);
    }

  } catch (err) {
    hideTypingIndicator();
    handleOfflineResponse(userText);
  }

  isTyping = false;
}

function addNavigationChip(section, label) {
  const container = document.getElementById("chatMessages");
  const lastBotMsg = container.querySelectorAll(".bot-message");
  const lastMsg = lastBotMsg[lastBotMsg.length - 1];
  if (!lastMsg) return;

  const existing = lastMsg.querySelector(".nav-chip");
  if (existing) return;

  const chip = document.createElement("button");
  chip.className = "chip nav-chip";
  chip.style.marginTop = "10px";
  chip.textContent = label;
  chip.onclick = () => switchSection(section);

  const bubble = lastMsg.querySelector(".message-bubble");
  if (bubble) bubble.after(chip);
}

// Offline/fallback responses
function handleOfflineResponse(text) {
  const lower = text.toLowerCase();
  let reply = "";

  if (/exam|test|midsem|schedule/i.test(lower)) {
    reply = `📅 **Your Upcoming Mid-Semester Exams:**

• **DSA (CS301)** — April 26 | 10:00–12:00 | Hall A-101 ⚠️ *2 days away!*
• **DBMS (CS302)** — April 29 | 02:00–04:00 | Hall B-202
• **OS (CS303)** — May 3 | 10:00–12:00 | Hall A-103
• **ML (CS304)** — May 6 | 02:00–04:00 | Hall C-301
• **OS Lab (CS303L)** — May 8 | 09:00–12:00 | Lab Block 2

🎫 **Don't forget to download your Hall Ticket before April 26!**`;
  } else if (/deadline|due|assignment/i.test(lower)) {
    reply = `⏰ **Your Pending Deadlines:**

🚨 **TODAY:** ML Assignment #3 — Submit by 11:59 PM
• OS Lab Report — April 28
• DSA Problem Set 5 — April 30
• DBMS Project Phase 2 — May 2
• ML Mini Project — May 7
• Elective Registration — May 5–10

💡 *Open the Deadlines Tracker for submission links!*`;
  } else if (/elective|course|register/i.test(lower)) {
    reply = `📚 **Available Electives for Sem 6:**

• **CS401 AI** — 28/40 seats (Dr. Rao)
• **CS402 Cloud Computing** — 35/40 seats ⚡ Almost full!
• **CS403 NLP** — 38/40 seats 🔥 Nearly full!
• **CS404 Cybersecurity** — 22/40 seats
• **CS405 Blockchain** — 19/40 seats
• **DS401 Data Science** — 31/40 seats

📌 Registration opens **May 5, 2026 at 9:00 AM**. You must select **2 electives**.

Would you like recommendations based on your interests?`;
  } else if (/attendance/i.test(lower)) {
    reply = `📊 **Your Current Attendance:**

• DSA: **88%** ✅ Safe
• DBMS: **82%** ✅ Safe
• OS: **79%** ✅ Safe (watch out!)
• ML: **92%** ✅ Excellent
• Stats: **85%** ✅ Safe

Minimum required: **75%** per subject. OS is the one to watch — try not to miss more than 1 more class.`;
  } else if (/policy|rule|regulation/i.test(lower)) {
    reply = `📋 **Key Academic Policies:**

• **Attendance:** Minimum 75% required; below 65% = detained
• **Grading:** O(90+)=10pts → F(<40)=0pts
• **Backlogs:** Max 3 re-attempts per subject; capped at B+
• **Registration:** Min 18, Max 28 credits/semester
• **Exams:** Hall ticket mandatory; no phones allowed

Visit the Policies section for complete details on each rule.`;
  } else if (/cgpa|grade|marks|result/i.test(lower)) {
    reply = `🏆 **Your Academic Performance:**

• **CGPA:** 8.4 (A — Very Good)
• **Current Standing:** Top 20% of class

**Subject Performance:**
• DSA: A | DBMS: A- | OS: B+ | ML: A | Stats: B+

Keep it up! A strong performance in mid-sems can push your CGPA toward 8.6+.`;
  } else {
    reply = `👋 Hi Arjun! I'm here to help with your academics.

I can assist with:
• 📅 **Exam schedules** — dates, halls, timings
• ⏰ **Deadlines** — assignments, projects, submissions
• 📚 **Electives** — comparison, recommendations, registration
• 📊 **Grades & attendance** — current status
• 📋 **Policies** — attendance, grading, backlogs

What would you like to know?`;
  }

  appendMessage("bot", reply);
  conversationHistory.push({ role: "assistant", content: reply });
}

function formatMarkdown(text) {
  return text
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*(.+?)\*/g, "<em>$1</em>")
    .replace(/`(.+?)`/g, "<code>$1</code>")
    .replace(/^### (.+)$/gm, "<h4>$1</h4>")
    .replace(/^## (.+)$/gm, "<h3>$1</h3>")
    .replace(/^# (.+)$/gm, "<h2>$1</h2>")
    .replace(/^• (.+)$/gm, "<li>$1</li>")
    .replace(/^- (.+)$/gm, "<li>$1</li>")
    .replace(/(<li>.*<\/li>\n?)+/g, m => `<ul>${m}</ul>`)
    .replace(/\n\n/g, "</p><p>")
    .replace(/\n/g, "<br>")
    .replace(/^(.+)$/, "<p>$1</p>");
}

// ============================================================
// INPUT UTILS
// ============================================================

function setupInputAutoResize() {
  const input = document.getElementById("chatInput");
  input.addEventListener("input", () => resizeTextarea(input));
}

function resizeTextarea(el) {
  el.style.height = "auto";
  el.style.height = Math.min(el.scrollHeight, 150) + "px";
}

function setupEnterKey() {
  document.getElementById("chatInput").addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  });
}

// ============================================================
// ELECTIVES
// ============================================================

function renderElectives() {
  const grid = document.getElementById("electivesGrid");
  if (!grid) return;

  grid.innerHTML = ELECTIVES_DATA.map(el => {
    const pct = Math.round((el.filled / el.seats) * 100);
    const fillColor = pct >= 90 ? "#ef4444" : pct >= 70 ? "#f59e0b" : "#10b981";
    return `
      <div class="elective-card" id="elective-${el.id}" onclick="toggleElective('${el.id}', '${el.name}')">
        <div class="elective-select-check" id="check-${el.id}">
          <svg viewBox="0 0 16 16" fill="none" stroke="white" stroke-width="2.5" width="10" height="10"><polyline points="2 8 6 12 14 4"/></svg>
        </div>
        <div class="elective-dept">${el.dept}</div>
        <div class="elective-name">${el.name}</div>
        <div class="elective-desc">${el.desc}</div>
        <div class="elective-meta">
          <div class="elective-meta-item">📖 ${el.credits} Credits</div>
          <div class="elective-meta-item">👨‍🏫 ${el.faculty}</div>
          <div class="elective-meta-item">🕐 ${el.schedule}</div>
        </div>
        <div class="seats-bar">
          <div class="seats-fill" style="width:${pct}%; background:${fillColor}"></div>
        </div>
        <div style="font-size:11px; color:var(--text-muted); margin-top:6px;">
          ${el.filled}/${el.seats} seats filled (${pct}%)
        </div>
      </div>
    `;
  }).join("");
}

function toggleElective(id, name) {
  const idx = selectedElectives.findIndex(e => e.id === id);

  if (idx > -1) {
    selectedElectives.splice(idx, 1);
    document.getElementById(`elective-${id}`).classList.remove("selected");
  } else {
    if (selectedElectives.length >= MAX_ELECTIVES) {
      showToast(`⚠️ You can only select ${MAX_ELECTIVES} electives`);
      return;
    }
    selectedElectives.push({ id, name });
    document.getElementById(`elective-${id}`).classList.add("selected");
  }

  updateRegistrationPanel();
}

function updateRegistrationPanel() {
  const panel = document.getElementById("regPanel");
  const list = document.getElementById("selectedElectives");

  if (selectedElectives.length === 0) {
    panel.style.display = "none";
    return;
  }

  panel.style.display = "block";
  list.innerHTML = selectedElectives.map(e => `
    <div class="selected-item">
      <span>✅ ${e.name}</span>
      <span style="color:var(--text-muted); font-size:12px;">${e.id}</span>
    </div>
  `).join("");

  if (selectedElectives.length < MAX_ELECTIVES) {
    list.innerHTML += `<p style="font-size:13px; color:var(--text-muted); margin-top:8px;">Select ${MAX_ELECTIVES - selectedElectives.length} more elective</p>`;
  }
}

function registerElectives() {
  if (selectedElectives.length < MAX_ELECTIVES) {
    showToast(`Please select ${MAX_ELECTIVES} electives to register`);
    return;
  }

  const names = selectedElectives.map(e => e.name).join(" & ");
  showToast(`✅ Registration request sent for: ${names}`);

  setTimeout(() => {
    document.getElementById("regPanel").innerHTML = `
      <div style="text-align:center; padding:24px 0;">
        <div style="font-size:48px; margin-bottom:12px;">🎉</div>
        <h3 style="font-family:var(--font-display); margin-bottom:8px;">Registration Submitted!</h3>
        <p style="color:var(--text-muted); font-size:13px;">Your elective preferences have been recorded. Confirmation will be sent to your registered email.</p>
        <div style="margin-top:16px; padding:14px; background:var(--green-dim); border-radius:8px; font-size:13px; color:var(--green);">
          ${selectedElectives.map(e => `✅ ${e.name} (${e.id})`).join("<br>")}
        </div>
      </div>
    `;
  }, 800);
}

// ============================================================
// EXAM FILTER
// ============================================================

function filterExams(type, btn) {
  document.querySelectorAll(".filter-btn").forEach(b => b.classList.remove("active"));
  btn.classList.add("active");

  document.querySelectorAll("#examTable tbody tr").forEach(row => {
    if (type === "all" || row.dataset.type === type) {
      row.style.display = "";
    } else {
      row.style.display = "none";
    }
  });
}

// ============================================================
// POLICIES ACCORDION
// ============================================================

function togglePolicy(btn) {
  const body = btn.nextElementSibling;
  const isOpen = body.classList.contains("open");

  // Close all
  document.querySelectorAll(".policy-body").forEach(b => b.classList.remove("open"));
  document.querySelectorAll(".policy-header").forEach(b => b.classList.remove("open"));

  if (!isOpen) {
    body.classList.add("open");
    btn.classList.add("open");
  }
}

function filterPolicies(query) {
  const q = query.toLowerCase();
  document.querySelectorAll(".policy-item").forEach(item => {
    const text = (item.textContent + item.dataset.tags).toLowerCase();
    item.style.display = text.includes(q) ? "" : "none";
  });
}

// ============================================================
// NOTIFICATIONS
// ============================================================

function filterNotifs(type, btn) {
  document.querySelectorAll(".notif-filters .filter-btn").forEach(b => b.classList.remove("active"));
  btn.classList.add("active");

  document.querySelectorAll(".notif-item").forEach(item => {
    if (type === "all" || item.dataset.type === type) {
      item.style.display = "";
    } else {
      item.style.display = "none";
    }
  });
}

function markAllRead() {
  document.querySelectorAll(".notif-item.unread").forEach(item => item.classList.remove("unread"));
  document.querySelectorAll(".notif-dot").forEach(dot => dot.remove());
  document.getElementById("alertBadge").style.display = "none";
  showToast("✅ All notifications marked as read");
}

// ============================================================
// TOAST
// ============================================================

function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 3000);
}
