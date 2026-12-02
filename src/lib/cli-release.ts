import cliRelease from "../../snapshots/cli-release.json";

const platforms: Record<string, string> = {
  "aarch64-apple-darwin": "macOS Apple Silicon",
  "aarch64-unknown-linux-gnu": "Linux ARM64",
  "x86_64-unknown-linux-gnu": "Linux x64",
};

export const cliGuide = "/help/getting-started/cli/";
export const cliReleasePage = `https://github.com/lapismd/lapis-server/releases/tag/v${cliRelease.version}`;
export const cliArchives = cliRelease.archives.map((archive) => ({
  ...archive,
  platform: platforms[archive.target],
}));
export { cliRelease };
