/**
 * mem0-core.test.ts — Test mem0 plugin core functionality
 *
 * Tests the config loading, request building, and basic hook logic
 * using a mock HTTP server (no real mem0 API calls).
 */
import { afterEach, beforeEach, describe, expect, it } from "bun:test"
import { mkdtempSync, writeFileSync, rmSync } from "node:fs"
import os from "node:os"
import path from "node:path"

import {
  isLocalHost,
  loadLocalMem0Config,
  defaultMem0Request,
  type LocalMem0Config,
} from "../src/mem0/community-mem0-core"

// ── Config loading tests ──────────────────────────────────────────

describe("loadLocalMem0Config", () => {
  let tmpDir: string

  beforeEach(() => {
    tmpDir = mkdtempSync(path.join(os.tmpdir(), "akb-mem0-config-"))
  })

  afterEach(() => {
    rmSync(tmpDir, { recursive: true, force: true })
  })

  it("returns null when config file does not exist", async () => {
    const result = await loadLocalMem0Config(
      path.join(tmpDir, "nonexistent.json"),
    )
    expect(result).toBeNull()
  })

  it("parses a valid local config", async () => {
    const configPath = path.join(tmpDir, "mem0.local.json")
    writeFileSync(
      configPath,
      JSON.stringify({
        baseUrl: "http://localhost:8080",
        localOnly: true,
        authMode: "none",
        userId: "test-user",
        topK: 5,
        threshold: 0.4,
        rerank: false,
        timeoutMs: 3000,
      }),
    )

    const config = await loadLocalMem0Config(configPath)
    expect(config).not.toBeNull()
    expect(config!.baseUrl).toBe("http://localhost:8080")
    expect(config!.localOnly).toBe(true)
    expect(config!.authMode).toBe("none")
    expect(config!.userId).toBe("test-user")
    expect(config!.topK).toBe(5)
    expect(config!.threshold).toBe(0.4)
    expect(config!.rerank).toBe(false)
    expect(config!.timeoutMs).toBe(3000)
  })

  it("parses a cloud config with token auth", async () => {
    const configPath = path.join(tmpDir, "mem0.local.json")
    writeFileSync(
      configPath,
      JSON.stringify({
        baseUrl: "https://api.mem0.ai",
        localOnly: false,
        authMode: "token",
        apiKey: "test-api-key-123",
        userId: "cloud-user",
      }),
    )

    const config = await loadLocalMem0Config(configPath)
    expect(config).not.toBeNull()
    expect(config!.baseUrl).toBe("https://api.mem0.ai")
    expect(config!.localOnly).toBe(false)
    expect(config!.authMode).toBe("token")
    expect(config!.apiKey).toBe("test-api-key-123")
  })

  it("throws when localOnly is true but host is not local", async () => {
    const configPath = path.join(tmpDir, "mem0.local.json")
    writeFileSync(
      configPath,
      JSON.stringify({
        baseUrl: "https://api.mem0.ai",
        localOnly: true,
        authMode: "none",
      }),
    )

    try {
      await loadLocalMem0Config(configPath)
      expect(true).toBe(false) // should not reach here
    } catch (e: unknown) {
      expect((e as Error).message).toContain("non-local")
    }
  })

  it("throws when authMode is token but apiKey is missing", async () => {
    const configPath = path.join(tmpDir, "mem0.local.json")
    writeFileSync(
      configPath,
      JSON.stringify({
        baseUrl: "http://localhost:8080",
        localOnly: true,
        authMode: "token",
      }),
    )

    try {
      await loadLocalMem0Config(configPath)
      expect(true).toBe(false)
    } catch (e: unknown) {
      expect((e as Error).message).toContain("apiKey")
    }
  })

  it("uses defaults for missing optional fields", async () => {
    const configPath = path.join(tmpDir, "mem0.local.json")
    writeFileSync(
      configPath,
      JSON.stringify({
        baseUrl: "http://localhost:8080",
      }),
    )

    const config = await loadLocalMem0Config(configPath)
    expect(config).not.toBeNull()
    expect(config!.topK).toBe(3) // DEFAULT_TOP_K
    expect(config!.threshold).toBe(0.3) // DEFAULT_THRESHOLD
    expect(config!.rerank).toBe(true) // default
    expect(config!.timeoutMs).toBe(1800) // DEFAULT_TIMEOUT_MS
  })
})

// ── isLocalHost tests ─────────────────────────────────────────────

describe("isLocalHost", () => {
  it("recognizes localhost", () => {
    expect(isLocalHost("localhost")).toBe(true)
  })

  it("recognizes 127.0.0.1", () => {
    expect(isLocalHost("127.0.0.1")).toBe(true)
  })

  it("recognizes ::1", () => {
    expect(isLocalHost("::1")).toBe(true)
  })

  it("rejects non-local hosts", () => {
    expect(isLocalHost("api.mem0.ai")).toBe(false)
    expect(isLocalHost("example.com")).toBe(false)
  })
})

// ── Mock server + request tests ───────────────────────────────────

describe("defaultMem0Request with mock server", () => {
  let server: ReturnType<typeof Bun.serve>
  let baseUrl: string

  beforeEach(() => {
    server = Bun.serve({
      port: 0,
      fetch: async (request: Request) => {
        const url = new URL(request.url)

        if (
          request.method === "POST" &&
          url.pathname === "/v2/memories/search/"
        ) {
          const body = (await request.json()) as Record<string, unknown>
          return Response.json({
            memories: [
              {
                id: "mem_1",
                memory: `Found result for: ${body.query}`,
                score: 0.85,
              },
            ],
          })
        }

        if (request.method === "POST" && url.pathname === "/v1/memories/") {
          return Response.json([{ id: "mem_new", result: "saved" }])
        }

        return new Response("Not found", { status: 404 })
      },
    })
    baseUrl = `http://localhost:${server.port}`
  })

  afterEach(() => {
    server.stop(true)
  })

  it("searches memories via mock server", async () => {
    const config: LocalMem0Config = {
      baseUrl,
      localOnly: true,
      authMode: "none",
      userId: "test",
      topK: 3,
      threshold: 0.3,
      rerank: false,
      timeoutMs: 5000,
    }

    const result = await defaultMem0Request({
      config,
      path: "/v2/memories/search/",
      body: { query: "test search", user_id: "test" },
    })

    expect(result).not.toBeNull()
    expect(result.memories).toHaveLength(1)
    expect(result.memories[0].memory).toContain("test search")
  })

  it("saves a memory via mock server", async () => {
    const config: LocalMem0Config = {
      baseUrl,
      localOnly: true,
      authMode: "none",
      userId: "test",
      topK: 3,
      threshold: 0.3,
      rerank: false,
      timeoutMs: 5000,
    }

    const result = await defaultMem0Request({
      config,
      path: "/v1/memories/",
      body: {
        messages: [{ role: "user", content: "Remember: glob needs forward slashes" }],
        user_id: "test",
      },
    })

    expect(result).not.toBeNull()
    expect(Array.isArray(result)).toBe(true)
  })

  it("includes auth header when authMode is token", async () => {
    let capturedAuth: string | null = null

    const authServer = Bun.serve({
      port: 0,
      fetch: async (request: Request) => {
        capturedAuth = request.headers.get("Authorization")
        return Response.json({ memories: [] })
      },
    })

    try {
      const config: LocalMem0Config = {
        baseUrl: `http://localhost:${authServer.port}`,
        localOnly: true,
        authMode: "token",
        apiKey: "my-secret-key",
        userId: "test",
        topK: 3,
        threshold: 0.3,
        rerank: false,
        timeoutMs: 5000,
      }

      await defaultMem0Request({
        config,
        path: "/v2/memories/search/",
        body: { query: "test", user_id: "test" },
      })

      expect(capturedAuth!).toBe("Token my-secret-key")
    } finally {
      authServer.stop(true)
    }
  })
})
