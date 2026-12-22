import entries from "../content/stories.json";
import { storiesSchema } from "./editorial-schema.mjs";

export const stories = storiesSchema.parse(entries)
  .sort((a, b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title));

export const storyDate = new Intl.DateTimeFormat("en-IE", { dateStyle: "long", timeZone: "UTC" });
