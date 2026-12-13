export function timeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return Promise.race([
    new Promise<never>((_resolve, reject) => {
      setTimeout(() => reject(new Error('Timeout')), ms);
    }),
    promise,
  ]);
}
