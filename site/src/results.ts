export const tournamentReports: ReadonlyMap<number, string> = new Map([
  [2023, "https://www.icu.ie/articles/1017"],
  [2018, "https://www.icu.ie/articles/770"],
  [2017, "https://www.icu.ie/articles/690"],
  [2016, "https://www.icu.ie/articles/585"],
  [2006, "https://www.icu.ie/articles/92"],
]);

export function sectionTitle(section: string) {
  if (section.startsWith("under")) return `Under ${section.slice(5)}`;
  return section[0].toUpperCase() + section.slice(1);
}
