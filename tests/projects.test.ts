import assert from "node:assert/strict";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test, type TestContext } from "node:test";
import { projectLabel, readRecentProjects } from "../src/projects.ts";

async function fixture(t: TestContext) {
  const root = await mkdtemp(join(tmpdir(), "raycast-winc-"));
  t.after(() => rm(root, { recursive: true, force: true }));
  return { root, file: join(root, "state.json") };
}

test("保留最近顺序、中文、空格和不同父目录下的同名项目", async (t) => {
  const { root, file } = await fixture(t);
  const first = join(root, "乙", "项目 1");
  const second = join(root, "甲", "项目 1");
  await mkdir(first, { recursive: true });
  await mkdir(second, { recursive: true });
  await writeFile(
    file,
    JSON.stringify({ recent: [first, second, first, second + "/"], last: second, recentFiles: [root] }),
  );
  assert.deepEqual(await readRecentProjects(file), [first, second]);
});

test("跳过失效目录、普通文件、非本地路径和异常条目", async (t) => {
  const { root, file } = await fixture(t);
  const recent = [
    file,
    join(root, "missing"),
    join(root, "x".repeat(1024)),
    "ssh://host/project",
    ".",
    null,
    7,
    {},
    "/bad\0path",
    root,
  ];
  await writeFile(file, JSON.stringify({ recent }));
  assert.deepEqual(await readRecentProjects(file), [root]);
});

test("无历史记录时返回空列表，每次调用读取最新状态", async (t) => {
  const { root, file } = await fixture(t);
  assert.deepEqual(await readRecentProjects(file), []);
  await writeFile(file, JSON.stringify({ recent: [] }));
  assert.deepEqual(await readRecentProjects(file), []);
  await writeFile(file, JSON.stringify({ recent: [root] }));
  assert.deepEqual(await readRecentProjects(file), [root]);
});

test("区分损坏的 JSON、未知记录格式和读取失败", async (t) => {
  const { root, file } = await fixture(t);
  await writeFile(file, "{");
  await assert.rejects(readRecentProjects(file), SyntaxError);
  for (const data of [null, {}, { recent: "folder" }]) {
    await writeFile(file, JSON.stringify(data));
    await assert.rejects(readRecentProjects(file), /格式/);
  }
  await assert.rejects(readRecentProjects(root), { code: "EISDIR" });
});

test("备注作为标题，同时保留原项目名、路径搜索与完整提示", () => {
  const path = "/demo/samples/开发 工具/client";
  const item = projectLabel(path, "桌面端");
  assert.equal(item.title, "桌面端");
  assert.deepEqual(item.subtitle, { value: "开发 工具/client", tooltip: path });
  assert.ok(item.keywords.includes("client"));
  assert.ok(item.keywords.includes("samples"));
  assert.ok(item.keywords.includes(path));
  assert.equal(projectLabel(path, "").title, "client");
  assert.equal(projectLabel("/").subtitle.value, "/");
  assert.equal(projectLabel("/tmp").subtitle.value, "/tmp");
});
