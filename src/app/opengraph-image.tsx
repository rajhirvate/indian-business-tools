import { ImageResponse } from "next/og";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "PaySlip Desk — free salary slip maker for India";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          background: "#0b3a82",
          color: "white",
          padding: "72px",
        }}
      >
        <div style={{ fontSize: 72, fontWeight: 700 }}>PaySlip Desk</div>
        <div style={{ fontSize: 36, marginTop: 24 }}>Free salary slip maker for India</div>
        <div style={{ fontSize: 26, marginTop: 16 }}>PDF, Word and Excel. No signup.</div>
      </div>
    ),
    size,
  );
}
