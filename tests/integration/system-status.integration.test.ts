import { afterEach, describe, expect, it } from "vitest";

import { startTestApi, type TestApi } from "../../src-backend/src/test/support/test-api.ts";
import { getSystemStatus } from "../../src-mobile/apps/web/src/features/system-status/get-system-status.ts";
import { ApiClient } from "../../src-mobile/apps/web/src/shared/api/client.ts";

let api: TestApi | undefined;

afterEach(async () => api?.close());

describe("web and API system status", () => {
  it("reads the real Express and SQLite status through the web client", async () => {
    api = await startTestApi();
    const client = new ApiClient({ baseUrl: `${api.baseUrl}/api/v1`, timeoutMs: 1000 });

    const status = await getSystemStatus(client);

    expect(status.health.status).toBe("ok");
    expect(status.readiness.status).toBe("ready");
    expect(status.compatibility.status).toBe("compatible");
  });
});
