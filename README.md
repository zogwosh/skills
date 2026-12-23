# skills

个人 Agent Skills 的单一源头仓库（Single Source of Truth），支持通过 [magpie](https://usemagpie.ai/docs/library) 导入并分发到各个 Coding Harness（Claude Code、Codex、Gemini CLI、OpenCode、Cursor、Copilot CLI、Goose 等）。

## 目录结构

```text
.
├── skills/                    # 可分发的 skills（保持单层扁平）
│   └── <skill-name>/
│       ├── SKILL.md           # 必需：YAML frontmatter + 核心指令
│       ├── references/        # 可选：按需加载的参考文档
│       ├── scripts/           # 可选：辅助脚本（需自包含）
│       └── assets/            # 可选：模板与静态资源
├── templates/
│   └── skill-template/        # 新建 skill 的起点模板（用 .tmpl 后缀避免被 magpie 扫描）
│       └── SKILL.md.tmpl
├── scripts/
│   └── validate.ts            # TypeScript 校验脚本（Node 26 LTS 原生运行）
└── .github/workflows/
    └── validate.yml           # CI 自动类型检查与 skill 校验
```

## 已有 Skills

| Skill | 说明 |
| :--- | :--- |
| [`capture-lesson`](skills/capture-lesson/SKILL.md) | 根据会话上下文总结问题与根因，并按 L1–L5 阶梯（优先 lint / 静态校验）提出最小化防复发方案；升级到 L5 时联动 `skill-creator`。 |
| [`coding-mode`](skills/coding-mode/SKILL.md) | 在实现或修改代码时按三条约束工作：保证不留下兼容旧代码的实现、不写注释、从根源解决问题。 |
| [`skill-creator`](skills/skill-creator/SKILL.md) | 按渐进式披露（trigger metadata → 精简 `SKILL.md` → 按需加载 `references/` / `scripts/` / `assets/`）设计、创建或重构可复用 Agent Skill。 |

## 新增 Skill

1. 复制模板到 `skills/` 并去掉 `.tmpl` 后缀：

   ```bash
   cp -r templates/skill-template skills/<your-skill-name>
   mv skills/<your-skill-name>/SKILL.md.tmpl skills/<your-skill-name>/SKILL.md
   ```

2. 修改 `SKILL.md` 的 frontmatter：
   - `name`：与目录名一致，小写 kebab-case（2–50 字符）。
   - `description`：写清“做什么 + 何时触发”。
3. 保持每个 Skill 目录**自包含**：不要用 `../` 引用目录外的文件，不要写死某个 harness 的私有路径。
4. 本地校验：

   ```bash
   npm run typecheck
   npm run validate
   ```

## 使用 magpie 导入与分发

- **从 GitHub 导入（推荐多机同步）**：在 `magpie` 的 `Library › Skills` 中添加本仓库，再勾选需要分发的 agents。`magpie` 会定期检查 GitHub 更新，也可以手动执行：

  ```bash
  magpie library skill update
  ```

- **从本地目录导入（高频迭代）**：克隆本仓库后，直接在 `magpie` 中添加本地 `skills/` 目录或单个 skill 目录。
- **同步到已安装 agents**：

  ```bash
  magpie library sync
  ```

## 开发与校验

环境要求：Node.js `>=26.0.0`（最新 LTS，Lithium）。

```bash
npm install
npm run typecheck   # tsc --noEmit
npm run validate    # 校验目录结构、frontmatter、相对链接、基础密钥扫描
```
