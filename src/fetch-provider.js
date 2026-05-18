import { API_KEY_ENV, PLUGIN_ID, PROVIDER_ID, ensurePluginConfig, getApiKey, getBaseUrl, getModel } from "./config.js";
import { postJson, preview } from "./http.js";

export function create9RouterWebFetchProvider() {
  return {
    id: PROVIDER_ID,
    label: "9Router Web Fetch",
    hint: "Fetch and extract readable web content through 9Router.",
    requiresCredential: true,
    credentialLabel: "9Router API key",
    envVars: [API_KEY_ENV],
    placeholder: "sk-...",
    signupUrl: "https://9router.dipandhali.me/",
    docsUrl: "https://docs.openclaw.ai/tools/web-fetch",
    credentialPath: `plugins.entries.${PLUGIN_ID}.config.apiKey`,
    inactiveSecretPaths: [`plugins.entries.${PLUGIN_ID}.config.apiKey`],
    autoDetectOrder: 1,

    getCredentialValue: (fetchConfig) => getApiKey(undefined, fetchConfig, "fetch"),
    setCredentialValue: (fetchConfigTarget, value) => {
      fetchConfigTarget.apiKey = value;
    },
    getConfiguredCredentialValue: (config) => getApiKey(config, undefined, "fetch"),
    setConfiguredCredentialValue: (configTarget, value) => {
      ensurePluginConfig(configTarget).apiKey = value;
    },
    applySelectionConfig: (configTarget) => {
      ensurePluginConfig(configTarget);
      return configTarget;
    },

    createTool: ({ config, fetchConfig, runtimeMetadata } = {}) => ({
      description: "Fetch and extract readable content from a URL using 9Router.",
      parameters: {},
      execute: async (args = {}, ctx = {}) => {
        const urlToFetch = typeof args.url === "string" ? args.url.trim() : "";
        validateHttpUrl(urlToFetch);

        const extractMode = args.extractMode === "text" ? "text" : "markdown";
        const maxChars = Number.isFinite(args.maxChars) ? Math.max(1, Math.floor(args.maxChars)) : 50000;
        const apiKey = getApiKey(config, fetchConfig, "fetch");
        if (!apiKey) return { error: "missing_9router_api_key" };

        const url = `${getBaseUrl(config, "fetch")}/v1/web/fetch`;
        const model = runtimeMetadata?.model || getModel(config, "fetch");
        console.info("[9ROUTER-WEB][fetch] start", { url: urlToFetch, extractMode, maxChars, hasKey: true });

        try {
          const { response, json, text } = await postJson({
            url,
            apiKey,
            signal: ctx.signal,
            body: {
              model,
              url: urlToFetch,
              extract_mode: extractMode,
              max_chars: maxChars
            }
          });
          console.info("[9ROUTER-WEB][fetch] response", { bodyPreview: preview(text) });
          return normalizeFetchResult({ json, text, response, url: urlToFetch });
        } catch (error) {
          console.error("[9ROUTER-WEB][fetch] error", { message: error?.message });
          throw new Error(`9Router fetch failed: ${error.message}`);
        }
      }
    })
  };
}

function validateHttpUrl(value) {
  let parsed;
  try {
    parsed = new URL(value);
  } catch {
    throw new Error("url must be a valid http(s) URL");
  }
  if (!["http:", "https:"].includes(parsed.protocol)) {
    throw new Error("url must use http or https");
  }
}

function normalizeFetchResult({ json, text, response, url }) {
  const content = json?.content?.text ?? json?.data?.content?.text ?? json?.content ?? json?.markdown ?? json?.text ?? json?.result ?? text;
  return {
    text: typeof content === "string" ? content : JSON.stringify(content ?? ""),
    status: response.status,
    contentType: response.headers.get("content-type") || "application/json",
    finalUrl: json?.finalUrl || json?.url || url,
    fetchedAt: new Date().toISOString()
  };
}
