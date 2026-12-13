
import { Repository } from "./core/Repository.js";

const repo = new Repository("my-project");

console.log("\n=== GitCore Demo ===");

// Stage files
repo.addFile("index.html", "<h1>Hello GitCore</h1>");
repo.addFile("style.css", "body { color: blue; }");

console.log("\nFiles staged:");
console.log(repo.stagingArea);

// First commit
const firstCommit = repo.createCommit("Initial commit");

console.log("\nFirst commit:");
console.log(firstCommit);

// Second commit
repo.addFile("index.html", "<h1>Welcome to GitCore</h1>");

const secondCommit = repo.createCommit("Update homepage");

console.log("\nSecond commit:");
console.log(secondCommit);

// Display history
console.log("\n=== Commit History ===");

const history = repo.getHistory();

history.forEach((commit) => {
    console.log({
        id: commit.id,
        message: commit.message,
        parent: commit.parent,
        timestamp: commit.timestamp
    });
});
