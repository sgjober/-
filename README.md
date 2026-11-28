# 手工活咨询网站

## 本地运行和管理二维码

```bash
npm start
```

打开 `http://localhost:3000/admin`，默认管理员密码为 `admin123`。

建议通过环境变量设置独立密码：

```bash
ADMIN_PASSWORD='设置一个新密码' npm start
```

上传的二维码会保存到 `uploads/qrcode.png` 或对应图片格式，并由首页读取。部署到支持 Node 的服务器时，二维码会对所有访客生效。

## 静态站点模式

直接部署到 GitHub Pages 时，后台的替换结果保存在当前浏览器的本地存储中，不会同步到其他访客的设备。

## 部署到 Render，实现所有访客实时看到

仓库已包含 `render.yaml` 配置：

1. 在 Render 控制台选择 `New` → `Blueprint`。
2. 连接该 GitHub 仓库。
3. 部署后，在 Render 的 `Environment` 页面查看由系统生成的 `ADMIN_PASSWORD`。
4. 访问 `https://你的站点地址/admin.html` 登录并上传二维码。

部署完成后，二维码会保存在 Node.js 服务的 `uploads` 目录中，首页会对所有访客读取同一张图片。

## 免费更新二维码（GitHub Pages）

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