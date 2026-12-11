// Regenerates src/data/questions.json from the master bank (../exam_questions.json),
// keeping only the fields the app needs. Usage: node scripts/sync-questions.mjs [path-to-master.json]
import { readFileSync, writeFileSync } from 'node:fs';

const src = process.argv[2] ?? '../exam_questions.json';
const all = JSON.parse(readFileSync(src, 'utf8'));
const slim = all.map(({ id, question, options, correctIndex, topic, note }) =>
  note ? { id, question, options, correctIndex, topic, note } : { id, question, options, correctIndex, topic },
);
writeFileSync('src/data/questions.json', JSON.stringify(slim));
console.log(`Записано вопросов: ${slim.length}`);
