/**
 * Base44 Client Removed Safely
 * Replaced with local backend adapter
 */

const BASE_URL = "http://localhost:5000";

export const base44 = {
  createClient: () => {
    return {
      /**
       * @param {{url: string, method?: string, data?: any}} options
       */
      request: async ({ url, method = "GET", data }) => {
        try {
          const response = await fetch(`${BASE_URL}${url}`, {
            method,
            headers: {
              "Content-Type": "application/json",
            },
            body: data ? JSON.stringify(data) : undefined,
          });

          if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
          }

          return await response.json();
        } catch (err) {
          console.error("Backend request failed:", err);
          return {
            success: false,
            error: err.message || "Backend request failed",
          };
        }
      },
    };
  },
};