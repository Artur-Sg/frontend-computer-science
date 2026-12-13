export function allLimit<T>(tasks: Iterable<() => T | Promise<T>>, limit: number): Promise<T[]> {
  throw new Error('TODO: реализовать allLimit');
}
