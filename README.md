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

## 部署到 Cloudflare Pages

项目已包含 Pages Functions 和 KV 配置：

1. 在 Cloudflare 控制台创建一个 Pages 项目，并连接 GitHub 仓库。
2. 在项目设置中创建 KV 命名空间，例如 `handmade_qr_codes`。
3. 为生产环境绑定变量：
   - KV 绑定名：`QR_KV`
   - 环境变量：`ADMIN_PASSWORD`
4. 部署后访问 `https://你的Pages域名/admin.html`。
5. 输入 `ADMIN_PASSWORD` 登录，并上传二维码。