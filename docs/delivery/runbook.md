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

DeepWork 使用零 Chroma Grayscale 的 DeepWork Theme，并以 `467dbf5` 为产品视觉基准渐进精修。首页、侧边栏与 Composer 的 A/B/C 真实 Electron 对照见 [视觉精修报告](../reports/deepwork-visual-refinement.html)。本轮 Desktop 类型检查、38 项测试、Design System 59 项、架构/UI 治理、构建及默认/合成 Provider Electron 窗口冒烟通过；浏览器原型不能替代 Electron 验证。

## 3. Netfree 师生端与运维端

Netfree 为生产视觉兼容模式，当前运行时不加载 Axiom CSS/组件或主题桥。视觉基线为 `9cfbd3c`，恢复提交为 `e5f9066`；`package.json` / `package-lock.json` 已移除 Axiom 依赖。

```sh
cd ~/Developer/netfree-web
npm ci
npm run dev
```

本地无后端或登录服务时，可启动固定数据免登录演示：

```sh
npm run demo
```

- 运维管理端：`http://127.0.0.1:5199/overview`
- 师生端：`http://127.0.0.1:5199/chat/`
- 组件 Gallery：`http://127.0.0.1:5199/design-system/`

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

视觉基线位于 `tests/visual/visual.spec.ts-snapshots/`。任何视觉修改都需先获得明确授权；恢复验证使用 [A/B/C 对照报告](../reports/netfree-visual-recovery.html)，不要盲目接受快照差异。

## 4. 回滚方式

本项目未发布到远程 Registry，也未操作生产环境，回滚局限在本地源码与依赖：

- **Axiom 版本回滚**：恢复上一版 `releases/*.tgz` 与 `checksums.json`，或从产品中移除对应 `file:` 依赖，让产品回到自身旧 Token/包装实现。
- **Netfree**：当前视觉恢复以 `e5f9066` 为基线；回滚 Axiom 迁移需恢复 `9cfbd3c` 原始实现。保护未提交工作的备份分支为 `backup/netfree-demo-20261216`。
- **DeepWork**：`apps/desktop/vendor/axiom-ui` 中 CSS 主题需与 Axiom DeepWork 中性主题同步；回滚到上一版只需恢复旧 tarball 与 `pnpm-lock.yaml`。
- **文档与截图**：`docs/` 与 `docs/visual-review/` 均为新增文档资产，回滚不影响产品运行。

回滚后重新运行各产品原有门禁，确认类型检查、业务测试与构建恢复，不通过强制 Git 历史改写或删除用户文件。
