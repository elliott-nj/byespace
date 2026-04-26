// Quick sanity tests for the trimming regex.
// Run with: node scripts/test_trim.js

const trimTrailing = (text) => text.replace(/[ \t\u00A0]+(?=\r?\n|\r|$)/g, "");

const cases = [
  ["hello   ", "hello"],
  ["hello   \nworld   ", "hello\nworld"],
  ["a\t\t\nb", "a\nb"],
  ["windows\r\nlines   \r\nhere", "windows\r\nlines\r\nhere"],
  ["mac\rclassic   \rlines", "mac\rclassic\rlines"],
  ["nbsp\u00A0\u00A0\nfoo", "nbsp\nfoo"],
  ["no change here", "no change here"],
  ["", ""],
  ["   leading kept   ", "   leading kept"],
  ["mixed   \n\n   \nlast    ", "mixed\n\n\nlast"],
];

let failed = 0;
for (const [input, expected] of cases) {
  const got = trimTrailing(input);
  const ok = got === expected;
  if (!ok) failed++;
  const status = ok ? "PASS" : "FAIL";
  console.log(`${status}  ${JSON.stringify(input)} -> ${JSON.stringify(got)}`);
  if (!ok) console.log(`      expected ${JSON.stringify(expected)}`);
}

if (failed) {
  console.error(`\n${failed} test(s) failed`);
  process.exit(1);
}
console.log(`\nAll ${cases.length} tests passed 🎉`);
