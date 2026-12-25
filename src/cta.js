// Keep the arrow moving in one direction as it crosses the circular mask.
export function setupCta(link, reduced) {
  const disc = link.querySelector("span");
  const arrow = disc.querySelector("svg");
  const incoming = arrow.cloneNode(true);
  disc.setAttribute("aria-hidden", "true");
  disc.append(incoming);
  let motions = [];

  function stop() {
    motions.forEach((motion) => motion.cancel());
    motions = [];
  }

  function play(delay = 0) {
    stop();
    if (reduced.matches) return;
    const timing = { duration: 720, delay, easing: "ease-in-out" };
    motions = [
      disc.animate(
        [
          { transform: "scale(1)" },
          { transform: "scale(.93)", offset: 0.16 },
          { transform: "scale(1.12)", offset: 0.52 },
          { transform: "scale(1)" },
        ],
        timing,
      ),
      ...[arrow, incoming].map((icon, index) => {
        const start = -index * disc.offsetWidth;
        return icon.animate(
          [
            { transform: `translateX(${start}px)` },
            { transform: `translateX(${start + disc.offsetWidth}px)` },
          ],
          { duration: 560, delay, easing: "cubic-bezier(.52,0,.16,1)" },
        );
      }),
    ];
  }

  link.addEventListener("pointerenter", (event) => {
    if (event.pointerType === "mouse") play();
  });
  link.addEventListener("focus", () => {
    if (link.matches(":focus-visible")) play();
  });
  link.addEventListener("pointerdown", (event) => {
    if (event.pointerType === "mouse" || reduced.matches) return;
    play();
    motions.push(
      disc.animate(
        [
          {},
          {
            backgroundColor: "var(--cream)",
            color: "var(--theme)",
            offset: 0.27,
          },
          {
            backgroundColor: "var(--cream)",
            color: "var(--theme)",
            offset: 0.68,
          },
          {},
        ],
        { duration: 780, easing: "ease-in-out" },
      ),
    );
  });
  reduced.addEventListener("change", stop);
  return play;
}
