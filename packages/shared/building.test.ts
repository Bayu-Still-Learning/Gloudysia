import assert from "node:assert";
import { moveAll, place, type Building } from "./building";
import type { Inventory } from "./survival";

const inv: Inventory = { wood: 12 }, list: Building[] = [];
assert(place(inv, list, "storage", 0, 0, 0) && inv.wood === 6);
assert(!place(inv, list, "storage", 1, 0, 0), "terlalu dekat");
assert(!place(inv, list, "shelter", 9, 9, 0), "bahan kurang");
moveAll(inv, list[0].store, "wood", false);
assert(!inv.wood && list[0].store.wood === 6);
moveAll(list[0].store, inv, "wood");
assert(inv.wood === 6);
console.log("tes bangunan lolos");
