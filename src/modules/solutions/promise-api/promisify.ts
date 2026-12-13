export function promisify<Args extends unknown[], Result>(
  fn: (...args: [...Args, (error: unknown, result?: Result) => void]) => void
): (...args: Args) => Promise<Result> {
  throw new Error('TODO: реализовать promisify');
}
