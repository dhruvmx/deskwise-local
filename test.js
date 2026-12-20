const { classify, base } = require("./app"),
  a = require("node:assert/strict");
for (let [s, c] of [
  ["renew my overdue book", "Loans"],
  ["printer login", "Computers"],
  ["reserve study space", "Study rooms"],
  ["renew overdue loan and fix printer jam", "Human review"],
  ["digital audiobook checkout", "Human review"],
  ["", "Human review"],
  ["book book", "Human review"],
]) {
  let r = classify(s);
  console.log(s, r.choice);
  a.equal(r.choice, c);
  a(Math.abs(r.scores.reduce((x, y) => x + y) - 1) < 1e-8);
}
let d = base.map((x) => x.slice());
d[0].push("digital audiobook checkout");
a.equal(classify("digital audiobook checkout", d).choice, "Loans");

