// Add your own questions here.
// "answer" is the position of the correct option, counting from 0.
const SETTINGS = { timeLimit: 30 };

const QUIZ = {
  "Networking": [
    { q: "Which device forwards packets between different networks?",
      options: ["Hub", "Switch", "Router", "Repeater"], answer: 2,
      why: "A router uses IP addresses to forward packets between networks." },
    { q: "How many bits are in an IPv4 address?",
      options: ["16", "32", "64", "128"], answer: 1,
      why: "IPv4 uses 32 bits. IPv6 uses 128 bits." },
    { q: "Which protocol automatically gives IP addresses to devices?",
      options: ["DNS", "FTP", "DHCP", "SMTP"], answer: 2,
      why: "DHCP assigns IP settings automatically." },
    { q: "What does DNS mainly do?",
      options: ["Encrypts files", "Translates domain names to IP addresses", "Sends email", "Blocks viruses"], answer: 1,
      why: "DNS lets you type a name instead of an IP address." },
    { q: "At which OSI layer does IP work?",
      options: ["Physical", "Data Link", "Network", "Transport"], answer: 2,
      why: "IP belongs to Layer 3, the Network layer." }
  ],
  "Cybersecurity": [
    { q: "What is phishing?",
      options: ["Tricking people into giving away information", "Speeding up a network", "Backing up data", "Cleaning a hard drive"], answer: 0,
      why: "Phishing uses fake messages or websites to fool people." },
    { q: "What does the C in the CIA triad stand for?",
      options: ["Control", "Confidentiality", "Cryptography", "Compliance"], answer: 1,
      why: "CIA means Confidentiality, Integrity and Availability." },
    { q: "Which is the strongest way to protect an account?",
      options: ["A short password", "Your birthday", "One password for all sites", "A unique password plus two-factor authentication"], answer: 3,
      why: "A second factor helps even if your password is stolen." },
    { q: "What is the default port for HTTPS?",
      options: ["21", "25", "80", "443"], answer: 3,
      why: "HTTPS uses port 443. HTTP uses port 80." },
    { q: "What does a firewall do?",
      options: ["Filters network traffic using rules", "Cools the CPU", "Compresses files", "Creates web pages"], answer: 0,
      why: "A firewall allows or blocks traffic based on its rules." }
  ],
  "HTML & Web": [
    { q: "What does HTML stand for?",
      options: ["HyperText Markup Language", "High Tech Modern Language", "Hyper Transfer Machine Language", "Home Tool Markup Language"], answer: 0,
      why: "HTML describes the structure of a web page." },
    { q: "Which tag creates a link?",
      options: ["<link>", "<a>", "<href>", "<url>"], answer: 1,
      why: "<a> creates a hyperlink. href is its attribute." },
    { q: "Which language mainly controls the style of a web page?",
      options: ["HTML", "SQL", "CSS", "Git"], answer: 2,
      why: "CSS controls colors, layout and fonts." },
    { q: "Which tag is used for the largest heading level?",
      options: ["<h6>", "<head>", "<heading>", "<h1>"], answer: 3,
      why: "<h1> is the top heading level." },
    { q: "Which Git command saves staged changes to history?",
      options: ["git push", "git commit", "git add", "git clone"], answer: 1,
      why: "git commit records changes locally. git push uploads them." }
  ]
};
