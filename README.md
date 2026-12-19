# happiness-home

## 小小火车 · 送狐狸回家

[`woodland-railway/`](woodland-railway/README.md) 是一款面向 iPad 的无文字 3D 木质铁路游戏，包含九关剧情和自由搭建模式。入口文件是 `woodland-railway/dist/index.html`，无需安装依赖或构建。

在仓库根目录运行 `python -m http.server 8000 --directory woodland-railway/dist`，然后用浏览器打开 `http://localhost:8000`。同一局域网内的 iPad 可将 `localhost` 换成电脑的局域网 IP 地址。

## 开发与验证

游戏脚本使用 JavaScript，采用两个空格缩进和小驼峰命名。修改脚本后可用 `node --check woodland-railway/dist/game.js` 检查语法，将路径替换为改动的文件。

安装 Node.js 后，在仓库根目录使用 PowerShell 运行全部测试。

```powershell
Get-ChildItem woodland-railway/tests/*.cjs | ForEach-Object {
  node $_.FullName
  if ($LASTEXITCODE -ne 0) { throw $_.Name }
}
```
