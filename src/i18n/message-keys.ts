export interface Messages {
  [key: string]: string | Messages;
}

/** Flattens nested messages into dotted keys (`HomePage.title`). */
export function flattenKeys(messages: Messages, prefix = ''): string[] {
  return Object.entries(messages).flatMap(([key, value]) => {
    const path = prefix === '' ? key : `${prefix}.${key}`;
    return typeof value === 'string' ? [path] : flattenKeys(value, path);
  });
}

/** Keys present in `reference` and absent from `other`. */
export function missingKeys(reference: Messages, other: Messages): string[] {
  const present = new Set(flattenKeys(other));
  return flattenKeys(reference).filter((key) => !present.has(key));
}
