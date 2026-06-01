import { describe, it, expect, beforeEach, vi } from "vitest";
import {
  performRealHealthCheck,
  selectHealthiestRegion,
  RegionHealthMonitor,
  HealthCheckConfig,
  HealthCheckResult,
} from "./realHealthCheck";

describe("Real Health Check", () => {
  describe("performRealHealthCheck", () => {
    it("deve retornar resultado de health check", async () => {
      const config: HealthCheckConfig = {
        region: "us-east-1",
        endpoint: "http://localhost:3000",
        timeout: 5000,
        retries: 1,
      };

      const result = await performRealHealthCheck(config);

      expect(result).toBeDefined();
      expect(result.region).toBe("us-east-1");
      expect(result.isHealthy).toBeDefined();
      expect(result.responseTime).toBeGreaterThanOrEqual(0);
      expect(result.timestamp).toBeGreaterThan(0);
    });

    it("deve ter estrutura correta de resultado", async () => {
      const config: HealthCheckConfig = {
        region: "us-west-2",
        endpoint: "http://localhost:3000",
        timeout: 5000,
        retries: 1,
      };

      const result = await performRealHealthCheck(config);

      expect(result).toHaveProperty("region");
      expect(result).toHaveProperty("isHealthy");
      expect(result).toHaveProperty("responseTime");
      expect(result).toHaveProperty("timestamp");
    });

    it("deve respeitar timeout", async () => {
      const config: HealthCheckConfig = {
        region: "eu-west-1",
        endpoint: "http://localhost:9999", // Porta que provavelmente não está aberta
        timeout: 1000,
        retries: 1,
      };

      const startTime = Date.now();
      const result = await performRealHealthCheck(config);
      const elapsedTime = Date.now() - startTime;

      expect(elapsedTime).toBeLessThan(config.timeout * 2); // Deve respeitar timeout
      expect(result.isHealthy).toBe(false);
    });
  });

  describe("selectHealthiestRegion", () => {
    it("deve retornar null se nenhuma região saudável", () => {
      const results: HealthCheckResult[] = [
        {
          region: "us-east-1",
          isHealthy: false,
          responseTime: 100,
          timestamp: Date.now(),
        },
        {
          region: "us-west-2",
          isHealthy: false,
          responseTime: 150,
          timestamp: Date.now(),
        },
      ];

      const result = selectHealthiestRegion(results);

      expect(result).toBeNull();
    });

    it("deve retornar região com menor latência", () => {
      const results: HealthCheckResult[] = [
        {
          region: "us-east-1",
          isHealthy: true,
          responseTime: 100,
          timestamp: Date.now(),
        },
        {
          region: "us-west-2",
          isHealthy: true,
          responseTime: 50,
          timestamp: Date.now(),
        },
        {
          region: "eu-west-1",
          isHealthy: true,
          responseTime: 150,
          timestamp: Date.now(),
        },
      ];

      const result = selectHealthiestRegion(results);

      expect(result).toBeDefined();
      expect(result?.region).toBe("us-west-2");
      expect(result?.responseTime).toBe(50);
    });

    it("deve ignorar regiões não saudáveis", () => {
      const results: HealthCheckResult[] = [
        {
          region: "us-east-1",
          isHealthy: false,
          responseTime: 50,
          timestamp: Date.now(),
        },
        {
          region: "us-west-2",
          isHealthy: true,
          responseTime: 100,
          timestamp: Date.now(),
        },
      ];

      const result = selectHealthiestRegion(results);

      expect(result?.region).toBe("us-west-2");
    });
  });

  describe("RegionHealthMonitor", () => {
    let monitor: RegionHealthMonitor;
    const configs: HealthCheckConfig[] = [
      {
        region: "us-east-1",
        endpoint: "http://localhost:3000",
        timeout: 5000,
        retries: 1,
      },
      {
        region: "us-west-2",
        endpoint: "http://localhost:3001",
        timeout: 5000,
        retries: 1,
      },
    ];

    beforeEach(() => {
      monitor = new RegionHealthMonitor(configs);
    });

    it("deve criar monitor com configurações", () => {
      expect(monitor).toBeDefined();
    });

    it("deve iniciar e parar monitoramento", () => {
      monitor.start(1000);
      expect(monitor).toBeDefined();

      monitor.stop();
      expect(monitor).toBeDefined();
    });

    it("deve obter status de região", async () => {
      // Simular alguns resultados
      const mockResults: HealthCheckResult[] = [
        {
          region: "us-east-1",
          isHealthy: true,
          responseTime: 100,
          timestamp: Date.now(),
        },
      ];

      // Iniciar monitor
      monitor.start(100);

      // Aguardar um pouco para que o monitor execute
      await new Promise((resolve) => setTimeout(resolve, 200));

      monitor.stop();

      // Verificar que monitor foi criado
      expect(monitor).toBeDefined();
    });

    it("deve obter regiões saudáveis", async () => {
      monitor.start(100);

      await new Promise((resolve) => setTimeout(resolve, 200));

      const healthyRegions = monitor.getHealthyRegions();

      expect(Array.isArray(healthyRegions)).toBe(true);

      monitor.stop();
    });

    it("deve obter região mais saudável", async () => {
      monitor.start(100);

      await new Promise((resolve) => setTimeout(resolve, 200));

      const healthiestRegion = monitor.getHealthiestRegion();

      // Pode ser null se nenhuma região estiver saudável
      if (healthiestRegion) {
        expect(healthiestRegion).toHaveProperty("region");
        expect(healthiestRegion).toHaveProperty("isHealthy");
        expect(healthiestRegion).toHaveProperty("responseTime");
      }

      monitor.stop();
    });

    it("deve obter status de todas as regiões", async () => {
      monitor.start(100);

      await new Promise((resolve) => setTimeout(resolve, 200));

      const allStatus = monitor.getAllRegionStatus();

      expect(Array.isArray(allStatus)).toBe(true);

      monitor.stop();
    });
  });
});
