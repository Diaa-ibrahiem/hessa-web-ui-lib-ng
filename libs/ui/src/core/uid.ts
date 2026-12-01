let counter = 0;

/** Stable, unique DOM id for linking labels, hints and controls. */
export const uid = (prefix = 'hs') => `${prefix}-${++counter}`;
