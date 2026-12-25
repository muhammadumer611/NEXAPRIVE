import { EntityForm } from "@/components/admin/forms";
import { settingKeys } from "@/lib/schemas";
import { requireOwner } from "@/server/auth";
import { db } from "@/server/db";
import { saveSettings } from "../../actions";
export default async function Settings() {
  await requireOwner();
  const values = Object.fromEntries((await db.siteSetting.findMany()).map((s) => [s.key, s.value]));
  const hint: Record<string, string> = { aboutBody: "Leave an empty line between paragraphs", lookingFor: "Shown on the About page. Leave empty to hide it.", kaggleUrl: "Leave empty to hide the Kaggle link" };
  return <><h1>Site text</h1><EntityForm action={saveSettings} fields={Object.entries(settingKeys).map(([name, label]) => ({ name, label, hint: hint[name], value: values[name], kind: name === "kaggleUrl" ? "url" : "area" }))} /></>;
}
