---
title: Desktop preview & installation
description: Start with the current Tauri Desktop preview.
---

Lapis Notes Desktop is a **Tauri preview**, with local filesystem vaults and a native launcher. Preview **2026.31.6-rc.5** is available from the [Desktop release page](https://github.com/lapismd/lapis-desktop/releases/tag/desktop-v2026.31.6-rc.5).

## Download the preview

### macOS

The preview runs on **Apple Silicon with macOS 15 or later**. Open **About This Mac** in the Apple menu to check the chip and macOS version.

[Download the Apple Silicon ZIP](https://github.com/lapismd/lapis-desktop/releases/download/desktop-v2026.31.6-rc.5/Lapis-Notes-Preview-2026.31.6-rc.5-macos-arm64.zip)

The archive is ad-hoc signed and unnotarized. This is a build-only macOS preview. See the [release limitations](https://github.com/lapismd/lapis-desktop/releases/download/desktop-v2026.31.6-rc.5/LIMITATIONS.md) for details.

### Linux

Choose the archive for your processor. Run `uname -m` if you need to check your architecture.

| Processor | Download                                                                                                                                                        |
| --------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `x86_64`  | [Linux x64 archive](https://github.com/lapismd/lapis-desktop/releases/download/desktop-v2026.31.6-rc.5/Lapis-Notes-Preview-2026.31.6-rc.5-linux-x64.tar.gz)     |
| `aarch64` | [Linux ARM64 archive](https://github.com/lapismd/lapis-desktop/releases/download/desktop-v2026.31.6-rc.5/Lapis-Notes-Preview-2026.31.6-rc.5-linux-arm64.tar.gz) |

The preview requires Ubuntu 24.04 (glibc 2.39), WebKitGTK 4.1, GTK 3 and Ayatana AppIndicator. Release checks cover installation, resource integrity, opening a native window and quitting on Ubuntu 24.04.

Verify your archive against the [published SHA-256 checksums](https://github.com/lapismd/lapis-desktop/releases/download/desktop-v2026.31.6-rc.5/SHA256SUMS).

## Build from source

Follow the build prerequisites and commands in the [Desktop repository](https://github.com/lapismd/lapis-desktop#readme). Building successfully does not establish native behavior or support on another platform.

## Command line

Install the standalone `lapis` command to read notes and list vaults from a
terminal through an approved Desktop or Server connection. See the
[CLI downloads](/download/#cli) and the [CLI guide](/help/getting-started/cli/).

## Web app

The separate [web app](https://app.lapis.md) uses browser-managed vault storage and has different host capabilities. A running web deployment may lag the Desktop preview; check its version before relying on a feature. Native terminals, desktop services, and filesystem behavior are host-specific.

## First steps

1. [Create or open a vault](/help/getting-started/create-a-vault/).
2. [Create a note](/help/getting-started/first-note/).
3. Review [plugin availability](/help/plugins/core-plugins-overview/) for your build.
