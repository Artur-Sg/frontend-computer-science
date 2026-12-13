import Prism from 'prismjs';
import templateHtml from './solution.html?raw';
import sleepCode from './sleep?raw';
import timeoutCode from './timeout?raw';

export const template = templateHtml;

export function init(root: HTMLElement): void {
  const snippets = [
    { selector: '#promise-api-sleep-code', source: sleepCode },
    { selector: '#promise-api-timeout-code', source: timeoutCode }
  ];

  snippets.forEach(({ selector, source }) => {
    const code = root.querySelector<HTMLElement>(selector);

    if (code) {
      code.textContent = source.trimEnd();
      Prism.highlightElement(code);
    }
  });
}
