interface PlatformHints {
  platform: string;
  mobile: boolean;
  getHighEntropyValues?: (
    keys: string[],
  ) => Promise<{ architecture?: string; bitness?: string }>;
}

interface DeviceBrowser {
  platform: string;
  userAgent: string;
  maxTouchPoints: number;
  userAgentData?: PlatformHints;
}

type Desktop = { os: "macos" | "linux"; architecture?: "arm64" | "x64" };

export async function detectDesktop(
  browser: DeviceBrowser,
): Promise<Desktop | undefined> {
  const hints = browser.userAgentData;
  const platform = hints?.platform || browser.platform;
  // iPadOS in desktop mode reports MacIntel. ChromeOS and Android may report Linux.
  if (
    hints?.mobile ||
    /Android|iPhone|iPad|iPod|CrOS/i.test(browser.userAgent) ||
    (/Mac/i.test(platform) && browser.maxTouchPoints > 1)
  )
    return;
  const os = /^mac/i.test(platform)
    ? "macos"
    : /^linux/i.test(platform)
      ? "linux"
      : undefined;
  if (!os) return;

  // Legacy user-agent and platform strings can report Intel on ARM hardware.
  let cpu;
  try {
    cpu = await hints?.getHighEntropyValues?.(["architecture", "bitness"]);
  } catch {
    return { os };
  }
  if (cpu?.bitness === "32") return;
  if (!cpu?.architecture || !cpu.bitness) return { os };
  if (cpu.bitness !== "64") return;
  if (cpu.architecture === "arm") return { os, architecture: "arm64" };
  if (cpu.architecture === "x86" && os === "linux")
    return { os, architecture: "x64" };
}
