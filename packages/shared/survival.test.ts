import assert from "node:assert";
import { change, freshStats, tick, type Inventory } from "./survival";

const inv: Inventory = {};
assert(change(inv, "wood", 20));
assert(!change(inv, "stone", 1), "kapasitas penuh");
assert(!change(inv, "wood", -21), "stok kurang");
assert(change(inv, "wood", -20) && !("wood" in inv));
const s = freshStats();
tick(s, 10, true, false, false);
assert(s.stamina === 10 && s.thirst < s.hunger);
s.thirst = 0;
tick(s, 10, false, false, false);
assert(s.health < 100);
console.log("tes survival lolos");
