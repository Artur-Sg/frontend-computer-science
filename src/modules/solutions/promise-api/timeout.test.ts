import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { setImmediate } from 'node:timers/promises';
import { timeout } from './timeout';

test('timeout возвращает Promise со значением исходного промиса', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });

  const value = { id: 1 };
  const source = new Promise((resolve) => {
    setTimeout(() => resolve(value), 30);
  });
  const result = timeout(source, 200);

  assert.ok(result instanceof Promise);
  t.mock.timers.tick(30);
  assert.equal(await result, value);
});

test('timeout передаёт исходную ошибку, если промис отклонился раньше срока', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });

  const error = new Error('Ошибка запроса');
  const source = new Promise<never>((_, reject) => {
    setTimeout(() => reject(error), 30);
  });
  const rejection = assert.rejects(timeout(source, 200), (reason: unknown) => reason === error);

  t.mock.timers.tick(30);
  await rejection;
});

test('timeout отклоняет ожидающий промис только после истечения срока', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });

  const source = new Promise<never>(() => {});
  const reasons: unknown[] = [];

  timeout(source, 200).catch((reason: unknown) => {
    reasons.push(reason);
  });

  t.mock.timers.tick(199);
  await setImmediate();
  assert.deepEqual(reasons, []);

  t.mock.timers.tick(1);
  await setImmediate();
  assert.equal(reasons.length, 1);

  const [reason] = reasons;

  assert.ok(reason instanceof Error);
  assert.equal(reason.message, 'Timeout');
});
