import {
  animationFrameId,
  resetFrameCount,
  resumeStoredAnimation,
  setAnimationFrameId,
} from "../main";

let isAnimationPaused = false;

export function initMenuListeners() {
  const menuBtn = document.getElementById("btn-menu-toggle");
  const menuIcon = document.getElementById("menu-icon");
  const dropdown = document.getElementById("hamburger-dropdown");
  const stopBtn = document.getElementById("btn-stop-animation");
  const restartBtn = document.getElementById("btn-restart-animation");

  if (!menuBtn || !menuIcon || !dropdown || !stopBtn || !restartBtn) {
    throw new Error("Menu elements not found");
  }

  const closeMenu = () => {
    dropdown.classList.add("hidden");
    menuBtn.setAttribute("aria-expanded", "false");
    menuIcon.classList.add("fa-bars");
    menuIcon.classList.remove("fa-xmark");
  };

  menuBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    const isOpen = !dropdown.classList.contains("hidden");
    dropdown.classList.toggle("hidden");
    menuBtn.setAttribute("aria-expanded", String(!isOpen));
    menuIcon.classList.toggle("fa-bars", isOpen);
    menuIcon.classList.toggle("fa-xmark", !isOpen);
  });

  document.addEventListener("click", (e) => {
    if (
      !(e.target instanceof Node) ||
      (!dropdown.contains(e.target) && !menuBtn.contains(e.target))
    ) {
      closeMenu();
    }
  });

  function isEditableOrInteractiveTarget(target: EventTarget | null): boolean {
    if (!(target instanceof HTMLElement)) return false;

    if (target.isContentEditable) return true;
    if (["INPUT", "SELECT", "TEXTAREA"].includes(target.tagName)) return true;

    return Boolean(
      target.closest(
        '[role="button"], [role="slider"], [role="checkbox"], [role="tab"], [role="menuitem"], [role="textbox"], [role="combobox"], [role="listbox"]'
      )
    );
  }

  function handleStopAnimationKeydown(e: KeyboardEvent): void {
    if (e.repeat) return;

    const isExactShiftSpace =
      e.code === "Space" && e.shiftKey && !e.altKey && !e.ctrlKey && !e.metaKey;

    if (!isExactShiftSpace) return;
    if (isEditableOrInteractiveTarget(e.target)) return;

    console.log("Shift+Spacebar pressed, toggling animation.");
    e.preventDefault();
    toggleAnimation();
  }

  document.addEventListener("keydown", handleStopAnimationKeydown);

  document.querySelectorAll<HTMLElement>(".menu-toggle-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const isActive = btn.dataset.active === "true";
      const nextState = !isActive;
      btn.dataset.active = String(nextState);

      const dot = btn.querySelector(".status-dot");

      if (!dot) {
        throw new Error("Status dot not found in menu button");
      }

      if (nextState) {
        btn.className =
          "menu-toggle-btn w-full px-3 py-2 rounded-lg bg-amber-500/20 text-amber-400 border border-amber-500/30 hover:bg-amber-500/30 text-sm flex items-center justify-between transition text-left";
        dot.classList.replace("bg-zinc-600", "bg-amber-400");
      } else {
        btn.className =
          "menu-toggle-btn w-full px-3 py-2 rounded-lg bg-zinc-800/80 text-zinc-400 border border-transparent hover:bg-zinc-700 text-sm flex items-center justify-between transition text-left";
        dot.classList.replace("bg-amber-400", "bg-zinc-600");
      }

      window.dispatchEvent(
        new CustomEvent("sim:toggle-control", {
          detail: { enabled: nextState, id: btn.id },
        })
      );
    });
  });

  stopBtn.addEventListener("click", () => {
    stopAnimation();
    closeMenu();
  });

  restartBtn.addEventListener("click", () => {
    restartAnimation();
    closeMenu();
  });
}

export function stopAnimation() {
  console.log("Stopping animation...", animationFrameId);
  
  if (animationFrameId !== null) {
    cancelAnimationFrame(animationFrameId);
    setAnimationFrameId(null);
  }

  isAnimationPaused = true;
  console.log("Animation stopped.");
}

export function toggleAnimation() {
  if (isAnimationPaused) {
    isAnimationPaused = false;
    resumeStoredAnimation();
    console.log("Animation resumed.");
  } else {
    stopAnimation();
  }
}

function restartAnimation() {
  if (animationFrameId !== null) {
    cancelAnimationFrame(animationFrameId);
    setAnimationFrameId(null);
  }

  isAnimationPaused = false;
  resetFrameCount();
  resumeStoredAnimation();
  console.log("Animation restarted.");
}
