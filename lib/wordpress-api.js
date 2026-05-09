const axios = require("axios");

class WordPressApi {
  constructor(config, logger) {
    this.apiUrl = String(config.wordpress_api_url || "").replace(/\/$/, "");
    this.timeout = config.featured_image_timeout || 5000;
    this.apiKey = process.env.WORDPRESS_API_KEY;
    this.logger = logger;
    this.imageCache = new Map();
  }

  async getImageUrl(mediaId) {
    if (!mediaId) {
      return null;
    }

    if (this.imageCache.has(mediaId)) {
      return this.imageCache.get(mediaId);
    }

    const url = `${this.apiUrl}/media/${mediaId}`;

    try {
      const response = await this.fetchWithRetry(url);
      const imageUrl = response.data && response.data.source_url ? response.data.source_url : null;
      this.imageCache.set(mediaId, imageUrl);
      return imageUrl;
    } catch (error) {
      this.logger.warn(`Failed to fetch featured image ${mediaId}: ${error.message}`);
      this.imageCache.set(mediaId, null);
      return null;
    }
  }

  async fetchWithRetry(url, maxRetries = 3) {
    let lastError;

    for (let attempt = 1; attempt <= maxRetries; attempt += 1) {
      try {
        return await axios.get(url, {
          timeout: this.timeout,
          headers: this.apiKey ? { Authorization: `Bearer ${this.apiKey}` } : undefined
        });
      } catch (error) {
        lastError = error;
        if (attempt < maxRetries) {
          await delay(1000 * attempt);
        }
      }
    }

    throw lastError;
  }
}

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

module.exports = WordPressApi;
