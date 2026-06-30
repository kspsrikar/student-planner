/**
 * Basic class-merging utility for combining class names
 */
export function cn(...inputs) {
  return inputs.flat().filter(Boolean).join(' ');
}
