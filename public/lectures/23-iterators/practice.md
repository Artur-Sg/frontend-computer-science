# Практика

## 1. Ручной итератор

Напишите функцию `countdown`, которая возвращает итератор от заданного числа до `0`.

```js
const iter = countdown(3);

console.log(iter.next().value); // 3
console.log(iter.next().value); // 2
console.log(iter.next().value); // 1
console.log(iter.next().value); // 0
console.log(iter.next().done);  // true
```

## 2. Iterable-коллекция

Сделайте объект `collection` итерируемым через `[Symbol.iterator]`.

```js
const collection = {
  values: [10, 20, 30],
  // TODO: Symbol.iterator
};

console.log([...collection]); // [10, 20, 30]
```

## 3. Генератор

Напишите генератор `takeEverySecond`, который возвращает каждый второй элемент массива.

```js
console.log([...takeEverySecond(['a', 'b', 'c', 'd'])]); // ['a', 'c']
```

## 4. Ленивость

Сделайте итератор, который логирует сообщение только при вызове `next()`.

```js
const iter = lazyLog();

// Пока ничего не произошло

iter.next(); // здесь появляется первый лог
iter.next(); // здесь появляется второй лог
```
