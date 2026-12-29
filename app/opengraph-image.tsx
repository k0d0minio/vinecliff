import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import path from "node:path";

export const alt =
  "Vine Cliff Vineyards — an elegant country estate on the shores of Lake Erie, New York";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  const [photo, logo] = await Promise.all([
    readFile(path.join(process.cwd(), "public/img/aerial-shot.jpg")),
    readFile(path.join(process.cwd(), "public/brand/vinecliff-logo-white.svg")),
  ]);
  const photoSrc = `data:image/jpeg;base64,${photo.toString("base64")}`;
  const logoSrc = `data:image/svg+xml;base64,${logo.toString("base64")}`;

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column" }}>
        <img
          src={photoSrc}
          alt=""
          width={1200}
          height={490}
          style={{ width: 1200, height: 490, objectFit: "cover" }}
        />
        <div
          style={{
            width: 1200,
            height: 140,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "#14467C",
          }}
        >
          <img src={logoSrc} alt="" width={280} height={140} />
        </div>
      </div>
    ),
    size,
  );
}
