import { worker } from "@/lib/msw/browser";

await worker.start({ onUnhandledFrame: "bypass" });
await import("@/main");
