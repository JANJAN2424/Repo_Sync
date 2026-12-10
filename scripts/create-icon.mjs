import { writeFileSync } from "node:fs";
import sharp from "sharp";

const sizes = [16, 32, 48, 256];
const images = await Promise.all(sizes.map((size) =>
  sharp("assets/cat.png")
    .resize(size, size, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toBuffer(),
));

const directory = Buffer.alloc(6 + sizes.length * 16);
directory.writeUInt16LE(0, 0);
directory.writeUInt16LE(1, 2);
directory.writeUInt16LE(sizes.length, 4);

let imageOffset = directory.length;
images.forEach((image, index) => {
  const offset = 6 + index * 16;
  const size = sizes[index];
  directory[offset] = size === 256 ? 0 : size;
  directory[offset + 1] = size === 256 ? 0 : size;
  directory.writeUInt16LE(1, offset + 4);
  directory.writeUInt16LE(32, offset + 6);
  directory.writeUInt32LE(image.length, offset + 8);
  directory.writeUInt32LE(imageOffset, offset + 12);
  imageOffset += image.length;
});

writeFileSync("assets/cat.ico", Buffer.concat([directory, ...images]));
console.log("Created assets/cat.ico from assets/cat.png");
