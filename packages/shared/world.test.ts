import assert from "node:assert";
import { trees } from "./map";
import { apply, newShared, type Me } from "./world";

const w = newShared(), me: Me = { inv: {}, sample: null }, [x, , z] = trees[0];
assert(!apply(w, me, { x: x + 20, z }, 0, { type: "gather", kind: "pohon", id: 0 }).ok, "jarak jauh");
assert(apply(w, me, { x, z }, 0, { type: "gather", kind: "pohon", id: 0 }).ok && me.inv.wood === 1);
assert(!apply(w, me, { x, z }, 0, { type: "craft", item: "axe" }).ok, "belum diteliti");
assert(!apply(w, me, { x, z }, 0, { type: "research", tech: "stonetools" }).ok, "tanpa poin");
console.log("tes dunia lolos");
