import { ImageResponse } from "next/og";

export const dynamic = "force-static";

/** Default social preview image, generated once at build time. */
export function GET() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "flex-end",
          padding: 80,
          background: "#E4E4E4",
          color: "#191919",
        }}
      >
        <div style={{ fontSize: 100, letterSpacing: "-0.03em" }}>Nivrutti Dandekar</div>
        <div style={{ fontSize: 42, marginTop: 20, color: "#4746E5" }}>
          UI/UX Designer &amp; Product Designer
        </div>
      </div>
    ),
    { width: 1200, height: 630 },
  );
}
