---
title: Lapis CLI
description: Install the lapis command, connect to Desktop or Server, and switch between saved contexts.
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

Run `lapis --version` after upgrading. Contexts require CLI 2.12.0 or later. If the installer reports a different Lapis-owned installation source, run `./lapis cli install --replace` to switch to the extracted release.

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

Remote targets require an HTTPS origin such as `https://notes.example.org`. HTTP is accepted for local loopback targets. Create a new credential if the host expires or revokes your current one.

## Save and switch contexts

A context gives a Desktop or Server connection a name. It can also remember the vault you usually use with that connection. Find its UUID with `vault list --json` using one of the connections above.

To create a Desktop context, set `PERSONAL_VAULT_ID` to a vault UUID your Desktop connection can access. To create a Server context, set `WORK_VAULT_ID` to a UUID from that server.

```sh
lapis context set personal --target desktop --vault "$PERSONAL_VAULT_ID"
lapis context set work --target "$LAPIS_ORIGIN" --vault "$WORK_VAULT_ID" \
  --token-file "$LAPIS_TOKEN_FILE"
```

Use `context use` to set the default for future commands. Pass `--context` to choose a different connection for one command.

```sh
lapis context use personal
lapis note list --limit 10
lapis --context work note list --limit 10
```

| Command                     | What it does                                                         |
| --------------------------- | -------------------------------------------------------------------- |
| `lapis context list`        | Lists saved contexts and marks the active one                        |
| `lapis context show [NAME]` | Shows the named context or, if you omit the name, the active one     |
| `lapis context clear`       | Clears the active selection and returns to the Desktop default       |
| `lapis context remove NAME` | Deletes an inactive context. Switch or clear it first if it’s active |

Use `--json` with `context list` or `context show` in scripts. To edit a context, run `context set` with the full definition, including any vault and token-file path you want to keep.

For a command that needs a different vault, pass `--vault` to override the saved vault UUID. An explicit `--target` bypasses the saved host, vault, and credential. Choose either `--target` or `--context` for a command. The active context also applies to MCP startup. The MCP client still supplies a vault UUID in each tool request that requires one.

The CLI stores contexts in `$XDG_CONFIG_HOME/lapis/contexts.json`, or `~/.config/lapis/contexts.json` by default. A Server context remembers the path to the protected token file. The token stays in that file. To rotate it, replace the file’s contents. You can also override the saved credential for one command with `--token-file` or `--token-stdin`.

For command flags, run `lapis --help` or `lapis note read --help`. See the [release CLI reference](https://github.com/lapismd/lapis-server/blob/065c5a4ac90a39ba9c4a95603fc2a5cbb4041ae6/crates/lapis-cli/README.md) for credential options, JSON output, Tasks commands, and the MCP stdio bridge.
