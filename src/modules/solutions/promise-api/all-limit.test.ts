import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { setImmediate } from 'node:timers/promises';
import { allLimit } from './all-limit';

test('allLimit соблюдает лимит и сохраняет исходный порядок результатов', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });

  const started: number[] = [];
  const finished: number[] = [];
  const tasks = [30, 10, 10].map((delay, index) => () => new Promise<number>((resolve) => {
    started.push(index);
    setTimeout(() => {
      finished.push(index);
      resolve(index);
    }, delay);
  }));
  const result = allLimit(tasks, 2);

  assert.ok(result instanceof Promise);
  await setImmediate();
  assert.deepEqual(started, [0, 1]);

  t.mock.timers.tick(10);
  await setImmediate();
  assert.deepEqual(finished, [1]);
  assert.deepEqual(started, [0, 1, 2]);

  t.mock.timers.tick(10);
  await setImmediate();
  assert.deepEqual(finished, [1, 2]);

  t.mock.timers.tick(10);
  assert.deepEqual(await result, [0, 1, 2]);
});

test('allLimit принимает произвольный Iterable с промисами и обычными значениями', async () => {
  function* tasks(): Iterable<() => string | Promise<string>> {
    yield () => 'первый';
    yield () => Promise.resolve('второй');
    yield () => 'третий';
  }

  assert.deepEqual(await allLimit(tasks(), 1), ['первый', 'второй', 'третий']);
});

test('allLimit возвращает пустой массив для пустой коллекции', async () => {
  assert.deepEqual(await allLimit([], 2), []);
});

test('allLimit передаёт ошибку задачи и прекращает запуск новых задач', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });

  const error = new Error('Ошибка задачи');
  const lastTask = t.mock.fn(() => 'последняя задача');
  const tasks = [
    () => new Promise<never>((_, reject) => {
      setTimeout(() => reject(error), 10);
    }),
    () => new Promise<string>((resolve) => {
      setTimeout(() => resolve('вторая задача'), 30);
    }),
    lastTask
  ];
  const rejection = assert.rejects(allLimit(tasks, 2), (reason: unknown) => reason === error);

  await setImmediate();
  t.mock.timers.tick(10);
  await rejection;

  t.mock.timers.tick(20);
  await setImmediate();
  assert.equal(lastTask.mock.callCount(), 0);
});

test('allLimit отклоняет результирующий промис при синхронном исключении из задачи', async () => {
  const error = new Error('Синхронная ошибка');
  const tasks = [() => {
    throw error;
  }];

  await assert.rejects(allLimit(tasks, 1), (reason: unknown) => reason === error);
});
