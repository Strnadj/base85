const ASCII_OFFSET = 33;
const BASE85_BLOCK_SIZE = 5;
const BYTE_MASK = 255;

const textDecoder = new TextDecoder();

/**
 * Decodes an ASCII85 string to raw bytes
 *
 * Use this instead of {@link decodeBase85} when the encoded payload is binary
 * (an image, a PDF, …) rather than text.
 *
 * ```ts
 * import { decodeBase85ToBytes } from "@nurliman/base85";
 *
 * decodeBase85ToBytes('<~87cURD]i,"Ebo80~>');
 * // output: Uint8Array(12) [72, 101, 108, 108, 111, ...]
 * ```
 */
export function decodeBase85ToBytes(input: string): Uint8Array {
  // Check if input string is wrapped with "<~" and "~>", remove them if true
  input = input.replace(/^<~/, "").replace(/~>$/, "");

  // Remove all whitespace characters and expand every "z" to an all-zero group
  input = input.replace(/\s/g, "").replace(/z/g, "!!!!!");

  if (!input) return new Uint8Array(0);

  // Pad the last chunk up to 5 characters; the extra bytes are dropped again below
  const padding = (BASE85_BLOCK_SIZE - (input.length % BASE85_BLOCK_SIZE)) % BASE85_BLOCK_SIZE;
  input += "uuuu".slice(0, padding);

  const decodedBytes = new Uint8Array((input.length / BASE85_BLOCK_SIZE) * 4);

  for (let chunkStart = 0, out = 0; chunkStart < input.length; chunkStart += BASE85_BLOCK_SIZE) {
    const decodedChunk =
      52200625 * (input.charCodeAt(chunkStart) - ASCII_OFFSET) +
      614125 * (input.charCodeAt(chunkStart + 1) - ASCII_OFFSET) +
      7225 * (input.charCodeAt(chunkStart + 2) - ASCII_OFFSET) +
      85 * (input.charCodeAt(chunkStart + 3) - ASCII_OFFSET) +
      (input.charCodeAt(chunkStart + 4) - ASCII_OFFSET);

    // Divide rather than shift: a chunk can exceed the 32-bit range `>>` coerces to
    decodedBytes[out++] = BYTE_MASK & Math.floor(decodedChunk / 16777216);
    decodedBytes[out++] = BYTE_MASK & Math.floor(decodedChunk / 65536);
    decodedBytes[out++] = BYTE_MASK & Math.floor(decodedChunk / 256);
    decodedBytes[out++] = BYTE_MASK & decodedChunk;
  }

  // Drop the bytes contributed by the padding characters
  return padding > 0 ? decodedBytes.subarray(0, decodedBytes.length - padding) : decodedBytes;
}

/**
 * Decodes a string from ASCII85
 *
 * The decoded bytes are interpreted as UTF-8. For binary payloads use
 * {@link decodeBase85ToBytes} instead.
 *
 * ```ts
 * import base85 from "@nurliman/base85";
 *
 * base85.decode('<~87cURD]i,"Ebo80~>');
 * // output: Hello World!
 *
 * // it also works without the wrapping characters
 * base85.decode('87cURD]i,"Ebo80');
 * // output: Hello World!
 * ```
 */
export function decodeBase85(input: string): string {
  return textDecoder.decode(decodeBase85ToBytes(input));
}
