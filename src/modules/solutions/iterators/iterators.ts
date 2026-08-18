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

export type RangeValue = number | string;

export class Range implements Iterable<RangeValue> {
  constructor(
    readonly from: RangeValue,
    readonly to: RangeValue
  ) {}

  [Symbol.iterator](): Iterator<RangeValue, undefined> {
    const isStringRange = typeof this.from === 'string';

    let current = isStringRange ? this.from.charCodeAt(0) : (this.from as number);

    const end = isStringRange ? (this.to as string).charCodeAt(0) : (this.to as number);
    const step = current <= end ? 1 : -1;

    return {
      next(): IteratorResult<RangeValue, undefined> {
        const done = step > 0 ? current > end : current < end;

        if (done) {
          return {
            done: true,
            value: undefined,
          };
        }

        const value = isStringRange ? String.fromCharCode(current) : current;

        current += step;

        return {
          value,
          done: false,
        };
      },
    };
  }

  reverse(): Iterable<RangeValue> {
    return new Range(this.to, this.from);
  }
}

export function querySelectorAllLazy(selector: string, root: Element): IterableIterator<Element> {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT, {
    acceptNode(node) {
      return (node as Element).matches(selector)
        ? NodeFilter.FILTER_ACCEPT
        : NodeFilter.FILTER_SKIP;
    },
  });

  const iterator: IterableIterator<Element> = {
    [Symbol.iterator]() {
      return this;
    },

    next() {
      const node = walker.nextNode();

      return node
        ? { value: node as Element, done: false }
        : { value: undefined, done: true };
    },
  };

  return iterator;
}
