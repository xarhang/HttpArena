# barejs-grpc

The gRPC profiles of [BareJS](https://github.com/xarhang/bareJS), served by `barejs/grpc`. It shares the `barejs` entry of the board.

- **Language:** TypeScript
- **Runtime:** Bun 1.5.0
- **Framework:** BareJS 0.90.0
- **Messages:** `SumRequest` and `SumReply` of `benchmark.proto`, declared with `proto.message()`

`BenchmarkService/GetSum` answers over h2c on port `8080`, and over TLS on port `8443`. One worker process runs per available CPU, sharing the ports via `SO_REUSEPORT`. All other settings are the defaults.
