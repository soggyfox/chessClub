export function sectionTitle(section: string) {
  if (section.startsWith("under")) return `Under ${section.slice(5)}`;
  return section[0].toUpperCase() + section.slice(1);
}
