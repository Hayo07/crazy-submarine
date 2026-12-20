param(
    [int]$Port = 8080,
    [string]$RootDir = "",
    [ValidateSet("auto", "python", "node", "powershell")]
    [string]$Engine = "auto"
)

$ErrorActionPreference = "Stop"

if ([string]::IsNullOrWhiteSpace($RootDir)) {
    $RootDir = Split-Path -Parent $PSScriptRoot
}
$RootDir = [System.IO.Path]::GetFullPath($RootDir)

$indexPath = Join-Path $RootDir "index.html"
if (-not (Test-Path -LiteralPath $indexPath)) {
    Write-Host "[错误] 未在目录找到 index.html: $RootDir" -ForegroundColor Red
    exit 1
}

function Show-Banner {
    param([string]$SelectedEngine)
    Write-Host "========================================================" -ForegroundColor Cyan
    Write-Host "  MJ宇宙海底打捞 · Windows 静态游戏服务器已启动" -ForegroundColor Yellow
    Write-Host "  运行引擎 : $SelectedEngine" -ForegroundColor Green
    Write-Host "  站点目录 : $RootDir"
    Write-Host "  监听地址 : http://0.0.0.0:$Port"
    Write-Host "--------------------------------------------------------" -ForegroundColor Cyan
    Write-Host "  本机预览 : http://127.0.0.1:$Port/" -ForegroundColor White
    try {
        $ips = [System.Net.Dns]::GetHostAddresses([System.Net.Dns]::GetHostName()) |
            Where-Object { $_.AddressFamily -eq [System.Net.Sockets.AddressFamily]::InterNetwork -and -not $_.IPAddressToString.StartsWith("127.") } |
            Select-Object -ExpandProperty IPAddressToString -Unique
        foreach ($ip in $ips) {
            Write-Host "  内网访问 : http://${ip}:${Port}/" -ForegroundColor Gray
        }
    } catch { }
    Write-Host "  公网访问 : http://<你的云服务器公网IP>:$Port/" -ForegroundColor Green
    Write-Host "  停止服务 : 按 Ctrl + C 或关闭本窗口" -ForegroundColor DarkGray
    Write-Host "========================================================" -ForegroundColor Cyan
}

function Find-PythonCommand {
    foreach ($cmd in @("python", "python3", "py")) {
        $found = Get-Command $cmd -ErrorAction SilentlyContinue
        if ($found) {
            try {
                if ($cmd -eq "py") {
                    $ver = & py -3 --version 2>&1
                    if ($LASTEXITCODE -eq 0 -and "$ver" -match "Python 3") {
                        return @{ Exe = "py"; Prefix = @("-3") }
                    }
                } else {
                    $ver = & $cmd --version 2>&1
                    if ($LASTEXITCODE -eq 0 -and "$ver" -match "Python 3") {
                        return @{ Exe = $cmd; Prefix = @() }
                    }
                }
            } catch { }
        }
    }
    return $null
}

function Start-PythonEngine {
    param($PyInfo)
    Show-Banner "Python 3 (ThreadingHTTPServer)"
    $pyCode = @'
import os, sys, urllib.parse
from http.server import ThreadingHTTPServer, BaseHTTPRequestHandler

ROOT = os.path.abspath(sys.argv[1])
PORT = int(sys.argv[2])
ROOT_PREFIX = ROOT if ROOT.endswith(os.sep) else ROOT + os.sep

MIME = {
    ".html": "text/html; charset=utf-8",
    ".htm":  "text/html; charset=utf-8",
    ".css":  "text/css; charset=utf-8",
    ".js":   "application/javascript; charset=utf-8",
    ".mjs":  "application/javascript; charset=utf-8",
    ".json": "application/json; charset=utf-8",
    ".svg":  "image/svg+xml; charset=utf-8",
    ".png":  "image/png",
    ".jpg":  "image/jpeg",
    ".jpeg": "image/jpeg",
    ".gif":  "image/gif",
    ".webp": "image/webp",
    ".ico":  "image/x-icon",
    ".txt":  "text/plain; charset=utf-8",
    ".md":   "text/markdown; charset=utf-8",
}

class StaticHandler(BaseHTTPRequestHandler):
    def _serve(self, head_only=False):
        raw_path = urllib.parse.urlsplit(self.path).path
        rel = urllib.parse.unquote(raw_path).replace("\\", "/")
        if rel == "/" or rel == "":
            rel = "/index.html"
        elif rel.endswith("/"):
            rel = rel + "index.html"
        if "/.." in rel or rel.startswith("/deploy/") or rel == "/deploy" or rel.startswith("/.git"):
            self.send_error(403, "Forbidden")
            return
        target = os.path.abspath(os.path.join(ROOT, rel.lstrip("/")))
        if target != ROOT and not target.startswith(ROOT_PREFIX):
            self.send_error(403, "Forbidden")
            return
        if not os.path.isfile(target):
            self.send_error(404, "Not Found")
            return
        ext = os.path.splitext(target)[1].lower()
        ctype = MIME.get(ext, "application/octet-stream")
        with open(target, "rb") as f:
            data = f.read()
        self.send_response(200)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(data)))
        self.send_header("X-Content-Type-Options", "nosniff")
        if ext in (".html", ".htm"):
            self.send_header("Cache-Control", "no-cache, must-revalidate")
        else:
            self.send_header("Cache-Control", "public, max-age=3600")
        self.end_headers()
        if not head_only:
            self.wfile.write(data)

    def do_GET(self):
        self._serve(False)

    def do_HEAD(self):
        self._serve(True)

httpd = ThreadingHTTPServer(("0.0.0.0", PORT), StaticHandler)
try:
    httpd.serve_forever()
except KeyboardInterrupt:
    pass
finally:
    httpd.server_close()
'@
    $b64 = [System.Convert]::ToBase64String([System.Text.Encoding]::UTF8.GetBytes($pyCode))
    $loader = "import base64;exec(base64.b64decode('$b64').decode('utf-8'))"
    $argsList = @() + $PyInfo.Prefix + @("-c", $loader, $RootDir, "$Port")
    & $PyInfo.Exe @argsList
}

function Start-NodeEngine {
    Show-Banner "Node.js (http.createServer)"
    $nodeCode = @'
const http = require("http");
const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(process.argv[1]);
const PORT = parseInt(process.argv[2], 10) || 8080;
const ROOT_PREFIX = ROOT.endsWith(path.sep) ? ROOT : ROOT + path.sep;

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".htm": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".txt": "text/plain; charset=utf-8",
  ".md": "text/markdown; charset=utf-8"
};

const server = http.createServer((req, res) => {
  if (req.method !== "GET" && req.method !== "HEAD") {
    res.writeHead(405, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Method Not Allowed");
    return;
  }
  let reqPath = "/";
  try {
    reqPath = decodeURIComponent((req.url || "/").split("?")[0]);
  } catch (e) {
    res.writeHead(400, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Bad Request");
    return;
  }
  const normalized = reqPath.replace(/\\/g, "/");
  if (normalized.includes("..") || normalized === "/deploy" || normalized.startsWith("/deploy/") || normalized.startsWith("/.git")) {
    res.writeHead(403, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Forbidden");
    return;
  }
  const rel = (normalized === "/" || normalized === "") ? "index.html" : (normalized.endsWith("/") ? normalized.slice(1) + "index.html" : normalized.slice(1));
  const fullPath = path.resolve(ROOT, rel);
  if (fullPath !== ROOT && !fullPath.startsWith(ROOT_PREFIX)) {
    res.writeHead(403, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Forbidden");
    return;
  }
  fs.stat(fullPath, (err, stat) => {
    if (err || !stat.isFile()) {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("Not Found");
      return;
    }
    const ext = path.extname(fullPath).toLowerCase();
    const headers = {
      "Content-Type": MIME[ext] || "application/octet-stream",
      "Content-Length": stat.size,
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": (ext === ".html" || ext === ".htm") ? "no-cache, must-revalidate" : "public, max-age=3600"
    };
    res.writeHead(200, headers);
    if (req.method === "HEAD") {
      res.end();
      return;
    }
    fs.createReadStream(fullPath).pipe(res);
  });
});

server.listen(PORT, "0.0.0.0", () => {
  console.log("[Node] Listening on http://0.0.0.0:" + PORT);
});
'@
    $b64 = [System.Convert]::ToBase64String([System.Text.Encoding]::UTF8.GetBytes($nodeCode))
    $loader = "eval(Buffer.from('$b64','base64').toString('utf8'))"
    & node -e $loader $RootDir "$Port"
}

function Start-PowerShellEngine {
    $rootPrefix = if ($RootDir.EndsWith([System.IO.Path]::DirectorySeparatorChar)) { $RootDir } else { $RootDir + [System.IO.Path]::DirectorySeparatorChar }
    $mimeMap = @{
        ".html" = "text/html; charset=utf-8"
        ".htm"  = "text/html; charset=utf-8"
        ".css"  = "text/css; charset=utf-8"
        ".js"   = "application/javascript; charset=utf-8"
        ".mjs"  = "application/javascript; charset=utf-8"
        ".json" = "application/json; charset=utf-8"
        ".svg"  = "image/svg+xml; charset=utf-8"
        ".png"  = "image/png"
        ".jpg"  = "image/jpeg"
        ".jpeg" = "image/jpeg"
        ".gif"  = "image/gif"
        ".webp" = "image/webp"
        ".ico"  = "image/x-icon"
        ".txt"  = "text/plain; charset=utf-8"
        ".md"   = "text/markdown; charset=utf-8"
    }

    function Resolve-StaticRequest {
        param([string]$RawUrl)
        $pathPart = ($RawUrl -split '\?')[0]
        try {
            $decoded = [System.Uri]::UnescapeDataString($pathPart)
        } catch {
            return @{ Status = 400; Reason = "Bad Request"; ContentType = "text/plain; charset=utf-8"; Bytes = [System.Text.Encoding]::UTF8.GetBytes("Bad Request"); Cache = "no-store" }
        }
        $clean = $decoded -replace '\\', '/'
        if ($clean -match '(^|/)\.\.(/|$)' -or $clean -eq '/deploy' -or $clean -like '/deploy/*' -or $clean -like '/.git*') {
            return @{ Status = 403; Reason = "Forbidden"; ContentType = "text/plain; charset=utf-8"; Bytes = [System.Text.Encoding]::UTF8.GetBytes("Forbidden"); Cache = "no-store" }
        }
        if ([string]::IsNullOrEmpty($clean) -or $clean -eq "/") {
            $rel = "index.html"
        } elseif ($clean.EndsWith("/")) {
            $rel = $clean.TrimStart('/') + "index.html"
        } else {
            $rel = $clean.TrimStart('/')
        }

        $candidate = [System.IO.Path]::GetFullPath((Join-Path $RootDir $rel))
        if (-not $candidate.StartsWith($rootPrefix, [System.StringComparison]::OrdinalIgnoreCase)) {
            return @{ Status = 403; Reason = "Forbidden"; ContentType = "text/plain; charset=utf-8"; Bytes = [System.Text.Encoding]::UTF8.GetBytes("Forbidden"); Cache = "no-store" }
        }
        if (-not (Test-Path -LiteralPath $candidate -PathType Leaf)) {
            return @{ Status = 404; Reason = "Not Found"; ContentType = "text/plain; charset=utf-8"; Bytes = [System.Text.Encoding]::UTF8.GetBytes("Not Found"); Cache = "no-store" }
        }

        $ext = [System.IO.Path]::GetExtension($candidate).ToLowerInvariant()
        $ctype = if ($mimeMap.ContainsKey($ext)) { $mimeMap[$ext] } else { "application/octet-stream" }
        $cache = if ($ext -eq ".html" -or $ext -eq ".htm") { "no-cache, must-revalidate" } else { "public, max-age=3600" }
        $bytes = [System.IO.File]::ReadAllBytes($candidate)
        return @{ Status = 200; Reason = "OK"; ContentType = $ctype; Bytes = $bytes; Cache = $cache }
    }

    # 优先尝试 Windows 自带 System.Net.HttpListener (监听 0.0.0.0 / +)
    $listener = New-Object System.Net.HttpListener
    $listener.Prefixes.Add("http://+:$Port/")
    $useHttpListener = $false
    try {
        $listener.Start()
        $useHttpListener = $true
    } catch {
        try { $listener.Close() } catch { }
        Write-Host "[提示] 当前非管理员权限，HttpListener 无法直接绑定 http://+:$Port/，已自动切换为免管理员 .NET TcpListener (0.0.0.0:$Port)..." -ForegroundColor Yellow
    }

    if ($useHttpListener) {
        Show-Banner "PowerShell 内置 (System.Net.HttpListener)"
        try {
            while ($listener.IsListening) {
                $ctx = $listener.GetContext()
                $req = $ctx.Request
                $res = $ctx.Response
                try {
                    if ($req.HttpMethod -ne "GET" -and $req.HttpMethod -ne "HEAD") {
                        $errBytes = [System.Text.Encoding]::UTF8.GetBytes("Method Not Allowed")
                        $res.StatusCode = 405
                        $res.ContentType = "text/plain; charset=utf-8"
                        $res.ContentLength64 = $errBytes.Length
                        $res.OutputStream.Write($errBytes, 0, $errBytes.Length)
                    } else {
                        $result = Resolve-StaticRequest $req.RawUrl
                        $res.StatusCode = $result.Status
                        $res.ContentType = $result.ContentType
                        $res.Headers["X-Content-Type-Options"] = "nosniff"
                        $res.Headers["Cache-Control"] = $result.Cache
                        $res.ContentLength64 = $result.Bytes.Length
                        if ($req.HttpMethod -ne "HEAD" -and $result.Bytes.Length -gt 0) {
                            $res.OutputStream.Write($result.Bytes, 0, $result.Bytes.Length)
                        }
                    }
                } finally {
                    $res.OutputStream.Close()
                }
            }
        } finally {
            $listener.Stop()
            $listener.Close()
        }
        return
    }

    # 免管理员兜底：纯 .NET TcpListener 监听 0.0.0.0:$Port
    Show-Banner "PowerShell 内置 (.NET TcpListener 0.0.0.0)"
    $tcp = New-Object System.Net.Sockets.TcpListener([System.Net.IPAddress]::Any, $Port)
    $tcp.Start()
    try {
        while ($true) {
            $client = $tcp.AcceptTcpClient()
            try {
                $client.ReceiveTimeout = 5000
                $stream = $client.GetStream()
                $reader = New-Object System.IO.StreamReader($stream, [System.Text.Encoding]::ASCII, $false, 1024, $true)
                $requestLine = $reader.ReadLine()
                if (-not [string]::IsNullOrWhiteSpace($requestLine)) {
                    while ($true) {
                        $hdr = $reader.ReadLine()
                        if ([string]::IsNullOrEmpty($hdr)) { break }
                    }
                    $parts = $requestLine -split ' '
                    $method = if ($parts.Length -ge 1) { $parts[0].ToUpperInvariant() } else { "GET" }
                    $rawUrl = if ($parts.Length -ge 2) { $parts[1] } else { "/" }

                    if ($method -ne "GET" -and $method -ne "HEAD") {
                        $body = [System.Text.Encoding]::UTF8.GetBytes("Method Not Allowed")
                        $headerText = "HTTP/1.1 405 Method Not Allowed`r`nContent-Type: text/plain; charset=utf-8`r`nContent-Length: $($body.Length)`r`nConnection: close`r`n`r`n"
                        $hBytes = [System.Text.Encoding]::ASCII.GetBytes($headerText)
                        $stream.Write($hBytes, 0, $hBytes.Length)
                        $stream.Write($body, 0, $body.Length)
                    } else {
                        $result = Resolve-StaticRequest $rawUrl
                        $headerText = "HTTP/1.1 $($result.Status) $($result.Reason)`r`nContent-Type: $($result.ContentType)`r`nContent-Length: $($result.Bytes.Length)`r`nX-Content-Type-Options: nosniff`r`nCache-Control: $($result.Cache)`r`nConnection: close`r`n`r`n"
                        $hBytes = [System.Text.Encoding]::ASCII.GetBytes($headerText)
                        $stream.Write($hBytes, 0, $hBytes.Length)
                        if ($method -ne "HEAD" -and $result.Bytes.Length -gt 0) {
                            $stream.Write($result.Bytes, 0, $result.Bytes.Length)
                        }
                    }
                    $stream.Flush()
                }
            } catch {
                # 忽略单个客户端断开异常
            } finally {
                $client.Close()
            }
        }
    } finally {
        $tcp.Stop()
    }
}

if ($Engine -eq "python") {
    $py = Find-PythonCommand
    if (-not $py) { throw "未检测到 Python 3" }
    Start-PythonEngine $py
} elseif ($Engine -eq "node") {
    if (-not (Get-Command "node" -ErrorAction SilentlyContinue)) { throw "未检测到 Node.js" }
    Start-NodeEngine
} elseif ($Engine -eq "powershell") {
    Start-PowerShellEngine
} else {
    $py = Find-PythonCommand
    if ($py) {
        Start-PythonEngine $py
    } elseif (Get-Command "node" -ErrorAction SilentlyContinue) {
        Start-NodeEngine
    } else {
        Start-PowerShellEngine
    }
}
