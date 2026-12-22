/* Round 0 — Opening-Page Surface Check. Runs entirely in the browser. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.ThirdRoundStressTest = factory();
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  var SAMPLE_OPENING =
    "In today's world, it is important to understand that remote work is changing how people spend their days. Many people think the office was the problem, but the harder question is what happens to attention once the commute disappears.\n\n" +
    "It's worth noting that a kitchen table is not a desk. Having said that, a lot of people kind of assume they will focus once the house is quiet. There is probably some truth to that, in many ways, because a closed door does help. The implementation of a morning routine, the optimization of a calendar, and the utilization of a task framework still leave the actual work sitting in a pile of messages.\n\n" +
    "The first hour of the workday often disappears into email, a meeting, and another meeting before the real task has even been named. By noon the useful work has still not started, and the afternoon becomes a long attempt to catch a thread that was never picked up. The same pattern repeats the next day with the same good intentions and the same thin results until the week is gone. People then blame the job, the tools, or the missing commute, when the missing piece is a protected stretch of time with one task in it.";

  var THROAT_PHRASES = [
    "in today's world",
    "in today's fast-paced",
    "in today's digital",
    "in todays world",
    "throughout history",
    "since the dawn of",
    "from the beginning of time",
    "in this essay i will",
    "in this essay, i",
    "this essay will",
    "this essay argues",
    "the purpose of this essay",
    "before we begin",
    "it is important to understand",
    "it's important to understand",
    "it is important to note",
    "many people think",
    "many people believe",
    "have you ever wondered",
    "in recent years",
    "in the modern world",
    "in the modern era",
    "in contemporary society",
    "in our society",
    "we live in a world",
    "as we all know",
    "it goes without saying",
    "let me start by",
    "i would like to begin",
    "first and foremost",
    "nowadays,"
  ];

  var GLUE_PHRASES = [
    "it's worth noting",
    "it is worth noting",
    "that being said",
    "having said that",
    "at the end of the day",
    "there's one more",
    "there is one more",
    "needless to say",
    "in other words",
    "interestingly enough",
    "the fact of the matter is",
    "it should be noted",
    "with that said"
  ];

  var WEAK_FILLERS = [
    "sort of",
    "kind of",
    "arguably",
    "in many ways",
    "to some extent",
    "more or less",
    "tends to be",
    "tend to be",
    "seems to suggest",
    "almost always",
    "basically",
    "it seems to me"
  ];

  var CLUSTER_HEDGES = [
    "might",
    "perhaps",
    "maybe",
    "possibly",
    "somewhat",
    "probably",
    "seems",
    "appears",
    "appear to",
    "i think",
    "i believe",
    "i feel like",
    "it seems",
    "could be",
    "may be"
  ];

  var ABSTRACT_BUZZ = [
    "implementation",
    "optimization",
    "utilisation",
    "utilization",
    "framework",
    "paradigm",
    "landscape",
    "ecosystem",
    "methodology",
    "stakeholder",
    "synergy",
    "holistic",
    "scalability",
    "functionality",
    "transformation",
    "leverage",
    "robustness"
  ];

  var GENERIC_OPENERS = /\b(people|society|world|everyone|humanity|culture|technology|today)\b/i;

  function normalizeQuotes(text) {
    return String(text || "")
      .replace(/[\u2018\u2019]/g, "'")
      .replace(/[\u201C\u201D]/g, '"');
  }

  function wordCount(text) {
    var trimmed = String(text || "").trim();
    if (!trimmed) return 0;
    return trimmed.split(/\s+/).length;
  }

  function splitParagraphs(text) {
    return String(text || "")
      .replace(/\r\n/g, "\n")
      .split(/\n\s*\n/)
      .map(function (p) { return p.trim(); })
      .filter(Boolean);
  }

  function splitSentences(text) {
    var src = String(text || "").replace(/\s+/g, " ").trim();
    if (!src) return [];
    var parts = src.match(/[^.!?]+(?:[.!?]+(?=\s|$)|$)/g) || [src];
    return parts.map(function (s) { return s.trim(); }).filter(Boolean);
  }

  function escapeRegExp(s) {
    return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  function findPhrase(haystack, phrase) {
    var re = new RegExp("\\b" + escapeRegExp(phrase).replace(/\\ /g, "\\s+") + "\\b", "i");
    var m = re.exec(haystack);
    if (!m) return null;
    return { start: m.index, end: m.index + m[0].length, excerpt: m[0] };
  }

  function findAllPhrases(haystack, phrase) {
    var re = new RegExp("\\b" + escapeRegExp(phrase).replace(/\\ /g, "\\s+") + "\\b", "gi");
    var hits = [];
    var m;
    while ((m = re.exec(haystack))) {
      hits.push({ start: m.index, end: m.index + m[0].length, excerpt: m[0] });
    }
    return hits;
  }

  function sentenceWordCount(sentence) {
    return wordCount(sentence);
  }

  function hasConcreteAnchor(text) {
    if (/\d/.test(text)) return true;
    if (/["“”]/.test(text)) return true;
    if (/\b(january|february|march|april|may|june|july|august|september|october|november|december|monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b/i.test(text)) {
      return true;
    }
    var sentences = splitSentences(text);
    for (var s = 0; s < sentences.length; s++) {
      var tokens = sentences[s].split(/\s+/);
      for (var i = 1; i < tokens.length; i++) {
        var raw = tokens[i].replace(/^[^A-Za-z]+|[^A-Za-z]+$/g, "");
        if (!raw || raw === "I") continue;
        if (/^[A-Z][a-z]+/.test(raw) && raw.length > 1) return true;
      }
    }
    return false;
  }

  function firstWords(text, n) {
    return String(text || "").trim().split(/\s+/).slice(0, n).join(" ");
  }

  function excerptAround(text, start, end) {
    var from = Math.max(0, start - 40);
    var to = Math.min(text.length, end + 40);
    var slice = text.slice(from, to).replace(/\s+/g, " ").trim();
    if (from > 0) slice = "…" + slice;
    if (to < text.length) slice = slice + "…";
    return slice;
  }

  function checkThroatClearing(text, sentences) {
    var opening = sentences.slice(0, 2).join(" ");
    var openingNorm = normalizeQuotes(opening).toLowerCase();
    var i;
    for (i = 0; i < THROAT_PHRASES.length; i++) {
      var hit = findPhrase(openingNorm, THROAT_PHRASES[i]);
      if (hit) {
        var original = findPhrase(normalizeQuotes(opening), THROAT_PHRASES[i]) || hit;
        return {
          flagged: true,
          title: "Throat-clearing opening",
          excerpt: opening,
          highlight: original.excerpt,
          explanation: "The first lines warm up with meta-commentary or a stock scene-setter, so the reader waits for the piece to actually begin."
        };
      }
    }

    var first70 = firstWords(text, 70);
    var firstSentence = sentences[0] || "";
    if (
      wordCount(text) >= 70 &&
      !hasConcreteAnchor(first70) &&
      GENERIC_OPENERS.test(firstSentence) &&
      sentenceWordCount(firstSentence) >= 22
    ) {
      return {
        flagged: true,
        title: "Delayed concrete entry",
        excerpt: first70,
        highlight: firstSentence,
        explanation: "The first concrete claim or scene is delayed past the opening stretch, so a skeptical reader has nothing specific to hold onto yet."
      };
    }

    return {
      flagged: false,
      title: "Clean entry",
      note: "Clean entry — no throat-clearing detected."
    };
  }

  function checkGlue(text) {
    var norm = normalizeQuotes(text);
    var findings = [];
    var i;
    for (i = 0; i < GLUE_PHRASES.length; i++) {
      var hits = findAllPhrases(norm, GLUE_PHRASES[i]);
      if (!hits.length) continue;
      findings.push({
        title: "Glue transition",
        excerpt: excerptAround(text, hits[0].start, hits[0].end),
        highlight: hits[0].excerpt,
        start: hits[0].start,
        end: hits[0].end,
        explanation: "This connective phrase papers over a jump instead of earning the next turn, which makes the structure feel announced rather than argued."
      });
      if (findings.length >= 2) break;
    }
    return findings;
  }

  function hedgeHitsInSentence(sentence) {
    var norm = normalizeQuotes(sentence);
    var hits = [];
    var i;
    for (i = 0; i < WEAK_FILLERS.length; i++) {
      if (WEAK_FILLERS[i] === "kind of") {
        var kindHits = findAllPhrases(norm, "kind of");
        kindHits.forEach(function (h) {
          var before = norm.slice(Math.max(0, h.start - 12), h.start).toLowerCase();
          if (/\b(a|the|this|that|what|which|some|any|one)\s+$/.test(before)) return;
          hits.push(h);
        });
        continue;
      }
      findAllPhrases(norm, WEAK_FILLERS[i]).forEach(function (h) {
        if (WEAK_FILLERS[i] === "sort of") {
          var beforeSort = norm.slice(Math.max(0, h.start - 12), h.start).toLowerCase();
          if (/\b(a|the|this|that|what|which|some|any|one)\s+$/.test(beforeSort)) return;
        }
        hits.push(h);
      });
    }
    for (i = 0; i < CLUSTER_HEDGES.length; i++) {
      findAllPhrases(norm, CLUSTER_HEDGES[i]).forEach(function (h) { hits.push(h); });
    }
    hits.sort(function (a, b) { return a.start - b.start; });
    var deduped = [];
    hits.forEach(function (h) {
      if (deduped.some(function (d) { return h.start < d.end && h.end > d.start; })) return;
      deduped.push(h);
    });
    return deduped;
  }

  function checkHedges(text, sentences) {
    var findings = [];
    var literallyCount = findAllPhrases(normalizeQuotes(text), "literally").length;
    var i;

    if (literallyCount >= 2) {
      var lit = findAllPhrases(normalizeQuotes(text), "literally")[0];
      findings.push({
        title: "Repeated intensifier",
        excerpt: excerptAround(text, lit.start, lit.end),
        highlight: lit.excerpt,
        highlights: ["literally"],
        explanation: "“Literally” is doing emphasis work more than once, which softens the claim instead of making it sharper."
      });
    }

    for (i = 0; i < sentences.length; i++) {
      var sentence = sentences[i];
      var hits = hedgeHitsInSentence(sentence);
      var weak = hits.filter(function (h) {
        var t = h.excerpt.toLowerCase();
        return WEAK_FILLERS.indexOf(t) !== -1 || t === "kind of";
      });
      var cluster = hits.length >= 2;
      if (!weak.length && !cluster) continue;
      findings.push({
        title: cluster && !weak.length ? "Hedge cluster" : "Softened claim",
        excerpt: sentence,
        highlight: sentence,
        highlights: hits.map(function (h) { return h.excerpt; }),
        explanation: cluster
          ? "Two or more hedges sit in the same sentence, so the claim arrives already half-withdrawn."
          : "This softener lowers the conviction of the sentence without adding precision a skeptical reader can use."
      });
      if (findings.length >= 2) break;
    }
    return findings;
  }

  function checkRhythm(text, sentences, paragraphs) {
    var lengths = sentences.map(sentenceWordCount);
    var runStart = -1;
    var runLen = 0;
    var flat = null;
    var i;
    for (i = 0; i < lengths.length; i++) {
      if (lengths[i] >= 22) {
        if (runStart === -1) runStart = i;
        runLen += 1;
        if (runLen >= 4 && !flat) {
          flat = { start: runStart, end: i };
        }
      } else {
        runStart = -1;
        runLen = 0;
      }
    }
    if (!flat) {
      runStart = -1;
      runLen = 0;
      var runMin = 99;
      var runMax = 0;
      for (i = 0; i < lengths.length; i++) {
        if (lengths[i] >= 18) {
          if (runStart === -1) {
            runStart = i;
            runMin = lengths[i];
            runMax = lengths[i];
          } else {
            runMin = Math.min(runMin, lengths[i]);
            runMax = Math.max(runMax, lengths[i]);
          }
          runLen += 1;
          if (runLen >= 5 && (runMax - runMin) <= 4 && !flat) {
            flat = { start: runStart, end: i };
          }
        } else {
          runStart = -1;
          runLen = 0;
        }
      }
    }

    var longPara = null;
    for (i = 0; i < paragraphs.length; i++) {
      if (wordCount(paragraphs[i]) > 130) {
        longPara = paragraphs[i];
        break;
      }
    }

    if (!flat && !longPara) {
      return {
        flagged: false,
        note: "Rhythm holds — no long flat stretch without a short turn.",
        lengths: lengths
      };
    }

    var excerpt;
    var explanation;
    if (flat) {
      excerpt = sentences.slice(flat.start, flat.end + 1).join(" ");
      explanation = "A run of long sentences continues with no short turn, so the opening cadence goes flat.";
    } else {
      excerpt = firstWords(longPara, 40) + (wordCount(longPara) > 40 ? "…" : "");
      explanation = "This paragraph runs past about 130 words with no break, which denies the reader a place to breathe.";
    }

    return {
      flagged: true,
      title: "Flat rhythm",
      excerpt: excerpt,
      highlight: excerpt,
      explanation: explanation,
      lengths: lengths
    };
  }

  function abstractHits(paragraph) {
    var hits = [];
    var i;
    for (i = 0; i < ABSTRACT_BUZZ.length; i++) {
      findAllPhrases(paragraph, ABSTRACT_BUZZ[i]).forEach(function (h) { hits.push(h); });
    }
    var nom = paragraph.match(/\b[A-Za-z]{6,}(?:tion|sion|ment|ity)\b/g) || [];
    nom.forEach(function (word) {
      var lower = word.toLowerCase();
      if (["something", "anything", "everything", "nothing"].indexOf(lower) !== -1) return;
      var idx = paragraph.toLowerCase().indexOf(lower);
      if (idx !== -1) hits.push({ start: idx, end: idx + word.length, excerpt: word });
    });
    return hits;
  }

  function checkAbstract(paragraphs) {
    var i;
    for (i = 0; i < paragraphs.length; i++) {
      var p = paragraphs[i];
      var hits = abstractHits(p);
      var unique = {};
      hits.forEach(function (h) { unique[h.excerpt.toLowerCase()] = true; });
      var uniqueCount = Object.keys(unique).length;
      if (uniqueCount >= 4 && !hasConcreteAnchor(p)) {
        return {
          flagged: true,
          title: "Abstract pile-up",
          excerpt: p,
          highlight: p,
          highlights: Object.keys(unique).slice(0, 6),
          explanation: "This paragraph stacks nominalizations and buzzword abstractions with almost no concrete anchor, so the idea stays foggy."
        };
      }
    }
    return {
      flagged: false,
      note: "Concrete enough — no abstract pile-up detected."
    };
  }

  function analyze(raw) {
    var text = String(raw || "").trim();
    var paragraphs = splitParagraphs(text);
    var sentences = [];
    paragraphs.forEach(function (p) {
      splitSentences(p).forEach(function (s) { sentences.push(s); });
    });

    var throat = checkThroatClearing(text, sentences);
    var glue = checkGlue(text);
    var hedges = checkHedges(text, sentences);
    var rhythm = checkRhythm(text, sentences, paragraphs);
    var abstract = checkAbstract(paragraphs);

    var findings = [];
    if (throat.flagged) findings.push(throat);
    hedges.forEach(function (f) { findings.push(f); });
    if (rhythm.flagged) findings.push(rhythm);
    glue.forEach(function (f) { findings.push(f); });
    if (abstract.flagged) findings.push(abstract);
    findings = findings.slice(0, 5);

    var cleanNotes = [];
    if (!throat.flagged) cleanNotes.push(throat.note);
    if (!glue.length) cleanNotes.push("No glue transitions flagged.");
    if (!hedges.length) cleanNotes.push("No hedge clusters flagged.");
    if (!rhythm.flagged) cleanNotes.push(rhythm.note);
    if (!abstract.flagged) cleanNotes.push(abstract.note);

    return {
      wordCount: wordCount(text),
      sentenceCount: sentences.length,
      findings: findings,
      cleanNotes: cleanNotes,
      rhythmLengths: rhythm.lengths || sentences.map(sentenceWordCount),
      showRhythmBar: !!rhythm.flagged,
      dimensions: {
        throat: throat,
        glue: glue,
        hedges: hedges,
        rhythm: rhythm,
        abstract: abstract
      }
    };
  }

  return {
    SAMPLE_OPENING: SAMPLE_OPENING,
    wordCount: wordCount,
    analyze: analyze
  };
});
