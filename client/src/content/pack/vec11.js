/**
 * Grade 11, chapter III — „ვექტორი. მოქმედებები ვექტორებზე“.
 *
 * A large bank of generated, auto-checked problems for every lesson of the chapter (c3s1–c3s5) and a
 * separate bank of mixed, several-step problems that only the chapter's summary test draws from
 * (VEC_TEST_BANK, wired up in ../index.js).
 *
 * Every problem comes from a seeded template, so the set is the same on every device and problem ids
 * stay stable. Only the public generator API of core.js is used: GEN.G, GEN.Q, GEN.N, GEN.M, GEN.CH.
 * Figures with letters (parallelograms, hexagons, sums of vectors) are worked out from coordinates, so
 * every "which vector …" answer is computed, not typed in by hand.
 *
 * Answers: whole numbers and fractions are exact (2/3 or 0,67 for a repeating decimal); roots and cosines
 * may also be typed as decimals to hundredths (√13 or 3,61); coordinates are typed "x; y" (index.js also
 * accepts them in brackets).
 */
const R = String.raw;

/** key of the problem bank used only by the chapter III summary test */
export const VEC_TEST_BANK = "c3test";
export const VEC_LESSONS = ["c3s1", "c3s2", "c3s3", "c3s4", "c3s5"];

/* ================================================================ numbers ================ */

const gcd = (a, b) => {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b) [a, b] = [b, a % b];
  return a || 1;
};
const tidy = (x) => Math.round(x * 1e9) / 1e9;
/** number in TeX, with the Georgian decimal comma */
const F = (x) => String(tidy(x)).replace(".", "{,}");
/** negative numbers in brackets, for products and powers: 2\cdot(-3), (-3)^2 */
const P = (x) => (x < 0 ? `(${F(x)})` : F(x));
/** "+3" / "-3", for writing sums */
const pl = (x) => (x < 0 ? F(x) : `+${F(x)}`);
/** (x-3)^2 / x^2 / (x+3)^2 */
const sqd = (v, a) => (a ? `(${v}${pl(-a)})^2` : `${v}^2`);
/** reduced fraction in TeX */
function Fr(n, d) {
  if (d < 0) [n, d] = [-n, -d];
  const g = gcd(n, d);
  [n, d] = [n / g, d / g];
  if (d === 1) return String(n);
  return (n < 0 ? "-" : "") + R`\dfrac{${Math.abs(n)}}{${d}}`;
}
/** √n = k√m */
function rad(n) {
  let k = 1;
  let m = n;
  for (let f = 2; f * f <= m; f++)
    while (m % (f * f) === 0) {
      m /= f * f;
      k *= f;
    }
  return [k, m];
}
/** √n simplified, in TeX: 12 → 2\sqrt{3}, 16 → 4 */
function sqrtTeX(n) {
  const [k, m] = rad(n);
  if (m === 1) return String(k);
  return (k === 1 ? "" : String(k)) + R`\sqrt{${m}}`;
}
/** √n, and then "=2\sqrt{3}" when it simplifies */
const sqrtSteps = (n) => (sqrtTeX(n) === R`\sqrt{${n}}` ? R`\sqrt{${n}}` : R`\sqrt{${n}}=${sqrtTeX(n)}`);
/** d/√n simplified in TeX: 1/√10 → √10/10, 5/√50 → √2/2 */
function overRootTeX(d, n) {
  const [k, m] = rad(n);
  if (m === 1) return Fr(d, k);
  let num = d;
  let den = k * m;
  const g = gcd(num, den);
  num /= g;
  den /= g;
  const top = (num < 0 ? "-" : "") + (Math.abs(num) === 1 ? "" : Math.abs(num)) + R`\sqrt{${m}}`;
  return den === 1 ? top : (num < 0 ? "-" : "") + R`\dfrac{${top.replace(/^-/, "")}}{${den}}`;
}
/** coefficient n/d in front of a symbol: 1 → "", -1 → "-", 1/2 → \dfrac{1}{2} */
function coefTeX(n, d = 1) {
  if (d < 0) [n, d] = [-n, -d];
  const g = gcd(n, d);
  [n, d] = [n / g, d / g];
  const s = n < 0 ? "-" : "";
  n = Math.abs(n);
  if (d === 1) return s + (n === 1 ? "" : String(n));
  return s + R`\dfrac{${n}}{${d}}`;
}
/** linear combination in TeX: [[3, "\\vec i"], [-5, "\\vec j"]] → 3\vec i-5\vec j; [n, d] coefficients allowed */
function lin(terms, zero = "0") {
  let s = "";
  for (const [c, v] of terms) {
    const [n, d] = Array.isArray(c) ? c : [c, 1];
    if (!n) continue;
    const t = (v ? coefTeX(n, d) : Fr(Math.abs(n), Math.abs(d))) + v;
    s += n * d < 0 ? (v ? t : "-" + t) : (s ? "+" : "") + t;
  }
  return s || zero;
}

/* ================================================================ vectors ================ */

const add = (a, b) => a.map((x, i) => x + b[i]);
const sub = (a, b) => a.map((x, i) => x - b[i]);
const mul = (k, a) => a.map((x) => k * x);
const dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0);
const cross = (a, b) => a[0] * b[1] - a[1] * b[0];
const len2 = (a) => dot(a, a);
const same = (a, b) => a.every((x, i) => Math.abs(x - b[i]) < 1e-9);
const isZero = (a) => a.every((x) => x === 0);
function reduce(a) {
  const g = a.reduce((s, x) => gcd(s, x), 0) || 1;
  return a.map((x) => x / g);
}
/**
 * a vector turned by 0, ±45, ±90, ±135 or 180 degrees, with whole coordinates
 * (for ±45 and ±135 it is also stretched √2 times — the angle is what matters)
 */
function turn([p, q], ang) {
  switch (ang) {
    case 0:
      return [p, q];
    case 45:
      return [p - q, p + q];
    case -45:
      return [p + q, q - p];
    case 90:
      return [-q, p];
    case -90:
      return [q, -p];
    case 135:
      return [-p - q, p - q];
    case -135:
      return [q - p, -p - q];
    default:
      return [-p, -q];
  }
}

/** the table angle (0, 30, 45, 60, 90, …, 180) between two whole vectors, or null */
function niceAngle(a, b) {
  const d = dot(a, b);
  if (d === 0) return 90;
  const c2 = (d * d) / (len2(a) * len2(b));
  for (const [v, ang] of [[1, 0], [0.75, 30], [0.5, 45], [0.25, 60]]) if (Math.abs(c2 - v) < 1e-12) return d > 0 ? ang : 180 - ang;
  return null;
}

/* ================================================================ TeX ==================== */

const V2 = (x, y) => R`(${x};\ ${y})`;
const vt = (v) => (v.length === 3 ? R`(${F(v[0])};\ ${F(v[1])};\ ${F(v[2])})` : V2(F(v[0]), F(v[1])));
const vc = (s) => R`\overrightarrow{${s}}`;
const pt = (name, v) => name + vt(v);
/** cos of the table angles: [TeX, value] */
const COS = {
  0: ["1", 1],
  30: [R`\dfrac{\sqrt{3}}{2}`, Math.sqrt(3) / 2],
  45: [R`\dfrac{\sqrt{2}}{2}`, Math.SQRT1_2],
  60: [R`\dfrac{1}{2}`, 0.5],
  90: ["0", 0],
  120: [R`-\dfrac{1}{2}`, -0.5],
  135: [R`-\dfrac{\sqrt{2}}{2}`, -Math.SQRT1_2],
  150: [R`-\dfrac{\sqrt{3}}{2}`, -Math.sqrt(3) / 2],
  180: ["-1", -1],
};
/** cos of a table angle as a factor: negative values in brackets */
const cosF = (a) => (COS[a][1] < 0 ? R`\left(${COS[a][0]}\right)` : COS[a][0]);
/** a TeX value v = c·√m written as a factor */
const deg = (a) => R`${a}^\circ`;

/* hints */
const SQH = R` (ჩაწერე ზუსტად, მაგ. 2√5, ან ათწილადით მეასედებამდე)`;
const PH = R` (ჩაწერე წილადით ან ათწილადით)`;
const ORD = R` (ჩაწერე ასე: $x;\ y$)`;
const ORD3 = R` (ჩაწერე ასე: $x;\ y;\ z$)`;
const ORDF = R` (ჩაწერე ასე: $x;\ y$ — წილადებით ან ათწილადებით)`;
const BOTH = R` (ჩაწერე ორივე მნიშვნელობა წერტილ-მძიმით: $a;\ b$)`;
const DEG = " (გრადუსებში)";
const YN = ["დიახ", "არა"];

/* ================================================================ random picks =========== */

const TRIPLES = [
  [3, 4, 5],
  [6, 8, 10],
  [9, 12, 15],
  [12, 16, 20],
  [5, 12, 13],
  [10, 24, 26],
  [8, 15, 17],
  [7, 24, 25],
  [20, 21, 29],
  [15, 20, 25],
];
/** Pythagorean quadruples a² + b² + c² = d² */
const QUADS4 = [
  [1, 2, 2, 3],
  [2, 3, 6, 7],
  [1, 4, 8, 9],
  [4, 4, 7, 9],
  [2, 6, 9, 11],
  [6, 6, 7, 11],
  [3, 4, 12, 13],
  [2, 10, 11, 15],
  [2, 5, 14, 15],
  [8, 9, 12, 17],
  [2, 4, 4, 6],
  [3, 6, 6, 9],
];
/** a² + ab + b² = c² (the 120° triangles) and a² − ab + b² = c² (the 60° triangles) */
const E120 = [
  [3, 5, 7],
  [7, 8, 13],
  [5, 16, 19],
  [6, 10, 14],
  [11, 24, 31],
  [9, 15, 21],
];
const E60 = [
  [3, 8, 7],
  [5, 8, 7],
  [7, 15, 13],
  [8, 15, 13],
  [5, 21, 19],
  [16, 21, 19],
  [6, 16, 14],
  [10, 16, 14],
];
const sgn = (r) => (r.f() < 0.5 ? -1 : 1);
/** a Pythagorean triple with the legs in random order */
function tri(r, max = 29) {
  const t = r.pick(TRIPLES.filter((x) => x[2] <= max));
  return r.f() < 0.5 ? [t[0], t[1], t[2]] : [t[1], t[0], t[2]];
}
/** a vector with a whole length: [x, y, |v|] */
function tvec(r, max = 29) {
  const [p, q, c] = tri(r, max);
  return [sgn(r) * p, sgn(r) * q, c];
}
/** a random point (or vector) with whole coordinates */
const pnt = (r, lo = -7, hi = 7) => [r.i(lo, hi), r.i(lo, hi)];
const nzv = (r, lo = -6, hi = 6) => [r.nz(lo, hi), r.nz(lo, hi)];
const QUADS = ["ABCD", "ABCD", "KLMN", "MNPQ", "PQRS", "EFGH"];
const TRIS = ["ABC", "ABC", "KLM", "MNP", "PQR", "DEF"];
/** letters for figures that also have points M, K, L or O */
const QUADS_M = ["ABCD", "ABCD", "PQRS", "EFGH"];
const TRIS_M = ["ABC", "ABC", "PQR", "DEF"];
const PAIRS = [
  ["A", "B"],
  ["A", "B"],
  ["M", "N"],
  ["C", "D"],
  ["K", "L"],
  ["P", "Q"],
];
const VNAMES = [
  ["a", "b"],
  ["a", "b"],
  ["m", "n"],
  ["p", "q"],
  ["c", "d"],
];
const vn = (n) => R`\vec ${n}`;

/* ================================================================ figures ================ */
/*
 * Equal, opposite and collinear vectors do not depend on the shape of a parallelogram (or of a regular
 * hexagon), so each figure is kept as an affine image with whole coordinates.
 */
/** parallelogram ABCD, O — the point where the diagonals meet */
const PG = { A: [0, 0], B: [10, 0], C: [14, 6], D: [4, 6], O: [7, 3] };
/** regular hexagon ABCDEF with centre O, in the basis a = AB, b = AF */
const HEX = { A: [0, 0], B: [1, 0], C: [2, 1], D: [2, 2], E: [1, 2], F: [0, 1], O: [1, 1] };
/** parallelogram ABCD in the basis a = AB, b = AD (coordinates doubled: O is the middle) */
const PGAB = { A: [0, 0], B: [2, 0], C: [2, 2], D: [0, 2], O: [1, 1] };
/** triangle ABC in the basis a = AB, b = AC (doubled): M, K, L — middles of BC, AB, AC */
const TRAB = { A: [0, 0], B: [2, 0], C: [0, 2], M: [1, 1], K: [1, 0], L: [0, 1] };
const vecsOf = (pts) => {
  const names = Object.keys(pts);
  const out = [];
  for (const a of names) for (const b of names) if (a !== b) out.push(a + b);
  return out;
};
const PGV = vecsOf(PG);
const pgv = (s) => sub(PG[s[1]], PG[s[0]]);
/** relabels A, B, C, D of a parallelogram with the letters L */
const relabel = (L) => (s) => s.replace(/[ABCD]/g, (c) => L["ABCD".indexOf(c)]);

/* ================================================================ answer keys ============ */

function keyKit(GEN) {
  const { Q, N, M, CH } = GEN;
  const whole = (v) => [N(v), `$${F(v)}$`];
  /** fraction: exact when it is a finite decimal, otherwise 2 decimals are enough */
  function frac(n, d) {
    let q = Math.abs(d) / gcd(n, d);
    while (q % 2 === 0) q /= 2;
    while (q % 5 === 0) q /= 5;
    return [N(n / d, q === 1 ? undefined : { tol: 0.005 }), `$${Fr(n, d)}$`];
  }
  /** √n (whole when n is a square) */
  function root(n) {
    const [k, m] = rad(n);
    if (m === 1) return whole(k);
    return [N(Math.sqrt(n), { tol: 0.01 }), `$${sqrtTeX(n)}$`];
  }
  /** a value given with its own TeX: c·√m and the like */
  const approx = (v, tex, tol = 0.01) => [N(v, { tol }), `$${tex}$`];
  const degs = (v) => [N(v), `$${deg(v)}$`];
  const unit = (v, u) => [N(v), `$${F(v)}$ ${u}`];
  const pair = (x, y) => [M([x, y], { ordered: true }), `$${V2(F(x), F(y))}$`];
  const pairFr = ([xn, xd], [yn, yd]) => [M([xn / xd, yn / yd], { ordered: true, tol: 0.005 }), R`$\left(${Fr(xn, xd)};\ ${Fr(yn, yd)}\right)$`];
  const trip = (v) => [M(v.slice(), { ordered: true }), `$${vt(v)}$`];
  const both = (a, b, name) => [M([a, b], { ordered: false }), `$${name}=${F(Math.min(a, b))}$ ან $${name}=${F(Math.max(a, b))}$`];
  /** multiple choice: the shown answer is the right option */
  const pick = (opts, right) => (new Set(opts).size === opts.length ? [CH(opts, right), null] : null);
  const yn = (yes) => [CH(YN, yes ? 0 : 1), null];
  const ask = (q, key, sol) => (key ? Q(q, key[0], key[1], sol) : null);
  return { whole, frac, root, approx, degs, unit, pair, pairFr, trip, both, pick, yn, ask };
}

/* ======================================================================================== */
/* 3.1  ვექტორი                                                                              */
/* ======================================================================================== */

/** statements about vectors: [statement(L, T), true?, why(L, T), level]; L — quadrilateral letters, T — triangle letters */
const FACTS = [
  [() => R`თუ $|\vec a|=|\vec b|$, მაშინ $\vec a=\vec b$.`, 0, () => R`ტოლი სიგრძის ვექტორები შეიძლება სხვადასხვაგვარად იყოს მიმართული; ტოლობისთვის მიმართულებაც უნდა ემთხვეოდეს.`, 1],
  [() => R`თუ $\vec a=\vec b$, მაშინ $|\vec a|=|\vec b|$.`, 1, () => R`ტოლ ვექტორებს განმარტებით ტოლი სიგრძე აქვს.`, 1],
  [(L) => R`$${vc(L[0] + L[1])}=${vc(L[1] + L[0])}$ ნებისმიერი ორი განსხვავებული $${L[0]}$ და $${L[1]}$ წერტილისთვის.`, 0, (L) => R`$${vc(L[1] + L[0])}=-${vc(L[0] + L[1])}$: სიგრძე იგივეა, მიმართულება — საპირისპირო.`, 1],
  [(L) => R`$|${vc(L[0] + L[1])}|=|${vc(L[1] + L[0])}|$.`, 1, (L) => R`ორივე ვექტორის სიგრძე ერთი და იმავე $${L[0]}${L[1]}$ მონაკვეთის სიგრძეა.`, 1],
  [() => R`ორი საპირისპიროდ მიმართული ვექტორი კოლინეარულია.`, 1, () => R`საპირისპიროდ მიმართული ვექტორები ერთ წრფეზე ან პარალელურ წრფეებზე ძევს.`, 1],
  [() => R`ტოლი ვექტორები აუცილებლად ერთი და იმავე წერტილიდან იწყება.`, 0, () => R`ვექტორი შეგვიძლია გადავიტანოთ ნებისმიერ წერტილში; ტოლობისთვის მხოლოდ სიგრძე და მიმართულებაა მნიშვნელოვანი.`, 1],
  [() => R`ნულოვანი ვექტორის სიგრძე $0$-ის ტოლია.`, 1, () => R`ნულოვანი ვექტორის დასაწყისი და ბოლო ერთი წერტილია.`, 1],
  [() => R`ნულოვან ვექტორს გარკვეული მიმართულება აქვს.`, 0, () => R`ნულოვან ვექტორს მიმართულება არ აქვს.`, 1],
  [() => R`ორი თანამიმართული ვექტორი ყოველთვის ტოლია.`, 0, () => R`თანამიმართული ვექტორების სიგრძეები შეიძლება განსხვავდებოდეს.`, 1],
  [() => R`თანამიმართული ვექტორები, რომელთა სიგრძეები ტოლია, ტოლი ვექტორებია.`, 1, () => R`ეს ტოლი ვექტორების განმარტებაა.`, 1],
  [() => R`ორი ვექტორი, რომელთა სიგრძეები განსხვავდება, შეიძლება თანამიმართული იყოს.`, 1, () => R`მაგალითად, $\vec a$ და $2\vec a$ თანამიმართულია, თუმცა სიგრძეები განსხვავდება.`, 1],
  [() => R`საპირისპირო ვექტორებს ტოლი სიგრძე აქვს.`, 1, () => R`$-\vec a$ ვექტორის სიგრძე $|\vec a|$-ს ტოლია, განსხვავდება მხოლოდ მიმართულება.`, 1],
  [(L) => R`$${vc(L[1] + L[0])}$ არის $${vc(L[0] + L[1])}$ ვექტორის საპირისპირო ვექტორი.`, 1, (L) => R`სიგრძე იგივეა, მიმართულება საწინააღმდეგო: $${vc(L[1] + L[0])}=-${vc(L[0] + L[1])}$.`, 1],
  [() => R`თუ $\vec a=\vec b$ და $\vec b=\vec c$, მაშინ $\vec a=\vec c$.`, 1, () => R`სამივეს ერთი და იგივე სიგრძე და მიმართულება აქვს.`, 1],
  [() => R`ერთ წრფეზე მდებარე ორი არანულოვანი ვექტორი კოლინეარულია.`, 1, () => R`ეს კოლინეარულობის განმარტებაა.`, 1],
  [() => R`ორი კოლინეარული ვექტორი ყოველთვის თანამიმართულია.`, 0, () => R`კოლინეარული ვექტორები შეიძლება საპირისპიროდაც იყოს მიმართული.`, 1],
  [(L) => R`$${L}$ პარალელოგრამში $${vc(L[0] + L[1])}=${vc(L[2] + L[3])}$.`, 0, (L) => R`$${vc(L[0] + L[1])}=${vc(L[3] + L[2])}$, ხოლო $${vc(L[2] + L[3])}$ მისი საპირისპიროა.`, 2],
  [(L) => R`$${L}$ პარალელოგრამში $${vc(L[0] + L[1])}=${vc(L[3] + L[2])}$.`, 1, (L) => R`$${L[0]}${L[1]}$ და $${L[3]}${L[2]}$ მოპირდაპირე გვერდებია: პარალელური, ტოლი და ერთნაირად მიმართული.`, 2],
  [(L) => R`$${L}$ პარალელოგრამში $${vc(L[0] + L[3])}=${vc(L[1] + L[2])}$.`, 1, (L) => R`$${L[0]}${L[3]}$ და $${L[1]}${L[2]}$ მოპირდაპირე გვერდებია: პარალელური, ტოლი და ერთნაირად მიმართული.`, 2],
  [(L) => R`$${L}$ პარალელოგრამში $${vc(L[0] + L[2])}=${vc(L[1] + L[3])}$.`, 0, () => R`დიაგონალები ერთმანეთს კვეთს — ისინი არაკოლინეარულია, ამიტომ ტოლი ვერ იქნება.`, 2],
  [(L) => R`$${L}$ მართკუთხედში $|${vc(L[0] + L[2])}|=|${vc(L[1] + L[3])}|$.`, 1, () => R`მართკუთხედის დიაგონალები ტოლია.`, 2],
  [(L) => R`$${L}$ მართკუთხედში $${vc(L[0] + L[2])}=${vc(L[1] + L[3])}$.`, 0, () => R`დიაგონალების სიგრძე ტოლია, მაგრამ მიმართულება განსხვავებულია.`, 2],
  [(L, T) => R`$${T}$ ტოლგვერდა სამკუთხედში $${vc(T[0] + T[1])}=${vc(T[1] + T[2])}$.`, 0, () => R`სიგრძეები ტოლია, მაგრამ ვექტორები სხვადასხვა მიმართულებისაა.`, 2],
  [(L) => R`$${L}$ კვადრატში $${vc(L[0] + L[2])}$ და $${vc(L[1] + L[3])}$ კოლინეარულია.`, 0, () => R`კვადრატის დიაგონალები მართობულია და არა პარალელური.`, 2],
  [(L) => R`$${L}$ რომბში $${vc(L[0] + L[1])}=${vc(L[3] + L[2])}$.`, 1, () => R`რომბი პარალელოგრამია, ამიტომ მოპირდაპირე გვერდების ვექტორები (ერთნაირად მიმართული) ტოლია.`, 2],
  [(L) => R`$${L}$ ტრაპეციაში $${L[1]}${L[2]}\parallel ${L[0]}${L[3]}$. $${vc(L[1] + L[2])}$ და $${vc(L[0] + L[3])}$ თანამიმართულია.`, 1, () => R`ფუძეები პარალელურია და წვეროებს ერთი მიმართულებით ვუვლით, ამიტომ ორივე ვექტორი ერთი მიმართულებისაა.`, 2],
  [(L) => R`$${L}$ ტრაპეციაში $${L[1]}${L[2]}\parallel ${L[0]}${L[3]}$ და $${L[1]}${L[2]}$ ფუძე უფრო მოკლეა. $${vc(L[1] + L[2])}=${vc(L[0] + L[3])}$.`, 0, () => R`ვექტორები თანამიმართულია, მაგრამ სიგრძეები განსხვავდება.`, 2],
  [() => R`თუ $\vec a\uparrow\uparrow\vec b$ და $\vec b\uparrow\uparrow\vec c$, მაშინ $\vec a\uparrow\uparrow\vec c$.`, 1, () => R`სამივე ერთი მიმართულებისაა.`, 2],
  [() => R`თუ $\vec a\uparrow\downarrow\vec b$ და $\vec b\uparrow\downarrow\vec c$, მაშინ $\vec a\uparrow\downarrow\vec c$.`, 0, () => R`ორჯერ შებრუნებული მიმართულება საწყისს ემთხვევა: $\vec a\uparrow\uparrow\vec c$.`, 2],
  [() => R`თუ $\vec a\uparrow\uparrow\vec b$ და $\vec b\uparrow\downarrow\vec c$, მაშინ $\vec a\uparrow\downarrow\vec c$.`, 1, () => R`$\vec a$ და $\vec b$ ერთი მიმართულებისაა, $\vec c$ კი — საპირისპიროსი.`, 2],
  [(L) => R`თუ $${vc(L[0] + L[1])}=${vc(L[2] + L[3])}$, მაშინ $${L[0]}${L[1]}$ და $${L[2]}${L[3]}$ მონაკვეთების სიგრძეები ტოლია.`, 1, () => R`ტოლ ვექტორებს ტოლი სიგრძე აქვს.`, 2],
  [(L) => R`თუ $${L[0]}${L[1]}$ და $${L[2]}${L[3]}$ მონაკვეთების სიგრძეები ტოლია, მაშინ $${vc(L[0] + L[1])}=${vc(L[2] + L[3])}$.`, 0, () => R`სიგრძეების ტოლობა ვექტორების ტოლობისთვის საკმარისი არ არის — მიმართულებაც უნდა ემთხვეოდეს.`, 2],
  [(L) => R`თუ $${vc(L[0] + L[1])}=${vc(L[3] + L[2])}$ და $${L[0]}$, $${L[1]}$, $${L[2]}$, $${L[3]}$ ერთ წრფეზე არ მდებარეობს, მაშინ $${L}$ პარალელოგრამია.`, 1, () => R`ეს პარალელოგრამის ნიშანია ვექტორებით.`, 2],
  [(L) => R`$${L}$ პარალელოგრამის დიაგონალები $O$ წერტილში იკვეთება. $${vc(L[0] + "O")}=${vc("O" + L[2])}$.`, 1, () => R`დიაგონალები გადაკვეთის წერტილით შუაზე იყოფა, ორივე ვექტორი ერთი მიმართულებისაა.`, 2],
  [(L) => R`$${L}$ პარალელოგრამის დიაგონალები $O$ წერტილში იკვეთება. $${vc(L[1] + "O")}=${vc(L[3] + "O")}$.`, 0, () => R`ეს ვექტორები ტოლი სიგრძისაა, მაგრამ საპირისპიროდ არის მიმართული.`, 2],
];

function lesson1({ ask, whole, root, approx, pick, yn }) {
  /** "which vector …" in a parallelogram with centre O: equal / opposite / collinear */
  function pgChoice(r, mode) {
    const L = r.pick(QUADS);
    const nm = relabel(L);
    const V = (s) => `$${vc(nm(s))}$`;
    const rev = (s) => s[1] + s[0];
    const neg = (v) => mul(-1, v);
    let X;
    let right;
    let wrong;
    if (mode === "equal") {
      X = r.pick(PGV.filter((s) => PGV.some((t) => t !== s && same(pgv(t), pgv(s)))));
      right = r.pick(PGV.filter((t) => t !== X && same(pgv(t), pgv(X))));
      const rest = r.sh(PGV.filter((t) => !same(pgv(t), pgv(X)) && t !== rev(right) && t !== rev(X)));
      wrong = [rev(right), rev(X), rest[0]];
    } else if (mode === "opposite") {
      X = r.pick(PGV.filter((s) => PGV.some((t) => t !== rev(s) && same(pgv(t), neg(pgv(s))))));
      const opp = PGV.filter((t) => same(pgv(t), neg(pgv(X))));
      right = r.f() < 0.75 ? r.pick(opp.filter((t) => t !== rev(X))) : rev(X);
      const ok = (t) => t !== X && !same(pgv(t), neg(pgv(X)));
      const col = r.sh(PGV.filter((t) => ok(t) && cross(pgv(t), pgv(X)) === 0));
      const other = r.sh(PGV.filter((t) => ok(t) && cross(pgv(t), pgv(X)) !== 0));
      wrong = [...col.slice(0, 2), ...other].slice(0, 3);
    } else {
      X = r.pick(PGV);
      const col = PGV.filter((t) => t !== X && cross(pgv(t), pgv(X)) === 0);
      right = r.f() < 0.8 ? r.pick(col.filter((t) => t !== rev(X)).concat(col.length === 1 ? col : [])) : rev(X);
      wrong = r.sh(PGV.filter((t) => cross(pgv(t), pgv(X)) !== 0)).slice(0, 3);
    }
    const word = { equal: "ტოლი", opposite: "საპირისპირო", collinear: "კოლინეარული" }[mode];
    const why =
      mode === "collinear"
        ? R`$${vc(nm(right))}$ და $${vc(nm(X))}$ ერთ წრფეზე ან პარალელურ წრფეებზე ძევს. დანარჩენი ვექტორები სხვა მიმართულებისაა.`
        : (/O/.test(X) ? "დიაგონალები გადაკვეთის წერტილით შუაზე იყოფა" : "პარალელოგრამის მოპირდაპირე გვერდები პარალელური და ტოლია") +
          (mode === "equal"
            ? R`, ამიტომ $${vc(nm(X))}=${vc(nm(right))}$ — სიგრძეც და მიმართულებაც ერთია.`
            : R`. $${vc(nm(right))}$ ვექტორს იგივე სიგრძე და საწინააღმდეგო მიმართულება აქვს: $${vc(nm(right))}=-${vc(nm(X))}$.`);
    return ask(
      R`$${L}$ პარალელოგრამია, $O$ — მისი დიაგონალების გადაკვეთის წერტილი. რომელი ვექტორია $${vc(nm(X))}$ ვექტორის ${word}?`,
      pick([right, ...wrong].map(V), 0),
      why,
    );
  }

  /** a length c·√m / d: shown as k√m or \dfrac{c\sqrt{m}}{d} */
  function surd(c, m, d) {
    const g = gcd(c, d);
    const [cc, dd] = [c / g, d / g];
    const top = (cc === 1 ? "" : cc) + R`\sqrt{${m}}`;
    return dd === 1 ? top : R`\dfrac{${top}}{${dd}}`;
  }

  return [
    /* ---- level 1: lengths in figures, which vector is equal / opposite / collinear ---- */
    [1, 10, (r) => {
      const [a, b, c] = tri(r);
      const L = r.pick(QUADS);
      const [A, B, C, D] = L;
      const v = r.pick([A + C, C + A, B + D, D + B]);
      return ask(R`$${L}$ მართკუთხედია, $${A}${B}=${a}$, $${B}${C}=${b}$. იპოვე $|${vc(v)}|$.`, whole(c), R`$|${vc(v)}|$ დიაგონალის სიგრძეა. $${A}${B}${C}$ მართკუთხა სამკუთხედია, ამიტომ $${A}${C}=\sqrt{${a}^2+${b}^2}=${c}$; მართკუთხედის დიაგონალები ტოლია: $${B}${D}=${A}${C}=${c}$.`);
    }],
    [1, 8, (r) => {
      const s = r.i(2, 25);
      const T = r.pick(TRIS);
      const v = r.pick([T[0] + T[1], T[1] + T[0], T[1] + T[2], T[2] + T[1], T[2] + T[0], T[0] + T[2]]);
      return ask(R`$${T}$ ტოლგვერდა სამკუთხედის პერიმეტრია $${3 * s}$. იპოვე $|${vc(v)}|$.`, whole(s), R`ვექტორის სიგრძე შესაბამისი მონაკვეთის სიგრძეა. ტოლგვერდა სამკუთხედის გვერდი $\dfrac{${3 * s}}{3}=${s}$.`);
    }],
    [1, 6, (r) => {
      const s = r.i(2, 25);
      const L = r.pick(QUADS);
      const v = r.pick([L[0] + L[1], L[1] + L[2], L[2] + L[3], L[3] + L[0], L[1] + L[0], L[3] + L[2]]);
      return ask(R`$${L}$ რომბის პერიმეტრია $${4 * s}$. იპოვე $|${vc(v)}|$.`, whole(s), R`რომბის ყველა გვერდი ტოლია: $\dfrac{${4 * s}}{4}=${s}$. ვექტორის სიგრძე გვერდის სიგრძეა.`);
    }],
    [1, 8, (r) => {
      const [p, q, c] = tri(r);
      const L = r.pick(QUADS);
      const [A, B, C, D] = L;
      const v = r.pick([A + B, B + C, C + D, D + A, B + A, C + B, D + C, A + D]);
      return ask(R`$${L}$ რომბის დიაგონალებია $${A}${C}=${2 * p}$ და $${B}${D}=${2 * q}$. იპოვე $|${vc(v)}|$.`, whole(c), R`რომბის დიაგონალები მართობულია და გადაკვეთის $O$ წერტილით შუაზე იყოფა: $${A}O=${p}$, $${B}O=${q}$. $${A}${B}=\sqrt{${p}^2+${q}^2}=${c}$, ხოლო რომბის ყველა გვერდი ტოლია.`);
    }],
    [1, 8, (r) => {
      const s = r.i(2, 15);
      const L = r.pick(QUADS);
      const v = r.pick([L[0] + L[2], L[2] + L[0], L[1] + L[3], L[3] + L[1]]);
      return ask(R`$${L}$ კვადრატის გვერდია $${s}$. იპოვე $|${vc(v)}|$.${SQH}`, root(2 * s * s), R`$|${vc(v)}|$ დიაგონალის სიგრძეა: $\sqrt{${s}^2+${s}^2}=${s}\sqrt{2}$.`);
    }],
    [1, 12, (r) => pgChoice(r, "equal")],
    [1, 8, (r) => pgChoice(r, "opposite")],
    [1, 8, (r) => pgChoice(r, "collinear")],
    [1, 16, (r) => {
      const f = r.pick(FACTS.filter((x) => x[3] === 1));
      const L = r.pick(QUADS);
      return ask(R`სწორია თუ არა დებულება? ${f[0](L)}`, yn(f[1]), (f[1] ? "დიახ. " : "არა. ") + f[2](L));
    }],

    /* ---- level 2 ---- */
    [2, 18, (r) => {
      const f = r.pick(FACTS.filter((x) => x[3] === 2));
      const [L, T] = [r.pick(QUADS), r.pick(TRIS)];
      return ask(R`სწორია თუ არა დებულება? ${f[0](L, T)}`, yn(f[1]), (f[1] ? "დიახ. " : "არა. ") + f[2](L, T));
    }],
    [2, 8, (r) => {
      const [a, b, c] = tri(r);
      const L = r.pick(QUADS);
      const [A, B, C, D] = L;
      const v = r.pick([A + "O", "O" + C, "O" + A, C + "O", B + "O", "O" + D, "O" + B, D + "O"]);
      return ask(R`$${L}$ მართკუთხედია, $O$ — მისი დიაგონალების გადაკვეთის წერტილი, $${A}${B}=${a}$, $${A}${D}=${b}$. იპოვე $|${vc(v)}|$.`, whole(c / 2), R`$${A}${C}=${B}${D}=\sqrt{${a}^2+${b}^2}=${c}$. დიაგონალები გადაკვეთის წერტილით შუაზე იყოფა, ამიტომ $|${vc(v)}|=\dfrac{${c}}{2}=${F(c / 2)}$.`);
    }],
    [2, 8, (r) => {
      const s = r.i(2, 16);
      const L = r.pick(QUADS);
      const v = r.pick(["O" + L[0], L[0] + "O", "O" + L[1], "O" + L[2], L[3] + "O", "O" + L[3]]);
      const t = surd(s, 2, 2);
      return ask(R`$${L}$ კვადრატის გვერდია $${s}$, $O$ — დიაგონალების გადაკვეთის წერტილი. იპოვე $|${vc(v)}|$.${SQH}`, approx(s / Math.SQRT2, t), R`დიაგონალი $${s}\sqrt{2}$-ია, $O$ მას შუაზე ყოფს: $|${vc(v)}|=\dfrac{${s}\sqrt{2}}{2}${t === R`\dfrac{${s}\sqrt{2}}{2}` ? "" : "=" + t}$.`);
    }],
    [2, 8, (r) => {
      const s = r.i(2, 16);
      const T = r.pick(TRIS_M);
      const [X, Y, Z] = r.pick([[0, 1, 2], [1, 2, 0], [2, 0, 1]]).map((i) => T[i]);
      const v = r.f() < 0.7 ? X + "M" : "M" + X;
      const t = surd(s, 3, 2);
      return ask(R`$${T}$ ტოლგვერდა სამკუთხედის გვერდია $${s}$, $M$ — $${Y}${Z}$ გვერდის შუა წერტილი. იპოვე $|${vc(v)}|$.${SQH}`, approx((s * Math.sqrt(3)) / 2, t), R`$${X}M$ მედიანაც არის და სიმაღლეც: $${X}M=\sqrt{${s}^2-\left(\dfrac{${s}}{2}\right)^2}=\dfrac{${s}\sqrt{3}}{2}${t === R`\dfrac{${s}\sqrt{3}}{2}` ? "" : "=" + t}$.`);
    }],
    [2, 10, (r) => {
      const s = r.i(2, 12);
      const [v, k] = r.pick([["AD", 2], ["BE", 2], ["CF", 2], ["DA", 2], ["EB", 2], ["AC", 3], ["BD", 3], ["CE", 3], ["DF", 3], ["EA", 3], ["FB", 3], ["CA", 3], ["AE", 3], ["AO", 1], ["OB", 1], ["CO", 1], ["OE", 1], ["FO", 1]]);
      const H = "ABCDEF";
      const X = v[0];
      const Z = v[1];
      const Xp = H[(H.indexOf(X) + 3) % 6];
      const why = {
        1: R`ექვსკუთხედი ცენტრით ექვს ტოლგვერდა სამკუთხედად იყოფა, ამიტომ ცენტრიდან წვერომდე მანძილი გვერდის ტოლია: $${s}$.`,
        2: R`ექვსკუთხედი ცენტრით ექვს ტოლგვერდა სამკუთხედად იყოფა; $${X}${Z}$ ცენტრზე გადის და ორი ასეთი სამკუთხედის გვერდისგან შედგება: $2\cdot${s}=${2 * s}$.`,
        3: R`$${X}${Xp}$ დიდი დიაგონალია: $2\cdot${s}=${2 * s}$. $\angle ${X}${Z}${Xp}=90^\circ$, რადგან ის შემოხაზული წრეწირის დიამეტრს ეყრდნობა, ხოლო $${Z}${Xp}=${s}$. პითაგორას თეორემით $${X}${Z}=\sqrt{${2 * s}^2-${s}^2}=${s}\sqrt{3}$.`,
      }[k];
      const key = k === 3 ? approx(s * Math.sqrt(3), R`${s}\sqrt{3}`) : whole(k === 2 ? 2 * s : s);
      return ask(R`$ABCDEF$ წესიერი ექვსკუთხედია გვერდით $${s}$, $O$ — მისი ცენტრი. იპოვე $|${vc(v)}|$.${k === 3 ? SQH : ""}`, key, why);
    }],
    [2, 10, (r) => {
      const L = r.pick(QUADS);
      const nm = relabel(L);
      const t = r.i(0, 2);
      const rel = (x, y) => (cross(pgv(x), pgv(y)) !== 0 ? 2 : dot(pgv(x), pgv(y)) > 0 ? 0 : 1);
      const pairs = [];
      for (const x of PGV) for (const y of PGV) if (x < y && rel(x, y) === t && x !== y[1] + y[0]) pairs.push([x, y]);
      const [x, y] = r.sh(r.pick(pairs));
      const opts = ["ისინი თანამიმართულია", "ისინი საპირისპიროდ არის მიმართული", "ისინი არაკოლინეარულია"];
      const why = [
        "ორივე ვექტორი ერთ წრფეზე ან პარალელურ წრფეებზე ძევს და ერთი მიმართულებით არის მიმართული.",
        "ორივე ვექტორი ერთ წრფეზე ან პარალელურ წრფეებზე ძევს, მაგრამ მიმართულებები საწინააღმდეგოა.",
        "ეს ვექტორები არც ერთ წრფეზე და არც პარალელურ წრფეებზე არ ძევს.",
      ][t];
      return ask(R`$${L}$ პარალელოგრამია, $O$ — დიაგონალების გადაკვეთის წერტილი. რომელი დებულებაა სწორი $${vc(nm(x))}$ და $${vc(nm(y))}$ ვექტორებისთვის?`, pick(opts, t), why);
    }],
    [2, 8, (r) => {
      const [p, q, c] = tri(r);
      const T = r.pick(TRIS_M);
      const [A, B, C] = T;
      const v = r.pick([C + "M", "M" + C, "M" + A, B + "M"]);
      return ask(R`$${T}$ სამკუთხედში $\angle ${C}=90^\circ$, $${C}${A}=${p}$, $${C}${B}=${q}$, $M$ — $${A}${B}$ ჰიპოტენუზის შუა წერტილი. იპოვე $|${vc(v)}|$.`, whole(c / 2), R`$${A}${B}=\sqrt{${p}^2+${q}^2}=${c}$. ჰიპოტენუზის შუა წერტილი სამივე წვეროდან თანაბრად არის დაშორებული (ის შემოხაზული წრეწირის ცენტრია), ამიტომ $|${vc(v)}|=\dfrac{${c}}{2}=${F(c / 2)}$.`);
    }],
    [2, 8, (r) => {
      const s = r.i(2, 15);
      const L = r.pick(QUADS);
      const [A, B, C, D] = L;
      const ang = r.pick([60, 120]);
      const short = r.f() < 0.5;
      /* with A = 60° the diagonal BD is the short one, with A = 120° — AC */
      const v = (ang === 60) === short ? r.pick([B + D, D + B]) : r.pick([A + C, C + A]);
      const why = short
        ? ang === 60
          ? R`$${A}${B}=${A}${D}=${s}$ და $\angle ${A}=60^\circ$, ამიტომ $${A}${B}${D}$ ტოლგვერდა სამკუთხედია: $|${vc(v)}|=${s}$.`
          : R`$\angle ${B}=180^\circ-120^\circ=60^\circ$, ამიტომ $${A}${B}${C}$ ტოლგვერდა სამკუთხედია: $|${vc(v)}|=${s}$.`
        : R`ეს დიაგონალი $120^\circ$-იანი კუთხის მოპირდაპირეა. კოსინუსების თეორემით: $${s}^2+${s}^2-2\cdot${s}\cdot${s}\cdot\cos120^\circ=3\cdot${s}^2$, ამიტომ $|${vc(v)}|=${s}\sqrt{3}$.`;
      return ask(R`$${L}$ რომბის გვერდია $${s}$, $\angle ${A}=${ang}^\circ$. იპოვე $|${vc(v)}|$.${short ? "" : SQH}`, short ? whole(s) : approx(s * Math.sqrt(3), R`${s}\sqrt{3}`), why);
    }],

    /* ---- level 3 ---- */
    [3, 8, (r) => {
      const [p, q, c] = tri(r);
      const L = r.pick(QUADS_M);
      const [A, B, C, D] = L;
      const [v, side] = r.pick([[A + "M", A], ["M" + A, A], [D + "M", D], ["M" + D, D]]);
      return ask(R`$${L}$ მართკუთხედში $${A}${B}=${p}$, $${B}${C}=${2 * q}$, $M$ — $${B}${C}$ გვერდის შუა წერტილი. იპოვე $|${vc(v)}|$.`, whole(c), R`$${side === A ? B : C}M=${q}$ და $${side}${side === A ? B : C}=${p}$, ამიტომ $|${vc(v)}|=\sqrt{${p}^2+${q}^2}=${c}$.`);
    }],
    [3, 8, (r) => {
      const h = r.i(1, 8);
      const s = 2 * h;
      const L = r.pick(QUADS_M);
      const [A, B, C, D] = L;
      const v = r.pick([A + "M", "M" + A, B + "M", "M" + B]);
      return ask(R`$${L}$ კვადრატის გვერდია $${s}$, $M$ — $${C}${D}$ გვერდის შუა წერტილი. იპოვე $|${vc(v)}|$.${SQH}`, root(5 * h * h), R`მართკუთხა სამკუთხედიდან: $\sqrt{${s}^2+${h}^2}=\sqrt{${5 * h * h}}=${sqrtTeX(5 * h * h)}$.`);
    }],
    [3, 6, (r) => {
      const k = r.i(1, 8);
      const s = 3 * k;
      const T = r.pick(TRIS_M);
      const X = r.pick(T.split(""));
      const v = r.f() < 0.5 ? "O" + X : X + "O";
      return ask(R`$${T}$ ტოლგვერდა სამკუთხედის გვერდია $${s}$, $O$ — მისი ცენტრი (მედიანების გადაკვეთის წერტილი). იპოვე $|${vc(v)}|$.${SQH}`, approx(k * Math.sqrt(3), (k === 1 ? "" : k) + R`\sqrt{3}`), R`მედიანა (და სიმაღლე) $\dfrac{${s}\sqrt{3}}{2}$-ია, ხოლო $O$ მას წვეროდან $2:1$ შეფარდებით ყოფს: $|${vc(v)}|=\dfrac{2}{3}\cdot\dfrac{${s}\sqrt{3}}{2}=${k === 1 ? "" : k}\sqrt{3}$.`);
    }],
    [3, 10, (r) => {
      const hex = r.f() < 0.6;
      const L = r.pick(QUADS);
      const pts = hex ? HEX : PG;
      const nm = hex ? (s) => s : relabel(L);
      const names = Object.keys(pts);
      const X = r.pick(names);
      const Y = r.pick(names);
      if (X === Y) return null;
      const d = sub(pts[Y], pts[X]);
      const eqs = [];
      for (const a of names) for (const b of names) if (a !== b && same(sub(pts[b], pts[a]), d)) eqs.push(nm(a + b));
      const q = hex
        ? R`$ABCDEF$ წესიერი ექვსკუთხედია, $O$ — მისი ცენტრი. ამ შვიდი წერტილით ($A$, $B$, $C$, $D$, $E$, $F$, $O$) განსაზღვრულ ვექტორებს შორის რამდენია $${vc(X + Y)}$ ვექტორის ტოლი, თვითონ მისი ჩათვლით?`
        : R`$${L}$ პარალელოგრამია, $O$ — დიაგონალების გადაკვეთის წერტილი. ამ ხუთი წერტილით განსაზღვრულ ვექტორებს შორის რამდენია $${vc(nm(X + Y))}$ ვექტორის ტოლი, თვითონ მისი ჩათვლით?`;
      /* its own options, so the chapter test does not borrow lengths from other problems as distractors */
      return ask(q, pick(["1", "2", "3", "4"].map((x) => `$${x}$`), eqs.length - 1), R`${eqs.length === 1 ? "მხოლოდ თვითონ" : "ტოლია"}: $${eqs.map(vc).join(R`,\ `)}$ — სულ $${eqs.length}$.`);
    }],
  ];
}

/* ======================================================================================== */
/* 3.2  ვექტორის კოორდინატები                                                                */
/* ======================================================================================== */

function lesson2({ ask, whole, root, both, pair, trip, pick, yn }) {
  /** "AB" written out: coordinates of the end minus coordinates of the start */
  const diffTeX = (A, B) => V2(`${F(B[0])}-${P(A[0])}`, `${F(B[1])}-${P(A[1])}`);
  const lenTeX = (d) => R`\sqrt{${P(d[0])}^2+${P(d[1])}^2}`;
  return [
    /* ---- level 1 ---- */
    [1, 12, (r) => {
      const [X, Y] = r.pick(PAIRS);
      const A = pnt(r);
      const B = pnt(r);
      if (same(A, B)) return null;
      const d = sub(B, A);
      return ask(R`მოცემულია $${pt(X, A)}$ და $${pt(Y, B)}$. იპოვე $${vc(X + Y)}$ ვექტორის კოორდინატები.${ORD}`, pair(...d), R`ბოლოს კოორდინატებს ვაკლებთ დასაწყისის შესაბამის კოორდინატებს: $${vc(X + Y)}=${diffTeX(A, B)}=${vt(d)}$.`);
    }],
    [1, 10, (r) => {
      const [X, Y] = r.pick(PAIRS);
      const A = pnt(r);
      const B = pnt(r);
      if (same(A, B)) return null;
      const d = sub(A, B);
      return ask(R`$${pt(X, A)}$, $${pt(Y, B)}$. იპოვე $${vc(Y + X)}$ ვექტორის კოორდინატები.${ORD}`, pair(...d), R`$${vc(Y + X)}$ ვექტორის დასაწყისია $${Y}$, ბოლო — $${X}$: $${vc(Y + X)}=${diffTeX(B, A)}=${vt(d)}$.`);
    }],
    [1, 10, (r) => {
      const [x, y, c] = tvec(r);
      const n = r.pick(VNAMES)[r.i(0, 1)];
      return ask(R`$${vn(n)}=${V2(x, y)}$. იპოვე $|${vn(n)}|$.`, whole(c), R`$|${vn(n)}|=\sqrt{${P(x)}^2+${P(y)}^2}=\sqrt{${x * x + y * y}}=${c}$.`);
    }],
    [1, 10, (r) => {
      const [x, y] = nzv(r, -9, 9);
      const s = x * x + y * y;
      if (rad(s)[1] === 1) return null;
      const n = r.pick(VNAMES)[r.i(0, 1)];
      return ask(R`იპოვე $${vn(n)}=${V2(x, y)}$ ვექტორის სიგრძე.${SQH}`, root(s), R`$|${vn(n)}|=\sqrt{${P(x)}^2+${P(y)}^2}=${sqrtSteps(s)}$.`);
    }],
    [1, 10, (r) => {
      const [X, Y] = r.pick(PAIRS);
      const A = pnt(r, -6, 6);
      const [x, y, c] = tvec(r, 17);
      const B = add(A, [x, y]);
      return ask(R`$${pt(X, A)}$, $${pt(Y, B)}$. იპოვე $|${vc(X + Y)}|$.`, whole(c), R`$${vc(X + Y)}=${vt([x, y])}$, $|${vc(X + Y)}|=${lenTeX([x, y])}=${c}$.`);
    }],
    [1, 8, (r) => {
      const [X, Y] = r.pick(PAIRS);
      const A = pnt(r);
      const d = nzv(r);
      const B = add(A, d);
      return ask(R`$${pt(X, A)}$ და $${vc(X + Y)}=${vt(d)}$. იპოვე $${Y}$ წერტილის კოორდინატები.${ORD}`, pair(...B), R`$${vc(X + Y)}=${Y}-${X}$, ამიტომ $${Y}=${X}+${vc(X + Y)}=(${F(A[0])}${pl(d[0])};\ ${F(A[1])}${pl(d[1])})=${vt(B)}$.`);
    }],
    [1, 6, (r) => {
      const [x, y] = nzv(r, -9, 9);
      const n = r.pick(VNAMES)[r.i(0, 1)];
      return ask(R`$${vn(n)}=${V2(x, y)}$. იპოვე $-${vn(n)}$ ვექტორის კოორდინატები.${ORD}`, pair(-x, -y), R`საპირისპირო ვექტორის კოორდინატები მოპირდაპირე ნიშნისაა: $-${vn(n)}=${vt([-x, -y])}$.`);
    }],
    [1, 6, (r) => {
      const A = nzv(r, -9, 9);
      const back = r.f() < 0.6;
      return ask(
        R`$${pt("A", A)}$, $O$ — კოორდინატთა სათავე. იპოვე $${vc(back ? "AO" : "OA")}$ ვექტორის კოორდინატები.${ORD}`,
        back ? pair(-A[0], -A[1]) : pair(...A),
        back ? R`$${vc("AO")}=O-A=(0-${P(A[0])};\ 0-${P(A[1])})=${vt(mul(-1, A))}$.` : R`სათავიდან გამოსული ვექტორის კოორდინატები მისი ბოლოს კოორდინატებია: $${vc("OA")}=${vt(A)}$.`,
      );
    }],

    /* ---- level 2 ---- */
    [2, 10, (r) => {
      const [X, Y] = r.pick(PAIRS);
      const A = pnt(r);
      const B = pnt(r);
      const d = sub(B, A);
      const s = len2(d);
      if (!s || rad(s)[1] === 1) return null;
      return ask(R`$${pt(X, A)}$, $${pt(Y, B)}$. იპოვე $${X}${Y}$ მონაკვეთის სიგრძე.${SQH}`, root(s), R`$${vc(X + Y)}=${vt(d)}$, $${X}${Y}=${lenTeX(d)}=${sqrtSteps(s)}$.`);
    }],
    [2, 8, (r) => {
      const [X, Y] = r.pick(PAIRS);
      const B = pnt(r);
      const d = nzv(r);
      const A = sub(B, d);
      return ask(R`$${vc(X + Y)}=${vt(d)}$ და $${pt(Y, B)}$. იპოვე $${X}$ წერტილის კოორდინატები.${ORD}`, pair(...A), R`$${vc(X + Y)}=${Y}-${X}$, ამიტომ $${X}=${Y}-${vc(X + Y)}=(${F(B[0])}-${P(d[0])};\ ${F(B[1])}-${P(d[1])})=${vt(A)}$.`);
    }],
    [2, 10, (r) => {
      const A = pnt(r);
      const B = pnt(r);
      const C = pnt(r);
      const d = sub(B, A);
      if (isZero(d) || same(A, C)) return null;
      const D = add(C, d);
      return ask(R`$${pt("A", A)}$, $${pt("B", B)}$, $${pt("C", C)}$. იპოვე $D$ წერტილის კოორდინატები, თუ $${vc("AB")}=${vc("CD")}$.${ORD}`, pair(...D), R`ტოლ ვექტორებს ტოლი კოორდინატები აქვს: $${vc("CD")}=${vc("AB")}=${vt(d)}$. ამიტომ $D=(${F(C[0])}${pl(d[0])};\ ${F(C[1])}${pl(d[1])})=${vt(D)}$.`);
    }],
    [2, 12, (r) => {
      const L = r.pick(QUADS);
      const P0 = pnt(r, -6, 6);
      const P1 = pnt(r, -6, 6);
      const P3 = pnt(r, -6, 6);
      if (cross(sub(P1, P0), sub(P3, P0)) === 0) return null;
      const Ps = [P0, P1, add(P1, sub(P3, P0)), P3];
      const k = r.i(0, 3);
      const a = (k + 3) % 4;
      const b = (k + 1) % 4;
      const o = (k + 2) % 4;
      const given = [0, 1, 2, 3].filter((i) => i !== k).map((i) => `$${pt(L[i], Ps[i])}$`).join(", ");
      const d = sub(Ps[b], Ps[o]);
      return ask(
        R`$${L}$ პარალელოგრამის სამი წვეროა ${given}. იპოვე $${L[k]}$ წვეროს კოორდინატები.${ORD}`,
        pair(...Ps[k]),
        R`პარალელოგრამში $${vc(L[a] + L[k])}=${vc(L[o] + L[b])}=${vt(d)}$ (მოპირდაპირე გვერდები). ამიტომ $${L[k]}=(${F(Ps[a][0])}${pl(d[0])};\ ${F(Ps[a][1])}${pl(d[1])})=${vt(Ps[k])}$.`,
      );
    }],
    [2, 10, (r) => {
      const p = r.nz(-6, 6);
      const q = r.nz(-6, 6);
      const rr = r.nz(-6, 6);
      const s = r.nz(-6, 6);
      const m = rr - p;
      const n = q + s;
      const [what, val] = r.pick([["m", m], ["n", n], ["m+n", m + n], ["m-n", m - n], [R`m\cdot n`, m * n]]);
      return ask(
        R`$\vec a=(m${pl(p)};\ ${q})$ და $\vec b=(${rr};\ n${pl(-s)})$ ტოლი ვექტორებია. იპოვე $${what}$.`,
        whole(val),
        R`ტოლი ვექტორების შესაბამისი კოორდინატები ტოლია: $m${pl(p)}=${rr}$, ამიტომ $m=${m}$; $${q}=n${pl(-s)}$, ამიტომ $n=${n}$. $${what}=${F(val)}$.`,
      );
    }],
    [2, 10, (r) => {
      const [x0, y, c] = tvec(r);
      const neg = y < 0;
      return ask(
        R`$\vec a=(${x0};\ y)$, $|\vec a|=${c}$, $y$ ${neg ? "უარყოფითი" : "დადებითი"} რიცხვია. იპოვე $y$.`,
        whole(y),
        R`$${P(x0)}^2+y^2=${c}^2$, $y^2=${c * c}-${x0 * x0}=${y * y}$, $y=\pm${Math.abs(y)}$. ${neg ? "უარყოფითია" : "დადებითია"}: $y=${y}$.`,
      );
    }],
    [2, 8, (r) => {
      const A = pnt(r, -6, 6);
      const [p, q, c] = tri(r, 17);
      const right = r.f() < 0.5;
      const yB = A[1] + sgn(r) * q;
      const x = A[0] + (right ? p : -p);
      return ask(
        R`$${pt("A", A)}$, $B(x;\ ${yB})$ და $AB=${c}$. $B$ წერტილი $A$ წერტილის ${right ? "მარჯვნივ" : "მარცხნივ"} მდებარეობს. იპოვე $x$.`,
        whole(x),
        R`$${sqd("x", A[0])}+(${yB}-${P(A[1])})^2=${c}^2$, ე.ი. $${sqd("x", A[0])}=${c * c}-${q * q}=${p * p}$ და $x${A[0] ? pl(-A[0]) : ""}=\pm${p}$. $B$ ${right ? "მარჯვნივაა" : "მარცხნივაა"}, ამიტომ $x=${x}$.`,
      );
    }],
    [2, 8, (r) => {
      const [x, y, c] = tvec(r);
      const opts = [V2(x, y)];
      for (const [dx, dy] of r.sh([[1, 0], [0, 1], [-1, 0], [0, -1], [1, 1], [-1, -1], [1, -1]])) {
        const w = [x + dx, y + dy];
        if (len2(w) !== c * c && !opts.includes(V2(...w)) && opts.length < 4) opts.push(V2(...w));
      }
      if (opts.length < 4) return null;
      return ask(R`რომელი ვექტორის სიგრძეა $${c}$?`, pick(opts.map((o) => `$${o}$`), 0), R`$\sqrt{${P(x)}^2+${P(y)}^2}=\sqrt{${c * c}}=${c}$. დანარჩენი ვექტორების სიგრძის კვადრატი $${c * c}$ არ არის.`);
    }],
    [2, 8, (r) => {
      const A = pnt(r);
      const B = pnt(r);
      const C = pnt(r);
      const d = sub(B, A);
      if (isZero(d)) return null;
      const yes = r.f() < 0.5;
      let D = add(C, d);
      if (!yes) D = r.f() < 0.5 ? sub(C, d) : add(D, r.pick([[1, 0], [0, 1], [-1, 0], [0, -1], [2, 0], [0, -2]]));
      const e = sub(D, C);
      if (yes !== same(e, d)) return null;
      return ask(
        R`$${pt("A", A)}$, $${pt("B", B)}$, $${pt("C", C)}$, $${pt("D", D)}$. ტოლია თუ არა $${vc("AB")}$ და $${vc("CD")}$ ვექტორები?`,
        yn(yes),
        R`$${vc("AB")}=${vt(d)}$, $${vc("CD")}=${vt(e)}$. ${yes ? "კოორდინატები ტოლია, ამიტომ ვექტორებიც ტოლია." : "კოორდინატები განსხვავდება, ამიტომ ვექტორები ტოლი არ არის."}`,
      );
    }],
    [2, 10, (r) => {
      const A = pnt(r, -6, 6);
      const B = pnt(r, -6, 6);
      const D = pnt(r, -6, 6);
      if (cross(sub(B, A), sub(D, A)) === 0) return null;
      const yes = r.f() < 0.5;
      const C = add(add(B, D), mul(-1, A));
      const Cs = yes ? C : add(C, r.pick([[1, 0], [0, 1], [-1, 0], [0, -1], [1, 1], [2, 0]]));
      const ab = sub(B, A);
      const dc = sub(Cs, D);
      return ask(
        R`$${pt("A", A)}$, $${pt("B", B)}$, $${pt("C", Cs)}$, $${pt("D", D)}$. არის თუ არა $ABCD$ პარალელოგრამი?`,
        yn(yes),
        R`$ABCD$ პარალელოგრამია მაშინ და მხოლოდ მაშინ, როცა $${vc("AB")}=${vc("DC")}$. $${vc("AB")}=${vt(ab)}$, $${vc("DC")}=${vt(dc)}$ — ${yes ? "ტოლია, ამიტომ $ABCD$ პარალელოგრამია." : "ტოლი არ არის, ამიტომ $ABCD$ პარალელოგრამი არ არის."}`,
      );
    }],
    [2, 8, (r) => {
      const [p, q, c] = tri(r, 17);
      const M0 = pnt(r, -5, 5);
      const flip = r.f() < 0.5;
      const at = (u, v) => (flip ? [M0[0] + v, M0[1] + u] : [M0[0] + u, M0[1] + v]);
      const A = at(0, sgn(r) * q);
      const B = at(-p, 0);
      const C = at(p, 0);
      return ask(
        R`იპოვე $ABC$ სამკუთხედის პერიმეტრი, თუ $${pt("A", A)}$, $${pt("B", B)}$, $${pt("C", C)}$.`,
        whole(2 * c + 2 * p),
        R`$AB=|${vc("AB")}|=${lenTeX(sub(B, A))}=${c}$, $AC=${lenTeX(sub(C, A))}=${c}$, $BC=${2 * p}$. $P=${c}+${c}+${2 * p}=${2 * c + 2 * p}$.`,
      );
    }],
    [2, 8, (r) => {
      const A = pnt(r, -5, 5);
      const B = pnt(r, -5, 5);
      const C = pnt(r, -5, 5);
      if (cross(sub(B, A), sub(C, A)) === 0) return null;
      const sides = [["AB", len2(sub(B, A))], ["BC", len2(sub(C, B))], ["CA", len2(sub(A, C))]];
      const vals = sides.map((s) => s[1]);
      if (new Set(vals).size < 3) return null;
      const big = vals.indexOf(Math.max(...vals));
      return ask(
        R`$${pt("A", A)}$, $${pt("B", B)}$, $${pt("C", C)}$. $ABC$ სამკუთხედის რომელი გვერდია ყველაზე გრძელი?`,
        pick(sides.map((s) => `$${s[0]}$`), big),
        R`სიგრძის კვადრატები: $AB^2=${vals[0]}$, $BC^2=${vals[1]}$, $CA^2=${vals[2]}$. ყველაზე გრძელია $${sides[big][0]}$.`,
      );
    }],
    [2, 8, (r) => {
      const A = [r.i(-5, 5), r.i(-5, 5), r.i(-5, 5)];
      const B = [r.i(-5, 5), r.i(-5, 5), r.i(-5, 5)];
      if (same(A, B)) return null;
      const d = sub(B, A);
      return ask(R`სივრცეში მოცემულია $${pt("A", A)}$ და $${pt("B", B)}$. იპოვე $${vc("AB")}$ ვექტორის კოორდინატები.${ORD3}`, trip(d), R`სივრცეშიც ყოველი კოორდინატისთვის ცალ-ცალკე: $${vc("AB")}=(${F(B[0])}-${P(A[0])};\ ${F(B[1])}-${P(A[1])};\ ${F(B[2])}-${P(A[2])})=${vt(d)}$.`);
    }],
    [2, 8, (r) => {
      const q = r.pick(QUADS4);
      const v = r.sh(q.slice(0, 3)).map((x) => x * sgn(r));
      const n = r.pick(VNAMES)[r.i(0, 1)];
      return ask(R`სივრცეში $${vn(n)}=${vt(v)}$. იპოვე $|${vn(n)}|$.`, whole(q[3]), R`$|${vn(n)}|=\sqrt{${P(v[0])}^2+${P(v[1])}^2+${P(v[2])}^2}=\sqrt{${q[3] * q[3]}}=${q[3]}$.`);
    }],
    [2, 8, (r) => {
      const [x, y] = [r.nz(-9, 9), r.i(-9, 9)];
      const z = r.nz(-9, 9);
      const v = [x, y, z];
      const s = len2(v);
      if (rad(s)[1] === 1) return null;
      return ask(R`იპოვე სივრცის $\vec a=${vt(v)}$ ვექტორის სიგრძე.${SQH}`, root(s), R`$|\vec a|=\sqrt{${P(x)}^2+${P(y)}^2+${P(z)}^2}=${sqrtSteps(s)}$.`);
    }],

    /* ---- level 3 ---- */
    [3, 8, (r) => {
      const q = r.pick(QUADS4);
      const v = r.sh(q.slice(0, 3)).map((x) => x * sgn(r));
      const A = [r.i(-4, 4), r.i(-4, 4), r.i(-4, 4)];
      const B = add(A, v);
      return ask(R`სივრცეში $${pt("A", A)}$ და $${pt("B", B)}$. იპოვე $AB$ მონაკვეთის სიგრძე.`, whole(q[3]), R`$${vc("AB")}=${vt(v)}$, $AB=\sqrt{${v.map((x) => P(x) + "^2").join("+")}}=\sqrt{${q[3] * q[3]}}=${q[3]}$.`);
    }],
    [3, 8, (r) => {
      const a2 = r.i(-6, 6);
      const b1 = r.i(-6, 6);
      const d = nzv(r);
      const m = b1 - d[0];
      const n = a2 + d[1];
      return ask(
        R`$A(m;\ ${a2})$, $B(${b1};\ n)$ და $${vc("AB")}=${vt(d)}$. იპოვე $m$ და $n$.${R` (ჩაწერე ასე: $m;\ n$)`}`,
        pair(m, n),
        R`$${vc("AB")}=(${b1}-m;\ n${a2 ? pl(-a2) : ""})$. $${b1}-m=${F(d[0])}$, ამიტომ $m=${m}$; ${a2 ? R`$n${pl(-a2)}=${F(d[1])}$, ამიტომ $n=${n}$` : R`მეორე კოორდინატიდან $n=${n}$`}.`,
      );
    }],
    [3, 8, (r) => {
      /* a point on an axis at the same distance from A and B: two ways to write one number as a sum of squares */
      const x0 = r.i(-5, 5);
      const [u1, v1] = nzv(r, -7, 7);
      const s = u1 * u1 + v1 * v1;
      const reps = [];
      for (let u = -9; u <= 9; u++) {
        const w = s - u * u;
        const v = Math.round(Math.sqrt(Math.max(w, 0)));
        if (w > 0 && v * v === w && u !== u1) reps.push([u, v], [u, -v]);
      }
      if (!reps.length) return null;
      const [u2, v2] = r.pick(reps);
      const onY = r.f() < 0.4;
      const A = onY ? [v1, x0 + u1] : [x0 + u1, v1];
      const B = onY ? [v2, x0 + u2] : [x0 + u2, v2];
      const ax = onY ? "Oy" : "Ox";
      const Pt = onY ? R`P(0;\ y)` : R`P(x;\ 0)`;
      const t = onY ? "y" : "x";
      const [a1, a2] = onY ? [A[1], A[0]] : A;
      const [b1, b2] = onY ? [B[1], B[0]] : B;
      return ask(
        R`$${ax}$ ღერძზე იპოვე წერტილი, რომელიც თანაბრად არის დაშორებული $${pt("A", A)}$ და $${pt("B", B)}$ წერტილებისგან. ჩაწერე მისი ${onY ? "ორდინატა" : "აბსცისა"}.`,
        whole(x0),
        R`$${Pt}$. $PA^2=PB^2$: $${sqd(t, a1)}+${P(a2)}^2=${sqd(t, b1)}+${P(b2)}^2$. ფრჩხილების გახსნისას $${t}^2$ ისპობა: $${lin([[-2 * a1, t], [a1 * a1 + a2 * a2, ""]])}=${lin([[-2 * b1, t], [b1 * b1 + b2 * b2, ""]])}$, საიდანაც $${t}=${x0}$.`,
      );
    }],
    [3, 8, (r) => {
      const [p, q, c] = tri(r, 17);
      const a1 = sgn(r) * p;
      const a2 = r.i(-5, 5);
      const A = [a1, a2];
      return ask(
        R`იპოვე $Oy$ ღერძის წერტილები, რომელთა მანძილი $${pt("A", A)}$ წერტილამდე $${c}$-ია. ჩაწერე მათი ორდინატები.${BOTH}`,
        both(a2 - q, a2 + q, "y"),
        R`$P(0;\ y)$: $${P(a1)}^2+${sqd("y", a2)}=${c}^2$, ე.ი. $${sqd("y", a2)}=${c * c - p * p}$ და $y${a2 ? pl(-a2) : ""}=\pm${q}$: $y=${a2 - q}$ ან $y=${a2 + q}$.`,
      );
    }],
  ];
}

/* ======================================================================================== */
/* 3.3  ვექტორის რიცხვზე გამრავლება. ვექტორთა შეკრება                                         */
/* ======================================================================================== */

/**
 * a figure in the basis a, b: which combination of a and b is the vector XY?
 * pts — affine coordinates (multiplied by den), names — how the points are called in the problem
 */
function exprChoice(r, { ask, pick }, fig) {
  const names = Object.keys(fig.pts);
  const X = r.pick(names);
  const Y = r.pick(names);
  if (X === Y) return null;
  const c = sub(fig.pts[Y], fig.pts[X]);
  if (fig.skip && fig.skip.includes(X + Y)) return null;
  const tex = ([p, q]) => (p < 0 && q > 0 ? lin([[[q, fig.den], fig.b], [[p, fig.den], fig.a]]) : lin([[[p, fig.den], fig.a], [[q, fig.den], fig.b]]));
  const key = (v) => v.join(",");
  const seen = new Set([key(c)]);
  const out = [];
  const tryAdd = (v) => {
    if (out.length < 3 && !isZero(v) && !seen.has(key(v))) {
      seen.add(key(v));
      out.push(v);
    }
  };
  for (const v of r.sh([mul(-1, c), [c[1], c[0]], [c[0], -c[1]], [-c[0], c[1]], mul(2, c)])) tryAdd(v);
  for (const t of r.sh(vecsOf(fig.pts))) tryAdd(sub(fig.pts[t[1]], fig.pts[t[0]]));
  const nm = (s) => s.split("").map((ch) => fig.label[ch] || ch).join("");
  return ask(
    fig.intro + R` გამოსახე $${vc(nm(X + Y))}$ ვექტორი $${fig.a}$ და $${fig.b}$ ვექტორებით.`,
    pick([c, ...out.slice(0, 3)].map((v) => `$${tex(v)}$`), 0),
    R`${fig.why ? fig.why(nm) + " " : ""}$${vc(nm(X + Y))}=${tex(c)}$.`,
  );
}

/** a sum of vectors with letters, simplified with the triangle rule: built as a path, then shuffled */
function sumChoice(r, { ask, pick }) {
  const letters = r.pick(["ABCD", "ABCD", "KLMN", "MNPQ", "ABCO", "PQRS"]);
  const k = r.pick([2, 3, 3]);
  const closed = k === 3 && r.f() < 0.3;
  const path = [r.i(0, 3)];
  for (let t = 0; t < k; t++) {
    if (closed && t === k - 1) path.push(path[0]);
    else path.push(r.pick([0, 1, 2, 3].filter((x) => x !== path[t] && !(closed && t === k - 2 && x === path[0]))));
  }
  const segs = path.slice(1).map((b, i) => [path[i], b]);
  const keys = segs.map(([a, b]) => `${a}${b}`);
  if (new Set(keys).size < k || keys.some((x) => keys.includes(x[1] + x[0]))) return null;
  const terms = r.sh(segs).map(([a, b], i) => (i > 0 && r.f() < 0.45 ? [-1, b, a] : [1, a, b]));
  const name = (a, b) => letters[a] + letters[b];
  const expr = terms.map(([s, a, b], i) => (s < 0 ? "-" : i ? "+" : "") + vc(name(a, b))).join("");
  const zero = path[0] === path[k];
  const right = zero ? R`\vec 0` : vc(name(path[0], path[k]));
  const all = [];
  for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) if (a !== b) all.push(vc(name(a, b)));
  const opts = [right];
  if (!zero) opts.push(vc(name(path[k], path[0])));
  for (const v of r.sh(all)) if (opts.length < 3 && !opts.includes(v)) opts.push(v);
  opts.push(zero ? r.sh(all).find((v) => !opts.includes(v)) : R`\vec 0`);
  const flips = terms.filter(([s]) => s < 0).map(([, a, b]) => R`$-${vc(name(a, b))}=${vc(name(b, a))}$`);
  const pts = [...new Set(letters.split(""))].map((x) => `$${x}$`).join(", ");
  return ask(
    R`ნებისმიერი ${pts} წერტილებისთვის გაამარტივე: $${expr}$.`,
    pick(opts.map((o) => `$${o}$`), 0),
    (flips.length ? flips.join(", ") + ". " : "") + R`ვექტორები ისე დავალაგოთ, რომ ყოველი მომდევნო წინას ბოლოდან იწყებოდეს (სამკუთხედის წესი): $${segs.map(([a, b]) => vc(name(a, b))).join("+")}=${right}$${zero ? " — ვბრუნდებით საწყის წერტილში" : ""}.`,
  );
}

function lesson3(kit) {
  const { ask, whole, root, frac, pair, pairFr, pick, yn } = kit;
  const two = (r) => r.pick(VNAMES);
  return [
    /* ---- level 1 ---- */
    [1, 10, (r) => {
      const [m, n] = two(r);
      const a = nzv(r, -9, 9);
      const b = nzv(r, -9, 9);
      const s = add(a, b);
      return ask(R`$${vn(m)}=${vt(a)}$, $${vn(n)}=${vt(b)}$. იპოვე $${vn(m)}+${vn(n)}$ ვექტორის კოორდინატები.${ORD}`, pair(...s), R`ვკრებთ შესაბამის კოორდინატებს: $${vn(m)}+${vn(n)}=(${F(a[0])}${pl(b[0])};\ ${F(a[1])}${pl(b[1])})=${vt(s)}$.`);
    }],
    [1, 10, (r) => {
      const [m, n] = two(r);
      const a = nzv(r, -9, 9);
      const b = nzv(r, -9, 9);
      const s = sub(a, b);
      return ask(R`$${vn(m)}=${vt(a)}$, $${vn(n)}=${vt(b)}$. იპოვე $${vn(m)}-${vn(n)}$ ვექტორის კოორდინატები.${ORD}`, pair(...s), R`ვაკლებთ შესაბამის კოორდინატებს: $${vn(m)}-${vn(n)}=(${F(a[0])}-${P(b[0])};\ ${F(a[1])}-${P(b[1])})=${vt(s)}$.`);
    }],
    [1, 10, (r) => {
      const n = two(r)[0];
      let a = nzv(r, -8, 8);
      let [kn, kd] = r.pick([[2, 1], [3, 1], [4, 1], [5, 1], [-1, 1], [-2, 1], [-3, 1], [-4, 1], [1, 2], [-1, 2], [3, 2], [1, 3], [-2, 3]]);
      a = a.map((x) => x * kd);
      const res = a.map((x) => (x * kn) / kd);
      const k = coefTeX(kn, kd);
      return ask(R`$${vn(n)}=${vt(a)}$. იპოვე $${k}${vn(n)}$ ვექტორის კოორდინატები.${ORD}`, pair(...res), R`ორივე კოორდინატს ვამრავლებთ $${Fr(kn, kd)}$-ზე: $${k}${vn(n)}=${vt(res)}$.`);
    }],
    [1, 8, (r) => {
      const L = r.i(2, 12);
      const [kn, kd] = r.pick([[-2, 1], [-3, 1], [3, 1], [4, 1], [-5, 1], [5, 1], [1, 2], [-1, 2], [-3, 2], [2, 3], [-1, 3]]);
      const Lx = L * kd;
      const n = two(r)[0];
      const res = (Math.abs(kn) * Lx) / kd;
      return ask(R`$|${vn(n)}|=${Lx}$. იპოვე $|${coefTeX(kn, kd)}${vn(n)}|$.`, whole(res), R`$|\lambda${vn(n)}|=|\lambda|\cdot|${vn(n)}|=${Fr(Math.abs(kn), kd)}\cdot${Lx}=${F(res)}$.`);
    }],
    [1, 10, (r) => {
      const a = nzv(r, -6, 6);
      const yes = r.f() < 0.5;
      let b;
      if (yes) {
        const [kn, kd] = r.pick([[2, 1], [3, 1], [-1, 1], [-2, 1], [-3, 1], [1, 2], [-1, 2], [3, 2]]);
        if (kd === 2 && (a[0] % 2 || a[1] % 2)) return null;
        b = a.map((x) => (x * kn) / kd);
      } else {
        b = add(mul(r.pick([2, -2, 3, -1]), a), r.pick([[1, 0], [0, 1], [0, -1], [-1, 0], [1, 1]]));
      }
      const cr = cross(a, b);
      if (yes !== (cr === 0)) return null;
      return ask(
        R`კოლინეარულია თუ არა $\vec a=${vt(a)}$ და $\vec b=${vt(b)}$ ვექტორები?`,
        yn(yes),
        R`$x_1y_2-x_2y_1=${F(a[0])}\cdot${P(b[1])}-${P(b[0])}\cdot${P(a[1])}=${F(cr)}$ — ${yes ? "ნულია, ამიტომ ვექტორები კოლინეარულია." : "ნული არ არის, ამიტომ ვექტორები არაკოლინეარულია."}`,
      );
    }],
    [1, 8, (r) => {
      const a = nzv(r, -6, 6);
      const [kn, kd] = r.pick([[2, 1], [3, 1], [-1, 1], [-2, 1], [-3, 1], [1, 2], [-1, 2], [3, 2], [-3, 2], [1, 3], [2, 3]]);
      const A = a.map((x) => x * kd);
      const B = a.map((x) => x * kn);
      return ask(R`$\vec a=${vt(A)}$, $\vec b=${vt(B)}$ და $\vec b=\lambda\vec a$. იპოვე $\lambda$.${kd > 1 ? PH : ""}`, frac(kn, kd), R`$\lambda=\dfrac{${F(B[0])}}{${F(A[0])}}=\dfrac{${F(B[1])}}{${F(A[1])}}=${Fr(kn, kd)}$.`);
    }],
    [1, 8, (r) => {
      const a = nzv(r, -6, 6);
      if (Math.abs(a[0]) === Math.abs(a[1])) return null;
      const k = r.pick([2, 3, -1, -2, -3]);
      const right = mul(k, a);
      const opts = [right, [k * a[0], -k * a[1]], [k * a[1], k * a[0]], add(right, r.pick([[1, 0], [0, 1], [-1, 0]]))];
      if (opts.slice(1).some((w) => cross(w, a) === 0)) return null;
      return ask(R`რომელი ვექტორია $\vec a=${vt(a)}$ ვექტორის კოლინეარული?`, pick(opts.map((w) => `$${vt(w)}$`), 0), R`$${vt(right)}=${coefTeX(k)}\vec a$ — კოორდინატები $\vec a$-ს კოორდინატების პროპორციულია. დანარჩენ ვექტორებზე $x_1y_2-x_2y_1\ne0$.`);
    }],

    /* ---- level 2 ---- */
    [2, 12, (r) => {
      const [m, n] = two(r);
      const a = nzv(r, -6, 6);
      const b = nzv(r, -6, 6);
      const k = r.pick([2, 3, -2, -1, 4, -3]);
      const l = r.pick([2, 3, -2, -3, 1, -1, 4]);
      const ka = mul(k, a);
      const lb = mul(l, b);
      const res = add(ka, lb);
      const e = lin([[k, vn(m)], [l, vn(n)]]);
      return ask(R`$${vn(m)}=${vt(a)}$, $${vn(n)}=${vt(b)}$. იპოვე $${e}$ ვექტორის კოორდინატები.${ORD}`, pair(...res), R`$${coefTeX(k)}${vn(m)}=${vt(ka)}$, $${coefTeX(l)}${vn(n)}=${vt(lb)}$. ჯამი: $${e}=${vt(res)}$.`);
    }],
    [2, 8, (r) => {
      const a = nzv(r, -6, 6);
      const b = nzv(r, -6, 6);
      const c = nzv(r, -6, 6);
      const [sb, sc] = [sgn(r), sgn(r)];
      const res = add(a, add(mul(sb, b), mul(sc, c)));
      const e = lin([[1, R`\vec a`], [sb, R`\vec b`], [sc, R`\vec c`]]);
      return ask(R`$\vec a=${vt(a)}$, $\vec b=${vt(b)}$, $\vec c=${vt(c)}$. იპოვე $${e}$ ვექტორის კოორდინატები.${ORD}`, pair(...res), R`ყოველ კოორდინატზე ცალ-ცალკე: $(${F(a[0])}${pl(sb * b[0])}${pl(sc * c[0])};\ ${F(a[1])}${pl(sb * b[1])}${pl(sc * c[1])})=${vt(res)}$.`);
    }],
    [2, 10, (r) => {
      const [x, y, c] = tvec(r);
      const a = nzv(r, -9, 9);
      const b = sub([x, y], a);
      if (b.some((t) => t === 0)) return null;
      return ask(R`$\vec a=${vt(a)}$, $\vec b=${vt(b)}$. იპოვე $|\vec a+\vec b|$.`, whole(c), R`$\vec a+\vec b=${vt([x, y])}$, $|\vec a+\vec b|=\sqrt{${P(x)}^2+${P(y)}^2}=${c}$.`);
    }],
    [2, 10, (r) => {
      const a = nzv(r, -5, 5);
      const b = nzv(r, -5, 5);
      const k = r.pick([1, 2, 3, -2]);
      const l = r.pick([-1, 1, -2, 2, -3]);
      const v = add(mul(k, a), mul(l, b));
      if (isZero(v)) return null;
      const e = lin([[k, R`\vec a`], [l, R`\vec b`]]);
      return ask(R`$\vec a=${vt(a)}$, $\vec b=${vt(b)}$. იპოვე $|${e}|$.${rad(len2(v))[1] === 1 ? "" : SQH}`, root(len2(v)), R`$${e}=${vt(v)}$, სიგრძე: $\sqrt{${P(v[0])}^2+${P(v[1])}^2}=${sqrtSteps(len2(v))}$.`);
    }],
    [2, 10, (r) => {
      const a = nzv(r, -6, 6);
      const [kn, kd] = r.pick([[2, 1], [3, 1], [-1, 1], [-2, 1], [-3, 1], [1, 2], [-1, 2], [3, 2], [-3, 2]]);
      if (kd === 2 && (a[0] % 2 || a[1] % 2)) return null;
      const b = a.map((x) => (x * kn) / kd);
      const hideX = r.f() < 0.5;
      const shown = hideX ? V2("x", F(b[1])) : V2(F(b[0]), "x");
      const ans = hideX ? b[0] : b[1];
      const eq = hideX ? R`${F(a[0])}\cdot${P(b[1])}-x\cdot${P(a[1])}=0` : R`${F(a[0])}\cdot x-${P(b[0])}\cdot${P(a[1])}=0`;
      return ask(R`$\vec a=${vt(a)}$ და $\vec b=${shown}$ კოლინეარული ვექტორებია. იპოვე $x$.`, whole(ans), R`კოლინეარულობის ნიშნით: $${eq}$, საიდანაც $x=${F(ans)}$ (ე.ი. $\vec b=${coefTeX(kn, kd)}\vec a$).`);
    }],
    [2, 8, (r) => {
      const a = nzv(r, -6, 6);
      const t = r.i(0, 2);
      let b;
      if (t < 2) b = mul(t === 0 ? r.pick([1, 2, 3]) : r.pick([-1, -2, -3]), a);
      else b = add(mul(r.pick([2, -1, 3]), a), r.pick([[1, 0], [0, 1], [0, -1], [-1, 0]]));
      if (t === 2 && cross(a, b) === 0) return null;
      if (t === 0 && same(a, b)) return null;
      const opts = ["თანამიმართულია", "საპირისპიროდ არის მიმართული", "არაკოლინეარულია"];
      return ask(
        R`$\vec a=${vt(a)}$, $\vec b=${vt(b)}$. რომელი დებულებაა სწორი?`,
        pick(opts.map((o) => `ვექტორები ${o}`), t),
        t === 2 ? R`$x_1y_2-x_2y_1=${F(cross(a, b))}\ne0$, ამიტომ ვექტორები არაკოლინეარულია.` : R`$\vec b=${coefTeX(b[0] / a[0])}\vec a$; რიცხვი ${t === 0 ? "დადებითია — ვექტორები თანამიმართულია" : "უარყოფითია — ვექტორები საპირისპიროდ არის მიმართული"}.`,
      );
    }],
    [2, 12, (r) => {
      const L = r.pick(QUADS);
      return exprChoice(r, kit, {
        pts: PGAB,
        den: 2,
        a: R`\vec a`,
        b: R`\vec b`,
        label: { A: L[0], B: L[1], C: L[2], D: L[3] },
        skip: ["AB", "AD"],
        intro: R`$${L}$ პარალელოგრამში $${vc(L[0] + L[1])}=\vec a$, $${vc(L[0] + L[3])}=\vec b$, $O$ — დიაგონალების გადაკვეთის წერტილი.`,
        why: () => R`$${vc(L[1] + L[2])}=${vc(L[0] + L[3])}=\vec b$, $${vc(L[3] + L[2])}=\vec a$, $${vc(L[0] + L[2])}=\vec a+\vec b$ (პარალელოგრამის წესი), $O$ დიაგონალებს შუაზე ყოფს.`,
      });
    }],
    [2, 12, (r) => sumChoice(r, kit)],
    [2, 8, (r) => {
      const al = r.i(2, 12);
      const be = r.i(1, 12);
      if (al === be) return null;
      const co = r.f() < 0.5;
      const [k, l] = r.pick([[1, 1], [1, -1], [2, 1], [1, -2], [2, -1], [3, 1], [1, 3]]);
      const val = Math.abs(k * al + l * (co ? be : -be));
      return ask(
        R`$|\vec a|=${al}$, $|\vec b|=${be}$ და $\vec a${co ? R`\uparrow\uparrow` : R`\uparrow\downarrow`}\vec b$. იპოვე $|${lin([[k, R`\vec a`], [l, R`\vec b`]])}|$.`,
        whole(val),
        R`ვექტორები ერთ წრფეზეა: ავიღოთ ის მიმართულება, რომლითაც $\vec a$ არის მიმართული. მაშინ $\vec a$ შეესაბამება $${al}$-ს, $\vec b$ — $${co ? be : -be}$-ს და $|${lin([[k, R`\vec a`], [l, R`\vec b`]])}|=|${F(k * al)}${pl(l * (co ? be : -be))}|=${val}$.`,
      );
    }],
    [2, 8, (r) => {
      const [x, y, c] = tvec(r, 17);
      const k = r.i(2, 4);
      const co = r.f() < 0.5;
      const lam = co ? k : -k;
      return ask(
        R`$\vec a=${vt([x, y])}$. იპოვე $\vec b$ ვექტორის კოორდინატები, თუ $|\vec b|=${k * c}$ და $\vec b${co ? R`\uparrow\uparrow` : R`\uparrow\downarrow`}\vec a$.${ORD}`,
        pair(lam * x, lam * y),
        R`$|\vec a|=${c}$. $\vec b=\lambda\vec a$, სადაც $|\lambda|=\dfrac{${k * c}}{${c}}=${k}$, ხოლო λ ${co ? "დადებითია" : "უარყოფითია"}: $\vec b=${lam}\vec a=${vt([lam * x, lam * y])}$.`,
      );
    }],
    [2, 8, (r) => {
      const A = pnt(r, -6, 6);
      const B = pnt(r, -6, 6);
      const C = pnt(r, -6, 6);
      if (same(A, B) || same(B, C) || same(A, C)) return null;
      const P3 = { A, B, C };
      const [e, res] = r.pick([["AB+BC", "AC"], ["BA+AC", "BC"], ["CA+AB", "CB"], ["AB-AC", "CB"], ["BA-BC", "CA"], ["CB-CA", "AB"], ["AC+CB", "AB"], ["BC+CA", "BA"]]);
      const exprTeX = e.replace(/([A-C]{2})/g, (m) => vc(m));
      const v = sub(P3[res[1]], P3[res[0]]);
      return ask(
        R`$${pt("A", A)}$, $${pt("B", B)}$, $${pt("C", C)}$. იპოვე $${exprTeX}$ ვექტორის კოორდინატები.${ORD}`,
        pair(...v),
        R`ჯერ გავამარტივოთ: $${exprTeX}=${vc(res)}$. $${vc(res)}=${vt(v)}$.`,
      );
    }],
    [2, 8, (r) => {
      const x = nzv(r, -6, 6);
      const a = nzv(r, -6, 6);
      const k = r.pick([2, 3, -2, 4]);
      const form = r.i(0, 2);
      /* k·x + a = b,  k·x − a = b,  a − k·x = b */
      const b = form === 0 ? add(mul(k, x), a) : form === 1 ? sub(mul(k, x), a) : sub(a, mul(k, x));
      const eq = [R`${k}\vec x+\vec a=\vec b`, R`${k}\vec x-\vec a=\vec b`, R`\vec a${pl(-k)}\vec x=\vec b`][form];
      const step = [R`${k}\vec x=\vec b-\vec a=${vt(sub(b, a))}`, R`${k}\vec x=\vec b+\vec a=${vt(add(b, a))}`, R`${k}\vec x=\vec a-\vec b=${vt(sub(a, b))}`][form];
      return ask(R`$\vec a=${vt(a)}$, $\vec b=${vt(b)}$. იპოვე $\vec x$ ვექტორის კოორდინატები, თუ $${eq}$.${ORD}`, pair(...x), R`$${step}$, ამიტომ $\vec x=${vt(x)}$.`);
    }],
    [2, 6, (r) => {
      const A = pnt(r, -6, 6);
      const B = pnt(r, -6, 6);
      const C = pnt(r, -6, 6);
      const ab = sub(B, A);
      const ac = sub(C, A);
      if (cross(ab, ac) === 0) return null;
      const ad = add(ab, ac);
      const D = add(A, ad);
      return ask(
        R`$${pt("A", A)}$, $${pt("B", B)}$, $${pt("C", C)}$. იპოვე $D$ წერტილის კოორდინატები, თუ $${vc("AD")}=${vc("AB")}+${vc("AC")}$.${ORD}`,
        pair(...D),
        R`$${vc("AB")}=${vt(ab)}$, $${vc("AC")}=${vt(ac)}$, $${vc("AD")}=${vt(ad)}$. $D=(${F(A[0])}${pl(ad[0])};\ ${F(A[1])}${pl(ad[1])})=${vt(D)}$. (ეს პარალელოგრამის წესია: $D$ არის $AB$ და $AC$ გვერდებზე აგებული პარალელოგრამის მეოთხე წვერო.)`,
      );
    }],
    [2, 6, (r) => {
      const [x, y, c] = tvec(r);
      const [kn, kd] = r.pick([[1, 2], [-1, 2], [3, 2], [-2, 1], [3, 1], [-3, 1]]);
      const res = (Math.abs(kn) * c) / kd;
      return ask(R`$\vec a=${vt([x * 1, y * 1])}$. იპოვე $|${coefTeX(kn, kd)}\vec a|$.`, whole(res), R`$|\vec a|=\sqrt{${P(x)}^2+${P(y)}^2}=${c}$, $|${coefTeX(kn, kd)}\vec a|=${Fr(Math.abs(kn), kd)}\cdot${c}=${F(res)}$.`);
    }],

    /* ---- level 3 ---- */
    [3, 10, (r) => {
      const a = nzv(r, -5, 5);
      const b = nzv(r, -5, 5);
      if (cross(a, b) === 0) return null;
      const x = r.nz(-4, 4);
      const y = r.nz(-4, 4);
      const c = add(mul(x, a), mul(y, b));
      return ask(
        R`$\vec a=${vt(a)}$, $\vec b=${vt(b)}$, $\vec c=${vt(c)}$. იპოვე $x$ და $y$ რიცხვები, რომელთათვისაც $x\vec a+y\vec b=\vec c$.${ORD}`,
        pair(x, y),
        R`კოორდინატებით: $${lin([[a[0], "x"], [b[0], "y"]])}=${F(c[0])}$ და $${lin([[a[1], "x"], [b[1], "y"]])}=${F(c[1])}$. ამ სისტემის ამონახსნია $x=${x}$, $y=${y}$.`,
      );
    }],
    [3, 10, (r) => {
      const T = r.pick(TRIS_M);
      return exprChoice(r, kit, {
        pts: TRAB,
        den: 2,
        a: R`\vec a`,
        b: R`\vec b`,
        label: { A: T[0], B: T[1], C: T[2] },
        skip: ["AB", "AC"],
        intro: R`$${T}$ სამკუთხედში $${vc(T[0] + T[1])}=\vec a$, $${vc(T[0] + T[2])}=\vec b$; $M$, $K$ და $L$ შესაბამისად $${T[1]}${T[2]}$, $${T[0]}${T[1]}$ და $${T[0]}${T[2]}$ გვერდების შუა წერტილებია.`,
        why: () => R`$${vc(T[1] + T[2])}=\vec b-\vec a$, ხოლო შუა წერტილები გვერდებს შუაზე ყოფს: $${vc(T[0] + "K")}=\dfrac{1}{2}\vec a$, $${vc(T[0] + "L")}=\dfrac{1}{2}\vec b$, $${vc(T[0] + "M")}=\dfrac{1}{2}(\vec a+\vec b)$.`,
      });
    }],
    [3, 8, (r) => {
      const [x, y, c] = tvec(r, 17);
      return ask(
        R`იპოვე $\vec a=${vt([x, y])}$ ვექტორის თანამიმართული ერთეულოვანი ვექტორის (ანუ $1$ სიგრძის ვექტორის) კოორდინატები.${ORDF}`,
        pairFr([x, c], [y, c]),
        R`$|\vec a|=\sqrt{${P(x)}^2+${P(y)}^2}=${c}$. ერთეულოვანი ვექტორია $\dfrac{1}{${c}}\vec a=\left(${Fr(x, c)};\ ${Fr(y, c)}\right)$.`,
      );
    }],
    [3, 8, (r) => {
      const a = nzv(r, -5, 5);
      const b = nzv(r, -5, 5);
      const k = r.nz(-4, 4);
      const v = add(a, mul(k, b));
      if (isZero(v)) return null;
      const c = mul(r.pick([1, -1, 2]), reduce(v));
      if (cross(b, c) === 0 || cross(a, b) === 0) return null;
      return ask(
        R`$\vec a=${vt(a)}$, $\vec b=${vt(b)}$, $\vec c=${vt(c)}$. იპოვე $k$, რომლისთვისაც $\vec a+k\vec b$ და $\vec c$ კოლინეარულია.`,
        whole(k),
        R`$\vec a+k\vec b=(${lin([[a[0], ""], [b[0], "k"]])};\ ${lin([[a[1], ""], [b[1], "k"]])})$. კოლინეარულობის ნიშნით: $(${lin([[a[0], ""], [b[0], "k"]])})\cdot${P(c[1])}-(${lin([[a[1], ""], [b[1], "k"]])})\cdot${P(c[0])}=0$, საიდანაც $k=${k}$.`,
      );
    }],
    [3, 6, (r) => {
      const a = nzv(r, -6, 6);
      const b = nzv(r, -6, 6);
      const s = add(a, b);
      const d = sub(a, b);
      const wantA = r.f() < 0.5;
      return ask(
        R`$\vec a+\vec b=${vt(s)}$ და $\vec a-\vec b=${vt(d)}$. იპოვე $${wantA ? R`\vec a` : R`\vec b`}$ ვექტორის კოორდინატები.${ORD}`,
        pair(...(wantA ? a : b)),
        wantA
          ? R`ტოლობები შევკრიბოთ: $2\vec a=${vt(add(s, d))}$, ამიტომ $\vec a=${vt(a)}$.`
          : R`პირველს გამოვაკლოთ მეორე: $2\vec b=${vt(sub(s, d))}$, ამიტომ $\vec b=${vt(b)}$.`,
      );
    }],
  ];
}

/* ======================================================================================== */
/* 3.4  ვექტორის დაშლა საკოორდინატო ღერძების მიმართ. ორ ვექტორს შორის კუთხე                    */
/* ======================================================================================== */

/** |a| for the table angles: 30°/150° want a √3, 45°/135° a √2, so that a·b is whole */
function tableLengths(r, ang) {
  const m = r.i(1, 7);
  const n = r.i(2, 9);
  const k = Math.round(Math.abs(COS[ang][1]) * 1e6);
  const s = Math.sign(COS[ang][1]);
  if (ang === 30 || ang === 150) return (m * n) % 2 ? null : { A: (m === 1 ? "" : m) + R`\sqrt{3}`, n, ab: (s * 3 * m * n) / 2 };
  if (ang === 45 || ang === 135) return { A: (m === 1 ? "" : m) + R`\sqrt{2}`, n, ab: s * m * n };
  if (ang === 60 || ang === 120) return (m * n) % 2 ? null : { A: String(m), n, ab: (s * m * n) / 2 };
  return { A: String(m), n, ab: k ? s * m * n : 0 };
}

function lesson4({ ask, whole, root, frac, approx, degs, both, pair, pick, yn }) {
  const ij = (v) => lin([[v[0], R`\vec i`], [v[1], R`\vec j`]]);
  const dotTeX = (a, b) => a.map((x, i) => `${i ? P(x) : F(x)}\\cdot${P(b[i])}`).join("+");
  return [
    /* ---- level 1 ---- */
    [1, 10, (r) => {
      const v = [r.i(-9, 9), r.i(-9, 9)];
      if (isZero(v)) return null;
      const n = r.pick(["p", "a", "m", "c", "d"]);
      return ask(R`$${vn(n)}=${ij(v)}$. იპოვე $${vn(n)}$ ვექტორის კოორდინატები.${ORD}`, pair(...v), R`$\vec i=(1;\ 0)$ და $\vec j=(0;\ 1)$, ამიტომ $x\vec i+y\vec j=(x;\ y)$: $${vn(n)}=${vt(v)}$.`);
    }],
    [1, 8, (r) => {
      const [x, y] = nzv(r, -9, 9);
      if (Math.abs(x) === Math.abs(y)) return null;
      const opts = [[x, y], [y, x], [-x, y], [x, -y]].map((v) => `$${ij(v)}$`);
      return ask(R`როგორ ჩაიწერება $\vec a=${vt([x, y])}$ ვექტორი $\vec i$ და $\vec j$ კოორდინატთა ვექტორებით?`, pick(opts, 0), R`$(x;\ y)=x\vec i+y\vec j$, ამიტომ $\vec a=${ij([x, y])}$.`);
    }],
    [1, 8, (r) => {
      const v = r.f() < 0.5 ? tvec(r).slice(0, 2) : nzv(r, -9, 9);
      const s = len2(v);
      return ask(R`იპოვე $|${ij(v)}|$.${rad(s)[1] === 1 ? "" : SQH}`, root(s), R`$${ij(v)}=${vt(v)}$, სიგრძე $\sqrt{${P(v[0])}^2+${P(v[1])}^2}=${sqrtSteps(s)}$.`);
    }],
    [1, 12, (r) => {
      const [m, n] = r.pick(VNAMES);
      const a = pnt(r, -9, 9);
      const b = pnt(r, -9, 9);
      if (isZero(a) || isZero(b)) return null;
      return ask(R`$${vn(m)}=${vt(a)}$, $${vn(n)}=${vt(b)}$. იპოვე $${vn(m)}\cdot${vn(n)}$.`, whole(dot(a, b)), R`$${vn(m)}\cdot${vn(n)}=x_1x_2+y_1y_2=${dotTeX(a, b)}=${dot(a, b)}$.`);
    }],
    [1, 10, (r) => {
      const ang = r.pick([0, 30, 45, 60, 90, 120, 135, 150, 180, 60, 120, 45, 135, 30]);
      const t = tableLengths(r, ang);
      if (!t) return null;
      return ask(
        R`$|\vec a|=${t.A}$, $|\vec b|=${t.n}$, ხოლო კუთხე $\vec a$ და $\vec b$ ვექტორებს შორის $${ang}^\circ$-ია. იპოვე $\vec a\cdot\vec b$.`,
        whole(t.ab),
        R`$\vec a\cdot\vec b=|\vec a|\,|\vec b|\cos${ang}^\circ=${t.A}\cdot${t.n}\cdot${cosF(ang)}=${F(t.ab)}$.`,
      );
    }],
    [1, 10, (r) => {
      const t = r.i(0, 2);
      const a = nzv(r, -6, 6);
      let b = null;
      if (t === 1) b = mul(r.nz(-2, 2), reduce(turn(a, 90)));
      else
        for (let k = 0; k < 40 && !b; k++) {
          const w = nzv(r, -6, 6);
          const d = dot(a, w);
          if (cross(a, w) !== 0 && (t === 0 ? d > 0 : d < 0)) b = w;
        }
      if (!b) return null;
      const d = dot(a, b);
      return ask(
        R`$\vec a=${vt(a)}$, $\vec b=${vt(b)}$. როგორია კუთხე ამ ვექტორებს შორის?`,
        pick(["მახვილი", "მართი", "ბლაგვი"], t),
        R`$\vec a\cdot\vec b=${dotTeX(a, b)}=${d}$. ${["სკალარული ნამრავლი დადებითია — კუთხე მახვილია.", "სკალარული ნამრავლი ნულია — კუთხე მართია.", "სკალარული ნამრავლი უარყოფითია — კუთხე ბლაგვია."][t]}`,
      );
    }],
    [1, 8, (r) => {
      const yes = r.f() < 0.5;
      const a = nzv(r, -7, 7);
      const p = mul(r.nz(-2, 2), reduce(turn(a, 90)));
      const b = yes ? p : add(p, r.pick([[1, 0], [0, 1], [-1, 0], [0, -1]]));
      if (isZero(b) || yes !== (dot(a, b) === 0)) return null;
      return ask(
        R`მართობულია თუ არა $\vec a=${vt(a)}$ და $\vec b=${vt(b)}$ ვექტორები?`,
        yn(yes),
        R`$\vec a\cdot\vec b=${dotTeX(a, b)}=${dot(a, b)}$ — ${yes ? "ნულია, ამიტომ ვექტორები მართობულია." : "ნული არ არის, ამიტომ ვექტორები მართობული არ არის."}`,
      );
    }],
    [1, 6, (r) => {
      const a = nzv(r, -9, 9);
      return ask(R`$\vec a=${vt(a)}$. იპოვე $\vec a\cdot\vec a$.`, whole(len2(a)), R`$\vec a\cdot\vec a=|\vec a|^2=${P(a[0])}^2+${P(a[1])}^2=${len2(a)}$.`);
    }],

    /* ---- level 2 ---- */
    [2, 8, (r) => {
      const p = nzv(r, -5, 5);
      const q = nzv(r, -5, 5);
      const k = r.pick([2, 3, -1, -2]);
      const m = r.pick([1, -1, 2, -3, 3]);
      const res = add(mul(k, p), mul(m, q));
      if (isZero(res)) return null;
      const expr = `${coefTeX(k)}(${ij(p)})${m < 0 ? "-" : "+"}${coefTeX(Math.abs(m))}(${ij(q)})`;
      return ask(R`იპოვე $${expr}$ ვექტორის კოორდინატები.${ORD}`, pair(...res), R`ფრჩხილების გახსნით: $${expr}=${ij(res)}=${vt(res)}$.`);
    }],
    [2, 8, (r) => {
      const a = nzv(r, -6, 6);
      const b = nzv(r, -6, 6);
      return ask(R`იპოვე $(${ij(a)})\cdot(${ij(b)})$.`, whole(dot(a, b)), R`$\vec i\cdot\vec i=\vec j\cdot\vec j=1$ და $\vec i\cdot\vec j=0$, ამიტომ ნამრავლი $x_1x_2+y_1y_2=${dotTeX(a, b)}=${dot(a, b)}$.`);
    }],
    [2, 10, (r) => {
      const ang = r.pick([30, 45, 60, 90, 120, 135, 150, 60, 120, 45, 135]);
      const t = tableLengths(r, ang);
      if (!t) return null;
      return ask(
        R`$|\vec a|=${t.A}$, $|\vec b|=${t.n}$, $\vec a\cdot\vec b=${F(t.ab)}$. იპოვე კუთხე $\vec a$ და $\vec b$ ვექტორებს შორის.${DEG}`,
        degs(ang),
        R`$\cos\varphi=\dfrac{\vec a\cdot\vec b}{|\vec a|\,|\vec b|}=\dfrac{${F(t.ab)}}{${t.A}\cdot${t.n}}=${COS[ang][0]}$, ამიტომ $\varphi=${ang}^\circ$.`,
      );
    }],
    [2, 12, (r) => {
      const ang = r.pick([0, 45, 90, 135, 180, 45, 90, 135]);
      const a = nzv(r, -5, 5);
      const b = mul(r.i(1, 3), reduce(turn(a, ang === 0 || ang === 180 ? ang : ang * sgn(r))));
      if (same(a, b) || niceAngle(a, b) !== ang) return null;
      return ask(
        R`იპოვე კუთხე $\vec a=${vt(a)}$ და $\vec b=${vt(b)}$ ვექტორებს შორის.${DEG}`,
        degs(ang),
        R`$\vec a\cdot\vec b=${dotTeX(a, b)}=${dot(a, b)}$, $|\vec a|=${sqrtTeX(len2(a))}$, $|\vec b|=${sqrtTeX(len2(b))}$. $\cos\varphi=\dfrac{${dot(a, b)}}{${sqrtTeX(len2(a))}\cdot${sqrtTeX(len2(b))}}=${COS[ang][0]}$, ამიტომ $\varphi=${ang}^\circ$.`,
      );
    }],
    [2, 10, (r) => {
      const [x, y, c] = tvec(r, 17);
      const [u, v, d] = tvec(r, 17);
      const dp = x * u + y * v;
      if (dp === 0 || Math.abs(dp) === c * d) return null;
      return ask(
        R`$\vec a=${vt([x, y])}$, $\vec b=${vt([u, v])}$. იპოვე $\vec a$ და $\vec b$ ვექტორებს შორის კუთხის კოსინუსი.${PH}`,
        frac(dp, c * d),
        R`$|\vec a|=${c}$, $|\vec b|=${d}$, $\vec a\cdot\vec b=${dotTeX([x, y], [u, v])}=${dp}$. $\cos\varphi=\dfrac{\vec a\cdot\vec b}{|\vec a|\,|\vec b|}=\dfrac{${dp}}{${c}\cdot${d}}=${Fr(dp, c * d)}$.`,
      );
    }],
    [2, 10, (r) => {
      const b = nzv(r, -6, 6);
      const g = gcd(b[0], b[1]);
      const k = r.nz(-3, 3);
      const a = [(-k * b[1]) / g, (k * b[0]) / g];
      const hideX = r.f() < 0.5;
      const shown = hideX ? V2("x", F(a[1])) : V2(F(a[0]), "x");
      const ans = hideX ? a[0] : a[1];
      const eq = hideX ? lin([[b[0], "x"], [a[1] * b[1], ""]]) : lin([[a[0] * b[0], ""], [b[1], "x"]]);
      return ask(R`$\vec a=${shown}$ და $\vec b=${vt(b)}$ მართობული ვექტორებია. იპოვე $x$.`, whole(ans), R`მართობულობის ნიშნით $\vec a\cdot\vec b=0$: $${eq}=0$, ამიტომ $x=${F(ans)}$.`);
    }],
    [2, 6, (r) => {
      const ang = r.pick([0, 60, 120, 180, 45, 135]);
      const t = tableLengths(r, ang);
      if (!t || !t.ab) return null;
      return ask(
        R`$|\vec a|=${t.A}$, $\vec a\cdot\vec b=${F(t.ab)}$, კუთხე $\vec a$ და $\vec b$ ვექტორებს შორის $${ang}^\circ$-ია. იპოვე $|\vec b|$.`,
        whole(t.n),
        R`$\vec a\cdot\vec b=|\vec a|\,|\vec b|\cos${ang}^\circ$, ე.ი. $${F(t.ab)}=${t.A}\cdot|\vec b|\cdot${cosF(ang)}$, საიდანაც $|\vec b|=${t.n}$.`,
      );
    }],
    [2, 6, (r) => {
      const axisJ = r.f() < 0.4;
      const axis = axisJ ? [0, 1] : [1, 0];
      const a = mul(r.i(1, 7), turn([1, 0], r.pick([0, 45, -45, 90, -90, 135, -135, 180])));
      const ang = niceAngle(a, axis);
      const e = axisJ ? R`\vec j` : R`\vec i`;
      const d = dot(a, axis);
      return ask(
        R`იპოვე კუთხე $\vec a=${vt(a)}$ ვექტორსა და $${e}$ კოორდინატთა ვექტორს შორის.${DEG}`,
        degs(ang),
        R`$\vec a\cdot${e}=${d}$, $|\vec a|=${sqrtTeX(len2(a))}$, $|${e}|=1$. $\cos\varphi=\dfrac{${d}}{${sqrtTeX(len2(a))}}=${COS[ang][0]}$, ამიტომ $\varphi=${ang}^\circ$.`,
      );
    }],
    [2, 6, (r) => {
      const a = [r.i(-6, 6), r.i(-6, 6), r.i(-6, 6)];
      const b = [r.i(-6, 6), r.i(-6, 6), r.i(-6, 6)];
      if (isZero(a) || isZero(b)) return null;
      return ask(R`სივრცეში $\vec a=${vt(a)}$, $\vec b=${vt(b)}$. იპოვე $\vec a\cdot\vec b$.`, whole(dot(a, b)), R`სივრცეში $\vec a\cdot\vec b=x_1x_2+y_1y_2+z_1z_2=${dotTeX(a, b)}=${dot(a, b)}$.`);
    }],

    /* ---- level 3 ---- */
    [3, 6, (r) => {
      const a = nzv(r, -5, 5);
      const b = nzv(r, -5, 5);
      const dp = dot(a, b);
      const N2 = len2(a) * len2(b);
      if (!dp || rad(N2)[1] === 1 || Math.abs(dp) * Math.abs(dp) === N2) return null;
      const v = dp / Math.sqrt(N2);
      return ask(
        R`$\vec a=${vt(a)}$, $\vec b=${vt(b)}$. იპოვე $\vec a$ და $\vec b$ ვექტორებს შორის კუთხის კოსინუსი.${SQH}`,
        approx(v, overRootTeX(dp, N2), 0.005),
        R`$\cos\varphi=\dfrac{${dp}}{\sqrt{${len2(a)}}\cdot\sqrt{${len2(b)}}}=\dfrac{${dp}}{${sqrtTeX(N2)}}=${overRootTeX(dp, N2)}$.`,
      );
    }],
    [3, 6, (r) => {
      const k = r.i(1, 6);
      const divs = [];
      for (let d = 1; d <= k * k; d++) if ((k * k) % d === 0) divs.push(d);
      const p = r.pick(divs) * sgn(r);
      const q = -(k * k) / p;
      return ask(
        R`$\vec a=(m;\ ${p})$ და $\vec b=(m;\ ${F(q)})$. რომელი $m$-ისთვის არის ეს ვექტორები მართობული?${BOTH}`,
        both(-k, k, "m"),
        R`$\vec a\cdot\vec b=m^2${pl(p * q)}=0$, ე.ი. $m^2=${k * k}$ და $m=\pm${k}$.`,
      );
    }],
    [3, 10, (r) => {
      const p = nzv(r, -4, 4);
      const q = nzv(r, -4, 4);
      if (cross(p, q) === 0) return null;
      const al = r.nz(-4, 4);
      const be = r.nz(-4, 4);
      const a = add(mul(al, p), mul(be, q));
      return ask(
        R`დაშალე $\vec a=${vt(a)}$ ვექტორი $\vec p=${vt(p)}$ და $\vec q=${vt(q)}$ ვექტორებით: $\vec a=\alpha\vec p+\beta\vec q$. იპოვე $\alpha$ და $\beta$.${R` (ჩაწერე ასე: $\alpha;\ \beta$)`}`,
        pair(al, be),
        R`კოორდინატებით: $${lin([[p[0], R`\alpha`], [q[0], R`\beta`]])}=${F(a[0])}$ და $${lin([[p[1], R`\alpha`], [q[1], R`\beta`]])}=${F(a[1])}$. ამ სისტემიდან $\alpha=${al}$, $\beta=${be}$.`,
      );
    }],
    [3, 10, (r) => {
      const plus = r.f() < 0.5;
      const ang = r.pick([60, 120, 90, 60, 120]);
      const s = plus ? 1 : -1;
      let A;
      let B;
      if (r.f() < 0.65) {
        const t = ang === 90 ? tri(r) : r.pick(s * COS[ang][1] > 0 ? E120 : E60);
        [A, B] = r.f() < 0.5 ? [t[0], t[1]] : [t[1], t[0]];
      } else [A, B] = [r.i(1, 9), r.i(1, 9)];
      const v = A * A + B * B + 2 * s * A * B * COS[ang][1];
      if (v <= 0 || !Number.isInteger(tidy(v))) return null;
      const pm = plus ? "+" : "-";
      return ask(
        R`$|\vec a|=${A}$, $|\vec b|=${B}$, კუთხე $\vec a$ და $\vec b$ ვექტორებს შორის $${ang}^\circ$-ია. იპოვე $|\vec a${pm}\vec b|$.${rad(tidy(v))[1] === 1 ? "" : SQH}`,
        root(tidy(v)),
        R`$|\vec a${pm}\vec b|^2=|\vec a|^2${pm}2\,\vec a\cdot\vec b+|\vec b|^2=${A * A}${pm}2\cdot${A}\cdot${B}\cdot${cosF(ang)}+${B * B}=${F(v)}$, ამიტომ $|\vec a${pm}\vec b|=${sqrtSteps(tidy(v))}$.`,
      );
    }],
    [3, 8, (r) => {
      const A = r.i(2, 9);
      const B = r.i(2, 9);
      const plus = r.f() < 0.5;
      const opts = [];
      for (let d = -A * B + 1; d < A * B; d++) {
        const v = A * A + B * B + (plus ? 2 : -2) * d;
        const q = Math.round(Math.sqrt(Math.max(v, 0)));
        if (v > 0 && q * q === v) opts.push([d, q]);
      }
      if (!opts.length) return null;
      const [d, q] = r.pick(opts);
      const pm = plus ? "+" : "-";
      return ask(
        R`$|\vec a|=${A}$, $|\vec b|=${B}$ და $|\vec a${pm}\vec b|=${q}$. იპოვე $\vec a\cdot\vec b$.`,
        whole(d),
        R`$|\vec a${pm}\vec b|^2=|\vec a|^2${pm}2\,\vec a\cdot\vec b+|\vec b|^2$, ე.ი. $${q * q}=${A * A}${pm}2\,\vec a\cdot\vec b+${B * B}$, საიდანაც $\vec a\cdot\vec b=${d}$.`,
      );
    }],
    [3, 8, (r) => {
      const A = r.i(1, 6);
      const B = r.i(1, 6);
      const ang = r.pick([60, 90, 120]);
      const ab = tidy(A * B * COS[ang][1]);
      if (!Number.isInteger(ab)) return null;
      const [k, m, p, q] = [r.nz(-3, 3), r.nz(-3, 3), r.nz(-3, 3), r.nz(-3, 3)];
      const val = k * p * A * A + (k * q + m * p) * ab + m * q * B * B;
      const e1 = lin([[k, R`\vec a`], [m, R`\vec b`]]);
      const e2 = lin([[p, R`\vec a`], [q, R`\vec b`]]);
      const sym = lin([[k * p, R`|\vec a|^2`], [k * q + m * p, R`\,\vec a\cdot\vec b`], [m * q, R`|\vec b|^2`]]);
      return ask(
        R`$|\vec a|=${A}$, $|\vec b|=${B}$, კუთხე მათ შორის $${ang}^\circ$-ია. იპოვე $(${e1})\cdot(${e2})$.`,
        whole(val),
        R`$\vec a\cdot\vec b=${A}\cdot${B}\cdot${cosF(ang)}=${F(ab)}$. ფრჩხილების გახსნით: $(${e1})\cdot(${e2})=${sym}=${F(k * p * A * A)}${pl((k * q + m * p) * ab)}${pl(m * q * B * B)}=${F(val)}$.`,
      );
    }],
    [3, 8, (r) => {
      const b = nzv(r, -5, 5);
      const c = nzv(r, -5, 5);
      const bc = dot(b, c);
      const k = r.nz(-3, 3);
      if (!bc || !c[1]) return null;
      let a = null;
      for (let t = 0; t < 30 && !a; t++) {
        const a0 = r.i(-6, 6);
        const num = -k * bc - a0 * c[0];
        if (num % c[1] === 0 && Math.abs(num / c[1]) <= 9) a = [a0, num / c[1]];
      }
      if (!a || isZero(a)) return null;
      const ac = dot(a, c);
      return ask(
        R`$\vec a=${vt(a)}$, $\vec b=${vt(b)}$, $\vec c=${vt(c)}$. იპოვე $k$, რომლისთვისაც $\vec a+k\vec b$ ვექტორი $\vec c$ ვექტორის მართობულია.`,
        whole(k),
        R`$(\vec a+k\vec b)\cdot\vec c=\vec a\cdot\vec c+k\,\vec b\cdot\vec c=${lin([[ac, ""], [bc, "k"]])}=0$, ამიტომ $k=${k}$.`,
      );
    }],
    [3, 6, (r) => {
      const target = r.pick([60, 120, 90, 45, 135, 60, 120]);
      let a = null;
      let b = null;
      for (let t = 0; t < 400 && !a; t++) {
        const u = [r.i(-2, 2), r.i(-2, 2), r.i(-2, 2)];
        const w = [r.i(-2, 2), r.i(-2, 2), r.i(-2, 2)];
        if (isZero(u) || isZero(w) || u.filter((x) => x).length < 2) continue;
        if (niceAngle(u, w) === target) [a, b] = [u, w];
      }
      if (!a) return null;
      return ask(
        R`სივრცეში $\vec a=${vt(a)}$, $\vec b=${vt(b)}$. იპოვე კუთხე ამ ვექტორებს შორის.${DEG}`,
        degs(target),
        R`$\vec a\cdot\vec b=${dotTeX(a, b)}=${dot(a, b)}$, $|\vec a|=${sqrtTeX(len2(a))}$, $|\vec b|=${sqrtTeX(len2(b))}$. $\cos\varphi=\dfrac{${dot(a, b)}}{${sqrtTeX(len2(a))}\cdot${sqrtTeX(len2(b))}}=${COS[target][0]}$, ამიტომ $\varphi=${target}^\circ$.`,
      );
    }],
  ];
}

/* ======================================================================================== */
/* 3.5  ვექტორის გამოყენება                                                                   */
/* ======================================================================================== */

function lesson5({ ask, whole, root, frac, approx, degs, unit, pair, pairFr, pick, yn }) {
  const dotTeX = (a, b) => a.map((x, i) => `${i ? P(x) : F(x)}\\cdot${P(b[i])}`).join("+");
  const half = (a, b) => V2(R`\dfrac{${F(a[0])}${pl(b[0])}}{2}`, R`\dfrac{${F(a[1])}${pl(b[1])}}{2}`);
  /** quadrilateral A, A+u, A+u+v, A+v */
  const quad = (A, u, v) => [A, add(A, u), add(add(A, u), v), add(A, v)];
  return [
    /* ---- level 1 ---- */
    [1, 10, (r) => {
      const [X, Y] = r.pick(PAIRS);
      const A = pnt(r, -8, 8);
      const B = pnt(r, -8, 8);
      if (same(A, B)) return null;
      const M = mul(0.5, add(A, B));
      return ask(R`იპოვე $${pt(X, A)}$ და $${pt(Y, B)}$ წერტილებით განსაზღვრული მონაკვეთის შუა წერტილის კოორდინატები.${ORD}`, pair(...M), R`შუა წერტილის კოორდინატები ბოლოების კოორდინატების ნახევარჯამებია: $${half(A, B)}=${vt(M)}$.`);
    }],
    [1, 8, (r) => {
      const A = pnt(r, -6, 6);
      const M = pnt(r, -6, 6);
      if (same(A, M)) return null;
      const B = sub(mul(2, M), A);
      return ask(R`$M$ წერტილი $AB$ მონაკვეთის შუა წერტილია. $${pt("A", A)}$, $${pt("M", M)}$. იპოვე $B$ წერტილის კოორდინატები.${ORD}`, pair(...B), R`$M=\dfrac{A+B}{2}$, ამიტომ $B=2M-A=(2\cdot${P(M[0])}-${P(A[0])};\ 2\cdot${P(M[1])}-${P(A[1])})=${vt(B)}$.`);
    }],
    [1, 8, (r) => {
      const A = pnt(r, -6, 6);
      const B = pnt(r, -6, 6);
      const G = pnt(r, -3, 3);
      const C = sub(mul(3, G), add(A, B));
      if (cross(sub(B, A), sub(C, A)) === 0 || C.some((x) => Math.abs(x) > 12)) return null;
      return ask(R`იპოვე $${pt("A", A)}$, $${pt("B", B)}$, $${pt("C", C)}$ სამკუთხედის მედიანების გადაკვეთის წერტილის (სიმძიმის ცენტრის) კოორდინატები.${ORD}`, pair(...G), R`$G=\dfrac{A+B+C}{3}=\left(\dfrac{${F(A[0])}${pl(B[0])}${pl(C[0])}}{3};\ \dfrac{${F(A[1])}${pl(B[1])}${pl(C[1])}}{3}\right)=${vt(G)}$.`);
    }],
    [1, 8, (r) => {
      const A = pnt(r, -6, 6);
      const C = pnt(r, -6, 6);
      if (same(A, C)) return null;
      const L = r.pick(QUADS);
      const O = mul(0.5, add(A, C));
      return ask(R`$${L}$ პარალელოგრამის მოპირდაპირე წვეროებია $${pt(L[0], A)}$ და $${pt(L[2], C)}$. იპოვე დიაგონალების გადაკვეთის წერტილის კოორდინატები.${ORD}`, pair(...O), R`პარალელოგრამის დიაგონალები გადაკვეთის წერტილით შუაზე იყოფა, ამიტომ ეს $${L[0]}${L[2]}$-ს შუა წერტილია: $${half(A, C)}=${vt(O)}$.`);
    }],
    [1, 10, (r) => {
      const A = pnt(r, -5, 5);
      const d = nzv(r, -3, 3);
      const yes = r.f() < 0.5;
      const k = r.pick([2, 3, -1, -2]);
      let C = add(A, mul(k, d));
      if (!yes) C = add(C, r.pick([[1, 0], [0, 1], [-1, 0], [0, -1]]));
      const B = add(A, d);
      const ab = sub(B, A);
      const ac = sub(C, A);
      if (yes !== (cross(ab, ac) === 0)) return null;
      return ask(
        R`მდებარეობს თუ არა $${pt("A", A)}$, $${pt("B", B)}$ და $${pt("C", C)}$ წერტილები ერთ წრფეზე?`,
        yn(yes),
        R`$${vc("AB")}=${vt(ab)}$, $${vc("AC")}=${vt(ac)}$. $x_1y_2-x_2y_1=${F(ab[0])}\cdot${P(ac[1])}-${P(ac[0])}\cdot${P(ab[1])}=${cross(ab, ac)}$ — ${yes ? "ვექტორები კოლინეარულია, წერტილები ერთ წრფეზეა." : "ვექტორები არაკოლინეარულია, წერტილები ერთ წრფეზე არ არის."}`,
      );
    }],
    [1, 8, (r) => {
      const F_ = pnt(r, -6, 6);
      const s = pnt(r, -8, 8);
      if (isZero(F_) || isZero(s)) return null;
      return ask(
        R`სხეულზე მოქმედებს $\vec F=${vt(F_)}$ ძალა (ნიუტონებში) და სხეული გადაადგილდება $\vec s=${vt(s)}$ ვექტორით (მეტრებში). იპოვე ძალის შესრულებული მუშაობა $A=\vec F\cdot\vec s$ (ჯოულებში).`,
        unit(dot(F_, s), "ჯ"),
        R`$A=\vec F\cdot\vec s=${dotTeX(F_, s)}=${dot(F_, s)}$ ჯ.`,
      );
    }],
    [1, 8, (r) => {
      const ang = r.pick([0, 60, 90, 120, 180, 60]);
      const Fm = r.pick([2, 4, 5, 6, 8, 10, 12, 15, 20]);
      const sm = r.pick([2, 3, 4, 5, 6, 8, 10]);
      const W = tidy(Fm * sm * COS[ang][1]);
      if (!Number.isInteger(W)) return null;
      return ask(
        R`$${Fm}$ ნ ძალის მოქმედებით სხეული $${sm}$ მ-ით გადაადგილდა. ძალასა და გადაადგილებას შორის კუთხე $${ang}^\circ$-ია. რა მუშაობა შეასრულა ძალამ (ჯოულებში)?`,
        unit(W, "ჯ"),
        R`$A=|\vec F|\,|\vec s|\cos${ang}^\circ=${Fm}\cdot${sm}\cdot${cosF(ang)}=${F(W)}$ ჯ.`,
      );
    }],

    /* ---- level 2 ---- */
    [2, 10, (r) => {
      const [m, n] = r.pick([[1, 1], [1, 2], [2, 1], [1, 3], [3, 1], [2, 3], [3, 2], [1, 4]]);
      const A = pnt(r, -6, 6);
      const w = nzv(r, -3, 3);
      const B = add(A, mul(m + n, w));
      const C = add(A, mul(m, w));
      return ask(
        R`$C$ წერტილი $AB$ მონაკვეთს ყოფს ისე, რომ $AC:CB=${m}:${n}$. $${pt("A", A)}$, $${pt("B", B)}$. იპოვე $C$ წერტილის კოორდინატები.${ORD}`,
        pair(...C),
        R`$${vc("AC")}=\dfrac{${m}}{${m + n}}${vc("AB")}$, ხოლო $${vc("AB")}=${vt(sub(B, A))}$. ამიტომ $${vc("AC")}=${vt(mul(m, w))}$ და $C=(${F(A[0])}${pl(m * w[0])};\ ${F(A[1])}${pl(m * w[1])})=${vt(C)}$.`,
      );
    }],
    [2, 8, (r) => {
      const A = pnt(r, -5, 5);
      const B = pnt(r, -5, 5);
      const G = pnt(r, -4, 4);
      const C = sub(mul(3, G), add(A, B));
      if (cross(sub(B, A), sub(C, A)) === 0 || C.some((x) => Math.abs(x) > 12)) return null;
      return ask(R`$ABC$ სამკუთხედის სიმძიმის ცენტრია $${pt("G", G)}$, $${pt("A", A)}$, $${pt("B", B)}$. იპოვე $C$ წვეროს კოორდინატები.${ORD}`, pair(...C), R`$G=\dfrac{A+B+C}{3}$, ამიტომ $C=3G-A-B=(${3 * G[0]}-${P(A[0])}-${P(B[0])};\ ${3 * G[1]}-${P(A[1])}-${P(B[1])})=${vt(C)}$.`);
    }],
    [2, 8, (r) => {
      const M = pnt(r, -4, 4);
      const w = nzv(r, -4, 4);
      const [x, y, c] = tvec(r, 17);
      const A = add(M, [x, y]);
      const B = add(M, w);
      const C = sub(M, w);
      if (cross(sub(B, A), sub(C, A)) === 0) return null;
      return ask(R`$${pt("A", A)}$, $${pt("B", B)}$, $${pt("C", C)}$. იპოვე $ABC$ სამკუთხედის $AM$ მედიანის სიგრძე.`, whole(c), R`$M$ — $BC$-ს შუა წერტილი: $M=${half(B, C)}=${vt(M)}$. $${vc("MA")}=${vt([x, y])}$, $AM=\sqrt{${P(x)}^2+${P(y)}^2}=${c}$.`);
    }],
    [2, 8, (r) => {
      const A = pnt(r, -5, 5);
      const B = pnt(r, -6, 6);
      const C = add(B, mul(2, nzv(r, -4, 4)));
      if (cross(sub(B, A), sub(C, A)) === 0) return null;
      const bc = sub(C, B);
      const s = len2(bc) / 4;
      return ask(
        R`$${pt("A", A)}$, $${pt("B", B)}$, $${pt("C", C)}$. $K$ და $L$ შესაბამისად $AB$ და $AC$ გვერდების შუა წერტილებია. იპოვე $KL$ მონაკვეთის სიგრძე.${rad(s)[1] === 1 ? "" : SQH}`,
        root(s),
        R`$KL$ შუახაზია: $${vc("KL")}=\dfrac{1}{2}${vc("BC")}=\dfrac{1}{2}${vt(bc)}=${vt(mul(0.5, bc))}$, $KL=\sqrt{${P(bc[0] / 2)}^2+${P(bc[1] / 2)}^2}=${sqrtSteps(s)}$.`,
      );
    }],
    [2, 6, (r) => {
      const A = pnt(r, -5, 5);
      const B = pnt(r, -6, 6);
      const C = add(B, mul(2, nzv(r, -4, 4)));
      if (cross(sub(B, A), sub(C, A)) === 0) return null;
      const kl = mul(0.5, sub(C, B));
      return ask(
        R`$${pt("A", A)}$, $${pt("B", B)}$, $${pt("C", C)}$. $K$ და $L$ შესაბამისად $AB$ და $AC$ გვერდების შუა წერტილებია. იპოვე $${vc("KL")}$ ვექტორის კოორდინატები.${ORD}`,
        pair(...kl),
        R`შუახაზის თვისებით $${vc("KL")}=\dfrac{1}{2}${vc("BC")}=\dfrac{1}{2}${vt(sub(C, B))}=${vt(kl)}$.`,
      );
    }],
    [2, 8, (r) => {
      const A = pnt(r, -5, 5);
      const u = nzv(r, -5, 5);
      const yes = r.f() < 0.5;
      let v = mul(r.nz(-2, 2), reduce(turn(u, 90)));
      if (!yes) v = add(v, r.pick([[1, 0], [0, 1], [-1, 0], [0, -1]]));
      if (isZero(v) || cross(u, v) === 0 || yes !== (dot(u, v) === 0)) return null;
      const B = add(A, u);
      const C = add(A, v);
      return ask(
        R`$${pt("A", A)}$, $${pt("B", B)}$, $${pt("C", C)}$. არის თუ არა $ABC$ სამკუთხედის $A$ კუთხე მართი?`,
        yn(yes),
        R`$${vc("AB")}=${vt(u)}$, $${vc("AC")}=${vt(v)}$, $${vc("AB")}\cdot${vc("AC")}=${dotTeX(u, v)}=${dot(u, v)}$ — ${yes ? "ნულია, ამიტომ $\\angle A=90^\\circ$." : "ნული არ არის, ამიტომ $A$ კუთხე მართი არ არის."}`,
      );
    }],
    [2, 10, (r) => {
      const ang = r.pick([45, 90, 135, 45, 135, 90]);
      const T = r.pick(TRIS);
      const A = pnt(r, -5, 5);
      const u = nzv(r, -4, 4);
      const v = mul(r.i(1, 2), reduce(turn(u, ang * sgn(r))));
      if (niceAngle(u, v) !== ang) return null;
      const B = add(A, u);
      const C = add(A, v);
      const [X, Y, Z] = T;
      return ask(
        R`$${pt(X, A)}$, $${pt(Y, B)}$, $${pt(Z, C)}$. იპოვე $${T}$ სამკუთხედის $${X}$ კუთხე.${DEG}`,
        degs(ang),
        R`$${vc(X + Y)}=${vt(u)}$, $${vc(X + Z)}=${vt(v)}$. $\cos ${X}=\dfrac{${vc(X + Y)}\cdot${vc(X + Z)}}{|${vc(X + Y)}|\,|${vc(X + Z)}|}=\dfrac{${dot(u, v)}}{${sqrtTeX(len2(u))}\cdot${sqrtTeX(len2(v))}}=${COS[ang][0]}$, ამიტომ $\angle ${X}=${ang}^\circ$.`,
      );
    }],
    [2, 8, (r) => {
      const [x, y, c] = tvec(r, 17);
      const [u, v, d] = tvec(r, 17);
      const dp = x * u + y * v;
      if (Math.abs(dp) === c * d || cross([x, y], [u, v]) === 0) return null;
      const A = pnt(r, -4, 4);
      const B = add(A, [x, y]);
      const C = add(A, [u, v]);
      return ask(
        R`$${pt("A", A)}$, $${pt("B", B)}$, $${pt("C", C)}$. იპოვე $ABC$ სამკუთხედის $A$ კუთხის კოსინუსი.${PH}`,
        frac(dp, c * d),
        R`$${vc("AB")}=${vt([x, y])}$, $${vc("AC")}=${vt([u, v])}$; $AB=${c}$, $AC=${d}$. $\cos A=\dfrac{${dp}}{${c}\cdot${d}}=${Fr(dp, c * d)}$.`,
      );
    }],
    [2, 8, (r) => {
      const [x, y, c] = tvec(r);
      const F1 = nzv(r, -9, 9);
      const F2 = sub([x, y], F1);
      if (F2.some((t) => t === 0)) return null;
      return ask(
        R`სხეულზე ორი ძალა მოქმედებს: $\vec F_1=${vt(F1)}$ და $\vec F_2=${vt(F2)}$ (ნიუტონებში). იპოვე ტოლქმედი ძალის მოდული.`,
        unit(c, "ნ"),
        R`ტოლქმედი ძალების ჯამია: $\vec F_1+\vec F_2=${vt([x, y])}$, მისი მოდული $\sqrt{${P(x)}^2+${P(y)}^2}=${c}$ ნ.`,
      );
    }],
    [2, 6, (r) => {
      const A = pnt(r, -5, 5);
      const B = pnt(r, -5, 5);
      const D = pnt(r, -5, 5);
      if (cross(sub(B, A), sub(D, A)) === 0) return null;
      const yes = r.f() < 0.5;
      const C = yes ? sub(add(B, D), A) : add(sub(add(B, D), A), r.pick([[1, 0], [0, 1], [-1, 0], [0, -1], [2, 1]]));
      const m1 = mul(0.5, add(A, C));
      const m2 = mul(0.5, add(B, D));
      return ask(
        R`$${pt("A", A)}$, $${pt("B", B)}$, $${pt("C", C)}$, $${pt("D", D)}$. აქვს თუ არა $AC$ და $BD$ მონაკვეთებს საერთო შუა წერტილი (ანუ არის თუ არა $ABCD$ პარალელოგრამი)?`,
        yn(yes),
        R`$AC$-ს შუა წერტილია $${vt(m1)}$, $BD$-სი — $${vt(m2)}$. ${yes ? "ემთხვევა: დიაგონალები შუაზე იყოფა და $ABCD$ პარალელოგრამია." : "არ ემთხვევა, ამიტომ $ABCD$ პარალელოგრამი არ არის."}`,
      );
    }],
    [2, 6, (r) => {
      const A = pnt(r, -5, 5);
      const d = nzv(r, -3, 3);
      const k = r.pick([2, 3, -1, -2, 4]);
      const B = add(A, d);
      const C = add(A, mul(k, d));
      return ask(
        R`$${pt("A", A)}$, $${pt("B", B)}$. $C$ წერტილი $AB$ წრფეზეა, $${vc("AC")}=${coefTeX(k)}${vc("AB")}$. იპოვე $C$ წერტილის კოორდინატები.${ORD}`,
        pair(...C),
        R`$${vc("AB")}=${vt(d)}$, $${vc("AC")}=${vt(mul(k, d))}$, $C=(${F(A[0])}${pl(k * d[0])};\ ${F(A[1])}${pl(k * d[1])})=${vt(C)}$.`,
      );
    }],

    /* ---- level 3 ---- */
    [3, 8, (r) => {
      const A = pnt(r, -5, 5);
      const d = [r.nz(-4, 4), r.nz(-4, 4)];
      const B = add(A, d);
      const t = r.pick([2, 3, -1, -2, 4]);
      const C = add(A, mul(t, d));
      return ask(
        R`$${pt("A", A)}$, $${pt("B", B)}$, $C(m;\ ${C[1]})$. იპოვე $m$, თუ $A$, $B$ და $C$ ერთ წრფეზე მდებარეობს.`,
        whole(C[0]),
        R`$${vc("AB")}=${vt(d)}$ და $${vc("AC")}=(${lin([[1, "m"], [-A[0], ""]])};\ ${F(C[1] - A[1])})$ კოლინეარულია: $${F(d[0])}\cdot${P(C[1] - A[1])}-(${lin([[1, "m"], [-A[0], ""]])})\cdot${P(d[1])}=0$, საიდანაც $m=${C[0]}$.`,
      );
    }],
    [3, 8, (r) => {
      const A = pnt(r, -5, 5);
      const u = nzv(r, -4, 4);
      const v = mul(r.nz(-2, 2), reduce(turn(u, 90)));
      const B = add(A, u);
      const C = add(A, v);
      if (!u[0]) return null;
      return ask(
        R`$${pt("A", A)}$, $${pt("B", B)}$, $C(m;\ ${C[1]})$. იპოვე $m$, თუ $ABC$ სამკუთხედის $A$ კუთხე მართია.`,
        whole(C[0]),
        R`$${vc("AB")}\cdot${vc("AC")}=0$: $${F(u[0])}\cdot(${lin([[1, "m"], [-A[0], ""]])})${pl(u[1] * (C[1] - A[1]))}=0$, საიდანაც $m=${C[0]}$.`,
      );
    }],
    [3, 10, (r) => {
      const type = r.i(0, 3);
      const A = pnt(r, -4, 4);
      let u = nzv(r, -4, 4);
      let v;
      if (type === 0) v = mul(sgn(r), turn(u, 90));
      else if (type === 1) v = mul(r.pick([2, 3]) * sgn(r), reduce(turn(u, 90)));
      else if (type === 2) {
        const t = tvec(r, 13);
        u = [t[0], t[1]];
        v = r.pick([[t[2], 0], [0, t[2]], [-t[2], 0], [t[1], t[0]], [-t[1], -t[0]]]);
      } else v = nzv(r, -4, 4);
      if (!v || cross(u, v) === 0) return null;
      const isRect = dot(u, v) === 0;
      const isRh = len2(u) === len2(v);
      const real = isRect && isRh ? 0 : isRect ? 1 : isRh ? 2 : 3;
      if (real !== type) return null;
      const [P0, P1, P2, P3] = quad(A, u, v);
      const opts = ["კვადრატი", "მართკუთხედი, მაგრამ არა კვადრატი", "რომბი, მაგრამ არა კვადრატი", "პარალელოგრამი, რომელიც არც მართკუთხედია და არც რომბი"];
      return ask(
        R`$${pt("A", P0)}$, $${pt("B", P1)}$, $${pt("C", P2)}$, $${pt("D", P3)}$. რა ფიგურაა $ABCD$?`,
        pick(opts, type),
        R`$${vc("AB")}=${vt(u)}$, $${vc("DC")}=${vt(u)}$ — ტოლია, ამიტომ $ABCD$ პარალელოგრამია. $${vc("AD")}=${vt(v)}$; $${vc("AB")}\cdot${vc("AD")}=${dot(u, v)}$ (${isRect ? "მართი კუთხე" : "კუთხე არ არის მართი"}), $AB^2=${len2(u)}$, $AD^2=${len2(v)}$ (${isRh ? "მეზობელი გვერდები ტოლია" : "მეზობელი გვერდები განსხვავდება"}).`,
      );
    }],
    [3, 8, (r) => {
      const A = pnt(r, -4, 4);
      const u = nzv(r, -3, 3);
      const k = r.i(1, 3);
      const v = mul(k * sgn(r), reduce(turn(u, 90)));
      const tri3 = r.f() < 0.5;
      const [P0, P1, P2, P3] = quad(A, u, v);
      const S = Math.sqrt(len2(u) * len2(v));
      const area = tri3 ? S / 2 : S;
      if (!Number.isInteger(tidy(S))) return null;
      return ask(
        tri3
          ? R`იპოვე $${pt("A", P0)}$, $${pt("B", P1)}$, $${pt("C", P3)}$ სამკუთხედის ფართობი.`
          : R`$${pt("A", P0)}$, $${pt("B", P1)}$, $${pt("C", P2)}$, $${pt("D", P3)}$. დაამტკიცე, რომ $ABCD$ მართკუთხედია, და იპოვე მისი ფართობი.`,
        whole(tidy(area)),
        R`$${vc("AB")}=${vt(u)}$, $${vc(tri3 ? "AC" : "AD")}=${vt(v)}$, სკალარული ნამრავლი $${dotTeX(u, v)}=0$ — $A$ კუთხე მართია${tri3 ? "" : R` (ხოლო $${vc("AB")}=${vc("DC")}$, ე.ი. ეს პარალელოგრამია)`}. $AB=${sqrtTeX(len2(u))}$, $${tri3 ? "AC" : "AD"}=${sqrtTeX(len2(v))}$, ${tri3 ? R`$S=\dfrac{1}{2}\cdot` : R`$S=`}${sqrtTeX(len2(u))}\cdot${sqrtTeX(len2(v))}=${F(tidy(area))}$.`,
      );
    }],
    [3, 8, (r) => {
      const [m, n] = r.pick([[1, 2], [2, 1], [1, 3], [3, 1], [2, 3], [3, 2], [1, 1], [3, 4]]);
      const A = pnt(r, -5, 5);
      const w = nzv(r, -2, 2);
      const C = add(A, mul(m, w));
      const B = add(A, mul(m + n, w));
      return ask(
        R`$${pt("A", A)}$, $${pt("B", B)}$ და $${pt("C", C)}$ — $C$ წერტილი $AB$ მონაკვეთზეა. რა შეფარდებით ყოფს $C$ წერტილი $AB$ მონაკვეთს? იპოვე $AC:CB$.${PH}`,
        frac(m, n),
        R`$${vc("AC")}=${vt(mul(m, w))}$, $${vc("CB")}=${vt(mul(n, w))}$ — ორივე $${vt(w)}$ ვექტორის ნამრავლია, $${m}$-ზე და $${n}$-ზე. ამიტომ $AC:CB=${m}:${n}$, ე.ი. $${Fr(m, n)}$.`,
      );
    }],
    [3, 6, (r) => {
      const M = pnt(r, -4, 4);
      const [x, y, c] = tvec(r, 17);
      const A = add(M, mul(3, [x, y]));
      const w = nzv(r, -5, 5);
      const B = add(M, w);
      const C = sub(M, w);
      if (cross(sub(B, A), sub(C, A)) === 0) return null;
      const G = mul(1 / 3, add(add(A, B), C));
      return ask(
        R`$${pt("A", A)}$, $${pt("B", B)}$, $${pt("C", C)}$. $G$ — $ABC$ სამკუთხედის სიმძიმის ცენტრი. იპოვე $AG$.`,
        whole(2 * c),
        R`$G=\dfrac{A+B+C}{3}=${vt(G)}$, $${vc("GA")}=${vt(mul(2, [x, y]))}$, $AG=\sqrt{${P(2 * x)}^2+${P(2 * y)}^2}=${2 * c}$. (ან: მედიანა $AM=${3 * c}$, ხოლო $AG=\dfrac{2}{3}AM$.)`,
      );
    }],
    [3, 6, (r) => {
      const O = pnt(r, -3, 3);
      const yes = r.f() < 0.5;
      const u = nzv(r, -4, 4);
      let v = mul(r.i(1, 2), reduce(turn(u, 90)));
      if (!yes) v = add(v, r.pick([[1, 0], [0, 1], [-1, 0], [0, -1], [1, 1]]));
      if (isZero(v) || cross(u, v) === 0 || yes !== (dot(u, v) === 0)) return null;
      const A = sub(O, u);
      const C = add(O, u);
      const B = sub(O, v);
      const D = add(O, v);
      const ac = sub(C, A);
      const bd = sub(D, B);
      return ask(
        R`$${pt("A", A)}$, $${pt("B", B)}$, $${pt("C", C)}$, $${pt("D", D)}$. მართობულია თუ არა $ABCD$ ოთხკუთხედის დიაგონალები?`,
        yn(yes),
        R`$${vc("AC")}=${vt(ac)}$, $${vc("BD")}=${vt(bd)}$, $${vc("AC")}\cdot${vc("BD")}=${dotTeX(ac, bd)}=${dot(ac, bd)}$ — ${yes ? "ნულია, დიაგონალები მართობულია." : "ნული არ არის, დიაგონალები მართობული არ არის."}`,
      );
    }],
    [3, 6, (r) => {
      const O = pnt(r, -3, 3);
      const u = nzv(r, -3, 3);
      const k = r.i(1, 3);
      const v = mul(k, reduce(turn(u, 90)));
      if (len2(u) === len2(v)) return null;
      const A = sub(O, u);
      const C = add(O, u);
      const B = sub(O, v);
      const D = add(O, v);
      const d1 = Math.sqrt(len2(mul(2, u)));
      const d2 = Math.sqrt(len2(mul(2, v)));
      const S = tidy((d1 * d2) / 2);
      if (!Number.isInteger(S)) return null;
      return ask(
        R`$${pt("A", A)}$, $${pt("B", B)}$, $${pt("C", C)}$, $${pt("D", D)}$. $ABCD$ რომბია. იპოვე მისი ფართობი.`,
        whole(S),
        R`რომბის ფართობი დიაგონალების ნამრავლის ნახევარია. $${vc("AC")}=${vt(mul(2, u))}$, $${vc("BD")}=${vt(mul(2, v))}$; $AC=${sqrtTeX(4 * len2(u))}$, $BD=${sqrtTeX(4 * len2(v))}$, $S=\dfrac{1}{2}\cdot${sqrtTeX(4 * len2(u))}\cdot${sqrtTeX(4 * len2(v))}=${S}$.`,
      );
    }],
    [1, 4, (r) => {
      const [X, Y] = r.pick(PAIRS.filter((p) => !p.includes("M")));
      const opts = [
        R`$${vc("OM")}=\dfrac{1}{2}\left(${vc("O" + X)}+${vc("O" + Y)}\right)$`,
        R`$${vc("OM")}=${vc("O" + X)}+${vc("O" + Y)}$`,
        R`$${vc("OM")}=\dfrac{1}{2}\left(${vc("O" + X)}-${vc("O" + Y)}\right)$`,
        R`$${vc(X + "M")}=${vc(Y + "M")}$`,
      ];
      return ask(R`$M$ — $${X}${Y}$ მონაკვეთის შუა წერტილია, $O$ — ნებისმიერი წერტილი. რომელი ტოლობაა სწორი?`, pick(opts, 0), R`$${vc(X + "M")}=${vc("M" + Y)}$, ანუ $${vc("OM")}-${vc("O" + X)}=${vc("O" + Y)}-${vc("OM")}$, საიდანაც $2${vc("OM")}=${vc("O" + X)}+${vc("O" + Y)}$. ($${vc(X + "M")}$ და $${vc(Y + "M")}$ კი საპირისპირო ვექტორებია და არა ტოლი.)`);
    }],
    [2, 3, (r) => {
      const T = r.pick(TRIS_M);
      const [A, B, C] = T;
      const opts = [
        R`$${vc("G" + A)}+${vc("G" + B)}+${vc("G" + C)}=\vec 0$`,
        R`$${vc("G" + A)}+${vc("G" + B)}=${vc("G" + C)}$`,
        R`$${vc(A + "G")}=\dfrac{1}{2}\left(${vc(A + B)}+${vc(A + C)}\right)$`,
        R`$${vc(A + "G")}=${vc(A + B)}+${vc(A + C)}$`,
      ];
      return ask(R`$G$ — $${T}$ სამკუთხედის მედიანების გადაკვეთის წერტილი. რომელი ტოლობაა ყოველთვის სწორი?`, pick(opts, 0), R`თუ $O=G$, მაშინ $G=\dfrac{A+B+C}{3}$ ფორმულიდან $${vc("G" + A)}+${vc("G" + B)}+${vc("G" + C)}=3${vc("GG")}=\vec 0$.`);
    }],
  ];
}

/* ======================================================================================== */
/* the chapter test: mixed problems that join several lessons                                */
/* ======================================================================================== */

function testBank(kit) {
  const { ask, whole, root, frac, degs, unit, both, pair, pick, yn } = kit;
  const dotTeX = (a, b) => a.map((x, i) => `${i ? P(x) : F(x)}\\cdot${P(b[i])}`).join("+");
  const half = (a, b) => V2(R`\dfrac{${F(a[0])}${pl(b[0])}}{2}`, R`\dfrac{${F(a[1])}${pl(b[1])}}{2}`);
  return [
    /* ---- level 1 ---- */
    [1, 10, (r) => {
      const A = pnt(r);
      const B = pnt(r);
      const d = sub(B, A);
      if (!d[0] || !d[1]) return null;
      const [what, val] = r.pick([["x+y", d[0] + d[1]], ["x-y", d[0] - d[1]], [R`x\cdot y`, d[0] * d[1]]]);
      return ask(R`$${pt("A", A)}$, $${pt("B", B)}$ და $${vc("AB")}=x\vec i+y\vec j$. იპოვე $${what}$.`, whole(val), R`$${vc("AB")}=${vt(d)}=${lin([[d[0], R`\vec i`], [d[1], R`\vec j`]])}$, ე.ი. $x=${d[0]}$, $y=${d[1]}$ და $${what}=${val}$.`);
    }],
    [1, 10, (r) => {
      const A = pnt(r, -6, 6);
      const B = pnt(r, -6, 6);
      const C = pnt(r, -6, 6);
      if (cross(sub(B, A), sub(C, A)) === 0) return null;
      const L = r.pick(QUADS);
      const O = mul(0.5, add(A, C));
      return ask(R`$${L}$ პარალელოგრამის სამი მიმდევრობითი წვეროა $${pt(L[0], A)}$, $${pt(L[1], B)}$, $${pt(L[2], C)}$. იპოვე დიაგონალების გადაკვეთის წერტილის კოორდინატები.${ORD}`, pair(...O), R`მეოთხე წვეროს პოვნა საჭირო არ არის: დიაგონალები შუაზე იყოფა, ამიტომ გადაკვეთის წერტილი $${L[0]}${L[2]}$-ს შუა წერტილია: $${half(A, C)}=${vt(O)}$.`);
    }],

    /* ---- level 2 ---- */
    [2, 12, (r) => {
      const [x, y, c] = tvec(r);
      const u = nzv(r, -7, 7);
      const v = sub([x, y], u);
      if (v.some((t) => !t) || cross(u, v) === 0) return null;
      const A = pnt(r, -5, 5);
      const B = add(A, u);
      const C = add(A, v);
      return ask(R`$${pt("A", A)}$, $${pt("B", B)}$, $${pt("C", C)}$. იპოვე $|${vc("AB")}+${vc("AC")}|$.`, whole(c), R`$${vc("AB")}=${vt(u)}$, $${vc("AC")}=${vt(v)}$, ჯამი $${vt([x, y])}$, მისი სიგრძე $\sqrt{${P(x)}^2+${P(y)}^2}=${c}$.`);
    }],
    [2, 12, (r) => {
      const a = nzv(r, -7, 7);
      const b = nzv(r, -7, 7);
      const val = len2(a) - len2(b);
      return ask(R`$\vec a=${vt(a)}$, $\vec b=${vt(b)}$. იპოვე $(\vec a+\vec b)\cdot(\vec a-\vec b)$.`, whole(val), R`$(\vec a+\vec b)\cdot(\vec a-\vec b)=|\vec a|^2-|\vec b|^2=${len2(a)}-${len2(b)}=${val}$. (ან: $\vec a+\vec b=${vt(add(a, b))}$, $\vec a-\vec b=${vt(sub(a, b))}$ და მათი სკალარული ნამრავლი.)`);
    }],
    [2, 10, (r) => {
      const A = pnt(r, -5, 5);
      const B = pnt(r, -5, 5);
      const C = pnt(r, -5, 5);
      const u = sub(B, A);
      const w = sub(C, A);
      const [k, l] = r.pick([[1, -2], [2, -1], [1, 2], [3, -1], [-1, 2], [2, 1]]);
      const v = add(mul(k, u), mul(l, w));
      if (isZero(u) || isZero(w) || isZero(v)) return null;
      const e = lin([[k, vc("AB")], [l, vc("AC")]]);
      return ask(R`$${pt("A", A)}$, $${pt("B", B)}$, $${pt("C", C)}$. იპოვე $|${e}|$.${rad(len2(v))[1] === 1 ? "" : SQH}`, root(len2(v)), R`$${vc("AB")}=${vt(u)}$, $${vc("AC")}=${vt(w)}$, $${e}=${vt(v)}$, სიგრძე $${sqrtSteps(len2(v))}$.`);
    }],
    [2, 10, (r) => {
      const A = pnt(r, -5, 5);
      const B = pnt(r, -6, 6);
      const C = add(B, mul(2, nzv(r, -3, 3)));
      if (cross(sub(B, A), sub(C, A)) === 0) return null;
      const M = mul(0.5, add(B, C));
      const am = sub(M, A);
      return ask(R`$${pt("A", A)}$, $${pt("B", B)}$, $${pt("C", C)}$. $AM$ — $ABC$ სამკუთხედის მედიანა. იპოვე $${vc("AM")}$ ვექტორის კოორდინატები.${ORD}`, pair(...am), R`$M$ — $BC$-ს შუა წერტილი: $M=${half(B, C)}=${vt(M)}$. $${vc("AM")}=${vt(am)}$. (ან: $${vc("AM")}=\dfrac{1}{2}\left(${vc("AB")}+${vc("AC")}\right)$.)`);
    }],
    [2, 10, (r) => {
      const F_ = nzv(r, -6, 6);
      const A = pnt(r, -6, 6);
      const B = pnt(r, -6, 6);
      const s = sub(B, A);
      if (isZero(s)) return null;
      return ask(R`$\vec F=${vt(F_)}$ ძალის მოქმედებით სხეული $${pt("A", A)}$ წერტილიდან $${pt("B", B)}$ წერტილში გადავიდა (ერთეულები — ნიუტონი და მეტრი). იპოვე ძალის შესრულებული მუშაობა (ჯოულებში).`, unit(dot(F_, s), "ჯ"), R`გადაადგილება $${vc("AB")}=${vt(s)}$. $A=\vec F\cdot${vc("AB")}=${dotTeX(F_, s)}=${dot(F_, s)}$ ჯ.`);
    }],
    [2, 10, (r) => {
      const m = r.i(-6, 6);
      const n = r.i(-6, 6);
      const A = [m, r.i(-6, 6)];
      const B = pnt(r, -6, 6);
      const d = sub(B, A);
      if (isZero(d)) return null;
      const C = [r.i(-6, 6), n];
      const D = add(C, d);
      return ask(R`$A(m;\ ${A[1]})$, $${pt("B", B)}$, $C(${C[0]};\ n)$, $${pt("D", D)}$. იპოვე $m$ და $n$, თუ $${vc("AB")}=${vc("CD")}$.${R` (ჩაწერე ასე: $m;\ n$)`}`, pair(m, n), R`$${vc("AB")}=(${B[0]}-m;\ ${F(d[1])})$, $${vc("CD")}=(${F(d[0])};\ ${D[1]}-n)$. კოორდინატების ტოლობიდან: $${B[0]}-m=${F(d[0])}$, $m=${m}$; $${F(d[1])}=${D[1]}-n$, $n=${n}$.`);
    }],
    [2, 12, (r) => {
      const t = r.i(0, 3);
      const a = nzv(r, -6, 6);
      let b = null;
      if (t === 0) b = mul(r.nz(-2, 2), reduce(turn(a, 90)));
      else if (t === 1) b = mul(r.pick([2, 3]), reduce(a));
      else if (t === 2) b = mul(r.pick([-1, -2, -3]), reduce(a));
      else
        for (let k = 0; k < 40 && !b; k++) {
          const w = nzv(r, -6, 6);
          if (cross(a, w) !== 0 && dot(a, w) !== 0) b = w;
        }
      if (!b || (t === 1 && same(a, b))) return null;
      const opts = [R`$\vec a\perp\vec b$`, R`$\vec a\uparrow\uparrow\vec b$`, R`$\vec a\uparrow\downarrow\vec b$`, "ვექტორები არც კოლინეარულია და არც მართობული"];
      return ask(
        R`$\vec a=${vt(a)}$, $\vec b=${vt(b)}$. რომელი დებულებაა სწორი?`,
        pick(opts, t),
        R`$\vec a\cdot\vec b=${dot(a, b)}$, $x_1y_2-x_2y_1=${cross(a, b)}$. ${["სკალარული ნამრავლი ნულია — ვექტორები მართობულია.", "ვექტორები კოლინეარულია და კოეფიციენტი დადებითია — თანამიმართულია.", "ვექტორები კოლინეარულია და კოეფიციენტი უარყოფითია — საპირისპიროდ არის მიმართული.", "არც ერთი არ არის ნული: ვექტორები არც კოლინეარულია და არც მართობული."][t]}`,
      );
    }],
    [2, 8, (r) => {
      const [p, q, c] = tri(r);
      const minus = r.f() < 0.5;
      return ask(R`$|\vec a|=${p}$, $|\vec b|=${q}$ და $\vec a\perp\vec b$. იპოვე $|\vec a${minus ? "-" : "+"}\vec b|$.`, whole(c), R`$\vec a\cdot\vec b=0$, ამიტომ $|\vec a${minus ? "-" : "+"}\vec b|^2=|\vec a|^2+|\vec b|^2=${p * p}+${q * q}=${c * c}$ და $|\vec a${minus ? "-" : "+"}\vec b|=${c}$.`);
    }],
    [2, 10, (r) => {
      const a = nzv(r, -5, 5);
      const b = nzv(r, -5, 5);
      const c = nzv(r, -5, 5);
      const s = add(a, b);
      return ask(R`$\vec a=${vt(a)}$, $\vec b=${vt(b)}$, $\vec c=${vt(c)}$. იპოვე $(\vec a+\vec b)\cdot\vec c$.`, whole(dot(s, c)), R`$\vec a+\vec b=${vt(s)}$, $(\vec a+\vec b)\cdot\vec c=${dotTeX(s, c)}=${dot(s, c)}$.`);
    }],
    [2, 8, (r) => {
      const A = pnt(r, -6, 6);
      const B = pnt(r, -6, 6);
      const C = pnt(r, -6, 6);
      const ab = sub(B, A);
      if (isZero(ab) || same(A, C)) return null;
      const yes = r.f() < 0.5;
      let cd = mul(r.pick([2, -1, 3, -2]), reduce(ab));
      if (!yes) cd = add(cd, r.pick([[1, 0], [0, 1], [-1, 0], [0, -1]]));
      if (isZero(cd) || yes !== (cross(ab, cd) === 0)) return null;
      const D = add(C, cd);
      if (cross(ab, sub(C, A)) === 0) return null;
      return ask(R`$${pt("A", A)}$, $${pt("B", B)}$, $${pt("C", C)}$, $${pt("D", D)}$. პარალელურია თუ არა $AB$ და $CD$ წრფეები?`, yn(yes), R`$${vc("AB")}=${vt(ab)}$, $${vc("CD")}=${vt(cd)}$, $x_1y_2-x_2y_1=${cross(ab, cd)}$ — ${yes ? "ვექტორები კოლინეარულია, წრფეები პარალელურია (C წერტილი AB წრფეზე არ ძევს)." : "ვექტორები არაკოლინეარულია, წრფეები პარალელური არ არის."}`);
    }],
    [2, 8, (r) => {
      const M = pnt(r, -4, 4);
      const [x, y, c] = tvec(r, 17);
      const w = nzv(r, -5, 5);
      const A = add(M, w);
      const B = sub(M, w);
      const C = add(M, [x, y]);
      if (cross(sub(B, A), sub(C, A)) === 0) return null;
      return ask(R`$${pt("A", A)}$, $${pt("B", B)}$, $${pt("C", C)}$. $M$ — $AB$-ს შუა წერტილი. იპოვე $CM$.`, whole(c), R`$M=${half(A, B)}=${vt(M)}$, $${vc("CM")}=${vt([-x, -y])}$, $CM=\sqrt{${P(x)}^2+${P(y)}^2}=${c}$.`);
    }],
    [2, 8, (r) => {
      const [x, y, c] = tvec(r, 17);
      const A = pnt(r, -5, 5);
      const B = add(A, [x, y]);
      const k = r.i(2, 4);
      const co = r.f() < 0.7;
      const b = mul(co ? k : -k, [x, y]);
      return ask(
        R`$${pt("A", A)}$, $${pt("B", B)}$. იპოვე $\vec b$ ვექტორის კოორდინატები, თუ $|\vec b|=${k * c}$ და ${co ? "$\\vec b$ თანამიმართულია" : "$\\vec b$ საპირისპიროდ არის მიმართული"} $${vc("AB")}$ ვექტორის${co ? "" : " მიმართ"}.${ORD}`,
        pair(...b),
        R`$${vc("AB")}=${vt([x, y])}$, $AB=${c}$. $\vec b=\lambda${vc("AB")}$, $|\lambda|=\dfrac{${k * c}}{${c}}=${k}$, λ ${co ? "დადებითია" : "უარყოფითია"}: $\vec b=${vt(b)}$.`,
      );
    }],

    /* ---- level 3 ---- */
    [3, 10, (r) => {
      const A = pnt(r, -5, 5);
      const B = pnt(r, -5, 5);
      const C = pnt(r, -5, 5);
      if (cross(sub(B, A), sub(C, A)) === 0) return null;
      const D = sub(add(A, C), B);
      const which = r.f() < 0.5;
      const v = which ? sub(D, B) : sub(C, A);
      return ask(
        R`$ABCD$ პარალელოგრამის სამი წვეროა $${pt("A", A)}$, $${pt("B", B)}$, $${pt("C", C)}$. იპოვე $${which ? "BD" : "AC"}$ დიაგონალის სიგრძე.${rad(len2(v))[1] === 1 ? "" : SQH}`,
        root(len2(v)),
        which
          ? R`ჯერ $D$: $${vc("AD")}=${vc("BC")}=${vt(sub(C, B))}$, $D=${vt(D)}$. $${vc("BD")}=${vt(v)}$, $BD=${sqrtSteps(len2(v))}$.`
          : R`$${vc("AC")}=${vt(v)}$, $AC=${sqrtSteps(len2(v))}$ (მეოთხე წვერო საჭირო არ არის).`,
      );
    }],
    [3, 10, (r) => {
      const ang = r.pick([45, 90, 135, 45, 135]);
      const A = pnt(r, -4, 4);
      const u = nzv(r, -4, 4);
      const v = mul(r.i(1, 2), reduce(turn(u, ang * sgn(r))));
      if (niceAngle(u, v) !== ang) return null;
      const B = add(A, u);
      const C = add(B, v);
      return ask(
        R`$ABCD$ პარალელოგრამის სამი წვეროა $${pt("A", A)}$, $${pt("B", B)}$, $${pt("C", C)}$. იპოვე $A$ კუთხე.${DEG}`,
        degs(ang),
        R`$${vc("AD")}=${vc("BC")}=${vt(v)}$, $${vc("AB")}=${vt(u)}$. $\cos A=\dfrac{${vc("AB")}\cdot${vc("AD")}}{AB\cdot AD}=\dfrac{${dot(u, v)}}{${sqrtTeX(len2(u))}\cdot${sqrtTeX(len2(v))}}=${COS[ang][0]}$, $\angle A=${ang}^\circ$.`,
      );
    }],
    [3, 10, (r) => {
      const [m, p, c] = tvec(r, 17);
      const g = gcd(m, p);
      const k = r.nz(-2, 2);
      const b = [(-k * p) / g, (k * m) / g];
      return ask(
        R`$\vec a=(x;\ ${p})$ და $\vec b=${vt(b)}$ მართობულია. იპოვე $|\vec a|$.`,
        whole(c),
        R`$\vec a\cdot\vec b=${lin([[b[0], "x"], [p * b[1], ""]])}=0$, ამიტომ $x=${m}$. $|\vec a|=\sqrt{${P(m)}^2+${P(p)}^2}=${c}$.`,
      );
    }],
    [3, 10, (r) => {
      const a = nzv(r, -5, 5);
      const [kn, kd] = r.pick([[2, 1], [-2, 1], [3, 1], [-1, 1], [-3, 1], [1, 2], [-1, 2]]);
      if (kd === 2 && (a[0] % 2 || a[1] % 2)) return null;
      const b = a.map((x) => (x * kn) / kd);
      return ask(
        R`$\vec a=(x;\ ${a[1]})$ და $\vec b=${vt(b)}$ კოლინეარულია. იპოვე $\vec a\cdot\vec b$.`,
        whole(dot(a, b)),
        R`კოლინეარულობის ნიშნით $x\cdot${P(b[1])}-${P(b[0])}\cdot${P(a[1])}=0$, ამიტომ $x=${a[0]}$. $\vec a\cdot\vec b=${dotTeX(a, b)}=${dot(a, b)}$.`,
      );
    }],
    [3, 10, (r) => {
      const [x1, y1, c1] = tvec(r, 17);
      const [x2, y2, c2] = tvec(r, 17);
      if (cross([x1, y1], [x2, y2]) === 0) return null;
      const A = pnt(r, -4, 4);
      const B = add(A, [x1, y1]);
      const D = add(A, [x2, y2]);
      return ask(R`$ABCD$ პარალელოგრამის სამი წვეროა $${pt("A", A)}$, $${pt("B", B)}$, $${pt("D", D)}$. იპოვე მისი პერიმეტრი.`, whole(2 * (c1 + c2)), R`$AB=|${vt([x1, y1])}|=${c1}$, $AD=|${vt([x2, y2])}|=${c2}$. მოპირდაპირე გვერდები ტოლია: $P=2(${c1}+${c2})=${2 * (c1 + c2)}$.`);
    }],
    [3, 10, (r) => {
      const [x, y, c] = tvec(r, 17);
      const A = pnt(r, -8, 8);
      const B = pnt(r, -8, 8);
      const C = sub(mul(3, [x, y]), add(A, B));
      if (cross(sub(B, A), sub(C, A)) === 0 || C.some((t) => Math.abs(t) > 30)) return null;
      return ask(R`$${pt("A", A)}$, $${pt("B", B)}$, $${pt("C", C)}$. $G$ — $ABC$ სამკუთხედის სიმძიმის ცენტრი, $O$ — კოორდინატთა სათავე. იპოვე $OG$.`, whole(c), R`$G=\left(\dfrac{${F(A[0])}${pl(B[0])}${pl(C[0])}}{3};\ \dfrac{${F(A[1])}${pl(B[1])}${pl(C[1])}}{3}\right)=${vt([x, y])}$, $OG=\sqrt{${P(x)}^2+${P(y)}^2}=${c}$.`);
    }],
    [3, 10, (r) => {
      const [x, y, c] = tvec(r, 17);
      const [u, v, d] = tvec(r, 17);
      const A = pnt(r, -5, 5);
      const C = pnt(r, -5, 5);
      const dp = x * u + y * v;
      if (Math.abs(dp) === c * d) return null;
      const B = add(A, [x, y]);
      const D = add(C, [u, v]);
      return ask(R`$${pt("A", A)}$, $${pt("B", B)}$, $${pt("C", C)}$, $${pt("D", D)}$. იპოვე $${vc("AB")}$ და $${vc("CD")}$ ვექტორებს შორის კუთხის კოსინუსი.${PH}`, frac(dp, c * d), R`$${vc("AB")}=${vt([x, y])}$, $${vc("CD")}=${vt([u, v])}$, $AB=${c}$, $CD=${d}$. $\cos\varphi=\dfrac{${dp}}{${c}\cdot${d}}=${Fr(dp, c * d)}$.`);
    }],
    [3, 4, (r) => {
      const k = r.i(2, 15);
      return ask(R`$|\vec a|=|\vec b|=|\vec a-\vec b|=${k}$. იპოვე კუთხე $\vec a$ და $\vec b$ ვექტორებს შორის.${DEG}`, degs(60), R`$|\vec a-\vec b|^2=|\vec a|^2-2\,\vec a\cdot\vec b+|\vec b|^2$: $${k * k}=${k * k}-2\,\vec a\cdot\vec b+${k * k}$, $\vec a\cdot\vec b=${F((k * k) / 2)}$, $\cos\varphi=\dfrac{${F((k * k) / 2)}}{${k * k}}=\dfrac{1}{2}$, $\varphi=60^\circ$. (ერთი წერტილიდან გადაზომილი $\vec a$, $\vec b$ და $\vec a-\vec b$ ტოლგვერდა სამკუთხედს ქმნის.)`);
    }],
    [3, 4, (r) => {
      const k = r.i(2, 15);
      return ask(R`$|\vec a|=|\vec b|=|\vec a+\vec b|=${k}$. იპოვე კუთხე $\vec a$ და $\vec b$ ვექტორებს შორის.${DEG}`, degs(120), R`$|\vec a+\vec b|^2=|\vec a|^2+2\,\vec a\cdot\vec b+|\vec b|^2$: $${k * k}=${k * k}+2\,\vec a\cdot\vec b+${k * k}$, $\vec a\cdot\vec b=-${F((k * k) / 2)}$, $\cos\varphi=-\dfrac{1}{2}$, $\varphi=120^\circ$.`);
    }],
    [3, 8, (r) => {
      const r1 = r.i(-6, 6);
      const r2 = r.i(-6, 6);
      if (r1 === r2) return null;
      const a0 = r.i(-6, 6);
      const b0 = r1 + r2 - a0;
      const K = r1 * r2 - a0 * b0;
      if (!K || Math.abs(b0) > 9) return null;
      const divs = [];
      for (let d = 1; d <= Math.abs(K); d++) if (K % d === 0 && d <= 9 && Math.abs(K / d) <= 9) divs.push(d, -d);
      if (!divs.length) return null;
      const a1 = r.pick(divs);
      const b1 = K / a1;
      const A = [a0, a1];
      const B = [b0, b1];
      return ask(
        R`$${pt("A", A)}$ და $${pt("B", B)}$. იპოვე $Ox$ ღერძის ის $P$ წერტილები, რომლებისთვისაც $\angle APB=90^\circ$. ჩაწერე მათი აბსცისები.${BOTH}`,
        both(r1, r2, "x"),
        R`$P(x;\ 0)$: $${vc("PA")}\cdot${vc("PB")}=0$, ე.ი. $(${F(a0)}-x)(${F(b0)}-x)${pl(a1 * b1)}=0$, ანუ $${lin([[1, "x^2"], [-(a0 + b0), "x"], [a0 * b0 + a1 * b1, ""]])}=0$. ფესვებია $x=${Math.min(r1, r2)}$ და $x=${Math.max(r1, r2)}$.`,
      );
    }],
    [3, 10, (r) => {
      return exprChoice(r, kit, {
        pts: HEX,
        den: 1,
        a: R`\vec a`,
        b: R`\vec b`,
        label: {},
        skip: ["AB", "AF"],
        intro: R`$ABCDEF$ წესიერი ექვსკუთხედია, $O$ — მისი ცენტრი, $${vc("AB")}=\vec a$, $${vc("AF")}=\vec b$.`,
        why: () => R`$ABOF$ რომბია, ამიტომ $${vc("AO")}=\vec a+\vec b$; ასევე $${vc("BC")}=${vc("AO")}=\vec a+\vec b$, $${vc("CD")}=\vec b$, $${vc("DE")}=-\vec a$, $${vc("EF")}=-\vec a-\vec b$.`,
      });
    }],
    [3, 8, (r) => {
      const ang = r.pick([60, 120, 90, 60, 120]);
      const want = COS[ang][1];
      let found = null;
      for (let t = 0; t < 400 && !found; t++) {
        const [p, q, s] = [r.nz(-4, 4), r.nz(-4, 4), r.nz(-4, 4)];
        const den = s + p * q;
        if (!den) continue;
        if (Math.abs(-(q + p * s) / den - want) < 1e-12) found = [p, q, s];
      }
      if (!found) return null;
      const [p, q, s] = found;
      const e1 = lin([[1, R`\vec a`], [p, R`\vec b`]]);
      const e2 = lin([[q, R`\vec a`], [s, R`\vec b`]]);
      return ask(
        R`$\vec a$ და $\vec b$ ერთეულოვანი ვექტორებია ($|\vec a|=|\vec b|=1$), ხოლო $${e1}$ და $${e2}$ ვექტორები მართობულია. იპოვე კუთხე $\vec a$ და $\vec b$ ვექტორებს შორის.${DEG}`,
        degs(ang),
        R`$(${e1})\cdot(${e2})=${lin([[q, R`|\vec a|^2`], [s + p * q, R`\,\vec a\cdot\vec b`], [p * s, R`|\vec b|^2`]])}=0$. რადგან $|\vec a|=|\vec b|=1$: $${lin([[q, ""], [s + p * q, R`\cos\varphi`], [p * s, ""]])}=0$, $\cos\varphi=${COS[ang][0]}$ და $\varphi=${ang}^\circ$.`,
      );
    }],
    [3, 8, (r) => {
      const ang = r.pick([45, 90, 135, 90]);
      const O = pnt(r, -3, 3);
      const u = reduce(nzv(r, -3, 3));
      const v = reduce(turn(u, ang * sgn(r)));
      const [k1, k2, k3, k4] = [r.i(1, 2), r.i(1, 3), r.i(1, 2), r.i(1, 3)];
      const A = sub(O, mul(k1, u));
      const C = add(O, mul(k2, u));
      const B = sub(O, mul(k3, v));
      const D = add(O, mul(k4, v));
      const ac = sub(C, A);
      const bd = sub(D, B);
      if (niceAngle(ac, bd) !== ang) return null;
      return ask(
        R`$${pt("A", A)}$, $${pt("B", B)}$, $${pt("C", C)}$, $${pt("D", D)}$. იპოვე კუთხე $${vc("AC")}$ და $${vc("BD")}$ ვექტორებს შორის.${DEG}`,
        degs(ang),
        R`$${vc("AC")}=${vt(ac)}$, $${vc("BD")}=${vt(bd)}$. $\cos\varphi=\dfrac{${dot(ac, bd)}}{${sqrtTeX(len2(ac))}\cdot${sqrtTeX(len2(bd))}}=${COS[ang][0]}$, $\varphi=${ang}^\circ$.`,
      );
    }],
    [3, 8, (r) => {
      const a = nzv(r, -5, 5);
      const b = nzv(r, -5, 5);
      if (cross(a, b) === 0) return null;
      const x = r.nz(-4, 4);
      const y = r.nz(-4, 4);
      const c = add(mul(x, a), mul(y, b));
      return ask(R`$\vec a=${vt(a)}$, $\vec b=${vt(b)}$, $\vec c=${vt(c)}$ და $\vec c=x\vec a+y\vec b$. იპოვე $x+y$.`, whole(x + y), R`$${lin([[a[0], "x"], [b[0], "y"]])}=${F(c[0])}$ და $${lin([[a[1], "x"], [b[1], "y"]])}=${F(c[1])}$, საიდანაც $x=${x}$, $y=${y}$; $x+y=${x + y}$.`);
    }],
    [3, 8, (r) => {
      const yes = r.f() < 0.5;
      const at = r.i(0, 2);
      const P0 = pnt(r, -4, 4);
      const u = nzv(r, -4, 4);
      let v = mul(r.nz(-2, 2), reduce(turn(u, 90)));
      if (!yes) v = add(v, r.pick([[1, 0], [0, 1], [-1, 0], [0, -1], [1, 1]]));
      if (isZero(v) || cross(u, v) === 0) return null;
      const pts = [P0, add(P0, u), add(P0, v)];
      /* the right angle (if any) sits at vertex number `at` */
      const order = [[0, 1, 2], [1, 0, 2], [1, 2, 0]][at];
      const [A, B, C] = order.map((i) => pts[i]);
      const d1 = dot(sub(B, A), sub(C, A));
      const d2 = dot(sub(A, B), sub(C, B));
      const d3 = dot(sub(A, C), sub(B, C));
      const right = [d1, d2, d3].findIndex((d) => d === 0);
      if (yes !== right >= 0) return null;
      return ask(
        R`$${pt("A", A)}$, $${pt("B", B)}$, $${pt("C", C)}$. მართკუთხაა თუ არა $ABC$ სამკუთხედი?`,
        yn(yes),
        R`$${vc("AB")}\cdot${vc("AC")}=${d1}$, $${vc("BA")}\cdot${vc("BC")}=${d2}$, $${vc("CA")}\cdot${vc("CB")}=${d3}$. ${yes ? `ნულია ${"ABC"[right]} წვეროსთან — ის კუთხე მართია.` : "არც ერთი ნამრავლი ნული არ არის, ამიტომ მართი კუთხე არ არის."}`,
      );
    }],
    [3, 8, (r) => {
      const [x, y, c] = tvec(r, 13);
      const k = r.i(1, 3);
      let b = mul(k, [-y, x]);
      if (b[0] < 0) b = mul(-1, b);
      return ask(
        R`$\vec a=${vt([x, y])}$. იპოვე $\vec b$ ვექტორის კოორდინატები, თუ $\vec b\perp\vec a$, $|\vec b|=${k * c}$ და $\vec b$ ვექტორის პირველი კოორდინატა დადებითია.${ORD}`,
        pair(...b),
        R`$${vt([-y, x])}\cdot\vec a=0$, ამიტომ $\vec b=t${vt([-y, x])}$. $|\vec b|=|t|\cdot${c}=${k * c}$, $|t|=${k}$; პირველი კოორდინატა დადებითია, ამიტომ $\vec b=${vt(b)}$.`,
      );
    }],
    [3, 8, (r) => {
      const k = r.pick([2, 3]);
      const A = pnt(r, -6, 6);
      const B = add(A, mul(k, nzv(r, -3, 3)));
      const C = add(B, nzv(r, -4, 4));
      const ab = sub(B, A);
      if (cross(ab, sub(C, B)) === 0) return null;
      const D = sub(C, mul(1 / k, ab));
      return ask(
        R`$ABCD$ ტრაპეციაა, $${vc("AB")}=${k}${vc("DC")}$. $${pt("A", A)}$, $${pt("B", B)}$, $${pt("C", C)}$. იპოვე $D$ წვეროს კოორდინატები.${ORD}`,
        pair(...D),
        R`$${vc("DC")}=\dfrac{1}{${k}}${vc("AB")}=\dfrac{1}{${k}}${vt(ab)}=${vt(mul(1 / k, ab))}$, ამიტომ $D=C-${vc("DC")}=${vt(D)}$.`,
      );
    }],
  ];
}

/* ================================================================ registration ========== */

/** adds every template above to the generator; call before GEN.finish(PROBS) */
export function registerVec11(GEN) {
  const kit = keyKit(GEN);
  GEN.G("c3s1", lesson1(kit));
  GEN.G("c3s2", lesson2(kit));
  GEN.G("c3s3", lesson3(kit));
  GEN.G("c3s4", lesson4(kit));
  GEN.G("c3s5", lesson5(kit));
  GEN.G(VEC_TEST_BANK, testBank(kit));
}
