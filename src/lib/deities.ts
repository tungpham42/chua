export const deities = ["thich-ca", "a-di-da", "quan-am"] as const;
export type Deity = (typeof deities)[number];

export function isDeity(value: unknown): value is Deity {
  return deities.includes(value as Deity);
}
