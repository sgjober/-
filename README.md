# 免费更新二维码（GitHub Pages）

无需 Cloudflare 或其他第三方账号：

1. 在 GitHub 创建 Fine-grained Personal Access Token。
2. 给该 Token 授予此仓库的 Contents：Read and write 权限。
3. 打开 `https://sgjober.github.io/-/admin.html`。
4. 输入 Token，选择新二维码并保存。
5. 后台会把图片提交到 `consultation-code-v2.webp`，GitHub Pages 部署后所有访客即可看到。

Token 只保存在当前浏览器的 session storage，不会写入仓库或公开页面。

若提示“Resource not accessible by personal access token”，请不要使用只读的 Fine-grained Token：

1. 打开 https://github.com/settings/tokens
2. 创建 Classic Personal Access Token。
3. 勾选 `repo` 权限。
4. 重新生成后，将新 Token 粘贴到后台。