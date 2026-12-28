import { createFileRoute } from "@tanstack/react-router";
import { currentOwner } from "@/lib/demo/session.server";
import { getStore } from "@/lib/demo/store.server";

/*
 * Serves an uploaded demo photo to the visitor who uploaded it. The owner comes from the session
 * cookie, so another visitor asking for the same address gets the same 404 as for a made-up one.
 */
export const Route = createFileRoute("/demo/photo/$id")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const owner = currentOwner();
        const known = owner && /^[0-9a-f-]{36}$/.test(params.id);
        const photo = known
          ? await getStore()
              .getPhoto(owner, params.id)
              .catch(() => null)
          : null;
        if (!photo) return new Response("Not found", { status: 404 });
        return new Response(new Uint8Array(Buffer.from(photo.base64, "base64")), {
          headers: {
            "Content-Type": photo.type,
            "Content-Disposition": "inline",
            "Cache-Control": "private, no-store",
            "X-Robots-Tag": "noindex",
          },
        });
      },
    },
  },
});
