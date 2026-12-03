---
title: Docker deployment
description: Run Lapis Server with Docker Compose, keep its data, and serve it over HTTPS.
---

Lapis Server hosts the web workspace and its vaults. The [official container image](/download/#docker) supports Linux AMD64 and ARM64. Use Docker with the Compose plugin and choose a release tag from the [container registry](https://github.com/orgs/lapismd/packages/container/package/lapis-server).

## Set up the files

Create a deployment directory and put the following files in it.

- `config.json` starts with `{"vaults":[]}`. After signing in, create your first managed vault in the web workspace.
- `bootstrap-password` contains the initial owner password on one line. Keep it out of source control and make it readable by the container’s Lapis user (UID and GID 1993). On Linux, you can set file ownership to your host user and group 1993, then set permissions to `0640`. Keep a copy of the password in your password manager.
- `compose.yaml` defines the server, secret mount, and persistent volumes. The example uses loopback HTTP for a first run on the Docker host. Replace the image tag with the release you intend to run.

```yaml
services:
  lapis-server:
    image: ghcr.io/lapismd/lapis-server:v2.12.2
    ports:
      - "127.0.0.1:8787:8787"
    environment:
      LAPIS_SERVER_ORIGIN: "http://127.0.0.1:8787"
      LAPIS_SERVER_INSECURE_COOKIE: "1"
      LAPIS_SERVER_BOOTSTRAP_USERNAME: owner
      LAPIS_SERVER_BOOTSTRAP_PASSWORD_FILE: /run/secrets/lapis_bootstrap_password
    secrets:
      - lapis_bootstrap_password
    volumes:
      - lapis_data:/data
      - lapis_homebrew:/home/linuxbrew/.linuxbrew
      - ./config.json:/run/lapis/config.json:ro
    read_only: true
    tmpfs:
      - /tmp:rw,noexec,nosuid,size=256m
    stop_grace_period: 30s
    restart: unless-stopped

secrets:
  lapis_bootstrap_password:
    file: ./bootstrap-password

volumes:
  lapis_data:
  lapis_homebrew:
```

## Start and sign in

```sh
docker compose config --quiet
docker compose pull
docker compose up -d --wait
curl --fail --silent http://127.0.0.1:8787/readyz
```

Open <http://127.0.0.1:8787/> on the Docker host and sign in as `owner`. The bootstrap credentials apply when the profile has no owner yet. Editing the password file later leaves the existing account password in place.

If the server fails to start, run `docker compose logs lapis-server`. Check for an unreadable password file, invalid JSON, or a host port already in use.

## Put it behind HTTPS

Keep the example’s loopback binding when the reverse proxy runs directly on the Docker host. Configure the proxy to terminate TLS and forward requests to `http://127.0.0.1:8787`. Set `LAPIS_SERVER_ORIGIN` to the exact browser-facing origin, such as `https://notes.example.com`, and remove `LAPIS_SERVER_INSECURE_COOKIE` so the session cookie is secure. Apply the configuration with `docker compose up -d --wait`. If you change the host port for a local HTTP deployment, update the port in `LAPIS_SERVER_ORIGIN` too.

If the proxy runs in another container, put it on a shared Docker network and direct it to port `8787` on the Lapis service. Remove the Lapis service’s `ports` mapping if only the proxy needs access, and publish the proxy’s HTTPS port.

## Keep data and update the server

The `lapis_data` volume stores the server profile and managed vault data. Back it up along with your deployment configuration and any separately mounted vaults. The `lapis_homebrew` volume retains installed tools across updates. Use `docker compose down` to stop the deployment and keep the volumes.

To update, back up the data, change the image tag, then run `docker compose pull` and `docker compose up -d --wait`. Check readiness and sign in before resuming use.

Optional agent targets and provider credentials are configured separately. Mount your agent configuration read-only and set `LAPIS_SERVER_AGENTS_CONFIG` to its path inside the container. See [Lapis Server’s deployment and agent tooling documentation](https://github.com/lapismd/lapis-server/blob/c38457cfc94e0a349a80db682331814acffc26ae/README.md#agent-tooling) for the supported setup.

See the [CLI guide](/help/getting-started/cli/) to connect a CLI context to your Server.
