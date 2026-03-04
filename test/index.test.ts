import { expect, test } from "bun:test";
import fs from "node:fs/promises";
import base85 from "../src/index.ts";

const [loremIpsumBase85, loremIpsum, crazyBase85, crazy] = await Promise.all([
  fs.readFile("test/loremipsum.base85.txt", "utf8"),
  fs.readFile("test/loremipsum.raw.txt", "utf8"),
  fs.readFile("test/crazy.base85.txt", "utf8"),
  fs.readFile("test/crazy.json", "utf8"),
]);

const [pdfDocument, pngImage] = await Promise.all([
  fs.readFile("test/fixtures/document.pdf"),
  fs.readFile("test/fixtures/image.png"),
]);

const testlist = [
  ["", "<~~>"],
  [" ", "<~+9~>"],
  ["a", "<~@/~>"],
  ["aa", "<~@:9~>"],
  ["aaa", "<~@:<R~>"],
  ["aaaa", "<~@:<SQ~>"],
  ["aaaaa", "<~@:<SQ@/~>"],
  ["aaaaaa", "<~@:<SQ@:9~>"],
  ["aaaaaaa", "<~@:<SQ@:<R~>"],
  ["aaaaaaaa", "<~@:<SQ@:<SQ~>"],
  ["Man sure.", "<~9jqo^F*2M7/c~>"],
  ["Hello World!", '<~87cURD]i,"Ebo80~>'],
  [
    "Man is distinguished, not only by his reason, but by this singular passion from other animals, which is a lust of the mind, that by a perseverance of delight in the continued and indefatigable generation of knowledge, exceeds the short vehemence of any carnal pleasure.",
    "<~9jqo^BlbD-BleB1DJ+*+F(f,q/0JhKF<GL>Cj@.4Gp$d7F!,L7@<6@)/0JDEF<G%<+EV:2F!,O<DJ+*.@<*K0@<6L(Df-\\0Ec5e;DffZ(EZee.Bl.9pF\"AGXBPCsi+DGm>@3BB/F*&OCAfu2/AKYi(DIb:@FD,*)+C]U=@3BN#EcYf8ATD3s@q?d$AftVqCh[NqF<G:8+EV:.+Cf>-FD5W8ARlolDIal(DId<j@<?3r@:F%a+D58'ATD4$Bl@l3De:,-DJs`8ARoFb/0JMK@qB4^F!,R<AKZ&-DfTqBG%G>uD.RTpAKYo'+CT/5+Cei#DII?(E,9)oF*2M7/c~>",
  ],
  [loremIpsum, `<~${loremIpsumBase85}~>`],
];

const testlistUnwrapped = [
  ["", ""],
  [" ", "+9"],
  ["a", "@/"],
  ["aa", "@:9"],
  ["aaa", "@:<R"],
  ["aaaa", "@:<SQ"],
  ["aaaaa", "@:<SQ@/"],
  ["aaaaaa", "@:<SQ@:9"],
  ["aaaaaaa", "@:<SQ@:<R"],
  ["aaaaaaaa", "@:<SQ@:<SQ"],
  ["Man sure.", "9jqo^F*2M7/c"],
  ["Hello World!", '87cURD]i,"Ebo80'],
  [
    "Man is distinguished, not only by his reason, but by this singular passion from other animals, which is a lust of the mind, that by a perseverance of delight in the continued and indefatigable generation of knowledge, exceeds the short vehemence of any carnal pleasure.",
    "9jqo^BlbD-BleB1DJ+*+F(f,q/0JhKF<GL>Cj@.4Gp$d7F!,L7@<6@)/0JDEF<G%<+EV:2F!,O<DJ+*.@<*K0@<6L(Df-\\0Ec5e;DffZ(EZee.Bl.9pF\"AGXBPCsi+DGm>@3BB/F*&OCAfu2/AKYi(DIb:@FD,*)+C]U=@3BN#EcYf8ATD3s@q?d$AftVqCh[NqF<G:8+EV:.+Cf>-FD5W8ARlolDIal(DId<j@<?3r@:F%a+D58'ATD4$Bl@l3De:,-DJs`8ARoFb/0JMK@qB4^F!,R<AKZ&-DfTqBG%G>uD.RTpAKYo'+CT/5+Cei#DII?(E,9)oF*2M7/c",
  ],
  [loremIpsum, loremIpsumBase85],
];

test("encode", () => {
  testlist.forEach((test) => {
    const encoded = base85.encode(test[0]);
    expect(encoded).toBe(test[1]);
  });
});

test("encode unwrapped", () => {
  testlistUnwrapped.forEach((test) => {
    const encoded = base85.encode(test[0], { wrap: false });
    expect(encoded).toBe(test[1]);
  });
});

test("decode", () => {
  testlist.forEach((test) => {
    const decoded = base85.decode(test[1]);
    expect(decoded).toBe(test[0]);
  });
});

test("decode unwrapped", () => {
  testlistUnwrapped.forEach((test) => {
    const decoded = base85.decode(test[1]);
    expect(decoded).toBe(test[0]);
  });
});

test("encode crazy", () => {
  const encoded = base85.encode(JSON.stringify(crazy));
  expect(encoded.length).toBe(crazyBase85.length);
  expect(encoded).toBe(crazyBase85);
});

test("decode crazy", () => {
  const decoded = base85.decode(crazyBase85);
  expect(decoded.length).toBe(JSON.stringify(crazy).length);
  expect(decoded).toBe(JSON.stringify(crazy));
});

test("encode and decode crazy", () => {
  const encoded = base85.encode(JSON.stringify(crazy));
  const decoded = base85.decode(encoded);
  expect(decoded).toBe(JSON.stringify(crazy));
});

test("encode and decode application/pdf document", () => {
  const encoded = base85.encode(pdfDocument);
  const decoded = Buffer.from(base85.decodeToBytes(encoded));
  expect(decoded.length).toBe(pdfDocument.length);
  expect(decoded).toEqual(pdfDocument);
});

test("encode and decode image.png", () => {
  const encoded = base85.encode(pngImage);
  const decoded = Buffer.from(base85.decodeToBytes(encoded));
  expect(decoded.length).toBe(pngImage.length);
  expect(decoded).toEqual(pngImage);
});
