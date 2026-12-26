import type { APIRoute } from "astro";
import { dataFiles, dataNames } from "../../lib/build.ts";

/** The name holds a hash of the content, so an old cached file never meets a new page. */
export const getStaticPaths = () =>
  (["reach", "texts"] as const).map((kind) => ({ params: { file: dataNames[kind] }, props: { kind } }));

export const GET: APIRoute = ({ props }) =>
  new Response(dataFiles[props.kind as "reach" | "texts"], { headers: { "Content-Type": "application/json; charset=utf-8" } });
