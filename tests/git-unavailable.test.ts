import assert from "node:assert/strict";
import { ChildProcess } from "node:child_process";
import { channel } from "node:diagnostics_channel";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { readGitStatus } from "../src/git.ts";

test("缺少开发工具时并发请求共用一次探测，不启动系统 Git", async (t) => {
  const empty = await mkdtemp(join(tmpdir(), "winc-no-tools-"));
  const previous = process.env.DEVELOPER_DIR;
  process.env.DEVELOPER_DIR = empty;
  const processes: ChildProcess[] = [];
  const events = channel("child_process");
  function record(event: unknown) {
    if (event && typeof event === "object" && "process" in event && event.process instanceof ChildProcess) {
      processes.push(event.process);
    }
  }
  events.subscribe(record);
  t.after(async () => {
    events.unsubscribe(record);
    if (previous === undefined) delete process.env.DEVELOPER_DIR;
    else process.env.DEVELOPER_DIR = previous;
    await rm(empty, { recursive: true, force: true });
  });

  const results = await Promise.all(Array.from({ length: 4 }, () => readGitStatus(empty)));
  assert.deepEqual(results, [undefined, undefined, undefined, undefined]);
  assert.equal(await readGitStatus(empty), undefined);
  assert.deepEqual(
    processes.map((child) => child.spawnfile),
    ["/usr/bin/xcode-select"],
  );
});
