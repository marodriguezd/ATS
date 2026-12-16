# ATS Resume Suite

一个**透明、启发式的简历与 ATS 可读性分析及优化工具**。它检查文档结构、文本提取顺序、关键词对齐、证据质量和格式如何影响自动化筛选流程，并为每项发现给出观察说明与局限性。

分数是**启发式审计信号（每个类别 0–100），不是录用结果的预测**。本项目**不**复现任何专有 ATS 产品（Workday、Taleo、Greenhouse、Lever、iCIMS、SAP SuccessFactors），其内部机制属于专有信息，且因雇主配置而异。本项目不声称兼容性认证、录用概率，也不声称与厂商系统等效。

[![CI](https://github.com/marodriguezd/ATS/actions/workflows/ci.yml/badge.svg)](https://github.com/marodriguezd/ATS/actions/workflows/ci.yml)
[![Demo](https://img.shields.io/badge/Demo-GitHub%20Pages-emerald?style=flat&logo=github)](https://marodriguezd.github.io/ATS/)

在线演示（静态独立应用，无后端）：https://marodriguezd.github.io/ATS/

[English](README.md) · [Español](README_ES.md) · [Deutsch](README_DE.md) · [Français](README_FR.md) · [Italiano](README_IT.md) · **中文**

## 截图

![上传简历](docs/screenshots/01-upload.png)

![按类别评分的分析](docs/screenshots/02-analysis-scores.png)

![与职位匹配](docs/screenshots/03-job-match.png)

![自动修复与导出](docs/screenshots/04-autofix-export.png)

## 它能做什么 / 不能做什么

能做：

- 从 PDF/DOCX/TXT 中提取文本，并给出版式风险信号（多栏阅读顺序、表格、页数）。
- 检测标准简历章节（ES/EN，不区分重音符号），并严格区分 `experience` 与 `projects`。
- 提取联系方式（邮箱/电话/LinkedIn/GitHub）并做校验（例如年份绝不会被误认为电话号码）。
- 将职位描述分析为 REQUIRED / PREFERRED / CONTEXTUAL 关键词信号。
- 通过有文档记录的词法别名类别匹配关键词（EXACT / ALIAS / NORMALIZED / RELATED / ABSENT）：这是词法匹配，不是真正的 NLP 语义。
- 对 Parseability、Keyword Alignment、Evidence Strength 和 Formatting Risk 评分，并在每次响应中为每个类别给出解释与局限性。
- 提供安全的自动修复：仅重排与规范化。缺失的数据保持缺失，并以明确警告标出；绝不编造事实内容。
- 导出规范的、适合 ATS 的 PDF（A4）、DOCX 和 TXT，并有导出→再解析不变量测试覆盖。
- 可选地借助 LLM 改写，遵循严格的真实性规则（不编造指标、雇主或日期），并有确定性的真实回退方案。
- 删除它所保存的内容，可逐项删除或一次性清空：单条分析、一份已保存简历及其全部分析、一个职位描述（其分析保留但解除关联），或经确认后一次性清除全部简历、职位与分析。同样的删除在独立演示中同样有效，作用于其本地存储。

不能做：

- 复现、模拟或保证任何商业 ATS 的行为。
- 承诺兼容性结果、认证或录用可能性。
- 编造工作经历、日期、学历、联系方式或指标。

## 架构

- **后端**（`backend/`）：FastAPI + SQLAlchemy/SQLite。核心模块：`ats_parser`、`sections`、`synonyms`、`scorer`、`llm_engine`、`auto_fixer`、`exporter`。数据库在应用生命周期内通过 `init_db()` 确定性初始化（导入无副作用）。API 使用 Pydantic 模式、上传校验（扩展名 + 魔数 + 大小上限）、显式 CORS 来源（不使用带凭据的通配符）以及清晰的 4xx/5xx 错误：简历缺失时返回 404，绝不用演示数据替代。
- **独立版**（`frontend/src/lib/`）：规范的 `domain.ts` 镜像后端行为，供 GitHub Pages 离线使用；`standaloneEngine.ts` 运行相同的审计/自动修复流水线。合成的 `[DEMO]` 样本与用户数据严格分离，API 客户端会记录每项结果由哪个引擎产生，简历缺失时明确报错。
- **单一事实来源**：关键词同义词表和每条引擎消息都存放在共享 JSON 文件中（`frontend/src/lib/i18n/synonyms.json`、`engine_messages.json`），两个引擎都逐字加载。任何引擎都不保留私有副本。
- **一致性**：`shared/fixtures/ats_conformance.json` 固定了 32 个用例（章节、关键词类别以及严格的不匹配，如 Git 不能因 GitHub 得分）；后端 `pytest` 与前端 `vitest` 都精确执行这些用例，使两个引擎保持语义一致。

## 评分方法

有职位描述时：关键词 0.40 / 证据 0.25 / 可解析性 0.20 / 格式 0.15。没有时：证据 0.40 / 可解析性 0.35 / 格式 0.25（关键词匹配被排除，计 0 分）。扣分规则记录在代码中（例如多栏版式 −25 并标为*风险*，缺少邮箱 −30）。没有结果指向的孤立数字不算成就证据。每个类别都在 API 响应中返回解释及其局限性。

## 真实性保障

1. 自动修复与 LLM 路径绝不引入源文档中不存在的邮箱、电话、公司、日期、学历或指标。
2. LLM 提示词禁止编造；要点与摘要输出都经过模式校验和指标过滤（源文档中任何地方都不存在的指标会被拒绝，转而采用真实回退）。客户端解析器遵循同一规则：没有摘要章节的简历解析为空摘要，绝不编造。
3. 只宣传已实现的提供方（`gemini`、`heuristic`、`local_hf`），且 `provider` 确实决定行为。
4. 由 `backend/tests/test_factuality.py`（5 个不变量测试）覆盖，出现回归时会明确失败。

## 安全模型

- **服务器模式**：设置是事实来源。在应用中保存的 Gemini 密钥和提供方决定每一次改写；环境变量中的 `GEMINI_API_KEY`（见 `backend/.env.example`）仅在没有保存任何内容时作为回退。`GET /api/settings/` 只返回配置标志，绝不返回密钥材料。系统强制执行提供方白名单。
- **纯浏览器模式**：任何密钥都存放在 `localStorage` 中，按设计可被 XSS 读取；界面会明确说明这一点。不记录任何机密（Gemini 密钥通过请求头传递，绝不出现在 URL 中）。
- CORS 使用来自环境的显式来源，方法限制为 GET/POST/DELETE；上传有大小上限（`MAX_UPLOAD_BYTES`，默认 10 MB）并校验魔数。

## 本地开发

前置要求：Python 3.12、Node 24+、pnpm。

```bash
./start.sh                 # venv + deps + backend :8000 + frontend :3000
./start.sh --backend-only
./start.sh --frontend-only
```

手动安装：

```bash
python3 -m venv backend/venv
./backend/venv/bin/pip install -r backend/requirements.txt
./backend/venv/bin/uvicorn app.main:app --app-dir ./backend --host 127.0.0.1 --port 8000
pnpm --prefix frontend install
pnpm --prefix frontend dev
```

## 测试：Gauntlet

一条命令按顺序运行全部检查：格式检查、lint（警告视为错误）、类型检查、两套完整测试套件以及护栏测试。CI 在每个拉取请求中运行完全相同的脚本：

```bash
./gauntlet.sh
```

生产构建单独验证（且在每次 Pages 部署时验证）：

```bash
GITHUB_PAGES=true pnpm --prefix frontend build
```

## GitHub Pages 部署

Pages 仅托管静态独立应用（`frontend/out`），不托管 FastAPI 后端。`deploy-pages.yml` 在构建前运行 lint、类型检查和测试；`ci.yml` 还在每次推送和拉取请求时运行后端套件。

## 局限性

- 词法别名匹配，而非语义理解；RELATED 匹配因此被降权。
- 版式分析是启发式的（基于坐标分组）；复杂设计仍可能解析不佳。
- SQLite 是单文件本地持久化，没有迁移框架（通过 `init_db()` 确定性地 `create_all`；若模式变大，可引入 Alembic）。
- LLM 辅助质量取决于提供方的可用性；离线回退只做改写，绝不编造。

## 许可证

GPL-3.0-only：见 [LICENSE](LICENSE)。Copyright (C) 2026 Miguel Ángel
Rodríguez Dalí。依赖项保留其各自的宽松许可证
（MIT / BSD / Apache-2.0 / ISC），均与 GPL-3.0 兼容。
