# ⚡ 电磁定则模拟器 (EMR Simulator)

用 3D 模拟的手帮助学生理解三大电磁定则:

- **安培定则 / 右手螺旋定则**(直导线 & 螺线管)—— 求磁场方向、判断 N/S 极
- **Fleming 左手定则**(电动机)—— 已知磁场 B、电流 I 求受力 F
- **Fleming 右手定则**(发电机)—— 已知磁场 B、运动 v 求感应电流 I

每个定则都有 3D 演示 + 练习判分模式。

## 技术栈

Vite + React + Three.js (@react-three/fiber / drei) + zustand。纯前端静态站,无后端。

## 本地运行

```bash
npm install
npm run dev      # http://localhost:5180
```

## 构建

```bash
npm run build    # 产物在 dist/
```

## 部署

推送到 GitHub 后,`.github/workflows/deploy.yml` 会自动构建并发布到 GitHub Pages。
在仓库 **Settings → Pages → Build and deployment → Source** 选择 **GitHub Actions** 即可。
