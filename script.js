const animation = document.getElementById("cakeAnimation");
const music = document.getElementById("birthdayMusic");
const audioPrompt = document.getElementById("audioPrompt");
const audioPromptMessage = document.getElementById("audioPromptMessage");
const playMusicButton = document.getElementById("playMusicButton");

async function playMusic() {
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
}

playMusicButton.addEventListener("click", playMusic);
music.addEventListener("error", () => {
  console.error("Could not load the birthday audio sources.", music.error);
  audioPromptMessage.textContent = "Không tải được các định dạng nhạc dự phòng.";
  audioPrompt.hidden = false;
});

playMusic();

window.addEventListener("keydown", (event) => {
  if (event.code === "Space") {
    event.preventDefault();
    if (music.paused && !music.ended) {
      playMusic();
    }
    if (animation.paused) {
      animation.play();
    } else {
      animation.pause();
    }
  } else if (event.key.toLowerCase() === "r") {
    animation.currentTime = 0;
    animation.play();
  }
});

animation.addEventListener("click", () => {
  if (music.paused && !music.ended) {
    playMusic();
  }
  if (animation.paused) {
    animation.play();
  } else {
    animation.pause();
  }
});
