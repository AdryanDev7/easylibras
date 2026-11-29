// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { act, cleanup, renderHook } from "@testing-library/react";
import { useTema } from "./useTema.js";

describe("useTema", () => {
  beforeEach(() => window.localStorage.clear());
  afterEach(cleanup);

  it("começa escuro e aplica no <html>", () => {
    const { result } = renderHook(() => useTema());
    expect(result.current.tema).toBe("escuro");
    expect(document.documentElement.dataset.tema).toBe("escuro");
  });

  it("alterna para claro e lembra a escolha", () => {
    const { result } = renderHook(() => useTema());
    act(() => result.current.alternar());
    expect(document.documentElement.dataset.tema).toBe("claro");
    expect(window.localStorage.getItem("easylibras:tema")).toBe("claro");

    const outro = renderHook(() => useTema());
    expect(outro.result.current.tema).toBe("claro");
  });
});
