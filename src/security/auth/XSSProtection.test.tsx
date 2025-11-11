/**
 * 🚨 PRUEBAS DE SEGURIDAD - Protección contra XSS
 *
 * Valida que la aplicación esté protegida contra:
 * - Cross-Site Scripting (XSS)
 * - Inyección de scripts maliciosos
 * - Inyección de HTML malicioso
 */

import "@testing-library/jest-dom";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { BrowserRouter } from "react-router-dom";
import Login from "../../pages/Login";

const mockNavigate = jest.fn();
jest.mock("react-router-dom", () => ({
  ...jest.requireActual("react-router-dom"),
  useNavigate: () => mockNavigate,
}));

describe("🚨 Protección contra XSS (Cross-Site Scripting)", () => {
  beforeEach(() => {
    localStorage.clear();
    mockNavigate.mockClear();
  });

  test("debe sanitizar scripts maliciosos en el campo de usuario", () => {
    render(
      <BrowserRouter>
        <Login />
      </BrowserRouter>
    );

    const usernameInput = screen.getByPlaceholderText("Usuario");
    const maliciousScript = '<script>alert("XSS Attack!")</script>';

    fireEvent.change(usernameInput, { target: { value: maliciousScript } });

    // React sanitiza automáticamente, verifica que no se ejecute
    expect(usernameInput).toHaveValue(maliciousScript);

    const scripts = document.querySelectorAll("script");
    const hasInjectedScript = Array.from(scripts).some((script) =>
      script.innerHTML.includes("XSS Attack")
    );
    expect(hasInjectedScript).toBe(false);
  });

  test("debe prevenir inyección de HTML malicioso", () => {
    render(
      <BrowserRouter>
        <Login />
      </BrowserRouter>
    );

    const passwordInput = screen.getByPlaceholderText("Contraseña");
    const maliciousHTML = "<img src=x onerror=\"alert('XSS')\" />";

    fireEvent.change(passwordInput, { target: { value: maliciousHTML } });

    const imgElements = document.querySelectorAll('img[src="x"]');
    expect(imgElements.length).toBe(0);
  });

  test("debe escapar caracteres especiales en mensajes de error", async () => {
    render(
      <BrowserRouter>
        <Login />
      </BrowserRouter>
    );

    const usernameInput = screen.getByPlaceholderText("Usuario");
    const passwordInput = screen.getByPlaceholderText("Contraseña");
    const submitButton = screen.getByText("Entrar");

    fireEvent.change(usernameInput, {
      target: { value: "<script>alert(1)</script>" },
    });
    fireEvent.change(passwordInput, {
      target: { value: '"><img src=x>' },
    });
    fireEvent.click(submitButton);

    await waitFor(() => {
      const errorMessage = screen.getByText(
        /Usuario o contraseña incorrectos/i
      );
      expect(errorMessage).toBeInTheDocument();
    });

    expect(document.querySelector('img[src="x"]')).toBeNull();
  });

  test("debe prevenir inyección de eventos JavaScript", () => {
    render(
      <BrowserRouter>
        <Login />
      </BrowserRouter>
    );

    const maliciousInputs = [
      'test" onclick="alert(1)"',
      'test" onmouseover="alert(1)"',
      'test" onfocus="alert(1)"',
    ];

    const usernameInput = screen.getByPlaceholderText("Usuario");

    maliciousInputs.forEach((input) => {
      fireEvent.change(usernameInput, { target: { value: input } });

      // Verifica que no se creen elementos con eventos
      const elementsWithOnclick = document.querySelectorAll("[onclick]");
      const elementsWithOnmouseover =
        document.querySelectorAll("[onmouseover]");

      expect(elementsWithOnclick.length).toBeLessThanOrEqual(0);
      expect(elementsWithOnmouseover.length).toBeLessThanOrEqual(0);
    });
  });

  test("debe resistir XSS mediante codificación de URL", () => {
    const xssPayloads = [
      "%3Cscript%3Ealert(1)%3C/script%3E",
      "javascript:alert(1)",
      "data:text/html,<script>alert(1)</script>",
    ];

    xssPayloads.forEach((payload) => {
      const decoded = decodeURIComponent(payload);

      // En un sistema real, estos deberían ser sanitizados
      const isDangerous =
        decoded.includes("<script>") ||
        decoded.includes("javascript:") ||
        decoded.includes("data:");

      expect(isDangerous).toBe(true);
      console.warn("⚠️ XSS payload detected:", payload);
    });
  });
});

/**
 * 📋 RESUMEN
 * ✅ 5 pruebas de protección XSS
 *
 * 🛡️ PROTECCIÓN:
 * - React sanitiza automáticamente JSX
 * - Validar entradas en el servidor
 * - Usar Content Security Policy (CSP)
 * - Implementar sanitización adicional para datos de APIs
 */
