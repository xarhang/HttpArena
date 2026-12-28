import { existsSync, readFileSync } from "node:fs";
import os from "node:os";
import { createGrpcServer, proto } from "barejs/grpc";

// The messages of benchmark.proto
const SumRequest = proto.message({ a: proto.int32(1), b: proto.int32(2) }, "SumRequest");
const SumReply = proto.message({ result: proto.int32(1) }, "SumReply");

function cpuCount(): number {
  try {
    const [quota, period] = readFileSync("/sys/fs/cgroup/cpu.max", "utf8").trim().split(" ");
    if (quota !== "max") {
      const limited = Math.floor(Number(quota) / Number(period));
      if (limited >= 1) return limited;
    }
  } catch {}
  return os.availableParallelism();
}

async function runWorker(): Promise<void> {
  const server = createGrpcServer();
  server.service("benchmark.BenchmarkService", {
    GetSum: {
      request: SumRequest,
      response: SumReply,
      handler: ({ a, b }) => ({ result: a + b }),
    },
  });

  // h2c on :8080
  await server.listen(8080, { host: "0.0.0.0", reusePort: true });

  // HTTP/2 over TLS on :8443
  if (existsSync("/certs/server.key") && existsSync("/certs/server.crt")) {
    await server.listen(8443, {
      host: "0.0.0.0",
      reusePort: true,
      tls: { key: readFileSync("/certs/server.key"), cert: readFileSync("/certs/server.crt") },
    });
  }
}

if (process.env.BARE_WORKER === "1") {
  await runWorker();
} else {
  for (let i = 0, workers = cpuCount(); i < workers; i++) {
    Bun.spawn(["bun", import.meta.path], {
      env: { ...process.env, BARE_WORKER: "1" },
      stdout: "inherit",
      stderr: "inherit",
    });
  }
}
