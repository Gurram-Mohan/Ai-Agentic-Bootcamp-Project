// ============================================================
// EduMind — Static Data
// ============================================================

const ELECTIVES_DATA = [
  {
    id: "CS401",
    name: "Artificial Intelligence",
    dept: "Computer Science",
    desc: "Foundations of AI: search algorithms, knowledge representation, planning, and intro to ML.",
    credits: 3,
    seats: 40,
    filled: 28,
    faculty: "Dr. Rao",
    schedule: "Mon/Wed 10–11:30 AM",
    prereqs: "DSA, Probability"
  },
  {
    id: "CS402",
    name: "Cloud Computing",
    dept: "Computer Science",
    desc: "AWS/Azure services, containerization with Docker, Kubernetes, serverless architectures.",
    credits: 3,
    seats: 40,
    filled: 35,
    faculty: "Prof. Sharma",
    schedule: "Tue/Thu 02–03:30 PM",
    prereqs: "OS, Networks"
  },
  {
    id: "CS403",
    name: "Natural Language Processing",
    dept: "Computer Science",
    desc: "Text processing, transformers, BERT, GPT concepts, sentiment analysis, language modeling.",
    credits: 3,
    seats: 40,
    filled: 38,
    faculty: "Dr. Priya",
    schedule: "Mon/Wed 02–03:30 PM",
    prereqs: "ML, Linear Algebra"
  },
  {
    id: "CS404",
    name: "Cybersecurity",
    dept: "Computer Science",
    desc: "Network security, cryptography, ethical hacking, penetration testing, security protocols.",
    credits: 3,
    seats: 40,
    filled: 22,
    faculty: "Prof. Venkat",
    schedule: "Tue/Thu 10–11:30 AM",
    prereqs: "Networks, OS"
  },
  {
    id: "CS405",
    name: "Blockchain Technology",
    dept: "Computer Science",
    desc: "Distributed ledger, consensus mechanisms, smart contracts, DeFi, Web3 fundamentals.",
    credits: 3,
    seats: 40,
    filled: 19,
    faculty: "Dr. Mohan",
    schedule: "Fri 10 AM–1 PM",
    prereqs: "Cryptography basics"
  },
  {
    id: "DS401",
    name: "Data Science & Analytics",
    dept: "Data Science",
    desc: "Data wrangling, visualization, statistical modeling, pandas, seaborn, Tableau dashboards.",
    credits: 3,
    seats: 40,
    filled: 31,
    faculty: "Dr. Lakshmi",
    schedule: "Mon/Wed 11 AM–12:30 PM",
    prereqs: "Statistics, Python"
  }
];

// ============================================================
// AI Response Engine — Intent-based responses with Claude API
// ============================================================

const INTENT_PATTERNS = {
  exams: ["exam", "test", "midterm", "midsem", "end sem", "schedule", "timetable", "hall ticket"],
  deadlines: ["deadline", "due", "assignment", "submission", "pending", "overdue"],
  electives: ["elective", "course", "register", "subject", "select", "enroll"],
  attendance: ["attendance", "present", "absent", "bunk", "75%", "detained"],
  grades: ["grade", "cgpa", "gpa", "marks", "result", "score"],
  policies: ["policy", "rule", "regulation", "backlog", "arrear", "fail"],
  calendar: ["calendar", "holiday", "semester", "break", "vacation", "schedule"],
  registration: ["register", "registration", "fee", "dues", "portal"],
};

// Build a system prompt for Claude
function buildSystemPrompt() {
  const today = new Date().toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });
  return `You are EduMind, a friendly and knowledgeable AI academic assistant for a Computer Science student named Arjun Kumar who is in his 3rd year.

Today's date is ${today}.

You have access to this student's academic data:

STUDENT PROFILE:
- Name: Arjun Kumar
- Branch: Computer Science & Engineering
- Year: 3rd Year, Semester 5 (currently), registering for Semester 6
- Roll No: CS21B1042
- CGPA: 8.4

CURRENT COURSES (Sem 5):
- CS301: Data Structures & Algorithms
- CS302: Database Management Systems  
- CS303: Operating Systems
- CS304: Machine Learning
- MA301: Probability & Statistics

UPCOMING EXAMS (Mid-Semester, April–May 2026):
- CS301 DSA: April 26, 2026 — 10:00-12:00 AM — Hall A-101
- CS302 DBMS: April 29, 2026 — 02:00-04:00 PM — Hall B-202
- CS303 OS: May 3, 2026 — 10:00-12:00 AM — Hall A-103
- CS304 ML: May 6, 2026 — 02:00-04:00 PM — Hall C-301
- CS303L OS Lab: May 8, 2026 — 09:00-12:00 AM — Lab Block 2

PENDING DEADLINES:
- ML Assignment #3: April 24, 2026 (TODAY — URGENT)
- OS Lab Report: April 28, 2026
- DSA Problem Set 5: April 30, 2026
- DBMS Project Phase 2: May 2, 2026
- ML Mini Project: May 7, 2026
- Elective Registration Window: May 5–10, 2026

AVAILABLE ELECTIVES FOR SEM 6:
- CS401: Artificial Intelligence (Dr. Rao) — 28/40 seats
- CS402: Cloud Computing (Prof. Sharma) — 35/40 seats
- CS403: Natural Language Processing (Dr. Priya) — 38/40 seats
- CS404: Cybersecurity (Prof. Venkat) — 22/40 seats
- CS405: Blockchain Technology (Dr. Mohan) — 19/40 seats
- DS401: Data Science & Analytics (Dr. Lakshmi) — 31/40 seats

KEY POLICIES:
- Minimum attendance: 75% (below 65% = detained)
- Grading: O(90+)=10, A+(80+)=9, A(70+)=8, B+(60+)=7, B(50+)=6
- Max 3 attempts per subject
- Elective registration: Must pick 2, opens May 5
- Min 18 credits, Max 28 credits per semester

Arjun's current attendance:
- DSA: 88%, DBMS: 82%, OS: 79%, ML: 92%, Stats: 85%

RESPONSE GUIDELINES:
- Be warm, helpful, and concise
- Format responses with clear sections using emojis for readability
- Provide specific actionable advice
- If asked to "register" for electives, acknowledge you'll help guide them to the Electives section
- When giving exam info, always mention hall ticket reminder
- Use bullet points for lists, bold for important items
- Keep responses under 200 words unless detailed info is specifically requested
- End with a helpful follow-up question or tip when appropriate`;
}

// Export for use in app.js
window.ELECTIVES_DATA = ELECTIVES_DATA;
window.buildSystemPrompt = buildSystemPrompt;
