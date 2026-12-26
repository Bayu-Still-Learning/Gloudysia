type V = [symbol: string, name: string, unit: string, rule?: "positif" | "tak-negatif", alt?: [string, number]];
export type Formula = { id: string; category: string; name: string; formula: string; inputs: V[]; out: V; run: (x: number[]) => number; explain: string; limits: string; use: string; ref: string };
const f = (id: string, category: string, name: string, formula: string, inputs: V[], out: V, run: Formula["run"], explain: string, limits: string, use: string, ref = "OpenStax, University Physics Vol. 1"): Formula =>
  ({ id, category, name, formula, inputs, out, run, explain, limits, use, ref });
const mass: V = ["m", "Massa", "kg", "tak-negatif", ["g", 0.001]];

export const FORMULAS: Formula[] = [
  f("density", "Fisika", "Massa jenis", "ρ = m / V", [mass, ["V", "Volume", "m³", "positif", ["L", 0.001]]], ["ρ", "Massa jenis", "kg/m³"], ([m, v]) => m / v, "Massa tiap satuan volume.", "Hasil berupa rata-rata bila benda tidak homogen.", "Membandingkan sampel material."),
  f("newton2", "Fisika", "Hukum II Newton", "F = m × a", [mass, ["a", "Percepatan", "m/s²"]], ["F", "Gaya resultan", "N"], ([m, a]) => m * a, "Gaya resultan sebanding dengan massa dan percepatan.", "Massa tetap, kerangka inersia, kecepatan jauh di bawah cahaya.", "Memperkirakan gaya dorong."),
  f("weight", "Fisika", "Berat", "w = m × g", [mass, ["g", "Percepatan gravitasi", "m/s²", "tak-negatif"]], ["w", "Berat", "N"], ([m, g]) => m * g, "Gaya gravitasi pada benda. Di permukaan Bumi g ≈ 9,81 m/s².", "g berbeda menurut tempat.", "Memahami beban angkut."),
  f("kinetic", "Fisika", "Energi kinetik", "Ek = ½ × m × v²", [mass, ["v", "Laju", "m/s", "tak-negatif"]], ["Ek", "Energi kinetik", "J"], ([m, v]) => 0.5 * m * v * v, "Energi karena gerak.", "Gerak translasi, non-relativistik.", "Memahami ayunan alat."),
  f("potential", "Fisika", "Energi potensial gravitasi", "Ep = m × g × h", [mass, ["g", "Gravitasi", "m/s²", "tak-negatif"], ["h", "Ketinggian dari acuan", "m"]], ["Ep", "Energi potensial", "J"], ([m, g, h]) => m * g * h, "Energi karena posisi dalam medan gravitasi.", "g dianggap seragam (dekat permukaan).", "Dasar kincir air."),
  f("pressure", "Fisika", "Tekanan", "p = F / A", [["F", "Gaya tegak lurus", "N", "tak-negatif"], ["A", "Luas", "m²", "positif", ["cm²", 0.0001]]], ["p", "Tekanan", "Pa"], ([F, A]) => F / A, "Gaya tegak lurus tiap satuan luas.", "Tekanan rata-rata pada bidang.", "Mengapa mata kapak yang tajam memotong."),
  f("ohm", "Fisika", "Hukum Ohm", "V = I × R", [["I", "Arus", "A"], ["R", "Hambatan", "Ω", "tak-negatif"]], ["V", "Tegangan", "V"], ([i, r]) => i * r, "Tegangan sebanding dengan arus.", "Hanya untuk konduktor ohmik pada suhu tetap.", "Dasar rangkaian listrik.", "OpenStax, University Physics Vol. 2"),
  f("pythagoras", "Matematika", "Teorema Pythagoras", "c = √(a² + b²)", [["a", "Sisi tegak", "m", "tak-negatif"], ["b", "Sisi alas", "m", "tak-negatif"]], ["c", "Sisi miring", "m"], ([a, b]) => Math.hypot(a, b), "Hubungan sisi segitiga siku-siku.", "Geometri bidang datar.", "Rangka bangunan.", "OpenStax, Algebra and Trigonometry"),
];

export function calculate(def: Formula, raw: string[], factors: number[]) {
  const x: number[] = [];
  for (const [i, [s, , , rule]] of def.inputs.entries()) {
    const n = Number(raw[i]?.trim().replace(",", ".") || NaN) * (factors[i] ?? 1);
    if (!Number.isFinite(n)) throw new Error(`Isi ${s} dengan angka.`);
    if (rule === "positif" && n <= 0) throw new Error(`${s} harus lebih dari nol.`);
    if (rule === "tak-negatif" && n < 0) throw new Error(`${s} tidak boleh negatif.`);
    x.push(n);
  }
  const value = def.run(x);
  if (!Number.isFinite(value)) throw new Error("Hasil di luar jangkauan.");
  const shown = Number(value.toPrecision(6));
  const steps = [def.formula, ...def.inputs.map(([s, , u], i) => `${s} = ${x[i]} ${u}`), `${def.out[0]} = ${shown} ${def.out[2]}`];
  return { value, steps };
}

export const TECHS = [
  { id: "stonetools", name: "Alat batu", cost: 1, needs: [] as string[], why: "Tepi tajam memusatkan gaya pada luas kecil (p = F/A)." },
  { id: "hafting", name: "Alat bergagang", cost: 2, needs: ["stonetools"], why: "Gagang memperpanjang ayunan sehingga kepala alat bergerak lebih cepat." },
];
export const RECIPES = [
  { item: "axe", tech: "stonetools", needs: { wood: 1, stone: 2 }, effect: "Kayu 2 per ambil" },
  { item: "pick", tech: "hafting", needs: { wood: 2, stone: 3 }, effect: "Batu 2 per ambil" },
] as const;
