# FF14 石之家签到脚本

使用上游 [StarHeartHunt/ff14risingstone_sign_task](https://github.com/StarHeartHunt/ff14risingstone_sign_task) 预构建镜像，通过 Google Apps Script 每日定时触发 GitHub Actions 完成签到。

> [!NOTE]
> **与上游仓库的差异说明：**
>
> 1. **改由 Google Apps Script 定时触发**：GitHub Actions 自带的 `schedule` 经常延迟数小时，高负载时还会直接漏跑且没有任何提醒。工作流仅保留 `workflow_dispatch`，通过 Google Apps Script 每天定时调用 GitHub API 启动，不再受定时调度队列影响。
> 2. **多账号与重试**：[`.github/workflows/daily.yml`](.github/workflows/daily.yml) 支持最多 5 个账号循环签到；单账号失败后间隔 5 分钟重试，最多尝试 3 次，每次使用全新容器。
> 3. **精简仓库**：移除上游源码与构建配置，运行时直接拉取上游镜像 `ghcr.io/starhearthunt/ff14risingstone_sign_task:master`。

## 使用方法

### 1. 配置仓库与 Secrets

Fork 本仓库（需先在 **Actions** 页面启用工作流），或者在自己的仓库中手动新建 [`.github/workflows/daily.yml`](.github/workflows/daily.yml)。

在 **Settings → Secrets and variables → Actions** 中添加 Repository secrets：

- **`COOKIE`**（必填）：石之家 `Cookie` 请求头中的 `ff14risingstones` 键值对（右值为 URL 编码后的结果），例：`ff14risingstones=s%3A1111.2222222%2F33333`。
- **`USER_AGENT`**（必填）：获取该 Cookie 时浏览器使用的完整 `User-Agent` 头（详见上游 [#17](https://github.com/StarHeartHunt/ff14risingstone_sign_task/issues/17)）。
- **`COOKIE_2` ~ `COOKIE_5`**（可选）：附加账号的 `COOKIE`。
- **`USER_AGENT_2` ~ `USER_AGENT_5`**（可选）：附加账号的 `USER_AGENT`，未设置时回退使用主账号值。

### 2. 创建 GitHub PAT

前往 [Fine-grained personal access tokens](https://github.com/settings/personal-access-tokens) 创建 Token（建议使用最小权限）：

- **Repository access**：`Only select repositories`，仅勾选目标仓库。
- **Permissions → Repositories**：仅将 `Actions` 设为 `Read and write`。

### 3. 配置 Google Apps Script 定时触发

1. 前往 [script.google.com](https://script.google.com) 新建项目，粘贴 [`google-apps-script/trigger.gs`](google-apps-script/trigger.gs)，按需修改顶部 `CONFIG` 并保存。
2. 在 **项目设置** 中确认时区，添加脚本属性 `GITHUB_TOKEN`。
3. 首次运行 `triggerDailyTasks` 完成授权（未验证应用提示选择 **高级 → 转至项目 → 允许**）。
4. 在 **触发器** 中为 `triggerDailyTasks` 添加定时触发：`时间驱动` → `天定时器`。

## 可选容器环境变量

如需调整默认行为，可在 [`.github/workflows/daily.yml`](.github/workflows/daily.yml) 的 `docker run` 中通过 `-e` 追加：

| 环境变量 | 说明 | 默认值 |
| :--- | :--- | :--- |
| `INPUT_BASE_URL` | 石之家 API 入口域名 | `https://apiff14risingstones.web.sdo.com` |
| `INPUT_CHECK_HOUSE_REMAIN` | 是否检查角色房屋拆除倒计时 | `false` |
| `INPUT_GET_SIGN_REWARD` | 是否自动领取当月可领取的签到奖励 | `true` |

> 更多说明与源码请参考上游仓库 [StarHeartHunt/ff14risingstone_sign_task](https://github.com/StarHeartHunt/ff14risingstone_sign_task)。

## 许可证

本仓库使用 [MIT 许可证](LICENSE)。
