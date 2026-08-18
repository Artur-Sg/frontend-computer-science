import { strict as assert } from 'node:assert';
import { querySelectorAllLazy, random, Range } from './iterators';

class TestElement {
  constructor(
    readonly id: string,
    private readonly className: string,
    readonly children: TestElement[] = []
  ) {}

  matches(selector: string): boolean {
    return selector === `.${this.className}`;
  }
}

function installTreeWalkerMock(): void {
  Object.defineProperty(globalThis, 'NodeFilter', {
    configurable: true,
    value: {
      SHOW_ELEMENT: 1,
      FILTER_ACCEPT: 1,
      FILTER_SKIP: 3,
    },
  });

  Object.defineProperty(globalThis, 'document', {
    configurable: true,
    value: {
      createTreeWalker(
        root: TestElement,
        _whatToShow: number,
        filter: { acceptNode(node: TestElement): number }
      ) {
        const nodes = [...root.children];

        return {
          nextNode(): TestElement | null {
            while (nodes.length > 0) {
              const node = nodes.shift() as TestElement;

              nodes.unshift(...node.children);

              if (filter.acceptNode(node) === NodeFilter.FILTER_ACCEPT) {
                return node;
              }
            }

            return null;
          },
        };
      },
    },
  });
}

function test(name: string, fn: () => void): void {
  try {
    fn();
    console.log(`✔ ${name}`);
  } catch (error) {
    console.error(`✘ ${name}`);
    throw error;
  }
}

test('random возвращает бесконечный итератор случайных чисел в диапазоне', () => {
  const iter = random(0, 100);

  for (let i = 0; i < 20; i += 1) {
    const result = iter.next();

    assert.equal(result.done, false);
    assert.equal(Number.isInteger(result.value), true);
    assert.equal(result.value >= 0, true);
    assert.equal(result.value <= 100, true);
  }
});

test('Range обходит диапазон символов слева направо', () => {
  const symbolRange = new Range('a', 'f');

  assert.deepEqual(Array.from(symbolRange), ['a', 'b', 'c', 'd', 'e', 'f']);
});

test('Range.reverse обходит диапазон чисел справа налево', () => {
  const numberRange = new Range(-5, 1);

  assert.deepEqual(Array.from(numberRange.reverse()), [1, 0, -1, -2, -3, -4, -5]);
});

test('querySelectorAllLazy возвращает DOM-элементы по одному', () => {
  installTreeWalkerMock();

  const root = new TestElement('', '', [
    new TestElement('first', 'item'),
    new TestElement('', '', [
      new TestElement('second', 'item')
    ])
  ]);

  const iter = querySelectorAllLazy('.item', root as unknown as Element);

  assert.equal(iter.next().value.id, 'first');
  assert.equal(iter.next().value.id, 'second');
  assert.equal(iter.next().done, true);
});

console.log('Iterators tests are prepared');
