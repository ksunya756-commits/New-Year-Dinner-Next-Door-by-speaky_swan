const scenes = [
  {
    title: "Two Doors", speaker: "Voice message · Courier",
    description: "On the landing, a takeaway bag and a bakery box sit by different doors. The green door on the left has a silver star. The burgundy door on the right has a gold wreath.",
    line: "Hi, this is your courier. I left the hot food by the door with the silver star. The bakery box belongs to the flat with the gold wreath.",
    question: "Where should Mira go to pick up the hot food?",
    options: [
      ["The door on the left.", "Mira spots the takeaway bag by the star. There’s already a bakery box at her own door.", true],
      ["The door on the right.", "Mira checks the box by the wreath. It’s full of cakes. The hot food went to the door with the star."],
      ["The elevator door.", "The elevator opens on an empty car. Mira goes back to check the doors."]
    ]
  },
  {
    title: "Six Little Cakes", speaker: "Voice message · Mira",
    description: "Mira opens the white bakery box in her kitchen and finds a surprise inside.",
    line: "Mira here. The green door with the silver star is next door. Mine is burgundy, with a gold wreath. I think the cakes belong to my neighbor. What should I say?",
    question: "Which message explains the mix-up and asks Alex to check?",
    options: [
      ["I’ve ordered cakes. Can you buy some too?", "Alex starts looking up the bakery. Mira sends a second message about the missing pie."],
      ["I think we got each other’s orders. Could you check your bag?", "Alex checks the bag and calls back. The pie is still warm.", true],
      ["Could you leave my cakes outside tomorrow?", "Alex thinks Mira wants another delivery. Mira explains that the orders arrived at the wrong doors."]
    ]
  },
  {
    title: "The Warm Pie", speaker: "Voice message · Alex",
    description: "Alex sets a lidded pot beside a golden pie on the kitchen counter.",
    line: "Hi, it’s Alex from next door. Your pie is still warm. I can bring it over. Could you bring the cakes, please? The pot on my counter is for tomorrow.",
    question: "How do they plan to swap the food?",
    options: [
      ["Mira brings the pot and Alex brings the cakes.", "Mira reaches for the pot. Alex laughs and points to the pie. The food in the pot is for tomorrow."],
      ["Alex brings the cakes and Mira takes the pie away.", "The two meet in the hall empty-handed, then go back for the dishes they have."],
      ["Alex brings the pie and Mira brings the cakes.", "They meet halfway with a pie in one hand and cakes in the other.", true]
    ]
  },
  {
    title: "The Lift Is Here", speaker: "Voice message · Friends",
    description: "The lift opens and Mira’s friends hurry out with one folding chair.",
    line: "Hey, Mira! We’re coming up in the lift. We’ve only brought one chair. Alex has a bigger table. Could we put the chair next to it?",
    question: "What should Mira tell her friends to do?",
    options: [
      ["Bring the chair to Alex’s table.", "The chair fills the gap at Alex’s table. Now there’s room for everyone.", true],
      ["Leave the chair in the lift.", "Someone has to hold the lift while someone goes back for the chair."],
      ["Bring Alex’s table into the lift.", "One friend looks at the tiny lift. The table is staying exactly where it is."]
    ]
  },
  {
    title: "Dinner Together", speaker: "Voice message · Mira",
    description: "In a room lit by the tree, the neighbors get the table ready for a shared dinner.",
    line: "I’ve got an idea. Let’s eat at Alex’s table. We can have the pie first and share the cakes for dessert. The countdown starts in a minute!",
    question: "What order has Mira suggested for dinner?",
    options: [
      ["Serve the cakes first and save the pie for tomorrow.", "Mira sees a guest reaching for cake before dinner and slides the warm pie into the middle."],
      ["Share the pie first, then serve the cakes.", "Mira sets out the pie and saves the cakes for dessert. Everyone starts counting down.", true],
      ["Keep the cakes for tomorrow and share the pot tonight.", "Alex puts tomorrow’s pot back on the counter. Tonight, everyone shares the pie and cakes."]
    ]
  }
];

const byId = id => document.getElementById(id);
const film = byId("film");
const voice = byId("voice");
const choices = byId("choices");
const next = byId("next");
const celebration = byId("celebration");
const fullscreen = byId("fullscreen");
const main = document.querySelector("main");
let sceneIndex = 0;
let score = 0;

function fitScreen() {
  const section = main.querySelector("section:not([hidden])");
  if (section) section.style.setProperty("--screen-scale", Math.min(1, main.clientHeight / Math.max(1, section.offsetHeight)));
}

const screenObserver = new ResizeObserver(fitScreen);
screenObserver.observe(main);
for (const section of main.children) screenObserver.observe(section);

fullscreen.hidden = !document.fullscreenEnabled;
fullscreen.addEventListener("click", async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch {
    fullscreen.textContent = "Full screen unavailable";
  }
});
document.addEventListener("fullscreenchange", () => {
  const active = Boolean(document.fullscreenElement);
  fullscreen.setAttribute("aria-pressed", String(active));
  fullscreen.textContent = active ? "Exit full screen" : "Full screen";
});

function updateClock() {
  const isMidnight = celebration.currentTime >= 2.5;
  byId("midnight-clock").textContent = isMidnight ? "00:00" : "23:59";
  byId("new-year-greeting").hidden = !isMidnight;
}
celebration.addEventListener("timeupdate", updateClock);
celebration.addEventListener("seeked", updateClock);

function showSection(id) {
  for (const section of document.querySelectorAll("main > section")) {
    section.hidden = section.id !== id;
  }
}

function showScene() {
  const scene = scenes[sceneIndex];
  const file = 'assets/scene-' + (sceneIndex + 1);
  showSection("play");
  byId("progress").textContent = 'Scene ' + (sceneIndex + 1) + ' / ' + scenes.length;
  byId("title").textContent = scene.title;
  byId("title").focus();
  byId("speaker").textContent = scene.speaker;
  byId("description").textContent = scene.description;
  byId("transcript").textContent = scene.line;
  byId("question").textContent = scene.question;
  byId("visual").open = false;
  byId("captions").open = false;
  byId("feedback").textContent = "";
  next.hidden = true;
  next.textContent = sceneIndex === scenes.length - 1 ? "See your ending →" : "Continue →";
  film.poster = file + ".jpg";
  film.src = file + ".mp4";
  voice.src = file + ".mp3";
  choices.replaceChildren();
  for (const [label, consequence, correct] of scene.options) {
    const button = document.createElement("button");
    button.className = "choice";
    button.textContent = label;
    button.setAttribute("aria-pressed", "false");
    button.addEventListener("click", () => {
      if (correct) score++;
      for (const [index, option] of Array.from(choices.children).entries()) {
        option.disabled = true;
        if (scene.options[index][2]) option.classList.add("correct");
      }
      if (!correct) button.classList.add("incorrect");
      button.setAttribute("aria-pressed", "true");
      byId("feedback").textContent = (correct ? "Correct. " : "Incorrect. ") + consequence;
      next.hidden = false;
    });
    choices.append(button);
  }
}

function start() {
  celebration.pause();
  sceneIndex = 0;
  score = 0;
  showScene();
}

byId("start").addEventListener("click", start);
byId("restart").addEventListener("click", start);
next.addEventListener("click", () => {
  film.pause();
  voice.pause();
  sceneIndex++;
  if (sceneIndex < scenes.length) {
    showScene();
    return;
  }
  showSection("end");
  byId("endingTitle").textContent = score >= 4 ? "A Seat for Everyone" : "The Midnight Mix-up";
  byId("endingText").textContent = score >= 4
    ? "Dinner is on the table as the countdown reaches zero. Alex raises a glass from the other end of the table."
    : "The folding chair squeaks, the pie is a little cold, and someone’s already eaten a cake. Everyone laughs and counts down together.";
  byId("result").textContent = 'Listening score ' + score + ' / ' + scenes.length;
  byId("endingTitle").focus();
  celebration.currentTime = 0;
  updateClock();
  if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    celebration.play().catch(() => {});
  }
});
