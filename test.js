const { test } = require('node:test');
const assert = require('node:assert/strict');
const { parseCSV, summarize } = require('./core');
test('quoted commas, newlines and escaped quotes', () => assert.deepEqual(parseCSV('a,b\r\n"x,y","say ""hi""\nnow"')[1], ['x,y', 'say "hi"\nnow']));
test('rejects broken files', () => { assert.throws(() => parseCSV('x,y\none')); assert.throws(() => parseCSV('x\n"oops')); });
test('groups negative amounts and arbitrary keys', () => assert.deepEqual(summarize([['__proto__', '8'], ['__proto__', '-3']], 0, 1), [['__proto__', 5]]));
