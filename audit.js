const { base, classify } = require("./app");
let correct = 0,
  wrong = 0,
  review = 0;
for (const [i, label] of ["Loans", "Computers", "Study rooms"].entries()) {
  for (let j = 0; j < base[i].length; j++) {
    const training = base.map((group) => group.slice());
    const [q] = training[i].splice(j, 1);
    const { choice } = classify(q, training);
    if (choice === "Human review") review++;
    else if (choice === label) correct++;
    else wrong++;
    console.log(q, choice);
  }
}
console.log({ correct, wrong, review });
