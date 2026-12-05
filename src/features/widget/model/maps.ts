// The names FACEIT maps go by on stream
const NAMES: Readonly<Record<string, string>> = {
  de_dust2: "Dust II",
  de_mirage: "Mirage",
  de_inferno: "Inferno",
  de_nuke: "Nuke",
  de_ancient: "Ancient",
  de_anubis: "Anubis",
  de_train: "Train",
  de_vertigo: "Vertigo",
  de_overpass: "Overpass",
  de_cache: "Cache",
  de_cbble: "Cobblestone",
  cs_office: "Office",
  cs_italy: "Italy",
};

// The name of a map key such as de_mirage, or a tidy guess for one not in the list
export const mapName = (key: string): string =>
  NAMES[key] ??
  key
    .replace(/^[a-z]{2}_/u, "")
    .split("_")
    .filter(Boolean)
    .map((word) => `${word.charAt(0).toUpperCase()}${word.slice(1)}`)
    .join(" ");
