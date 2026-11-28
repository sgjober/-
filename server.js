const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");

const root = __dirname;
const uploadDir = path.join(root, "uploads");
const port = Number(process.env.PORT || 3000);
const adminPassword = process.env.ADMIN_PASSWORD || "admin123";

fs.mkdirSync(uploadDir, { recursive: true });

const mimeTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp"
};

function sendJson(response, status, value) {
  response.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store"
  });
  response.end(JSON.stringify(value));
}

function readJson(request) {
  return new Promise((resolve, reject) => {
    let body = "";
    request.setEncoding("utf8");
    request.on("data", (chunk) => {
      body += chunk;
      if (body.length > 8 * 1024 * 1024) {
        reject(new Error("Payload too large"));
        request.destroy();
      }
    });
    request.on("end", () => {
      try {
        resolve(JSON.parse(body || "{}"));
      } catch {
        reject(new Error("Invalid JSON"));
      }
    });
  });
}

function authorized(request) {
  const authorization = request.headers.authorization || "";
  if (!authorization.startsWith("Bearer ")) return false;
  return authorization.slice(7) === adminPassword;
}

function findQrPath() {
  for (const extension of ["png", "jpg", "jpeg", "webp"]) {
    const candidate = path.join(uploadDir, `qrcode.${extension}`);
    if (fs.existsSync(candidate)) return candidate;
  }
  return null;
}

const server = http.createServer(async (request, response) => {
  const url = new URL(request.url, `http://${request.headers.host || "localhost"}`);

  if (request.method === "GET" && url.pathname === "/health") {
    return sendJson(response, 200, { status: "ok" });
  }

  if (request.method === "GET" && url.pathname === "/api/qrcode") {
    const qrPath = findQrPath();
    if (qrPath) {
      const extension = path.extname(qrPath).slice(1);
      const stat = fs.statSync(qrPath);
      return sendJson(response, 200, {
        source: `/uploads/qrcode.${extension}?v=${stat.mtimeMs}`
      });
    }
    return sendJson(response, 404, { error: "No uploaded QR code" });
  }

  if (request.method === "POST" && url.pathname === "/api/qrcode") {
    if (!authorized(request)) return sendJson(response, 401, { error: "Unauthorized" });

    try {
      const body = await readJson(request);
      const match = /^data:image\/(png|jpeg|jpg|webp);base64,(.+)$/.exec(body.image || "");
      if (!match) return sendJson(response, 400, { error: "Invalid image" });

      const buffer = Buffer.from(match[2], "base64");
      if (!buffer.length || buffer.length > 8 * 1024 * 1024) {
        return sendJson(response, 400, { error: "Invalid image size" });
      }

      const oldQrPath = findQrPath();
      if (oldQrPath) fs.unlinkSync(oldQrPath);
      const extension = match[1] === "jpeg" ? "jpg" : match[1];
      const qrPath = path.join(uploadDir, `qrcode.${extension}`);
      const tempPath = `${qrPath}.${process.pid}.tmp`;
      fs.writeFileSync(tempPath, buffer);
      fs.renameSync(tempPath, qrPath);
      const stat = fs.statSync(qrPath);
      return sendJson(response, 200, {
        source: `/uploads/qrcode.${extension}?v=${stat.mtimeMs}`
      });
    } catch (error) {
      return sendJson(response, 400, { error: error.message || "Upload failed" });
    }
  }

  if (request.method === "GET" && url.pathname === "/api/auth") {
    return sendJson(response, authorized(request) ? 200 : 401, authorized(request)
      ? { authenticated: true }
      : { authenticated: false });
  }

  let pathname = decodeURIComponent(url.pathname);
  if (pathname === "/") pathname = "/index.html";
  if (pathname === "/admin") pathname = "/admin.html";

  const relativePath = pathname.replace(/^\/+/, "");
  const filePath = path.resolve(root, relativePath);
  if (!filePath.startsWith(root + path.sep)) {
    response.writeHead(403);
    return response.end("Forbidden");
  }

  fs.stat(filePath, (error, stats) => {
    if (error || !stats.isFile()) {
      response.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      return response.end("Not found");
    }

    response.writeHead(200, {
      "Content-Type": mimeTypes[path.extname(filePath).toLowerCase()] || "application/octet-stream",
      "Cache-Control": url.pathname.startsWith("/uploads/")
        ? "no-store"
        : "public, max-age=0"
    });
    fs.createReadStream(filePath).pipe(response);
  });
});

server.listen(port, "0.0.0.0", () => {
  console.log(`Site running at http://localhost:${port}`);
});
