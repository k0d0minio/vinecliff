import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";

export const dynamic = "force-static";

export async function GET() {
  const svg = await readFile(
    path.join(process.cwd(), "public/brand/vinecliff-logo.svg"),
  );
  const src = `data:image/svg+xml;base64,${svg.toString("base64")}`;
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          background: "#ffffff",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} width={864} height={432} alt="Vine Cliff" />
      </div>
    ),
    { width: 864, height: 432 },
  );
}
