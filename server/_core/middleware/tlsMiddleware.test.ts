import { describe, it, expect, beforeEach, vi } from "vitest";
import { validateTLSConfiguration } from "./tlsMiddleware";

describe("TLS Middleware", () => {
  describe("validateTLSConfiguration", () => {
    it("deve retornar configuração TLS válida", () => {
      const config = validateTLSConfiguration();

      expect(config).toBeDefined();
      expect(config.isValid).toBe(true);
      expect(config.tlsVersion).toMatch(/TLSv1\.[23]/);
      expect(config.cipherSuite).toBeDefined();
      expect(config.certificateValid).toBe(true);
    });

    it("deve usar TLSv1.3 em produção", () => {
      const originalEnv = process.env.NODE_ENV;
      process.env.NODE_ENV = "production";

      const config = validateTLSConfiguration();

      expect(config.tlsVersion).toBe("TLSv1.3");

      process.env.NODE_ENV = originalEnv;
    });

    it("deve usar TLSv1.2 em desenvolvimento", () => {
      const originalEnv = process.env.NODE_ENV;
      process.env.NODE_ENV = "development";

      const config = validateTLSConfiguration();

      expect(config.tlsVersion).toBe("TLSv1.2");

      process.env.NODE_ENV = originalEnv;
    });

    it("deve usar cipher suite seguro", () => {
      const config = validateTLSConfiguration();

      expect(config.cipherSuite).toContain("AES256-GCM");
      expect(config.cipherSuite).toContain("ECDHE");
    });

    it("deve ter certificado válido", () => {
      const config = validateTLSConfiguration();

      expect(config.certificateValid).toBe(true);
    });
  });
});
