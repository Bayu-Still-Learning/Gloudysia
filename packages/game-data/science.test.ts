import assert from "node:assert";
import { calculate, FORMULAS } from "./science";
const by = (id: string) => FORMULAS.find((f) => f.id === id)!;
assert.equal(calculate(by("density"), ["500", "2"], [0.001, 0.001]).value, 250);
assert.equal(calculate(by("kinetic"), ["2", "3"], [1, 1]).value, 9);
assert.equal(calculate(by("pythagoras"), ["3", "4"], [1, 1]).value, 5);
assert.throws(() => calculate(by("density"), ["1", "0"], [1, 1]));
assert.throws(() => calculate(by("newton2"), ["", "2"], [1, 1]));
console.log("tes sains lolos");
