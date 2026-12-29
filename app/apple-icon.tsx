import { ImageResponse } from "next/og";
import { markPath, markViewBox } from "./components/brand-mark";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#ffffff",
        }}
      >
        <svg width="180" height="180" viewBox={markViewBox}>
          <path d={markPath} fill="#14467C" />
        </svg>
      </div>
    ),
    size,
  );
}
