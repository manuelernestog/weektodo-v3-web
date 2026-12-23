import type { APIRoute } from "astro";
import sponsors from "../../data/sponsors.json";

export const GET: APIRoute = () => {
  return new Response(JSON.stringify(sponsors), {
    headers: {
      "Content-Type": "application/json",
    },
  });
};
