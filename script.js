const yesBtn = document.getElementById("yes");
const noBtn = document.getElementById("no");
const screen1 = document.getElementById("screen1");
const screen2 = document.getElementById("screen2");
const loveMessage = document.getElementById("loveMessage");
const mainPhoto = document.getElementById("mainPhoto");

let yesScale = 1;
let noScale = 1;
let clickCount = 0;
let fullscreenYes = false;
let photoIndex = 0;

/* ---------------- MESSAGES ---------------- */
const messages = [
  "Lahh, ayaw mo? 🥺",
  "Please babuuu 🥺",
  "Dimo ako love? 🥺💔",
  "Dalii naaa 😭",
  "Pleaseeeee 😭😭",
  "Iiyak talaga ako 😢",
  "Stop clicking NO 😡",
  "Last chance na talaga 😈",
  "You're mine now 😈💖"
];

/* ---------------- PHOTOS ---------------- */
const photos = [
  "photo1.jpg",
  "photo2.jpg",
  "photo3.jpg",
  "photo4.jpg",
  "photo5.jpg",
  "photo6.jpg",
  "photo7.jpg",
  "photo8.jpg",
  "photo9.jpg"
];

/* ---------------- PHOTO SEQUENCE ---------------- */
function changePhoto() {
  if (photoIndex < photos.length - 1) {
    photoIndex++;
    mainPhoto.src = photos[photoIndex];
  }
}

/* ---------------- HEARTS ---------------- */
function createHeart() {
  const heart = document.createElement("div");
  heart.className = "heart";
  heart.textContent = "💖";
  heart.style.left = Math.random() * window.innerWidth + "px";
  heart.style.top = window.innerHeight + "px";
  document.body.appendChild(heart);
  setTimeout(() => heart.remove(), 4000);
}

/* ---------------- SCREEN SHAKE ---------------- */
function screenShake() {
  document.body.style.transform = "translateX(4px)";
  setTimeout(() => {
    document.body.style.transform = "translateX(-4px)";
    setTimeout(() => {
      document.body.style.transform = "translateX(0)";
    }, 40);
  }, 40);
}

/* ---------------- COLLISION HELPERS ---------------- */
function overlaps(a, b) {
  return !(
    a.x + a.w < b.x ||
    a.x > b.x + b.w ||
    a.y + a.h < b.y ||
    a.y > b.y + b.h
  );
}

function randomPos(w, h, padding = 16) {
  return {
    x: Math.random() * (window.innerWidth - w - padding),
    y: Math.random() * (window.innerHeight - h - padding)
  };
}

/* ---------------- MESSAGE MOVE ---------------- */
function moveMessage(avoidRects = []) {
  if (fullscreenYes || yesScale > 2.5) return;

  loveMessage.style.position = "fixed";

  const rect = loveMessage.getBoundingClientRect();
  const w = rect.width;
  const h = rect.height;

  for (let i = 0; i < 40; i++) {
    const pos = randomPos(w, h);
    const test = { x: pos.x, y: pos.y, w, h };

    if (!avoidRects.some(r => overlaps(test, r))) {
      loveMessage.style.left = pos.x + "px";
      loveMessage.style.top = pos.y + "px";
      return;
    }
  }

  /* fallback */
  loveMessage.style.left = "50%";
  loveMessage.style.top = "20px";
  loveMessage.style.transform = "translateX(-50%)";
}

/* ---------------- BUTTON MOVE ---------------- */
function moveButtons() {
  if (fullscreenYes) return;

  yesBtn.style.position = "fixed";
  noBtn.style.position = "fixed";

  const photoRect = mainPhoto.getBoundingClientRect();

  const yesW = yesBtn.offsetWidth * yesScale;
  const yesH = yesBtn.offsetHeight * yesScale;
  const noW = noBtn.offsetWidth * noScale;
  const noH = noBtn.offsetHeight * noScale;

  let yesPos, noPos;

  for (let i = 0; i < 40; i++) {
    yesPos = randomPos(yesW, yesH);
    noPos = randomPos(noW, noH);

    const yesRect = { x: yesPos.x, y: yesPos.y, w: yesW, h: yesH };
    const noRect = { x: noPos.x, y: noPos.y, w: noW, h: noH };
    const photo = {
      x: photoRect.left,
      y: photoRect.top,
      w: photoRect.width,
      h: photoRect.height
    };

    if (
      !overlaps(yesRect, noRect) &&
      !overlaps(yesRect, photo) &&
      !overlaps(noRect, photo)
    ) {
      break;
    }
  }

  yesBtn.style.left = yesPos.x + "px";
  yesBtn.style.top = yesPos.y + "px";
  noBtn.style.left = noPos.x + "px";
  noBtn.style.top = noPos.y + "px";

  yesBtn.style.transform = `scale(${yesScale})`;
  noBtn.style.transform = `scale(${noScale})`;

  moveMessage([
    { x: yesPos.x, y: yesPos.y, w: yesW, h: yesH },
    { x: noPos.x, y: noPos.y, w: noW, h: noH },
    {
      x: photoRect.left,
      y: photoRect.top,
      w: photoRect.width,
      h: photoRect.height
    }
  ]);
}

/* ---------------- NO CLICK ---------------- */
noBtn.addEventListener("click", () => {
  clickCount++;

  loveMessage.textContent =
    messages[Math.min(clickCount - 1, messages.length - 1)];

  yesScale += 0.35 + clickCount * 0.06;
  noScale = Math.max(0.55, noScale - 0.07);

  moveButtons();
  changePhoto();
  screenShake();

  for (let i = 0; i < Math.min(clickCount, 6); i++) {
    createHeart();
  }

  if (clickCount >= messages.length && !fullscreenYes) {
    fullscreenYes = true;

    noBtn.style.display = "none";

    yesBtn.textContent = "YES 💖";
    yesBtn.style.position = "fixed";
    yesBtn.style.inset = "0";
    yesBtn.style.width = "100vw";
    yesBtn.style.height = "100vh";
    yesBtn.style.borderRadius = "0";
    yesBtn.style.fontSize = "clamp(2.5rem, 10vw, 5rem)";
    yesBtn.style.transform = "scale(1)";
    yesBtn.style.zIndex = "9999";

    loveMessage.textContent = "You tried… but love wins 😈💘";

    const rain = setInterval(createHeart, 80);
    setTimeout(() => clearInterval(rain), 1200);
  }
});

/* ---------------- YES CLICK ---------------- */
yesBtn.addEventListener("click", () => {
  confetti({
    particleCount: 300,
    spread: 120,
    origin: { y: 0.6 }
  });

  const interval = setInterval(createHeart, 120);

  setTimeout(() => {
    clearInterval(interval);
    screen1.classList.remove("active");
    screen2.classList.add("active");
  }, 1500);
});


