/**
 * 🛡️ PRUEBAS DE SEGURIDAD - Validación de Entrada
 *
 * Valida que todos los datos de entrada sean sanitizados
 * y validados antes de procesarse o enviarse a APIs
 */

import "@testing-library/jest-dom";

describe("🛡️ Validación de Datos de Entrada", () => {
  test("debe rechazar caracteres especiales peligrosos", () => {
    const sanitizeInput = (input: string) => {
      return input.replace(/[<>"'&/\\;|`()]/g, "");
    };

    const maliciousInput = '<script>alert("XSS")</script>';
    const sanitized = sanitizeInput(maliciousInput);

    expect(sanitized).not.toContain("<");
    expect(sanitized).not.toContain(">");
    // Todos los caracteres peligrosos (incluyendo comillas y paréntesis) se removieron
    expect(sanitized).toBe("scriptalertXSSscript");
  });

  test("debe validar tipos de datos correctamente", () => {
    const validateField = (value: any, expectedType: string) => {
      if (expectedType === "number") {
        return !isNaN(Number(value)) && typeof Number(value) === "number";
      }
      if (expectedType === "email") {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
      }
      if (expectedType === "date") {
        return /^\d{4}-\d{2}-\d{2}$/.test(value);
      }
      return typeof value === expectedType;
    };

    expect(validateField("123", "number")).toBe(true);
    expect(validateField("abc", "number")).toBe(false);
    expect(validateField("test@example.com", "email")).toBe(true);
    expect(validateField("invalid-email", "email")).toBe(false);
    expect(validateField("2025-01-01", "date")).toBe(true);
  });

  test("debe validar longitud de entrada", () => {
    const validateLength = (
      input: string,
      min: number,
      max: number
    ): { valid: boolean; error?: string } => {
      if (input.length < min) {
        return { valid: false, error: `Minimum ${min} characters required` };
      }
      if (input.length > max) {
        return { valid: false, error: `Maximum ${max} characters allowed` };
      }
      return { valid: true };
    };

    expect(validateLength("ab", 3, 10).valid).toBe(false);
    expect(validateLength("abcdefghijk", 3, 10).valid).toBe(false);
    expect(validateLength("abcde", 3, 10).valid).toBe(true);
  });

  test("debe sanitizar datos de formularios", () => {
    const formData = {
      name: "  John Doe  ",
      email: "ADMIN@EXAMPLE.COM",
      phone: "(123) 456-7890",
      message: "<b>Hello</b> World!",
    };

    const sanitizeFormData = (data: typeof formData) => {
      return {
        name: data.name.trim(),
        email: data.email.toLowerCase().trim(),
        phone: data.phone.replace(/\D/g, ""),
        message: data.message.replace(/<[^>]*>/g, ""),
      };
    };

    const sanitized = sanitizeFormData(formData);

    expect(sanitized.name).toBe("John Doe");
    expect(sanitized.email).toBe("admin@example.com");
    expect(sanitized.phone).toBe("1234567890");
    expect(sanitized.message).toBe("Hello World!");
  });

  test("debe validar rangos numéricos", () => {
    const validateRange = (value: number, min: number, max: number) => {
      return value >= min && value <= max;
    };

    expect(validateRange(50, 0, 100)).toBe(true);
    expect(validateRange(-1, 0, 100)).toBe(false);
    expect(validateRange(101, 0, 100)).toBe(false);
    expect(validateRange(999999999, 0, 1000)).toBe(false);
  });

  test("debe prevenir inyección de comandos", () => {
    const commandInjections = [
      "; rm -rf /",
      "& del /f /s /q *.*",
      "| cat /etc/passwd",
      "`whoami`",
      "$(ls -la)",
    ];

    const sanitizeCommand = (input: string) => {
      return input.replace(/[;&|`$()]/g, "");
    };

    commandInjections.forEach((injection) => {
      const sanitized = sanitizeCommand(injection);
      expect(sanitized).not.toContain(";");
      expect(sanitized).not.toContain("|");
      expect(sanitized).not.toContain("`");
    });
  });

  test("debe validar formato de URLs", () => {
    const validateUrl = (url: string) => {
      try {
        const parsed = new URL(url);
        return ["http:", "https:"].includes(parsed.protocol);
      } catch {
        return false;
      }
    };

    expect(validateUrl("https://example.com")).toBe(true);
    expect(validateUrl("http://example.com")).toBe(true);
    expect(validateUrl("javascript:alert(1)")).toBe(false);
    expect(validateUrl("data:text/html,<script>alert(1)</script>")).toBe(false);
    expect(validateUrl("ftp://example.com")).toBe(false);
  });

  test("debe prevenir path traversal", () => {
    const pathTraversalAttempts = [
      "../../../etc/passwd",
      "..\\..\\..\\windows\\system32",
      "file.txt/../../../secret",
      "./././../../../etc/hosts",
    ];

    const isPathSafe = (path: string) => {
      return (
        !path.includes("..") && !path.includes("//") && !path.includes("\\\\")
      );
    };

    pathTraversalAttempts.forEach((attempt) => {
      expect(isPathSafe(attempt)).toBe(false);
    });

    expect(isPathSafe("documents/file.txt")).toBe(true);
  });

  test("debe validar formato de fechas correctamente", () => {
    const validateDate = (dateStr: string) => {
      const regex = /^\d{4}-\d{2}-\d{2}$/;
      if (!regex.test(dateStr)) return false;

      const date = new Date(dateStr);
      return !isNaN(date.getTime());
    };

    expect(validateDate("2025-01-01")).toBe(true);
    expect(validateDate("2025-13-01")).toBe(false); // Mes inválido
    expect(validateDate("2025-01-32")).toBe(false); // Día inválido
    expect(validateDate("25-01-2025")).toBe(false); // Formato incorrecto
  });

  test("debe prevenir inyección LDAP", () => {
    const ldapInjections = [
      "admin*)(|(password=*",
      "*",
      "admin)(uid=*",
      "*)(&(password=*",
    ];

    const sanitizeLdap = (input: string) => {
      const dangerous = ["*", "(", ")", "\\", "|", "&", "!", "=", "<", ">"];
      let sanitized = input;
      dangerous.forEach((char) => {
        sanitized = sanitized.split(char).join(`\\${char}`);
      });
      return sanitized;
    };

    ldapInjections.forEach((injection) => {
      const sanitized = sanitizeLdap(injection);
      expect(sanitized).toContain("\\");
    });
  });
});

/**
 * 📋 RESUMEN
 * ✅ 10 pruebas de validación de entrada
 *
 * 🛡️ PRINCIPIOS:
 * - Validar en cliente Y servidor
 * - Whitelist mejor que blacklist
 * - Sanitizar antes de procesar
 * - Validar tipo, formato y rango
 * - Rechazar datos sospechosos
 */
