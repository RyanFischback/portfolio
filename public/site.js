const $ = s => document.querySelector(s),
  all = s => [...document.querySelectorAll(s)],
  reduce = matchMedia("(prefers-reduced-motion: reduce)");
let audio,
  enabled = false;
function note(hz = 350, duration = 0.12, shape = "sine", delay = 0) {
  if (!enabled || !audio) return;
  const o = audio.createOscillator(),
    g = audio.createGain(),
    t = audio.currentTime + delay;
  o.type = shape;
  o.frequency.value = hz;
  o.connect(g);
  g.connect(audio.destination);
  g.gain.setValueAtTime(0.046, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + duration);
  o.start(t);
  o.stop(t + duration);
}
$(".sound").onclick = e => {
  enabled = !enabled;
  if (enabled && window.AudioContext) {
    audio ??= new AudioContext();
    audio.resume();
    note(490);
    note(680, 0.2, "sine", 0.07);
  }
  e.currentTarget.setAttribute("aria-pressed", enabled);
  e.currentTarget.setAttribute(
    "aria-label",
    enabled ? "Mute sound" : "Enable sound"
  );
};
all("[data-contact]").forEach(
  el => (el.onclick = () => $("#contact").showModal())
);
all("dialog").forEach(d =>
  d.addEventListener("click", e => {
    if (e.target === d) {
      const r = d.getBoundingClientRect();
      if (
        e.clientX < r.x ||
        e.clientX > r.right ||
        e.clientY < r.y ||
        e.clientY > r.bottom
      )
        d.close();
    }
  })
);
const gallery = all(".shot img"),
  light = $("#light");
let slide = 0,
  startX;
function show(n) {
  slide = (n + gallery.length) % gallery.length;
  const src = gallery[slide];
  $("#light img").src = src.src;
  $("#light img").alt = src.alt;
  $("#light span").textContent = slide + 1 + " / " + gallery.length;
  if (!light.open) light.showModal();
}
gallery.forEach((img, n) => (img.parentNode.onclick = () => show(n)));
$("#light div button").onclick = () => show(slide - 1);
$("#light div button:last-child").onclick = () => show(slide + 1);
light.onkeydown = e => {
  if (e.key === "ArrowLeft") show(slide - 1);
  if (e.key === "ArrowRight") show(slide + 1);
};
light.ontouchstart = e => (startX = e.touches[0].clientX);
light.ontouchend = e => {
  let dx = e.changedTouches[0].clientX - startX;
  if (Math.abs(dx) > 40) show(slide - Math.sign(dx));
};
$(".android").onclick = () => $("#android").showModal();

// Receipt demo. Keep the sample amounts in cents and recalculate from the inputs.
const groups = ["Groceries", "Household", "Pets"];
const items = all(".receipt select");
const money = cents => "$" + (cents / 100).toFixed(2);
function allocate() {
  const totals = groups.map(() => 0);
  for (const item of items)
    totals[item.selectedIndex] += Number(item.dataset.cents);
  $(".totals").innerHTML = groups
    .map(
      (name, i) =>
        "<div><i></i>" + name + "<span>" + money(totals[i]) + "</span></div>"
    )
    .join("");
  $("#reset").disabled = items.every(el => el.selectedIndex === 0);
}
for (const select of items) {
  for (const group of groups) select.add(new Option(group));
  select.onchange = () => {
    allocate();
    note(350 + select.selectedIndex * 145, 0.2, "triangle");
  };
}
$("#reset").onclick = () => {
  items.forEach(el => (el.selectedIndex = 0));
  allocate();
  items[0].focus({preventScroll: true});
};
allocate();

// Catch weights live only on this device. The game also works without storage.
const storageKey = "mahone-bay-v1";
const species = [
  [
    "Brook trout",
    "Take a look at Fin’s app icon. There’s a little trout on it."
  ],
  ["Atlantic mackerel", "I grew up sailing and fishing here in Mahone Bay."],
  [
    "Haddock",
    "At Clearwater, I built a system to spot product waste on fishing vessels."
  ],
  [
    "Striped bass",
    "I studied programming at NSCC and applied computer science at Dalhousie."
  ],
  [
    "Golden cod",
    "You caught all five! Night fishing is yours. Switch between day and night in the catch log."
  ]
];
let log = [],
  night = false;
try {
  const data = JSON.parse(localStorage.getItem(storageKey));
  if (
    Array.isArray(data?.log) &&
    data.log.length <= species.length &&
    data.log.every(
      weight => Number.isFinite(weight) && weight > 0 && weight < 10
    )
  ) {
    log = data.log;
    night = log.length === species.length && data.night === true;
  }
} catch {}
function save() {
  try {
    localStorage.setItem(storageKey, JSON.stringify({log, night}));
  } catch {}
}
const book = $("#book"),
  cast = $("#cast"),
  label = $("#cast span"),
  prize = $("#catch"),
  bob = $("#float");
const sprite = i =>
  $(".log svg").outerHTML.replace(
    "#ff6744",
    ["#ff6744", "#5ecba2", "#40c2f4", "#bf85ea", "#ffbf00"][i]
  );
let state = "idle",
  fx = 678,
  fy = 765,
  biteAt = 0;
function updateCount() {
  $(".log span").textContent = log.length + " / 5";
  $(".log").setAttribute(
    "aria-label",
    "Catch log, " + log.length + " / 5 caught"
  );
  $("#night").hidden = log.length < species.length;
}
function setSky() {
  const img = $(".moonlit");
  if (night && !img.getAttribute("src")) img.src = "images/night.webp";
  const apply = () => {
    $("header").classList.toggle("night", night);
    $("#night").textContent = night ? "Day fishing" : "Night fishing";
  };
  if (night && !img.naturalWidth) {
    img.onload = apply;
    img.onerror = () => {
      night = false;
      save();
      apply();
    };
  } else apply();
}
$("#night").onclick = () => {
  night = !night;
  setSky();
  save();
  book.close();
  note(night ? 880 : 440, 0.7, "triangle");
  note(night ? 660 : 880, 0.8, "triangle", 0.15);
};
setSky();
updateCount();
function openLog(message) {
  $("#again").textContent =
    state === "idle" ? "Cast again" : "Back to the dock";
  $("#book p").textContent =
    message ||
    "Cast into the bay and reel in when a fish bites. Catch all five to unlock night fishing.";
  $("#entries").innerHTML = species
    .map(([n], i) =>
      log[i]
        ? '<div><button type="button">' +
          sprite(i) +
          n +
          "<small>" +
          log[i].toFixed(2) +
          " kg</small></button></div>"
        : '<div class="unknown">' + sprite(i) + "???<small>—</small></div>"
    )
    .join("");
  all("#entries button").forEach(
    (b, i) =>
      (b.onclick = () => {
        $("#book p").textContent = species[i][1];
        note(384 + i * 63, 0.18, "triangle");
      })
  );
  book.showModal();
}
$(".log").onclick = () =>
  openLog(
    log.length === 5
      ? "All five caught. Pick a fish to read its story, or change the time of day."
      : ""
  );
// All pier coordinates are in the original artwork’s 1672 × 941 space.
// Rotate the rod around the hand and attach the line to the moving tip.
function move(x, y, a = 0) {
  const r = (a * Math.PI) / 180;
  const sx = 1162 - 290 * Math.cos(r) + 127 * Math.sin(r),
    sy = 665 - 290 * Math.sin(r) - 127 * Math.cos(r);
  $("#rod").setAttribute("transform", "rotate(" + a + " 1162 665)");
  $("#thread").setAttribute(
    "d",
    "M" +
      sx +
      " " +
      sy +
      " Q" +
      (x * 0.8 + sx * 0.2) +
      " " +
      (y * 0.6 + sy * 0.4 + 40) +
      " " +
      x +
      " " +
      y
  );
  bob.setAttribute("transform", "translate(" + x + "," + y + ")");
}
function travel(x, y, landing, done) {
  const t = performance.now(),
    r = $(".scene").getBoundingClientRect(),
    h = $("header").getBoundingClientRect();
  function frame(now) {
    const f = reduce.matches ? 1 : Math.max(0, Math.min((now - t) / 560, 1)),
      arch = Math.sin(f * Math.PI),
      px = fx + (x - fx) * f,
      py = fy + (y - fy) * f - arch * (landing ? 240 : 320);
    move(px, py, arch * (landing ? 12 : 20));
    if (landing) {
      prize.style.left = r.left + (px * r.width) / 1672 + "px";
      prize.style.top = r.top - h.top + (py * r.height) / 941 + "px";
      prize.style.transform =
        "translate(-50%,-20%) rotate(" + (f - 0.5) * 100 + "deg)";
    }
    if (f < 1) return requestAnimationFrame(frame);
    fx = x;
    fy = y;
    done();
  }
  requestAnimationFrame(frame);
}
function reel() {
  state = "reeling";
  cast.classList.remove("bite");
  label.textContent = "Got it!";
  const i = log.length < 5 ? log.length : Math.floor(Math.random() * 5);
  const weight =
    Math.random() * 1.6 +
    i +
    0.45 +
    Math.max(0, 1 - (performance.now() - biteAt) / 1800);
  prize.innerHTML = sprite(i);
  prize.querySelector("svg").setAttribute("width", "100%");
  prize.querySelector("svg").removeAttribute("height");
  prize.hidden = reduce.matches;
  note(450, 0.19, "triangle");
  travel(1030, 706, true, () => {
    log[i] = Math.max(weight, log[i] || 0);
    updateCount();
    save();
    note(540, 0.3, "triangle");
    note(780, 0.32, "triangle", 0.08);
    state = "idle";
    label.textContent = "Cast line";
    prize.hidden = true;
    fx = 710;
    fy = 765;
    move(fx, fy);
    if (!$("dialog[open]") && scrollY < innerHeight * 0.8)
      openLog(
        species[i][0] + " · " + weight.toFixed(2) + " kg. " + species[i][1]
      );
  });
}
function fish(e) {
  if (state === "bite") return reel();
  if (state !== "idle") return;
  state = "casting";
  cast.setAttribute("aria-disabled", "true");
  label.textContent = "Casting…";
  const r = $(".scene").getBoundingClientRect(),
    aim = e?.currentTarget === $(".water") && e.detail;
  const leftBank = Math.max(80, ((24 - r.left) * 1672) / r.width);
  const x = aim
    ? Math.min(
        1010,
        Math.max(leftBank, ((e.clientX - r.left) / r.width) * 1672)
      )
    : leftBank + (935 - leftBank) * (0.24 + Math.random() * 0.76);
  const y = aim
    ? Math.min(870, Math.max(660, ((e.clientY - r.top) / r.height) * 941))
    : 705 + Math.random() * 120;
  note(290, 0.16, "square");
  travel(x, y, false, () => {
    note(205, 0.18);
    label.textContent = "Wait…";
    setTimeout(
      () => {
        state = "bite";
        cast.removeAttribute("aria-disabled");
        biteAt = performance.now();
        cast.classList.add("bite");
        label.textContent = "Reel in!";
        note(690, 0.25, "triangle");
        if (!reduce.matches)
          bob.animate(
            [{translate: "0 0"}, {translate: "0 16px"}, {translate: "0 0"}],
            {duration: 420, iterations: 3}
          );
      },
      reduce.matches ? 0 : 350 + Math.random() * 600
    );
  });
}
cast.onclick = $(".water").onclick = fish;
$("#again").onclick = () => {
  book.close();
  cast.focus({preventScroll: true});
  if (state === "idle") fish();
};
