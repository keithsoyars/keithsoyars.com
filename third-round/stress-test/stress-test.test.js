/* Two-way regression tests for Round 0. Run: node third-round/stress-test/stress-test.test.js */
"use strict";

var api = require("./stress-test.js");

var CLEAN_OPENING_LIBRARY = api.CLEAN_SAMPLE_OPENING;

var CLEAN_OPENING_WORKSHOP =
  "On Saturday mornings my father still opens the shop at 7:10, ten minutes before the sign says he will. He sweeps the front step, sets two coffee cups on the bench, and waits for whoever actually shows up with a broken hinge or a dull blade. Last winter a teenager brought in a cracked phone case and asked if wood glue would hold it. My father said no, then spent twenty minutes showing him how the crack had started at a screw hole. That is the kind of information you cannot get from a product page. A generation raised on overnight shipping still needs someone who will just look at the broken thing and say what failed.";

var CLEAN_OPENING_KITCHEN =
  "The church supper starts when Ruth sets the first pan of biscuits on the pass-through and rings the little brass bell by the coffee urn. People come in from the parking lot with folding chairs and grocery bags, and the room fills with wet coats and the smell of ham. Nobody gives a speech. Someone asks who brought the green beans, and someone else says the Hendersons did, same as last year. The information that matters is ordinary: who is sick, who needs a ride, whose roof leaked in the last storm. A younger generation can find a recipe in ten seconds. What they cannot download is the habit of showing up with a dish and staying to wash the pans.";

function asSingleBlock(text) {
  return String(text || "").replace(/\s+/g, " ").trim();
}

function titles(report) {
  return report.findings.map(function (f) { return f.title; });
}

function hasCategory(report, pattern) {
  return report.findings.some(function (f) { return pattern.test(f.title); });
}

var failed = 0;

function assert(cond, msg) {
  if (!cond) {
    failed += 1;
    console.error("FAIL: " + msg);
  } else {
    console.log("OK: " + msg);
  }
}

function assertClean(name, text) {
  var report = api.analyze(text);
  assert(
    report.findings.length === 0,
    name + " must return 0 findings, got " + report.findings.length +
      (report.findings.length ? " [" + titles(report).join("; ") + "]" : "")
  );
  if (report.findings.length === 0) {
    assert(
      report.cleanPassVerdict === api.CLEAN_PASS_VERDICT,
      name + " must carry the clean-pass verdict"
    );
  }
  return report;
}

console.log("Clean sample words:", api.wordCount(CLEAN_OPENING_LIBRARY));
assert(
  api.wordCount(CLEAN_OPENING_LIBRARY) >= 130 && api.wordCount(CLEAN_OPENING_LIBRARY) <= 180,
  "clean sample is about 130–180 words, got " + api.wordCount(CLEAN_OPENING_LIBRARY)
);

assertClean("built-in clean sample", CLEAN_OPENING_LIBRARY);
assertClean("built-in clean sample as a single block", asSingleBlock(CLEAN_OPENING_LIBRARY));
assertClean("workshop opening with just/actually/generation/information", CLEAN_OPENING_WORKSHOP);
assertClean("church-supper opening with ordinary spoken words", CLEAN_OPENING_KITCHEN);

var ordinaryWords =
  "The next generation still asks for the same information at the desk. Ruth just writes the name down and actually walks them to the shelf.";
var ordinaryReport = api.analyze(ordinaryWords + " " + CLEAN_OPENING_WORKSHOP);
assertClean(
  "ordinary words generation/information/just/actually stay unflagged",
  ordinaryReport.wordCount ? (ordinaryWords + " " + CLEAN_OPENING_WORKSHOP) : ordinaryWords
);

var weak = api.analyze(api.SAMPLE_OPENING);
console.log("Flawed sample findings:", titles(weak).join(" | ") || "(none)");
assert(weak.findings.length > 0, "flawed sample must return findings > 0");
assert(hasCategory(weak, /throat-clearing/i), "flawed sample must fire throat-clearing");
assert(hasCategory(weak, /hedge|softened/i), "flawed sample must fire hedge/softener");
assert(hasCategory(weak, /glue/i), "flawed sample must fire glue-transition");

var longBlock = asSingleBlock(CLEAN_OPENING_LIBRARY + " " + CLEAN_OPENING_WORKSHOP + " " + CLEAN_OPENING_KITCHEN);
assert(
  api.wordCount(longBlock) > 130,
  "single-block paste fixture is longer than 130 words"
);
assertClean("long single-block paste of clean prose", longBlock);

var nowadays = api.analyze("Nowadays, people finish fewer hard books than they used to. The nightstand stacked with half-read books is the evidence.");
assert(
  nowadays.findings.some(function (f) { return /throat-clearing/i.test(f.title); }),
  "Nowadays, people… must fire throat-clearing"
);

var quotedStraight = api.splitSentences('He told the clerk, "The manual is gone." Then he asked for the mechanic in the next town.');
assert(
  quotedStraight.length === 2,
  "straight closing quote must not merge sentences, got " + quotedStraight.length + " [" + quotedStraight.join(" | ") + "]"
);

var quotedCurly = api.splitSentences("He told the clerk, “The manual is gone.” Then he asked for the mechanic in the next town.");
assert(
  quotedCurly.length === 2,
  "curly closing quote must not merge sentences, got " + quotedCurly.length + " [" + quotedCurly.join(" | ") + "]"
);

var abbrev = api.splitSentences("Dr. Hale opened the U.S. file. Mr. Chen waited by the desk. Mrs. Ortiz checked the St. ledger, e.g. the March receipts, i.e. the unpaid ones, etc.");
assert(
  abbrev.length === 3,
  "Dr./Mr./Mrs./Ms./St./U.S./e.g./i.e./etc. must not split sentences, got " + abbrev.length + " [" + abbrev.join(" | ") + "]"
);
var etcEnd = api.splitSentences("She packed the forms, the receipts, etc. Then the room went quiet.");
assert(
  etcEnd.length === 2,
  "etc. at a real sentence end must still split, got " + etcEnd.length + " [" + etcEnd.join(" | ") + "]"
);
assert(
  abbrev[0].indexOf("Dr.") === 0 && abbrev[0].indexOf("U.S.") !== -1,
  "abbreviation periods must be restored in the first sentence"
);

var curlyGlue = "It\u2019s worth noting that a kitchen table is not a desk. The rest of the morning went to email.";
var curlyReport = api.analyze(curlyGlue);
assert(
  curlyReport.findings.some(function (f) { return /glue/i.test(f.title); }),
  "curly-apostrophe glue phrase must still be detected"
);
assert(
  api.locateNeedle(curlyGlue, "It's worth noting") === 0,
  "highlight matching must find It\u2019s worth noting when the needle uses a straight apostrophe"
);
assert(
  api.locateNeedle("It\u2019s worth noting that a kitchen table is not a desk.", "It\u2019s worth noting") === 0,
  "highlight matching must find a curly apostrophe when the needle also uses a curly apostrophe"
);

var html = require("fs").readFileSync(require("path").join(__dirname, "index.html"), "utf8");
assert(
  html.indexOf('href="/third-round/#preview"') !== -1,
  "free-offer CTA must point at /third-round/#preview"
);
assert(
  html.indexOf("Get a Free Round 1 Preview (up to 1,500 words)") !== -1,
  "free-offer CTA label must say Preview, not Teardown"
);
assert(
  html.indexOf("Round 1 Teardown of Your Draft") === -1,
  "free-offer CTA must not call the free offer a Teardown"
);
assert(
  !/\bfetch\s*\(|XMLHttpRequest|sendBeacon|localStorage|sessionStorage/.test(
    require("fs").readFileSync(require("path").join(__dirname, "stress-test.js"), "utf8")
  ),
  "checker engine must make no network calls and store nothing"
);

if (failed) {
  console.error("\n" + failed + " assertion(s) failed");
  process.exit(1);
}
console.log("\nAll regression tests passed");
