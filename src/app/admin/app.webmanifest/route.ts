/**
 * Makes a home screen shortcut of the admin portal open the portal. The
 * website's own manifest (app/manifest.ts) opens the home page. Browsers ask
 * for this without cookies, so it is public, and says nothing private.
 */
export const dynamic = "force-static";

export function GET() {
  return Response.json(
    {
      id: "/admin",
      name: "SRN Admin",
      short_name: "SRN Admin",
      start_url: "/admin",
      scope: "/admin",
      display: "standalone",
      background_color: "#ffffff",
      theme_color: "#ffffff",
      icons: [
        { src: "/brand/icon-192.png", sizes: "192x192", type: "image/png" },
        { src: "/brand/icon-512.png", sizes: "512x512", type: "image/png" },
      ],
    },
    { headers: { "Content-Type": "application/manifest+json" } },
  );
}
