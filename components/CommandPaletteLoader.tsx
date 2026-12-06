import { getCommandPaletteData } from "@/lib/data";
import { CommandPalette } from "./CommandPalette";

export async function CommandPaletteLoader() {
  const data = await getCommandPaletteData();
  return <CommandPalette data={data} />;
}
