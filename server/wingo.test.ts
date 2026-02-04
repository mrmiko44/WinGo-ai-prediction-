import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";

describe("WinGo AI Platform", () => {
  it("should have auth router", () => {
    expect(appRouter).toBeDefined();
  });
});
