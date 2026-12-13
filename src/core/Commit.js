import {createHash} from 'node:crypto';

export class Commit {
    constructor(message, files, parent = null){
        this.message = message;
        this.files = {...files};
        this.parent = parent;
        this.timestamp = new Date().toISOString();

        this.id = this.generateHash();
    }

    generateHash() {
        const content = JSON.stringify({
            message: this.message,
            files: this.files,
            parent: this.parent,
            timestamp: this.timestamp
        });

        return createHash("sha256")
        .update(content)
        .digest("hex");
    }
    
}