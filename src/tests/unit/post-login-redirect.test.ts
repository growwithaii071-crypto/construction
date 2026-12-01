import { describe, it, expect } from "vitest";
import { resolvePostLoginRedirect, rolePortalLabel } from "@/lib/post-login-redirect";

describe("resolvePostLoginRedirect", () => {
  it("sends CLIENT to customer dashboard by default", () => {
    expect(resolvePostLoginRedirect("CLIENT")).toBe("/customer/dashboard");
  });

  it("sends CONTRACTOR to contractor dashboard by default", () => {
    expect(resolvePostLoginRedirect("CONTRACTOR")).toBe("/construction/dashboard");
  });

  it("honors safe CLIENT callbacks", () => {
    expect(resolvePostLoginRedirect("CLIENT", "/customer/requests")).toBe(
      "/customer/requests"
    );
    expect(resolvePostLoginRedirect("CLIENT", "/services")).toBe("/services");
    expect(resolvePostLoginRedirect("CLIENT", "/trades")).toBe("/trades");
  });

  it("honors safe CONTRACTOR callbacks", () => {
    expect(resolvePostLoginRedirect("CONTRACTOR", "/construction/requests")).toBe(
      "/construction/requests"
    );
    expect(resolvePostLoginRedirect("CONTRACTOR", "/trades")).toBe("/trades");
  });

  it("blocks cross-role callbacks", () => {
    expect(resolvePostLoginRedirect("CLIENT", "/construction/dashboard")).toBe(
      "/customer/dashboard"
    );
    expect(resolvePostLoginRedirect("CONTRACTOR", "/customer/dashboard")).toBe(
      "/construction/dashboard"
    );
  });

  it("blocks open redirects", () => {
    expect(resolvePostLoginRedirect("CLIENT", "//evil.com")).toBe("/customer/dashboard");
    expect(resolvePostLoginRedirect("CLIENT", "https://evil.com")).toBe(
      "/customer/dashboard"
    );
  });

  it("labels portals for UI notes", () => {
    expect(rolePortalLabel("CLIENT")).toBe("Customer Dashboard");
    expect(rolePortalLabel("CONTRACTOR")).toBe("Contractor Dashboard");
  });
});
