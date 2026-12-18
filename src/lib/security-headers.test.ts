import { describe, expect, it } from "vitest";
import nextConfig from "../../next.config";
import { buildContentSecurityPolicy, securityHeaders } from "./security-headers";

function header(name: string) {
  return securityHeaders.find((h) => h.key.toLowerCase() === name.toLowerCase())?.value;
}

function directives(csp: string) {
  return Object.fromEntries(
    csp
      .split(";")
      .map((part) => part.trim())
      .filter(Boolean)
      .map((part) => {
        const [name, ...values] = part.split(/\s+/);
        return [name, values];
      }),
  ) as Record<string, string[]>;
}

describe("security headers", () => {
  it("stops other sites from putting the app in a frame (clickjacking)", () => {
    expect(header("X-Frame-Options")).toBe("DENY");
    expect(directives(header("Content-Security-Policy")!)["frame-ancestors"]).toEqual(["'none'"]);
  });

  it("forces HTTPS for two years with HSTS", () => {
    expect(header("Strict-Transport-Security")).toBe(
      "max-age=63072000; includeSubDomains; preload",
    );
  });

  it("stops browsers guessing file types and limits referrer data", () => {
    expect(header("X-Content-Type-Options")).toBe("nosniff");
    expect(header("Referrer-Policy")).toBe("strict-origin-when-cross-origin");
  });

  it("turns off device features the app never uses", () => {
    const policy = header("Permissions-Policy")!;
    for (const feature of ["camera=()", "microphone=()", "geolocation=()", "payment=()"]) {
      expect(policy).toContain(feature);
    }
  });

  it("only loads content from the app itself, plus OpenStreetMap map tiles", () => {
    const csp = directives(buildContentSecurityPolicy({ isDev: false }));
    expect(csp["default-src"]).toEqual(["'self'"]);
    expect(csp["img-src"]).toEqual(["'self'", "data:", "blob:", "https://tile.openstreetmap.org"]);
    expect(csp["media-src"]).toEqual(["'self'", "blob:"]);
    expect(csp["connect-src"]).toEqual(["'self'"]);
    expect(csp["object-src"]).toEqual(["'none'"]);
    expect(csp["base-uri"]).toEqual(["'self'"]);
    expect(csp["form-action"]).toEqual(["'self'"]);
    expect(csp).toHaveProperty("upgrade-insecure-requests");
  });

  it("never allows eval in production, only in development for hot reload", () => {
    expect(directives(buildContentSecurityPolicy({ isDev: false }))["script-src"]).not.toContain(
      "'unsafe-eval'",
    );
    expect(directives(buildContentSecurityPolicy({ isDev: true }))["script-src"]).toContain(
      "'unsafe-eval'",
    );
  });

  it("sends the headers on every route", async () => {
    const rules = await nextConfig.headers!();
    expect(rules).toEqual([{ source: "/:path*", headers: securityHeaders }]);
  });
});
