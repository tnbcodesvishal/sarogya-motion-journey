import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export function usePackageOptions() {
  const q = useQuery({
    queryKey: ["admin", "package-options"],
    queryFn: async () => {
      const { data, error } = await supabase.from("packages").select("id, title").order("title");
      if (error) throw new Error(error.message);
      return data;
    },
  });
  return (q.data ?? []).map((p) => ({ value: p.id, label: p.title }));
}

export function useDestinationOptions() {
  const q = useQuery({
    queryKey: ["admin", "destination-options"],
    queryFn: async () => {
      const { data, error } = await supabase.from("destinations").select("id, name").order("name");
      if (error) throw new Error(error.message);
      return data;
    },
  });
  return (q.data ?? []).map((d) => ({ value: d.id, label: d.name }));
}
