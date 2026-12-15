export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

/** Zero-pads an index for archive-style numbering. */
export function pad(value: number, length = 2): string {
  return String(value).padStart(length, "0");
}
