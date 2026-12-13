const nav = document.querySelector(".nav-shell");
const menuToggle = document.querySelector(".menu-toggle");
const navLinks = document.querySelector(".nav-links");
const glow = document.querySelector(".cursor-glow");
const modal = document.getElementById("game-modal");
const modalBody = document.getElementById("modal-body");
const modalTitle = document.getElementById("modal-title");
const modalKicker = document.getElementById("modal-kicker");

window.addEventListener("scroll", () => nav.classList.toggle("scrolled", window.scrollY > 30));

menuToggle.addEventListener("click", () => {
  const isOpen = navLinks.classList.toggle("open");
  menuToggle.classList.toggle("open", isOpen);
  menuToggle.setAttribute("aria-expanded", isOpen);
});

document.querySelectorAll(".nav-links a").forEach((link) => {
  link.addEventListener("click", () => {
    navLinks.classList.remove("open");
    menuToggle.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
  });
});

window.addEventListener("pointermove", (event) => {
  if (glow) {
    glow.style.left = `${event.clientX}px`;
    glow.style.top = `${event.clientY}px`;
  }
});

const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });

document.querySelectorAll(".reveal").forEach((element, index) => {
  element.style.transitionDelay = `${Math.min(index % 4, 3) * 70}ms`;
  observer.observe(element);
});

const countObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    const element = entry.target;
    const target = Number(element.dataset.count);
    let current = 0;
    const step = Math.max(1, Math.ceil(target / 40));
    const timer = setInterval(() => {
      current = Math.min(target, current + step);
      element.textContent = current;
      if (current === target) clearInterval(timer);
    }, 30);
    countObserver.unobserve(element);
  });
}, { threshold: 0.7 });
document.querySelectorAll("[data-count]").forEach((element) => countObserver.observe(element));

const rankButton = document.getElementById("rank-button");
const rankName = document.getElementById("rank-name");
const rankIcon = document.getElementById("rank-icon");
const rankModal = document.getElementById("rank-modal");
const managerModal = document.getElementById("manager-modal");
const rankForm = document.getElementById("rank-form");
const rankMessage = document.getElementById("rank-message");
const welcomeScreen = document.getElementById("welcome-screen");
const fullScreenMessage = document.getElementById("full-screen-message");

function setManagerRank(active) {
  if (active) {
    rankName.textContent = "المدير";
    rankIcon.textContent = "👑";
    rankButton.classList.add("manager");
  } else {
    rankName.textContent = "لاعب";
    rankIcon.textContent = "🎮";
    rankButton.classList.remove("manager");
  }
}

setManagerRank(localStorage.getItem("abdullah-role") === "manager");

rankButton.addEventListener("click", () => {
  if (localStorage.getItem("abdullah-role") === "manager") {
    managerModal.showModal();
  } else {
    rankModal.showModal();
  }
});

document.querySelector(".rank-close").addEventListener("click", () => rankModal.close());
document.querySelector(".manager-close").addEventListener("click", () => managerModal.close());

rankForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const code = document.getElementById("rank-code").value.trim();
  if (code === "7788") {
    localStorage.setItem("abdullah-role", "manager");
    setManagerRank(true);
    rankMessage.textContent = "تمت ترقية رتبتك إلى المدير 👑";
    setTimeout(() => {
      rankModal.close();
      managerModal.showModal();
    }, 700);
  } else {
    rankMessage.textContent = "رمز الرتبة غير صحيح";
  }
});

document.getElementById("show-screen-message").addEventListener("click", () => {
  const text = document.getElementById("screen-message").value.trim();
  if (!text) return;
  document.getElementById("full-screen-text").textContent = text;
  managerModal.close();
  fullScreenMessage.classList.add("show");
});

document.getElementById("full-screen-close").addEventListener("click", () => {
  fullScreenMessage.classList.remove("show");
});

if (!sessionStorage.getItem("abdullah-welcome-shown")) {
  welcomeScreen.classList.add("show");
  sessionStorage.setItem("abdullah-welcome-shown", "true");
}
document.getElementById("welcome-close").addEventListener("click", () => {
  welcomeScreen.classList.remove("show");
});

document.querySelector(".modal-close").addEventListener("click", () => modal.close());
modal.addEventListener("click", (event) => {
  if (event.target === modal) modal.close();
});

document.querySelectorAll("[data-game]").forEach((card) => {
  card.querySelector(".play-button").addEventListener("click", () => {
    const game = card.dataset.game;
    modalBody.innerHTML = "";
    if (game === "reaction") openReaction();
    if (game === "memory") openMemory();
    if (game === "xo") openXO();
    modal.showModal();
  });
});

function openReaction() {
  modalKicker.textContent = "تحدي رد الفعل";
  modalTitle.textContent = "اضغط بأسرع وقت";
  let state = "ready";
  let timer = null;
  let startTime = 0;
  modalBody.innerHTML = `
    <div class="reaction-arena" id="reaction-arena">جاهز؟</div>
    <div class="game-status" id="reaction-status">اضغط على البداية</div>
  `;
  const arena = document.getElementById("reaction-arena");
  const status = document.getElementById("reaction-status");
  arena.addEventListener("click", () => {
    if (state === "ready" || state === "result") {
      state = "waiting";
      arena.className = "reaction-arena wait";
      arena.textContent = "انتظر...";
      status.textContent = "لا تضغط قبل ظهور اللون الأخضر";
      const delay = 900 + Math.random() * 2200;
      timer = setTimeout(() => {
        state = "go";
        arena.className = "reaction-arena go";
        arena.textContent = "اضغط!";
        status.textContent = "سريع!";
        startTime = performance.now();
      }, delay);
    } else if (state === "waiting") {
      clearTimeout(timer);
      state = "result";
      arena.className = "reaction-arena";
      arena.textContent = "مبكّر";
      status.textContent = "انتظر اللون الأخضر ثم حاول مجددًا";
    } else if (state === "go") {
      const reaction = Math.round(performance.now() - startTime);
      state = "result";
      arena.className = "reaction-arena";
      arena.textContent = `${reaction}ms`;
      status.textContent = reaction < 250 ? "رد فعل ممتاز!" : "محاولة جيدة، جرّب مرة ثانية";
    }
  });
}

function openMemory() {
  modalKicker.textContent = "تحدي التركيز";
  modalTitle.textContent = "طابق الرموز";
  const symbols = ["★","●","◆","▲","★","●","◆","▲"];
  const cards = symbols.sort(() => Math.random() - 0.5);
  let open = [];
  let matched = 0;
  modalBody.innerHTML = `<div class="memory-board" id="memory-board"></div><div class="game-status" id="memory-status">أوجد الأزواج الأربعة</div>`;
  const board = document.getElementById("memory-board");
  const status = document.getElementById("memory-status");
  cards.forEach((symbol, index) => {
    const card = document.createElement("button");
    card.className = "memory-card";
    card.textContent = symbol;
    card.dataset.symbol = symbol;
    card.dataset.index = index;
    card.addEventListener("click", () => {
      if (card.classList.contains("open") || card.classList.contains("matched") || open.length === 2) return;
      card.classList.add("open");
      open.push(card);
      if (open.length === 2) {
        if (open[0].dataset.symbol === open[1].dataset.symbol) {
          open.forEach((item) => item.classList.add("matched"));
          open = [];
          matched += 2;
          status.textContent = matched === cards.length ? "رائع! أكملت التحدي" : `${matched / 2} أزواج اكتملت`;
        } else {
          const current = [...open];
          setTimeout(() => current.forEach((item) => item.classList.remove("open")), 650);
          open = [];
        }
      }
    });
    board.appendChild(card);
  });
}

function openXO() {
  modalKicker.textContent = "لعبة لوحية";
  modalTitle.textContent = "إكس أو";
  modalBody.innerHTML = `
    <div class="xo-board" id="xo-board"></div>
    <div class="game-status" id="xo-status">دورك: X</div>
    <button class="xo-reset" type="button" id="xo-reset">إعادة اللعب</button>
  `;
  const board = document.getElementById("xo-board");
  const status = document.getElementById("xo-status");
  let cells = Array(9).fill("");
  let player = "X";
  let ended = false;

  function render() {
    board.innerHTML = "";
    cells.forEach((value, index) => {
      const cell = document.createElement("button");
      cell.className = `xo-cell ${value === "O" ? "o" : ""}`;
      cell.textContent = value;
      cell.addEventListener("click", () => move(index));
      board.appendChild(cell);
    });
  }

  function move(index) {
    if (cells[index] || ended) return;
    cells[index] = player;
    render();
    const wins = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
    const winner = wins.find((line) => line.every((i) => cells[i] === player));
    if (winner) {
      ended = true;
      status.textContent = `${player} فاز!`;
    } else if (cells.every(Boolean)) {
      ended = true;
      status.textContent = "تعادل!";
    } else {
      player = player === "X" ? "O" : "X";
      status.textContent = `دورك: ${player}`;
    }
  }

  document.getElementById("xo-reset").addEventListener("click", () => {
    cells = Array(9).fill("");
    player = "X";
    ended = false;
    status.textContent = "دورك: X";
    render();
  });
  render();
}
