/**
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Element/wheel_event
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Pointer_events
 * @see https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/inert
 */
const deck = document.querySelector("[data-deck]");
const slides = [...deck.querySelectorAll("section")];
const counter = document.querySelector("[data-counter]");
const previous = document.querySelector("[data-previous]");
const next = document.querySelector("[data-next]");

/** Steps between the slides by key. */
const STEPS = {
  ArrowRight: 1,
  ArrowDown: 1,
  PageDown: 1,
  " ": 1,
  ArrowLeft: -1,
  ArrowUp: -1,
  PageUp: -1,
  Home: -Infinity,
  End: Infinity,
};

/** Distance of the wheel that turns a slide, in pixels. */
const WHEEL_DISTANCE = 10;

/** Pause between the wheel events that ends a gesture, in milliseconds. */
const WHEEL_PAUSE = 150;

/** Time after a turn during which the wheel is ignored, in milliseconds. */
const WHEEL_LOCK = 600;

/** Growth of the wheel speed that marks a new gesture during the inertia of the previous one. */
const WHEEL_GROWTH = 2;

/** Part of the window width that a finger passes to turn a slide. */
const SWIPE_PART = 0.1;

let current = 0;

/**
 * Turns the presentation to a slide.
 *
 * - limits the number to the existing slides
 * - moves the slides and turns off the hidden ones
 * - updates the counter and the buttons
 */
function open(index) {
  current = Math.min(Math.max(index, 0), slides.length - 1);
  deck.style.setProperty("--slide", current);
  slides.forEach((slide, i) => {
    slide.inert = i !== current;
  });
  counter.textContent = `${current + 1} / ${slides.length}`;
  previous.disabled = current === 0;
  next.disabled = current === slides.length - 1;
}

addEventListener("keydown", (event) => {
  const step = STEPS[event.key];
  const isButton = event.key === " " && event.target.closest?.("button");
  if (!step || isButton || event.metaKey || event.ctrlKey || event.altKey) {
    return;
  }
  event.preventDefault();
  if (!event.repeat) {
    open(current + step);
  }
});

previous.addEventListener("click", () => open(current - 1));
next.addEventListener("click", () => open(current + 1));

const wheel = {
  distance: 0,
  speed: 0,
  time: -Infinity,
  turnTime: -Infinity,
  isTurned: false,
};

/**
 * Turns one slide per gesture of a wheel or a trackpad.
 *
 * - takes the larger of the two directions
 * - starts a new gesture after a pause or when the speed grows
 * - adds up the distance and turns a slide once per gesture
 */
function handleWheel(event) {
  if (event.ctrlKey) {
    return;
  }
  event.preventDefault();
  const delta =
    Math.abs(event.deltaX) > Math.abs(event.deltaY)
      ? event.deltaX
      : event.deltaY;
  const speed = Math.abs(delta);
  const now = event.timeStamp;
  const isLocked = now - wheel.turnTime < WHEEL_LOCK;
  const isNew =
    now - wheel.time > WHEEL_PAUSE ||
    (speed > WHEEL_DISTANCE && speed > wheel.speed * WHEEL_GROWTH);
  wheel.time = now;
  wheel.speed = speed;
  if (isLocked) {
    return;
  }
  if (wheel.isTurned && isNew) {
    wheel.isTurned = false;
    wheel.distance = 0;
  }
  if (wheel.isTurned) {
    return;
  }
  wheel.distance += delta;
  if (Math.abs(wheel.distance) >= WHEEL_DISTANCE) {
    wheel.isTurned = true;
    wheel.turnTime = now;
    open(current + Math.sign(wheel.distance));
  }
}

addEventListener("wheel", handleWheel, { passive: false });

/** Finger that moves the slide, or null. */
let touch = null;

/**
 * Finishes a swipe.
 *
 * - returns the slides to their places
 * - turns one slide if the finger passed the distance
 */
function finishSwipe(event) {
  if (touch?.id !== event.pointerId) {
    return;
  }
  const distance = event.type === "pointerup" ? event.clientX - touch.x : 0;
  touch = null;
  deck.style.removeProperty("--drag");
  delete deck.dataset.dragged;
  if (Math.abs(distance) > innerWidth * SWIPE_PART) {
    open(current - Math.sign(distance));
  }
}

deck.addEventListener("pointerdown", (event) => {
  if (event.pointerType !== "mouse" && event.isPrimary) {
    touch = { id: event.pointerId, x: event.clientX };
    deck.setPointerCapture(event.pointerId);
    deck.dataset.dragged = "";
  }
});
deck.addEventListener("pointermove", (event) => {
  if (touch?.id === event.pointerId) {
    deck.style.setProperty("--drag", `${event.clientX - touch.x}px`);
  }
});
deck.addEventListener("pointerup", finishSwipe);
deck.addEventListener("pointercancel", finishSwipe);

open(0);
