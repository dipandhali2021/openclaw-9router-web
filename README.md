# 9Router Web for OpenClaw

OpenClaw plugin registering both `web_search` and `web_fetch` providers backed by 9Router.

## Providers

- Plugin ID: `9router-web`
- Web search provider: `9router-web`
- Web fetch provider: `9router-web`

## Secure configuration

Recommended: keep the API key outside config.

```bash
export NINEROUTER_API_KEY="sk-..."
```

```json
{
  "tools": {
    "web": {
      "search": { "enabled": true, "provider": "9router-web" },
      "fetch": { "enabled": true, "provider": "9router-web" }
    }
  },
  "plugins": {
    "load": { "paths": ["/path/to/openclaw-9router-web"] },
    "entries": {
      "9router-web": {
        "enabled": true,
        "config": {}
      }
    }
  }
}
```

If env vars are not available, use a single shared key:

```json
"9router-web": {
  "enabled": true,
  "config": {
    "apiKey": "sk-..."
  }
}
```

Optional scoped overrides:

```json
"9router-web": {
  "enabled": true,
  "config": {
    "apiKey": "sk-...",
    "baseUrl": "https://9router.dipandhali.me",
    "webSearch": { "model": "openclaw-search" },
    "webFetch": { "model": "openclaw-fetch" }
  }
}
```

## Notes

- No API keys are hardcoded in this plugin.
- Only `http` and `https` URLs are accepted by fetch.
- Missing credentials return structured `missing_9router_api_key` availability errors.
- On older OpenClaw versions, custom web-fetch providers may require the OpenClaw runtime provider-resolution fix so config-origin fetch providers are not filtered out before execution.
