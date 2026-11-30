import type { APIRoute } from 'astro';

// This site serves prebuilt media. The Worker has no image transformation endpoint.
export const ALL: APIRoute = () => new Response(null, { status: 404 });
