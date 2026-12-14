import { describe, it, expect, beforeEach, afterEach } from "vitest";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";

import { initRepository } from "../src/commands/init.js";
import { addFile } from "../src/commands/add.js";
import { createCommit } from "../src/commands/commit.js";
import { getFileDiff } from "../src/commands/diff.js";

describe("GitCore diff", () => {
    let testDirectory;

    beforeEach(async () => {
        testDirectory = await fs.mkdtemp(
            path.join(os.tmpdir(), "gitcore-diff-")
        );

        await initRepository(testDirectory);
    });

    afterEach(async () => {
        await fs.rm(testDirectory, {
            recursive: true,
            force: true
        });
    });

    it("should detect changes in a committed file", async () => {
        await fs.writeFile(
            path.join(testDirectory, "index.html"),
            "<h1>Hello</h1>"
        );

        await addFile("index.html", testDirectory);
        await createCommit("Initial commit", testDirectory);

        await fs.writeFile(
            path.join(testDirectory, "index.html"),
            "<h1>Welcome</h1>"
        );

        const diff = await getFileDiff("index.html", testDirectory);

        expect(diff).toContain("- <h1>Hello</h1>");
        expect(diff).toContain("+ <h1>Welcome</h1>");
    });

    it("should detect a new file", async () => {
        await fs.writeFile(
            path.join(testDirectory, "style.css"),
            "body { margin: 0; }"
        );

        const diff = await getFileDiff("style.css", testDirectory);

        expect(diff).toContain("New file: style.css");
        expect(diff).toContain("+ body { margin: 0; }");
    });

    it("should reject a file outside the repository", async () => {
        await expect(
            getFileDiff("../outside.txt", testDirectory)
        ).rejects.toThrow("File must be inside the repository.");
    });
});
