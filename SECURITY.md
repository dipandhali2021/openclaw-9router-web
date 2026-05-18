# Security

## Credentials

Do not commit API keys. Prefer:

```bash
export NINEROUTER_API_KEY="sk-..."
export NINEROUTER_BASE_URL="https://your-9router-host.example"
```

The plugin also supports `plugins.entries.9router-web.config.apiKey` for local installs, but environment variables or OpenClaw secret references are preferred.

## Network behavior

This plugin sends requests only to the configured 9Router base URL. No base URL is hardcoded. Set `NINEROUTER_BASE_URL` or `plugins.entries.9router-web.config.baseUrl`. The base URL must use HTTPS.

`web_fetch` accepts only `http://` and `https://` target URLs. OpenClaw still wraps returned web content as untrusted external content.

## Reporting issues

Open a GitHub issue with reproduction steps. Do not include API keys, auth headers, private URLs, or sensitive response bodies.
