const music = document.getElementById("birthdayMusic");
const audioPrompt = document.getElementById("audioPrompt");
const audioPromptMessage = document.getElementById("audioPromptMessage");
const playMusicButton = document.getElementById("playMusicButton");
const musicToggle = document.getElementById("musicToggle");
const musicToggleLabel = document.getElementById("musicToggleLabel");
let musicEnabled = true;

async function playMusic() {
  if (!musicEnabled) return;

  try {
    await music.play();
    audioPrompt.hidden = true;
  } catch (error) {
    console.error("Could not autoplay birthday music.", error);
    audioPromptMessage.textContent = error.name === "NotAllowedError"
      ? "Trình duyệt chặn tự phát. Chạm để bật nhạc."
      : "Không phát được nhạc. Chạm để thử lại.";
    audioPrompt.hidden = false;
  }
  updateMusicToggle();
}

function updateMusicToggle() {
  const isPlaying = !music.paused && !music.ended;
  musicToggle.setAttribute("aria-pressed", String(isPlaying));
  musicToggle.setAttribute("aria-label", isPlaying ? "Tắt nhạc" : "Bật nhạc");
  musicToggleLabel.textContent = isPlaying ? "Tắt nhạc" : "Bật nhạc";
}

playMusicButton.addEventListener("click", playMusic);
musicToggle.addEventListener("click", () => {
  if (music.paused) {
    musicEnabled = true;
    playMusic();
  } else {
    musicEnabled = false;
    music.pause();
    audioPrompt.hidden = true;
  }
  updateMusicToggle();
});
music.addEventListener("play", updateMusicToggle);
music.addEventListener("pause", updateMusicToggle);
music.addEventListener("error", () => {
  console.error("Could not load the birthday audio sources.", music.error);
  audioPromptMessage.textContent = "Không tải được các định dạng nhạc dự phòng.";
  audioPrompt.hidden = false;
  updateMusicToggle();
});

playMusic();
