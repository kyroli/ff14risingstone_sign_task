const CONFIG = {
  owner: 'kyroli',                    // GitHub 用户名或组织名（Fork 后改为你自己的用户名）
  repo: 'ff14risingstone_sign_task',  // 包含工作流的仓库名
  workflowFile: 'daily.yml',          // .github/workflows/ 下的工作流文件名
  ref: 'master',                      // 工作流所在的默认分支名（如 master 或 main）
};

function triggerDailyTasks() {
  const token = (PropertiesService.getScriptProperties().getProperty('GITHUB_TOKEN') || '').trim();
  if (!token) {
    throw new Error('Missing GITHUB_TOKEN in Script Properties.');
  }

  const url = `https://api.github.com/repos/${CONFIG.owner}/${CONFIG.repo}/actions/workflows/${CONFIG.workflowFile}/dispatches`;
  const options = {
    method: 'post',
    contentType: 'application/json',
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
    },
    payload: JSON.stringify({ ref: CONFIG.ref }),
  };

  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      UrlFetchApp.fetch(url, options);
      console.log(`Triggered ${CONFIG.workflowFile} on ${CONFIG.owner}/${CONFIG.repo}@${CONFIG.ref}.`);
      return;
    } catch (err) {
      if (attempt === 2) throw err;
      console.error(`Attempt ${attempt} failed, retrying in 15s: ${err.message}`);
      Utilities.sleep(15000);
    }
  }
}
