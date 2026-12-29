import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { parseGitStatus, readGitStatus } from "../src/git.ts";

test("检测普通目录、干净仓库、未跟踪和暂存改动以及分离的 HEAD", async (t) => {
  const root = await mkdtemp(join(tmpdir(), "winc 中文项目 "));
  t.after(() => rm(root, { recursive: true, force: true }));
  const git = (...args: string[]) =>
    execFileSync("/usr/bin/git", ["-c", "core.hooksPath=/dev/null", ...args], {
      cwd: root,
      env: { ...process.env, GIT_CONFIG_GLOBAL: "/dev/null", GIT_CONFIG_NOSYSTEM: "1" },
      encoding: "utf8",
    }).trim();

  assert.equal(await readGitStatus(root), undefined);
  git("init", "--quiet", "-b", "main");
  const clean = { branch: "main", changes: 0, conflicts: 0, ahead: 0, behind: 0 };
  assert.deepEqual(await readGitStatus(root), clean);
  await writeFile(join(root, "模块 1.txt"), "first");
  assert.deepEqual(await readGitStatus(root), { ...clean, changes: 1 });
  git("add", "模块 1.txt");
  await writeFile(join(root, "模块 1.txt"), "second");
  assert.deepEqual(await readGitStatus(root), { ...clean, changes: 1 });
  git("-c", "user.name=Test", "-c", "user.email=test@example.invalid", "commit", "--quiet", "-am", "fixture");
  const oid = git("rev-parse", "HEAD");
  git("switch", "--quiet", "--detach");
  assert.deepEqual(await readGitStatus(root), { ...clean, branch: "HEAD " + oid.slice(0, 7) });
  const controller = new AbortController();
  controller.abort();
  assert.equal(await readGitStatus(root, controller.signal), undefined);
});

test("解析分支分歧和冲突，重命名的旧路径即使与 Git 记录同形也不能多算", () => {
  const records = [
    "# branch.head feat/备注",
    "# branch.upstream origin/feat/备注",
    "# branch.ab +12 -3",
    "2 R. N... 100644 100644 100644 abc def R100 new",
    "? previous name",
    "u UU N... 100644 100644 100644 100644 abc def abc conflict",
    "? another\nfile",
    "",
  ];
  assert.deepEqual(parseGitStatus(records.join("\0")), {
    branch: "feat/备注",
    changes: 3,
    conflicts: 1,
    ahead: 12,
    behind: 3,
  });
  assert.equal(parseGitStatus(""), undefined);
});
