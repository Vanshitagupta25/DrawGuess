const Word = require('../models/Word');
const { WORDS } = require('../data/words');
const { isDbReady } = require('../config/db');
const { shuffle } = require('../utils/text');

async function seedWords() {
  const count = await Word.estimatedDocumentCount();
  if (count > 0) return;
  await Word.insertMany(WORDS, { ordered: false });
  console.log(`[mongo] seeded ${WORDS.length} words`);
}

async function getChoices(n, exclude = new Set()) {
  let picked = [];
  if (isDbReady()) {
    try {
      const docs = await Word.aggregate([
        { $match: { text: { $nin: [...exclude] } } },
        { $sample: { size: n } },
      ]);
      picked = docs.map((d) => d.text);
    } catch (err) {
      console.warn('words mongo query failed, using fallback:', err.message);
    }
  }
  if (picked.length < n) {
    const all = WORDS.map((w) => w.text).filter((t) => !picked.includes(t));
    const fresh = all.filter((t) => !exclude.has(t));
    const source = fresh.length >= n - picked.length ? fresh : all;
    picked = picked.concat(shuffle(source).slice(0, n - picked.length));
  }
  return picked;
}

module.exports = { seedWords, getChoices };
