import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { setImmediate } from 'node:timers/promises';
import { sleep } from './sleep';

test('sleep возвращает Promise', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });

  assert.ok(sleep(100) instanceof Promise);
});

test('sleep выполняется без значения после указанной задержки', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });

  const results: void[] = [];

  sleep(100).then((value) => {
    results.push(value);
  });

  t.mock.timers.tick(99);
  await setImmediate();
  assert.deepEqual(results, []);

  t.mock.timers.tick(1);
  await setImmediate();
  assert.deepEqual(results, [undefined]);
});

test('параллельные вызовы sleep соблюдают собственные задержки', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });

  const completed: string[] = [];

  sleep(100).then(() => {
    completed.push('long');
  });
  sleep(30).then(() => {
    completed.push('short');
  });

  t.mock.timers.tick(30);
  await setImmediate();
  assert.deepEqual(completed, ['short']);

  t.mock.timers.tick(70);
  await setImmediate();
  assert.deepEqual(completed, ['short', 'long']);
});
