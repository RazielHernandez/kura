export function withOpacity(
  color: string,
  opacity: number
): string {
  const normalizedOpacity = Math.max(
    0,
    Math.min(1, opacity)
  );

  const hex = color.replace("#", "");

  let red: number;
  let green: number;
  let blue: number;

  if (/^[0-9a-fA-F]{3}$/.test(hex)) {
    red = parseInt(hex[0] + hex[0], 16);
    green = parseInt(hex[1] + hex[1], 16);
    blue = parseInt(hex[2] + hex[2], 16);
  } else if (/^[0-9a-fA-F]{6}$/.test(hex)) {
    red = parseInt(hex.substring(0, 2), 16);
    green = parseInt(hex.substring(2, 4), 16);
    blue = parseInt(hex.substring(4, 6), 16);
  } else {
    return `rgba(37, 99, 235, ${normalizedOpacity})`;
  }

  return `rgba(${red}, ${green}, ${blue}, ${normalizedOpacity})`;
}
