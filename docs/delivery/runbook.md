# 本地启动、验证与回滚手册

> 所有命令仅用于本地研发，不包含生产发布。本机可用 Node 22.18+ 与 pnpm 12.14.0；Netfree 使用锁定的 npm 依赖。若当前 shell 的默认 Node 版本漂移，可显式使用 `/Users/steven/.nvm/versions/node/v22.18.0/bin`。

## 1. Axiom UI 独立工程

```sh
cd ~/Developer/axiom-ui
pnpm install --frozen-lockfile
pnpm build
pnpm lint
pnpm format:check
pnpm test
pnpm docs:build
pnpm check:licenses
```

启动本地设计系统文档站：

```sh
pnpm docs:dev
# 浏览器打开 http://127.0.0.1:4180/
```

重新生成本地版本化产物并校验：

```sh
pnpm pack:local
pnpm check:release
```

产物位于 `releases/ujnzxw-axiom-*-0.1.0.tgz` 与 `releases/checksums.json`。它们可用于本地跨仓库联调；尚未发布到 npm 或远程私有 Registry。

真实 CLI 示例：

```sh
node packages/cli/dist/cli.js doctor
node packages/cli/dist/cli.js tokens
node packages/cli/dist/cli.js components "approval" --category ai
node packages/cli/dist/cli.js audit apps/docs/src
node packages/cli/dist/cli.js sync --to ../your-product
```

## 2. DeepWork Desktop

DeepWork 的消费产物已经保存在 `apps/desktop/vendor/axiom-ui/`，因此不依赖本机绝对路径：

```sh
cd ~/Developer/deepwork-harness
pnpm install --frozen-lockfile
pnpm desktop
```

若 `pnpm desktop` 需要重新构建，它会先构建 `@deepwork/design-system` 与 Desktop，然后启动 Electron。设计系统 Gallery 当前开发入口为：

```sh
pnpm design-system:dev
# http://127.0.0.1:4176/ （根 README 的 4175 是旧端口说明）
```

建议验收门禁：

```sh
pnpm typecheck
pnpm ui:governance
pnpm design-system:check
pnpm desktop:check
pnpm desktop:build
pnpm quality:fast
```

本轮已经生成真实 Electron 重构前后截图并完成五组桌面冒烟；项目悬停断言出现一次偶发失败，单独重跑通过。浏览器原型仍不能替代 Electron 验证。

## 3. Netfree 师生端与运维端

CSS、Icons 与 Vue 三个 Axiom 0.1.0 tarball 已固化到 `vendor/axiom-ui/`，`package.json` 与 `package-lock.json` 都使用仓库内相对路径，干净检出不再依赖兄弟目录。

```sh
cd ~/Developer/netfree-web
npm ci
npm run dev
```

本地无后端时，可只启动 Vite 进行界面检查：

```sh
VITE_DEV_FAKE_SESSION=true VITE_DEV_MOCK_HOME=true VITE_DEV_MOCK_SSE=true VITE_DISABLE_VUE_DEVTOOLS=1 ./node_modules/.bin/vite --host 127.0.0.1 --port 5173
```

- 运维管理端：`http://127.0.0.1:5173/`
- 师生端：`http://127.0.0.1:5173/chat/`
- 组件 Gallery：`http://127.0.0.1:5173/design-system/`

有真实后端时，按 `README.md` 配置 `.env` 后使用 `npm run dev`。

建议验收门禁：

```sh
vue-tsc --build --force
npm run lint
npm run format:check
npm run check:ui
npm run check:contrast
vitest run
vite build
python3 scripts/file_header.py --check
```

视觉基线位于 `tests/visual/visual.spec.ts-snapshots/`。更新前必须先查看实际页面与差异；推荐使用 `tests/visual/mock-api.ts` 固定后端状态，而不是盲目接受差异。

## 4. 回滚方式

本项目未发布到远程 Registry，也未操作生产环境，回滚局限在本地源码与依赖：

- **Axiom 版本回滚**：恢复上一版 `releases/*.tgz` 与 `checksums.json`，或从产品中移除对应 `file:` 依赖，让产品回到自身旧 Token/包装实现。
- **Netfree**：恢复 `package.json`、`package-lock.json`、`src/shared/styles/index.scss`、两个 `main.ts`，并回退 `App*` 包装与首页/工单页面改动；旧视觉快照未删除前可用于核对。
- **DeepWork**：恢复 `apps/desktop/package.json`、`pnpm-lock.yaml`、受影响 Renderer 文件与 `design-system` 组件；`apps/desktop/vendor/axiom-ui` 是新增目录，可单独移除而不影响原业务数据。
- **文档与截图**：`docs/` 与 `docs/visual-review/` 均为新增文档资产，回滚不影响产品运行。

回滚后重新运行各产品原有门禁，确认类型检查、业务测试与构建恢复，不通过强制 Git 历史改写或删除用户文件。
