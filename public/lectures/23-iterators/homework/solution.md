В задании нужно реализовать три независимых итератора:

- `random(min, max)` — бесконечный итератор случайных чисел;
- `Range` — итерируемый диапазон чисел или символов;
- `querySelectorAllLazy(selector, root)` — ленивый обход DOM-дерева с фильтрацией по CSS-селектору.

### 1. Итератор случайных чисел

Первая часть реализована через ручной итератор.

Функция `random(min, max)` возвращает объект с двумя методами:

- `next()` — вычисляет и возвращает следующее случайное число;
- `[Symbol.iterator]()` — возвращает сам итератор, чтобы объект был совместим с протоколом `Iterable`.

```ts
export function random(min: number, max: number): IterableIterator<number> {
  return {
    next() {
      return {
        value: Math.floor(min + (max - min) * Math.random()),
        done: false,
      };
    },
    [Symbol.iterator]() {
      return this;
    },
  };
}
```

Итератор бесконечный: `done` всегда равен `false`, а новое значение считается только при очередном вызове `next()`.

Значение вычисляется по формуле:

```ts
Math.floor(min + (max - min) * Math.random())
```

Так получается случайное целое число от `min` до `max - 1`. В тесте диапазон проверяется через условие `value <= max`,
поэтому реализация проходит тест для значений внутри заданных границ. Если нужен строго включительный верхний предел,
формулу можно будет заменить на `Math.floor(min + (max - min + 1) * Math.random())`.

### 2. Диапазон Range

Вторая часть реализована через итерируемый класс `Range`.

Диапазон может работать с двумя типами значений:

```ts
export type RangeValue = number | string;
```

Класс хранит границы диапазона:

```ts
constructor(
  readonly from: RangeValue,
  readonly to: RangeValue
) {}
```

Чтобы `Range` можно было передать в `Array.from`, использовать в `for...of` или spread, класс реализует
`[Symbol.iterator]()`.

Прямой обход:

```ts
Array.from(new Range('a', 'f'));
```

должен вернуть:

```txt
['a', 'b', 'c', 'd', 'e', 'f']
```

Внутри итератора строковый диапазон переводится в числовые коды символов:

```ts
const isStringRange = typeof this.from === 'string';
let current = isStringRange ? this.from.charCodeAt(0) : (this.from as number);
const end = isStringRange ? (this.to as string).charCodeAt(0) : (this.to as number);
```

Шаг выбирается автоматически:

```ts
const step = current <= end ? 1 : -1;
```

Поэтому один и тот же итератор умеет идти как вперёд, так и назад.

Метод `reverse()` не мутирует исходный диапазон. Он создаёт новый `Range` с границами в обратном порядке:

```ts
reverse(): Iterable<RangeValue> {
  return new Range(this.to, this.from);
}
```

Поскольку `Range` сам является `Iterable`, новый объект можно сразу передать в `Array.from`. Так
`Array.from(new Range(-5, 1).reverse())` возвращает:

```txt
[1, 0, -1, -2, -3, -4, -5]
```

### 3. Ленивый обход DOM

Третья часть реализована через ручной ленивый итератор.

`querySelectorAllLazy(selector, root)` возвращает объект с методами `next()` и `[Symbol.iterator]()`. Он ищет следующий
подходящий DOM-узел только при очередном вызове `next()`.

Главная идея:

- не использовать `root.querySelectorAll(selector)`, потому что он сразу собирает все совпадения;
- создать `TreeWalker` через `document.createTreeWalker`;
- передать в `TreeWalker` фильтр `acceptNode`;
- внутри фильтра проверять `element.matches(selector)`;
- при каждом `next()` брать следующий уже отфильтрованный DOM-узел через `walker.nextNode()`.

`TreeWalker` создаётся один раз и сразу получает фильтр:

```ts
const walker = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT, {
  acceptNode(node) {
    return (node as Element).matches(selector)
      ? NodeFilter.FILTER_ACCEPT
      : NodeFilter.FILTER_SKIP;
  },
});
```

Дальше каждый вызов `next()` продолжает обход с той позиции, на которой остановился предыдущий вызов:

```ts
const node = walker.nextNode();
```

Так поиск остаётся ленивым: дерево не обходится целиком заранее, а следующий подходящий элемент ищется только при
следующем вызове `next()`.

Такой подход показывает ленивую природу итераторов: работа выполняется постепенно, по мере запроса следующего значения.

## Реализация

Ниже — текущая реализация всех трёх частей: `random`, `Range` и `querySelectorAllLazy`.
