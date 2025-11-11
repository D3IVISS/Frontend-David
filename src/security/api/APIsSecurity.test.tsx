import "@testing-library/jest-dom";

global.fetch = jest.fn();

describe("🌐 Seguridad de APIs y Comunicación", () => {
  beforeEach(() => {
    (global.fetch as jest.Mock).mockClear();
  });

  test("debe usar HTTPS en producción", () => {
    const validateSecureUrl = (url: string, env: string) => {
      if (env === "production" && !url.startsWith("https://")) {
        throw new Error("Production must use HTTPS");
      }
      return true;
    };

    expect(() => {
      validateSecureUrl("http://api.example.com", "production");
    }).toThrow("Production must use HTTPS");

    expect(() => {
      validateSecureUrl("https://api.example.com", "production");
    }).not.toThrow();

    expect(() => {
      validateSecureUrl("http://localhost:3000", "development");
    }).not.toThrow();
  });

  test("debe incluir headers de seguridad en peticiones", async () => {
    const secureHeaders = {
      "Content-Type": "application/json",
      "X-Requested-With": "XMLHttpRequest",
      "X-Content-Type-Options": "nosniff",
    };

    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({ success: true }),
    });

    await fetch("https://api.example.com/data", {
      method: "GET",
      headers: secureHeaders,
    });

    const call = (global.fetch as jest.Mock).mock.calls[0];
    const headers = call[1].headers;

    expect(headers["Content-Type"]).toBe("application/json");
    expect(headers["X-Requested-With"]).toBe("XMLHttpRequest");
  });

  test("debe validar configuración CORS", () => {
    const validateCors = (origin: string, allowCredentials: boolean) => {
      if (origin === "*" && allowCredentials) {
        return {
          valid: false,
          error: "Cannot use wildcard with credentials",
        };
      }
      return { valid: true };
    };

    expect(validateCors("*", true).valid).toBe(false);
    expect(validateCors("*", false).valid).toBe(true);
    expect(validateCors("https://myapp.com", true).valid).toBe(true);
  });

  test("debe implementar timeout en peticiones", async () => {
    const fetchWithTimeout = async (
      url: string,
      options: RequestInit,
      timeout: number
    ) => {
      const controller = new AbortController();
      const id = setTimeout(() => controller.abort(), timeout);

      try {
        const response = await fetch(url, {
          ...options,
          signal: controller.signal,
        });
        clearTimeout(id);
        return response;
      } catch (error) {
        clearTimeout(id);
        throw error;
      }
    };

    // Simular timeout
    (global.fetch as jest.Mock).mockImplementationOnce(
      () =>
        new Promise((_, reject) =>
          setTimeout(() => reject(new Error("Timeout")), 100)
        )
    );

    await expect(
      fetchWithTimeout("https://api.example.com", {}, 50)
    ).rejects.toThrow();
  });

  test("debe sanitizar respuestas de API", () => {
    const apiResponse = {
      name: "<script>alert(1)</script>",
      email: "test@example.com",
      bio: "<img src=x onerror=alert(1)>",
    };

    const sanitizeResponse = (data: any) => {
      const sanitize = (str: string) => {
        return str
          .replace(/</g, "&lt;")
          .replace(/>/g, "&gt;")
          .replace(/"/g, "&quot;")
          .replace(/'/g, "&#x27;");
      };

      const sanitized: any = {};
      Object.keys(data).forEach((key) => {
        if (typeof data[key] === "string") {
          sanitized[key] = sanitize(data[key]);
        } else {
          sanitized[key] = data[key];
        }
      });
      return sanitized;
    };

    const clean = sanitizeResponse(apiResponse);

    expect(clean.name).not.toContain("<script>");
    expect(clean.bio).not.toContain("<img");
    expect(clean.name).toContain("&lt;");
  });

  test("debe validar estructura de respuesta", () => {
    const expectedSchema = {
      id: "number",
      name: "string",
      email: "string",
      active: "boolean",
    };

    const validateSchema = (data: any, schema: any) => {
      const errors: string[] = [];

      Object.keys(schema).forEach((key) => {
        if (!(key in data)) {
          errors.push(`Missing field: ${key}`);
        } else if (typeof data[key] !== schema[key]) {
          errors.push(`Invalid type for ${key}`);
        }
      });

      return { valid: errors.length === 0, errors };
    };

    const validData = {
      id: 1,
      name: "Test",
      email: "test@example.com",
      active: true,
    };

    const invalidData = {
      id: "1", // Wrong type
      name: "Test",
      email: "test@example.com",
      // Missing 'active'
    };

    expect(validateSchema(validData, expectedSchema).valid).toBe(true);
    expect(validateSchema(invalidData, expectedSchema).valid).toBe(false);
  });

  test("debe remover datos sensibles de logs", () => {
    const apiLog = {
      endpoint: "/api/users",
      method: "POST",
      data: {
        username: "admin",
        password: "secret123",
        email: "admin@example.com",
        creditCard: "4532-1234-5678-9010",
      },
    };

    const redactSensitiveData = (log: any) => {
      const sensitive = ["password", "creditcard", "ssn", "token", "secret"];
      const redacted = JSON.parse(JSON.stringify(log));

      const redact = (obj: any) => {
        Object.keys(obj).forEach((key) => {
          if (sensitive.some((s) => key.toLowerCase().includes(s))) {
            obj[key] = "[REDACTED]";
          } else if (typeof obj[key] === "object" && obj[key] !== null) {
            redact(obj[key]);
          }
        });
      };

      redact(redacted);
      return redacted;
    };

    const safe = redactSensitiveData(apiLog);

    expect(safe.data.password).toBe("[REDACTED]");
    expect(safe.data.creditCard).toBe("[REDACTED]");
    expect(safe.data.username).toBe("admin");
  });

  test("debe implementar rate limiting", () => {
    const rateLimiter = {
      requests: [] as number[],
      maxRequests: 10,
      windowMs: 60000,
    };

    const canMakeRequest = () => {
      const now = Date.now();
      rateLimiter.requests = rateLimiter.requests.filter(
        (time) => now - time < rateLimiter.windowMs
      );

      if (rateLimiter.requests.length >= rateLimiter.maxRequests) {
        return false;
      }

      rateLimiter.requests.push(now);
      return true;
    };

    // Hacer 10 peticiones (OK)
    for (let i = 0; i < 10; i++) {
      expect(canMakeRequest()).toBe(true);
    }

    // La 11ª debe fallar
    expect(canMakeRequest()).toBe(false);
  });

  test("debe detectar patrones anómalos", () => {
    const requests = [
      { endpoint: "/api/users", time: 100 },
      { endpoint: "/api/users", time: 150 },
      { endpoint: "/api/users", time: 200 },
      { endpoint: "/api/users", time: 250 },
      { endpoint: "/api/users", time: 300 },
    ];

    const detectAnomaly = (reqs: typeof requests) => {
      const grouped = new Map<string, number>();

      reqs.forEach((req) => {
        grouped.set(req.endpoint, (grouped.get(req.endpoint) || 0) + 1);
      });

      return Array.from(grouped.entries()).some(([_, count]) => count > 3);
    };

    expect(detectAnomaly(requests)).toBe(true);
  });

  test("debe validar origen de redirecciones", () => {
    const allowedDomains = ["myapp.com", "api.myapp.com"];

    const isRedirectSafe = (url: string) => {
      try {
        const parsed = new URL(url);
        return allowedDomains.some(
          (domain) =>
            parsed.hostname === domain || parsed.hostname.endsWith(`.${domain}`)
        );
      } catch {
        return false;
      }
    };

    expect(isRedirectSafe("https://myapp.com/dashboard")).toBe(true);
    expect(isRedirectSafe("https://evil.com")).toBe(false);
    expect(isRedirectSafe("javascript:alert(1)")).toBe(false);
  });
});

/**
 * 📋 RESUMEN
 * ✅ 10 pruebas de seguridad de APIs
 *
 * 🔒 MEJORES PRÁCTICAS:
 * - Usar HTTPS en producción
 * - Validar certificados SSL
 * - Implementar rate limiting
 * - Sanitizar respuestas
 * - Remover datos sensibles de logs
 * - Validar CORS correctamente
 * - Implementar timeouts
 * - Detectar anomalías
 */
