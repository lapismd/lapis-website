import release from "../../snapshots/desktop-release.json";

function reviewedAsset(suffix: string) {
  const asset = release.assets.find(({ name }) => name.endsWith(suffix));
  if (!asset) throw new Error("Missing reviewed Desktop asset: " + suffix);
  return asset;
}

export { release };
export const desktopArchives = {
  mac: reviewedAsset("-macos-arm64.zip"),
  linuxArm: reviewedAsset("-linux-arm64.tar.gz"),
  linuxX64: reviewedAsset("-linux-x64.tar.gz"),
};
export const checksums = reviewedAsset("SHA256SUMS");
