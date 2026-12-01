// A soft jazz loop made with the Web Audio API, so no audio file is needed.
// Browsers only allow sound after a click, so music starts from the button.
const BEAT = 60 / 76; // seconds per beat (76 BPM)

// One bar each. Numbers are MIDI notes (60 = middle C).
const BARS = [
  { chord: [53, 57, 60, 64], bass: [38, 41, 45, 44], melody: [76, 72] }, // Dm9
  { chord: [53, 57, 59, 64], bass: [43, 41, 38, 37], melody: [74, 71] }, // G13
  { chord: [52, 55, 59, 62], bass: [36, 40, 43, 44], melody: [71, 67] }, // Cmaj9
  { chord: [49, 55, 58, 61], bass: [45, 43, 40, 39], melody: [70, 73] }, // A7(b9)
];

let audio, master, musicTimer, nextTime, bar;

const volume = () => ($("volume").value / 100) * 0.8;

function note(midi, start, length, loudness, type = "sine") {
  const osc = audio.createOscillator();
  const gain = audio.createGain();
  osc.type = type;
  osc.frequency.value = 440 * 2 ** ((midi - 69) / 12);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(loudness, start + 0.03);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
  osc.connect(gain).connect(master);
  osc.start(start);
  osc.stop(start + length + 0.05);
}

// A short burst of filtered noise that sounds like a drum brush
function brush(start, loudness) {
  const buffer = audio.createBuffer(1, audio.sampleRate * 0.12, audio.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / data.length) ** 2;
  }
  const source = audio.createBufferSource();
  const filter = audio.createBiquadFilter();
  const gain = audio.createGain();
  source.buffer = buffer;
  filter.type = "highpass";
  filter.frequency.value = 6000;
  gain.gain.value = loudness;
  source.connect(filter).connect(gain).connect(master);
  source.start(start);
}

function playBar({ chord, bass, melody }, start) {
  // Electric piano chords on beat 1 and just after beat 2
  chord.forEach((n) => {
    note(n, start, BEAT * 1.5, 0.07);
    note(n, start + BEAT * 1.66, BEAT * 2, 0.05);
  });
  // Walking bass and light swing brushes
  bass.forEach((n, i) => {
    note(n, start + i * BEAT, BEAT * 0.9, 0.18, "triangle");
    brush(start + i * BEAT, i % 2 ? 0.09 : 0.04);
    if (i % 2) brush(start + (i + 0.66) * BEAT, 0.03);
  });
  // A gentle melody that sometimes rests
  melody.forEach((n, i) => {
    if (Math.random() < 0.6) note(n, start + (i * 2 + 0.66) * BEAT, BEAT * 1.2, 0.05);
  });
}

// Schedule bars shortly before they are needed
function schedule() {
  if (nextTime < audio.currentTime) nextTime = audio.currentTime + 0.1;
  while (nextTime < audio.currentTime + 1.5) {
    playBar(BARS[bar % BARS.length], nextTime);
    nextTime += BEAT * 4;
    bar++;
  }
}

function startMusic() {
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) return alert("This browser cannot play the music.");
  audio = new AudioContext();
  master = audio.createGain();
  master.gain.value = volume();
  master.connect(audio.destination);
  audio.resume();
  bar = 0;
  nextTime = audio.currentTime + 0.1;
  schedule();
  musicTimer = setInterval(schedule, 250);
}

function stopMusic() {
  clearInterval(musicTimer);
  audio.close();
  audio = null;
}

$("music-btn").addEventListener("click", () => {
  if (audio) stopMusic();
  else startMusic();
  $("music-btn").textContent = audio ? "⏸️ Pause jazz" : "🎷 Play jazz";
  $("music-btn").setAttribute("aria-pressed", String(Boolean(audio)));
});

$("volume").value = load("volume", 40);
$("volume").addEventListener("input", () => {
  if (master) master.gain.value = volume();
  save("volume", Number($("volume").value));
});
