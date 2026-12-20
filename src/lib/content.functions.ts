import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { loadPackageDetail, loadSiteContent } from "./content.server";

export const getSiteContent = createServerFn({ method: "GET" }).handler(async () => loadSiteContent());

export const getPackageDetail = createServerFn({ method: "GET" })
  .inputValidator((d) => z.object({ slug: z.string().min(1).max(120) }).parse(d))
  .handler(async ({ data }) => loadPackageDetail(data.slug));
