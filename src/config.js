export const PLUGIN_ID = "9router-web";
export const PROVIDER_ID = "9router-web";
export const BASE_URL_ENV = "NINEROUTER_BASE_URL";
export const DEFAULT_SEARCH_MODEL = "openclaw-search";
export const DEFAULT_FETCH_MODEL = "openclaw-fetch";
export const API_KEY_ENV = "NINEROUTER_API_KEY";

export function getPluginConfig(config) {
  return config?.plugins?.entries?.[PLUGIN_ID]?.config ?? {};
}

export function getBaseUrl(config, scope) {
  const pluginConfig = getPluginConfig(config);
  const scoped = scope === "search" ? pluginConfig.webSearch : pluginConfig.webFetch;
  return normalizeBaseUrl(scoped?.baseUrl || pluginConfig.baseUrl || process.env[BASE_URL_ENV]);
}

export function getApiKey(config, scopedConfig, scope) {
  const pluginConfig = getPluginConfig(config);
  const scoped = scope === "search" ? pluginConfig.webSearch : pluginConfig.webFetch;
  return unwrapSecret(
    process.env[API_KEY_ENV] ||
    pluginConfig.apiKey ||
    scoped?.apiKey ||
    scopedConfig?.apiKey
  );
}

export function getModel(config, scope) {
  const pluginConfig = getPluginConfig(config);
  const scoped = scope === "search" ? pluginConfig.webSearch : pluginConfig.webFetch;
  return scoped?.model || (scope === "search" ? DEFAULT_SEARCH_MODEL : DEFAULT_FETCH_MODEL);
}

export function normalizeBaseUrl(value) {
  if (typeof value !== "string" || !value.trim()) {
    throw new Error(`9Router base URL not configured. Set plugins.entries.${PLUGIN_ID}.config.baseUrl or ${BASE_URL_ENV}.`);
  }
  const raw = value.trim().replace(/\/+$/, "");
  const parsed = new URL(raw);
  if (parsed.protocol !== "https:") {
    throw new Error("9Router base URL must use https");
  }
  return raw;
}

export function unwrapSecret(value) {
  if (!value) return "";
  if (typeof value === "string") return value;
  if (typeof value === "object") return value.value || value.plaintext || value.secret || "";
  return "";
}

export function ensurePluginConfig(configTarget) {
  configTarget.plugins ??= {};
  configTarget.plugins.entries ??= {};
  configTarget.plugins.entries[PLUGIN_ID] ??= { enabled: true };
  configTarget.plugins.entries[PLUGIN_ID].config ??= {};
  return configTarget.plugins.entries[PLUGIN_ID].config;
}
