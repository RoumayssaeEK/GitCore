import { describe, it, expect, beforeEach, afterEach } from "vitest";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";

import { initRepository } from "../src/commands/init.js";
import { addFile } from "../src/commands/add.js";
import { createCommit } from "../src/commands/commit.js";
import { getRepositoryStatus } from "../src/commands/status.js";

describe("GitCore status", () => {
    let testDirectory;

    beforeEach(async () => {
        testDirectory = await fs.mkdtemp(
            path.join(os.tmpdir(), "gitcore-status-")
        );

        await initRepository(testDirectory);
    });

    afterEach(async () => {
        await fs.rm(testDirectory, {
            recursive: true,
            force: true
        });
    });

    it("should detect untracked files", async () => {
        await fs.writeFile(
            path.join(testDirectory, "index.html"),
            "<h1>Hello</h1>"
        );

        const status = await getRepositoryStatus(testDirectory);

        expect(status.untracked).toContain("index.html");
        expect(status.staged).toHaveLength(0);
    });

    it("should detect staged files", async () => {
        await fs.writeFile(
            path.join(testDirectory, "index.html"),
            "<h1>Hello</h1>"
        );

        await addFile("index.html", testDirectory);

        const status = await getRepositoryStatus(testDirectory);

        expect(status.staged).toContain("index.html");
        expect(status.untracked).toHaveLength(0);
    });

    it("should detect modified files", async () => {
        await fs.writeFile(
            path.join(testDirectory, "index.html"),
            "<h1>Hello</h1>"
        );

        await addFile("index.html", testDirectory);
        await createCommit("Initial commit", testDirectory);

        await fs.writeFile(
            path.join(testDirectory, "index.html"),
            "<h1>Updated</h1>"
        );

        const status = await getRepositoryStatus(testDirectory);

        expect(status.modified).toContain("index.html");
    });

    it("should detect deleted files", async () => {
        await fs.writeFile(
            path.join(testDirectory, "index.html"),
            "<h1>Hello</h1>"
        );

        await addFile("index.html", testDirectory);
        await createCommit("Initial commit", testDirectory);

        await fs.unlink(path.join(testDirectory, "index.html"));

        const status = await getRepositoryStatus(testDirectory);

        expect(status.deleted).toContain("index.html");
    });

    it("should return an empty status after a commit", async () => {
        await fs.writeFile(
            path.join(testDirectory, "index.html"),
            "<h1>Hello</h1>"
        );

        await addFile("index.html", testDirectory);
        await createCommit("Initial commit", testDirectory);

        const status = await getRepositoryStatus(testDirectory);

        expect(status.staged).toHaveLength(0);
        expect(status.modified).toHaveLength(0);
        expect(status.untracked).toHaveLength(0);
        expect(status.deleted).toHaveLength(0);
    });
});
