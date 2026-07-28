process.env.DATABASE_URL = process.env.DATABASE_URL || "postgresql://test:test@localhost:5432/test";
process.env.FRONTEND_URL = process.env.FRONTEND_URL || "http://localhost:3000";
process.env.NODE_ENV = "test";

const fs = require("node:fs");
const path = require("node:path");
const Module = require("node:module");

const originalResolveFilename = Module._resolveFilename;

Module._resolveFilename = function resolveTypeScriptFile(
  request: string,
  parent: { filename?: string } | undefined,
  isMain: boolean,
  options: unknown,
) {
  const knownExtension = [".js", ".ts", ".json", ".node"].includes(path.extname(request));

  if ((request.startsWith("./") || request.startsWith("../")) && !knownExtension && parent?.filename) {
    const tsCandidate = path.resolve(path.dirname(parent.filename), `${request}.ts`);

    if (fs.existsSync(tsCandidate)) {
      return tsCandidate;
    }
  }

  return originalResolveFilename.call(this, request, parent, isMain, options);
};
