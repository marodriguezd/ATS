import { afterEach, describe, expect, it, vi } from "vitest";
import { api } from "../src/lib/api";

describe("updateSettings honesty", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("returns the server response when the backend accepts the save", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({
        ok: true,
        status: 200,
        json: async () => ({ status: "success" }),
      }))
    );
    await expect(
      api.updateSettings({ default_provider: "gemini" })
    ).resolves.toEqual({ status: "success" });
  });

  it("throws with the backend detail when the backend rejects the save", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({
        ok: false,
        status: 400,
        json: async () => ({
          detail: "OpenAI provider is not supported by this build.",
        }),
      }))
    );
    await expect(
      api.updateSettings({ default_provider: "gemini" })
    ).rejects.toThrow("not supported");
  });

  it("falls back to a genuine local save when no backend answers", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => {
        throw new Error("network down");
      })
    );
    await expect(
      api.updateSettings({ default_provider: "gemini" })
    ).resolves.toEqual({ status: "success", mode: "local" });
  });
});

describe("api deletion honesty", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("resolves with the server response when the backend deletes", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({ ok: true, status: 200, json: async () => ({ status: "deleted", id: 3 }) }))
    );
    await expect(api.deleteAnalysis(3)).resolves.toEqual({ status: "deleted", id: 3 });
  });

  it("rejects with the backend detail when the delete is refused", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({
        ok: false,
        status: 404,
        json: async () => ({ detail: "Análisis no encontrado" }),
      }))
    );
    await expect(api.deleteAnalysis(99)).rejects.toThrow("Análisis no encontrado");
  });

  it("deletes locally when no backend answers (standalone mode)", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => {
        throw new Error("network down");
      })
    );
    await expect(api.wipeAllData()).resolves.toEqual({ status: "deleted", mode: "local" });
  });
});
