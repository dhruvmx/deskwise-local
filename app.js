const labels = ["Loans", "Computers", "Study rooms"],
  base = [
    [
      "renew book loan",
      "return overdue book",
      "borrow another book",
      "late fine renewal",
      "extend overdue loan",
    ],
    [
      "printer paper jam",
      "computer login password",
      "wifi internet connection",
      "print document printer",
      "computer screen frozen",
    ],
    [
      "book study room",
      "reserve quiet room",
      "group study space",
      "meeting room booking",
      "cancel room reservation",
    ],
  ];
const words = (s) => s.toLowerCase().match(/[a-z]+/g) || [];
function classify(s, data = base) {
  let bags = data.map((a) => words(a.join(" "))),
    v = new Set(bags.flat()),
    tokens = [...new Set(words(s).filter((x) => v.has(x)))],
    cues = new Set();
  for (let w of tokens) {
    let a = bags.map((b) => b.includes(w));
    if (a.filter(Boolean).length === 1) cues.add(a.indexOf(true));
  }
  let logs = bags.map((b) =>
      tokens.reduce(
        (z, w) =>
          z +
          Math.log((1 + b.filter((x) => x === w).length) / (b.length + v.size)),
        0,
      ),
    ),
    raw = logs.map((x) => Math.exp(x - Math.max(...logs))),
    scores = raw.map((x) => x / raw.reduce((a, b) => a + b)),
    p = Math.max(...scores),
    choice =
      tokens.length < 2 || p < 0.65 || cues.size > 1
        ? "Human review"
        : labels[scores.indexOf(p)];
  return { tokens, choice, scores };
}
if (typeof document === "undefined") module.exports = { classify, base };
else {
  let $ = (i) => document.getElementById(i),
    data;
  function draw() {
    let { tokens, choice, scores } = classify($("q").value, data);
    $("answer").textContent = choice;
    $("evidence").textContent =
      "Recognized words · " + (tokens.join(", ") || "none");
    $("bars").innerHTML = scores
      .map(
        (v, i) =>
          labels[i] +
          " · " +
          (v * 100).toFixed(1) +
          '%<i style="width:' +
          v * 100 +
          '%"></i>',
      )
      .join("");
    $("list").textContent = data
      .map((a, i) => labels[i] + " — " + a.join(", "))
      .join(" / ");
  }
  function reset() {
    data = base.map((a) => a.slice());
    $("q").value = "renew my overdue book";
    $("status").textContent =
      "15 synthetic examples. Suggestions only. A librarian makes the decision.";
    draw();
  }
  $("teach").onclick = () => {
    let s = words($("q").value).join(" ");
    if (new Set(words(s)).size < 2 || data.flat().includes(s))
      return ($("status").textContent =
        "Choose a new example with two distinct English words.");
    data[$("dest").selectedIndex].push(s);
    $("status").textContent =
      "Added one local example. Try a related request to test generalization.";
    draw();
  };
  $("q").oninput = draw;
  $("reset").onclick = reset;
  $("mixed").onclick = () => {
    $("q").value = "renew overdue loan and fix printer jam";
    draw();
  };
  $("unknown").onclick = () => {
    $("q").value = "digital audiobook checkout";
    draw();
  };
  reset();
}

