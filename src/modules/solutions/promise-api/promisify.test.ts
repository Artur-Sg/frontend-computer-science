import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { promisify } from './promisify';

test('promisify передаёт аргументы по порядку и возвращает Promise с результатом', async () => {
  function repeat(text: string, count: number, callback: (error: null, result: string) => void): void {
    callback(null, text.repeat(count));
  }

  const repeatPromise = promisify(repeat);
  const result: Promise<string> = repeatPromise('ab', 3);

  assert.ok(result instanceof Promise);
  assert.equal(await result, 'ababab');
});

test('promisify дожидается асинхронного колбэка', async () => {
  function readValue(callback: (error: null, result: number) => void): void {
    queueMicrotask(() => callback(null, 42));
  }

  const readValuePromise = promisify(readValue);

  assert.equal(await readValuePromise(), 42);
});

test('promisify отклоняет Promise с исходной ошибкой колбэка', async () => {
  const error = new Error('Файл не найден');

  function readFile(file: string, callback: (error: Error) => void): void {
    callback(error);
  }

  const readFilePromise = promisify(readFile);

  await assert.rejects(readFilePromise('missing.txt'), (reason: unknown) => reason === error);
});
