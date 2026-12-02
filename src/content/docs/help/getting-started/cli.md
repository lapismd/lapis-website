---
title: Lapis CLI
description: Install the lapis command and read notes from an approved Desktop or Server connection.
---

The `lapis` command lists vaults and notes and reads saved Markdown. It connects to a running Lapis Desktop or Server that has granted access to the vault. Use `--json` with list commands when passing results to a script.

## Install the command

The macOS archive targets Apple Silicon and macOS 11 or later. The Linux archives require glibc 2.38 or newer.

1. Open [CLI downloads](/download/#cli) and choose the archive for your system. The release provides builds for Apple Silicon, Linux ARM64 and Linux x64. Run `uname -m` to check your architecture.
2. Download the matching SHA-256 file to the same folder. From that folder, run `shasum -a 256 -c FILE.sha256` on macOS or `sha256sum -c FILE.sha256` on Linux, substituting the name of the checksum file.
3. Extract the verified archive and open a terminal in the extracted folder. Run:

   ```sh
   ./lapis cli install
   lapis --version
   ```

The installer stores the executable at `~/.local/share/lapis/cli/lapis` and links it from `~/.local/bin/lapis`. If your shell cannot find the command, add that directory to your PATH. For Bash or Zsh, you can run `./lapis cli install --setup-path bash` or `./lapis cli install --setup-path zsh` to add the PATH entry, then open a new terminal.

Use `lapis cli status` to check the registration. Use `lapis cli uninstall --remove-path` to remove the installed command and its managed PATH entry.

## Connect to Desktop

Open your vault in a Desktop build that supports local access. In **Settings → General → Advanced**, enable local access and create a credential for the vault and the permissions you want to grant. On macOS and Linux, Desktop remembers the approved connection locally for the CLI.

```sh
lapis --target desktop capabilities
lapis --target desktop vault list --json
```

Use a vault UUID from the list for `VAULT_ID`. Replace `Inbox/Meeting notes.md` with a path relative to that vault.

```sh
lapis --target desktop note list --vault "$VAULT_ID" --limit 25
lapis --target desktop note read --vault "$VAULT_ID" --path "Inbox/Meeting notes.md"
```

If access stops working after Desktop restarts, the vault closes, or the credential expires, open the vault and approve access again. The Desktop build must expose local access in settings before these commands can connect.

## Connect to Lapis Server

In a compatible Server workspace, enable **Content API and MCP** under **Settings → Core plugins**. Create a scoped credential with read access to the vault and save it in a private file outside the vault. On macOS and Linux, the token file must belong to your user and have no group or other permissions. Use the origin shown in settings for `LAPIS_ORIGIN` and set `LAPIS_TOKEN_FILE` to the credential file path.

```sh
lapis --target "$LAPIS_ORIGIN" --token-file "$LAPIS_TOKEN_FILE" capabilities
lapis --target "$LAPIS_ORIGIN" --token-file "$LAPIS_TOKEN_FILE" vault list --json
```

Remote targets require an HTTPS origin such as `https://notes.example.org`. HTTP is accepted for local loopback targets. Server credentials expire within 24 hours and must be recreated after a restart.

For command flags, run `lapis --help` or `lapis note read --help`. See the [release CLI reference](https://github.com/lapismd/lapis-server/blob/b14c17cf32af84c74853a59a7741e88a0234c8c8/crates/lapis-cli/README.md) for credential options, JSON output, Tasks commands, and the MCP stdio bridge.
