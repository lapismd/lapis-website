export const discordUrl =
  "https://discord.com/channels/1511718088381562940/1511719335909916807";
export const forumUrl = "https://forum.lapis.md/";
export const pluginRegistryUrl = "https://registry.lapis.md/";

export function isSiteNavActive(href: string, pathname: string): boolean {
  const path = pathname.endsWith("/") ? pathname : `${pathname}/`;

  if (href === "/help/") {
    return path.startsWith("/help/");
  }

  if (href === "/developers/") {
    return path.startsWith("/developers/");
  }

  return path === href || path.startsWith(href);
}
