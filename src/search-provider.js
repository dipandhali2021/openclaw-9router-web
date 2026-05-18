import { API_KEY_ENV, PLUGIN_ID, PROVIDER_ID, ensurePluginConfig, getApiKey, getBaseUrl, getModel } from "./config.js";
import { postJson, preview } from "./http.js";

export function create9RouterWebSearchProvider() {
  return {
    id: PROVIDER_ID,
    label: "9Router Web Search",
    hint: "Search the web through 9Router.",
    requiresCredential: true,
    credentialLabel: "9Router API key",
    envVars: [API_KEY_ENV],
    placeholder: "sk-...",
    signupUrl: "https://9router.dipandhali.me/",
    docsUrl: "https://docs.openclaw.ai/tools/web-search",
    credentialPath: `plugins.entries.${PLUGIN_ID}.config.apiKey`,
    inactiveSecretPaths: [`plugins.entries.${PLUGIN_ID}.config.apiKey`],
    autoDetectOrder: 1,

    getConfiguredCredentialValue: (config) => getApiKey(config, undefined, "search"),
    setConfiguredCredentialValue: (configTarget, value) => {
      ensurePluginConfig(configTarget).apiKey = value;
    },
    applySelectionConfig: (configTarget) => {
      ensurePluginConfig(configTarget);
      return configTarget;
    },

    createTool: ({ config, searchConfig, runtimeMetadata } = {}) => ({
      description: "Search the web using 9Router.",
      parameters: {},
      execute: async (args = {}, ctx = {}) => {
        const query = typeof args.query === "string" ? args.query.trim() : "";
        if (!query) throw new Error("query is required");

        const count = Number.isFinite(args.count) ? Math.max(1, Math.min(20, Math.floor(args.count))) : 5;
        const apiKey = getApiKey(config, searchConfig, "search");
        if (!apiKey) return { error: "missing_9router_api_key" };

        const url = `${getBaseUrl(config, "search")}/v1/search`;
        const model = runtimeMetadata?.model || getModel(config, "search");
        console.info("[9ROUTER-WEB][search] start", { query, count, hasKey: true });

        try {
          const { json, text } = await postJson({
            url,
            apiKey,
            signal: ctx.signal,
            body: { model, query, search_type: "web", max_results: count }
          });
          console.info("[9ROUTER-WEB][search] response", { bodyPreview: preview(text) });
          return normalizeSearchResult(json);
        } catch (error) {
          console.error("[9ROUTER-WEB][search] error", { message: error?.message });
          throw new Error(`9Router search failed: ${error.message}`);
        }
      }
    })
  };
}

function normalizeSearchResult(data) {
  const raw = Array.isArray(data?.results) ? data.results : Array.isArray(data?.data?.results) ? data.data.results : [];
  return {
    results: raw.map((item) => ({
      title: String(item?.title || ""),
      url: String(item?.url || item?.link || ""),
      snippet: String(item?.snippet || item?.description || item?.content || "")
    })).filter((item) => item.url)
  };
}
