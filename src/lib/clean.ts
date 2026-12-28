// Control characters (except tab and line breaks) never belong in a form field.
const CONTROL_CHARACTERS =
  // eslint-disable-next-line no-control-regex -- matching control characters is the point
  /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F\u200B-\u200F\u2028\u2029\uFEFF]/g;

export const cleanLine = (value: string) =>
  value.replace(CONTROL_CHARACTERS, "").replace(/\s+/g, " ").trim();

export const cleanText = (value: string) =>
  value
    .replace(CONTROL_CHARACTERS, "")
    .replace(/\r\n?/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
