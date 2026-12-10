export type LocationLayoutMode =
  "auto" | "single-column" | "two-column" | "grid";

export type LocationPhone = {
  id?: string | null;
  label?: string | null;
  phone?: string | null;
};

export type LocationItem = {
  title?: string | null;
  address?: string | null;
  phone?: string | null;
  additionalPhones?: LocationPhone[] | null;
  email?: string | null;
  workingHours?: string | null;
  mapUrl?: string | null;
};

export type LocationBlockProps = {
  title?: string | null;
  layoutMode?: LocationLayoutMode | null;
  locations?: LocationItem[] | null;
};
