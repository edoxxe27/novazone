// Scan : un serveur lent ou en panne ne doit plus bloquer les suivants.
import assert from 'node:assert';
import { readFileSync } from 'node:fs';
const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const firstOk = new Function(html.match(/function firstOk[\s\S]*?\n}\n/)[0] + 'return firstOk')();
const wait = (ms, v, bad) => signal => new Promise((ok, ko) => {
  const t = setTimeout(() => bad ? ko(new Error(v)) : ok(v), ms);
  signal.addEventListener('abort', () => { clearTimeout(t); ko(new Error('abort')); });
});
const run = (list, gap, max) => {
  let asked = 0;
  return firstOk(list, (x, s) => { asked++; return x(s); }, gap, max).then(v => [v, asked], e => ['KO ' + e.message, asked]);
};
assert.deepEqual(await run([wait(5, 'a'), wait(5, 'b')], 200), ['a', 1]); // rapide : un seul serveur sollicité
assert.deepEqual(await run([wait(900, 'a'), wait(5, 'b'), wait(5, 'c')], 60), ['b', 2]); // lent : le suivant prend le relais
assert.deepEqual(await run([wait(2, 'x', true), wait(5, 'b')], 9999), ['b', 2]); // en panne : relais immédiat
assert.deepEqual(await run([wait(2, 'x', true), wait(3, 'y', true)], 9999), ['KO y', 2]);
assert.deepEqual(await run([wait(900, 'a'), wait(900, 'b')], 5, 30), ['KO abort', 2]);
console.log('scan ok');
