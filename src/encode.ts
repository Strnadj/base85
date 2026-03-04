import { charCodeArrayToString } from "./utils.ts";

/**
 * `EncodeOptions` is an object that can be passed to the encode function to customize its behavior.
 */
export type EncodeOptions = {
  /**
   * If true, the encoded string will be wrapped in `<~` and `~>`.
   * @default true
   */
  wrap?: boolean;
};

const textEncoder = new TextEncoder();

/**
 * Encodes a string or binary data to ASCII85
 *
 * Strings are encoded as UTF-8. Pass a `Uint8Array` (or a Node.js `Buffer`) to
 * encode arbitrary binary data.
 *
 * @param input The string or bytes to encode
 * @param {Object} options Options for encoding
 * @param {boolean} [options.wrap=true] If true, the encoded string will be wrapped in `<~` and `~>`. default is `true`
 * @returns {string} The encoded string
 *
 * ```ts
 * import base85 from "@nurliman/base85";
 *
 * base85.encode("Hello World!");
 * // output: <~87cURD]i,"Ebo80~>
 *
 * base85.encode("Hello World!", { wrap: false });
 * // output: 87cURD]i,"Ebo80
 * ```
 */
export function encodeBase85(
  input: string | Uint8Array,
  { wrap = true }: EncodeOptions = {},
): string {
  const bytes = typeof input === "string" ? textEncoder.encode(input) : input;

  if (bytes.length === 0) return wrap ? "<~~>" : "";

  // Pad the last group up to 4 bytes with zeros; those extra bytes are dropped again below
  const padding = (4 - (bytes.length % 4)) % 4;
  const padded = new Uint8Array(bytes.length + padding);
  padded.set(bytes);

  const encodedArray: number[] = [];

  for (let index = 0; index < padded.length; index += 4) {
    const isLastGroup = index + 4 >= padded.length;

    // Multiply rather than shift: `byte << 24` overflows into the sign bit
    let value =
      padded[index] * 16777216 +
      padded[index + 1] * 65536 +
      padded[index + 2] * 256 +
      padded[index + 3];

    // "z" is shorthand for an all-zero group, but is not allowed for a padded final group
    if (value === 0 && !(isLastGroup && padding > 0)) {
      encodedArray.push(122);
      continue;
    }

    const encodedChars = [0, 0, 0, 0, 0];
    for (let j = 4; j >= 0; j--) {
      encodedChars[j] = (value % 85) + 33;
      value = Math.floor(value / 85);
    }

    // A padded final group emits one character less per padding byte
    if (isLastGroup && padding > 0) encodedChars.length = 5 - padding;

    encodedArray.push(...encodedChars);
  }

  const encodedString = charCodeArrayToString(encodedArray);

  return wrap ? `<~${encodedString}~>` : encodedString;
}
