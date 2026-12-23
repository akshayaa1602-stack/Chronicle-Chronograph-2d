(() => {
  const SVG_NS = "http://www.w3.org/2000/svg";

  // DOM Elements
  const timeDisplay = document.getElementById("time-display");
  const startPauseBtn = document.getElementById("start-pause-btn");
  const lapBtn = document.getElementById("lap-btn");
  const resetBtn = document.getElementById("reset-btn");
  const lapsBody = document.getElementById("laps-body");
  const lapCount = document.getElementById("lap-count");

  const secondHand = document.getElementById("second-hand");
  const minuteHand = document.getElementById("minute-hand");
  const tenthHand = document.getElementById("tenth-hand");

  // State
  let isRunning = false;
  let startTime = 0;
  let elapsedBeforePause = 0;
  let animationFrameId = null;
  let laps = [];

  /**
   * Build radial tick marks for an SVG dial group.
   */
  function buildTicks(containerId, count, radius, majorEvery, majorLen, minorLen) {
    const group = document.getElementById(containerId);
    if (!group) return;

    for (let i = 0; i < count; i++) {
      const angle = (i / count) * 360;
      const isMajor = i % majorEvery === 0;
      const len = isMajor ? majorLen : minorLen;

      const line = document.createElementNS(SVG_NS, "line");
      line.setAttribute("x1", "0");
      line.setAttribute("y1", String(-radius));
      line.setAttribute("x2", "0");
      line.setAttribute("y2", String(-(radius - len)));
      line.setAttribute("stroke", isMajor ? "#e5e9f0" : "#4b5873");
      line.setAttribute("stroke-width", isMajor ? "2" : "1");
      line.setAttribute("stroke-linecap", "round");
      line.setAttribute(
        "transform",
        containerId === "main-ticks"
          ? `translate(200, 200) rotate(${angle})`
          : `rotate(${angle})`
      );
      group.appendChild(line);
    }
  }

  /**
   * Format milliseconds into HH:MM:SS.cc
   */
  function formatTime(ms) {
    const totalCentiseconds = Math.floor(ms / 10);
    const centiseconds = totalCentiseconds % 100;
    const totalSeconds = Math.floor(totalCentiseconds / 100);
    const seconds = totalSeconds % 60;
    const totalMinutes = Math.floor(totalSeconds / 60);
    const minutes = totalMinutes % 60;
    const hours = Math.floor(totalMinutes / 60);

    const pad = (n) => String(n).padStart(2, "0");
    return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}.${pad(centiseconds)}`;
  }

  function getCurrentElapsed() {
    if (!isRunning) return elapsedBeforePause;
    return elapsedBeforePause + (performance.now() - startTime);
  }

  function updateDisplay(ms) {
    timeDisplay.textContent = formatTime(ms);

    const totalSeconds = ms / 1000;
    const secondAngle = (totalSeconds % 60) * 6;
    const minuteAngle = ((totalSeconds / 60) % 60) * 6;
    const tenthAngle = ((ms % 1000) / 100) * 36;

    secondHand.setAttribute("transform", `translate(200, 200) rotate(${secondAngle})`);
    minuteHand.setAttribute("transform", `rotate(${minuteAngle})`);
    tenthHand.setAttribute("transform", `rotate(${tenthAngle})`);
  }

  function tick() {
    updateDisplay(getCurrentElapsed());
    if (isRunning) {
      animationFrameId = requestAnimationFrame(tick);
    }
  }

  function updateButtons() {
    startPauseBtn.textContent = isRunning ? "Pause" : elapsedBeforePause > 0 ? "Resume" : "Start";
    startPauseBtn.classList.toggle("is-running", isRunning);
    lapBtn.disabled = !isRunning;
    resetBtn.disabled = isRunning || elapsedBeforePause === 0;
  }

  function startPause() {
    if (isRunning) {
      elapsedBeforePause = getCurrentElapsed();
      isRunning = false;
      cancelAnimationFrame(animationFrameId);
      updateDisplay(elapsedBeforePause);
    } else {
      startTime = performance.now();
      isRunning = true;
      animationFrameId = requestAnimationFrame(tick);
    }
    updateButtons();
  }

  function recordLap() {
    if (!isRunning) return;
    const total = getCurrentElapsed();
    const previousTotal = laps.length > 0 ? laps[laps.length - 1].total : 0;
    const split = total - previousTotal;

    laps.push({
      number: laps.length + 1,
      split,
      total,
    });

    renderLaps();
  }

  function reset() {
    if (isRunning) return;
    elapsedBeforePause = 0;
    laps = [];
    updateDisplay(0);
    renderLaps();
    updateButtons();
  }

  function renderLaps() {
    lapCount.textContent = `${laps.length} ${laps.length === 1 ? "lap" : "laps"}`;

    if (laps.length === 0) {
      lapsBody.innerHTML = `
        <tr class="empty-row">
          <td colspan="3">Press Start and record a lap to track splits.</td>
        </tr>
      `;
      return;
    }

    let fastestSplit = Infinity;
    let slowestSplit = -Infinity;

    if (laps.length >= 2) {
      for (const lap of laps) {
        if (lap.split < fastestSplit) fastestSplit = lap.split;
        if (lap.split > slowestSplit) slowestSplit = lap.split;
      }
    }

    // Show newest laps at the top
    const rows = [...laps].reverse().map((lap) => {
      let rowClass = "";
      if (laps.length >= 2) {
        if (lap.split === fastestSplit) rowClass = "lap-fastest";
        else if (lap.split === slowestSplit) rowClass = "lap-slowest";
      }

      return `
        <tr class="${rowClass}">
          <td>#${lap.number}</td>
          <td>${formatTime(lap.split)}</td>
          <td>${formatTime(lap.total)}</td>
        </tr>
      `;
    });

    lapsBody.innerHTML = rows.join("");
  }

  // Event Listeners
  startPauseBtn.addEventListener("click", startPause);
  lapBtn.addEventListener("click", recordLap);
  resetBtn.addEventListener("click", reset);

  document.addEventListener("keydown", (event) => {
    if (event.target.tagName === "INPUT" || event.target.tagName === "TEXTAREA") {
      return;
    }
    if (event.code === "Space") {
      event.preventDefault();
      startPause();
    } else if (event.key === "l" || event.key === "L") {
      recordLap();
    } else if (event.key === "r" || event.key === "R") {
      reset();
    }
  });

  // Initialize dial ticks and display
  buildTicks("main-ticks", 60, 174, 5, 14, 7);
  buildTicks("minute-ticks", 60, 42, 5, 7, 3);
  buildTicks("tenth-ticks", 10, 42, 1, 7, 4);
  updateDisplay(0);
  updateButtons();
})();
