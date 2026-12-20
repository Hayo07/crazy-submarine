# 部署疯狂潜水艇

零构建静态游戏，保留根目录 HTML、CSS、JS 与整个 `assets/` 的相对位置。

## GitHub Pages

Settings → Pages → Deploy from a branch，选择 `main` 分支 `/` 根目录。

在线地址：https://hayo07.github.io/crazy-submarine/

## 本地运行

双击 `index.html`，或在项目目录运行 `python -m http.server 8080`，打开 `http://localhost:8080`。

Windows 可在 `C:/games/crazy-submarine` 下双击 `deploy/start-server.bat`，支持端口参数。

## 自托管

将运行文件与 `assets/` 上传到静态站点目录，例如 `/var/www/mj-ocean-salvage`。

- Windows 使用 `deploy/start-server.bat`；需要网络访问时按需运行 `deploy/open-firewall-8080.bat` 或对应 PowerShell 脚本，并配置服务器安全组。
- Nginx 参考 `deploy/nginx-ip.conf` 或 `deploy/nginx-https.conf`，替换根目录、示例域名与证书路径，验证配置后加载。
- 其他静态托管直接上传运行文件，无构建命令。

不要向网站目录上传 `.git`、测试记录或本机配置。首次点击游戏后音频才会解锁；更新素材后可刷新缓存。存档按站点来源隔离。
