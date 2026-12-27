/**
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Element/scrollTo
 * @see https://developer.mozilla.org/en-US/docs/Web/API/ResizeObserver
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

let current = 0;
let width = deck.clientWidth;

/**
 * Makes a slide current.
 *
 * - limits the number to the existing slides
 * - updates the counter and the buttons
 */
function select(index) {
  current = Math.min(Math.max(index, 0), slides.length - 1);
  counter.textContent = `${current + 1} / ${slides.length}`;
  previous.disabled = current === 0;
  next.disabled = current === slides.length - 1;
}

/**
 * Turns the presentation to a slide.
 *
 * - makes the slide current
 * - scrolls to it
 */
function open(index, behavior = "smooth") {
  select(index);
  deck.scrollTo({ left: current * deck.clientWidth, behavior });
}

addEventListener("keydown", (event) => {
  const step = STEPS[event.key];
  const isButton = event.key === " " && event.target.closest("button");
  if (!step || isButton || event.metaKey || event.ctrlKey || event.altKey) {
    return;
  }
  event.preventDefault();
  open(current + step);
});

previous.addEventListener("click", () => open(current - 1));
next.addEventListener("click", () => open(current + 1));

deck.addEventListener("scrollend", () => {
  if (deck.clientWidth === width) {
    select(Math.round(deck.scrollLeft / width));
  }
});

new ResizeObserver(() => {
  width = deck.clientWidth;
  open(current, "instant");
}).observe(deck);

select(0);
