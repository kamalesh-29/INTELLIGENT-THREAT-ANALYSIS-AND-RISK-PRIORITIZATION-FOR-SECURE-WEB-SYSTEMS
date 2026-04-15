/**
 * IP Blocking Service
 * Handles real system IP detection, blocking status checks, and unblocking
 */

const API_BASE = "http://localhost:5000";

export const ipBlockingService = {
  /**
   * Check if the user's real system IP is blocked
   * @returns {Promise<{ip: string, blocked: boolean, is_localhost: boolean, message: string}>}
   */
  async checkIPStatus() {
    try {
      const response = await fetch(`${API_BASE}/check-ip-status`, {
        method: "GET",
        headers: { "Content-Type": "application/json" },
      });

      if (!response.ok) {
        throw new Error(`Failed to check IP status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error("Error checking IP status:", error);
      throw error;
    }
  },

  /**
   * Get list of all blocked IPs
   * @returns {Promise<Array>}
   */
  async getBlockedIPs() {
    try {
      const response = await fetch(`${API_BASE}/blocked`, {
        method: "GET",
        headers: { "Content-Type": "application/json" },
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch blocked IPs: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error("Error fetching blocked IPs:", error);
      return [];
    }
  },

  /**
   * Unblock an IP (Admin only)
   * @param {string} ip - IP address to unblock
   * @returns {Promise<{success: boolean, ip: string}>}
   */
  async unblockIP(ip) {
    try {
      const response = await fetch(`${API_BASE}/unblock_ip`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ip }),
      });

      if (!response.ok) {
        throw new Error(`Failed to unblock IP: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error("Error unblocking IP:", error);
      throw error;
    }
  },

  /**
   * Get real client IP
   * @returns {Promise<string>}
   */
  async getClientIP() {
    try {
      const status = await this.checkIPStatus();
      return status.ip || "unknown";
    } catch (error) {
      console.error("Error getting client IP:", error);
      return "unknown";
    }
  },

  /**
   * Check server configuration
   * @returns {Promise<object>}
   */
  async getServerConfig() {
    try {
      const response = await fetch(`${API_BASE}/api/config`, {
        method: "GET",
        headers: { "Content-Type": "application/json" },
      });

      if (!response.ok) {
        throw new Error(`Failed to get server config: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error("Error getting server config:", error);
      return null;
    }
  },
};
