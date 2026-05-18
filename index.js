import { definePluginEntry } from "openclaw/plugin-sdk/plugin-entry";
import { create9RouterWebSearchProvider } from "./src/search-provider.js";
import { create9RouterWebFetchProvider } from "./src/fetch-provider.js";

export default definePluginEntry({
  id: "9router-web",
  name: "9Router Web",
  description: "Registers 9Router providers for OpenClaw web_search and web_fetch.",
  register(api) {
    api.registerWebSearchProvider(create9RouterWebSearchProvider());
    api.logger.info("9Router Web search provider registered");

    api.registerWebFetchProvider(create9RouterWebFetchProvider());
    api.logger.info("9Router Web fetch provider registered");
  }
});
