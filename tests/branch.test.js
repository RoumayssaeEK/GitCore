import { describe, it, expect, afterEach } from "vitest";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";

import { initRepository } from "../src/commands/init.js";
import { addFile } from "../src/commands/add.js";
import { createCommit } from "../src/commands/commit.js";
import { manageBranch } from "../src/commands/branch.js";
import { checkoutBranch } from "../src/commands/checkout.js";

describe("Branch and checkout commands", () => {
    let tempDirectory;

    afterEach(async () => {
        if (tempDirectory) {
            await fs.rm(tempDirectory, {
                recursive: true,
                force: true
            });
        }
    });

    it("should create and list branches", async () => {
        tempDirectory = await fs.mkdtemp(
            path.join(os.tmpdir(), "gitcore-test-")
        );

        await initRepository(tempDirectory);

        await fs.writeFile(
            path.join(tempDirectory, "index.html"),
            "Hello GitCore"
        );

        await addFile("index.html", tempDirectory);
        await createCommit("Initial commit", tempDirectory);

        await manageBranch("develop", tempDirectory);

        const branches = await manageBranch(null, tempDirectory);

        expect(branches).toHaveLength(2);
        expect(branches.map(branch => branch.name)).toContain("main");
        expect(branches.map(branch => branch.name)).toContain("develop");
    });

    it("should switch to another branch", async () => {
        tempDirectory = await fs.mkdtemp(
            path.join(os.tmpdir(), "gitcore-test-")
        );

        await initRepository(tempDirectory);

        await manageBranch("develop", tempDirectory);

        const result = await checkoutBranch(
            "develop",
            tempDirectory
        );

        const head = await fs.readFile(
            path.join(tempDirectory, ".gitcore", "HEAD"),
            "utf-8"
        );

        expect(result).toBe("develop");
        expect(head.trim()).toBe("ref: refs/heads/develop");
    });

    it("should reject a branch that does not exist", async () => {
        tempDirectory = await fs.mkdtemp(
            path.join(os.tmpdir(), "gitcore-test-")
        );

        await initRepository(tempDirectory);

        await expect(
            checkoutBranch("unknown", tempDirectory)
        ).rejects.toThrow("Branch 'unknown' does not exist.");
    });
});
