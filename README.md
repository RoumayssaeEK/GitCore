
# GitCore

A lightweight version control system built with JavaScript.

GitCore is a learning project inspired by Git. It reproduces some of the fundamental concepts of a version control system, including repositories, commits, branches and file staging.

## Features

- Initialize a repository
- Add files to the staging area
- Create commits with unique SHA-256 identifiers
- Display commit history
- Create and list branches
- Switch between branches

## Technologies

- JavaScript
- Node.js
- Vitest
- Node.js File System API
- SHA-256 hashing

## Project Structure

```text
GitCore/
├── src/
│   ├── core/
│   │   ├── Repository.js
│   │   ├── Commit.js
│   │   └── Branch.js
│   ├── commands/
│   │   ├── init.js
│   │   ├── add.js
│   │   ├── commit.js
│   │   ├── log.js
│   │   ├── branch.js
│   │   └── checkout.js
│   ├── cli.js
│   └── index.js
├── tests/
├── .gitignore
├── package.json
└── README.md
```

## How It Works

GitCore uses a simple file-based storage system:

- `.gitcore/objects/` stores commit objects.
- `.gitcore/refs/heads/` stores branch references.
- `.gitcore/HEAD` identifies the current branch.
- `.gitcore/staging.json` stores staged file contents.

Each commit stores its message, timestamp, file contents and parent commit identifier.


## Author

RoumayssaeEK
