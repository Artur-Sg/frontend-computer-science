import Prism from 'prismjs';
import templateHtml from './solution.html?raw';
import code from './iterators.ts?raw';

export const template = templateHtml;

function getCodePart(start: string, end?: string): string {
  const startIndex = code.indexOf(start);

  if (startIndex === -1) {
    return '';
  }

  const endIndex = end ? code.indexOf(end, startIndex + start.length) : -1;

  return code.slice(startIndex, endIndex === -1 ? undefined : endIndex).trim();
}

export function init(root: HTMLElement): void {
  const codeParts = [
    {
      selector: '#iterators-random-code',
      code: getCodePart('export function random', 'export type RangeValue')
    },
    {
      selector: '#iterators-range-code',
      code: getCodePart('export type RangeValue', 'export function querySelectorAllLazy')
    },
    {
      selector: '#iterators-dom-code',
      code: getCodePart('export function querySelectorAllLazy')
    }
  ];

  codeParts.forEach((part) => {
    const codeEl = root.querySelector<HTMLElement>(part.selector);

    if (codeEl) {
      codeEl.textContent = part.code;
    }
  });

  const blocks = root.querySelectorAll<HTMLElement>('pre code');

  blocks.forEach((block) => {
    const className = Array.from(block.classList).find((name) => name.startsWith('language-'));
    const lang = className ? className.replace('language-', '') : 'markup';
    const grammar =
      Prism.languages[lang] ??
      Prism.languages.typescript ??
      Prism.languages.javascript ??
      Prism.languages.markup;
    const source = block.textContent ?? '';

    block.innerHTML = Prism.highlight(source, grammar, lang);
    block.classList.add(`language-${lang}`);
    block.parentElement?.classList.add(`language-${lang}`);
  });
}
