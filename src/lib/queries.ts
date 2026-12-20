import { queryOptions } from "@tanstack/react-query";
import { getPackageDetail, getSiteContent } from "./content.functions";

export const siteQuery = queryOptions({
  queryKey: ["site"],
  queryFn: () => getSiteContent(),
  staleTime: 60_000,
});

export const packageQuery = (slug: string) =>
  queryOptions({
    queryKey: ["package", slug],
    queryFn: () => getPackageDetail({ data: { slug } }),
    staleTime: 60_000,
  });

export type SiteContent = Awaited<ReturnType<typeof getSiteContent>>;
export type PackageRow = SiteContent["packages"][number];
export type DestinationRow = SiteContent["destinations"][number];
export type SettingsRow = SiteContent["settings"];
