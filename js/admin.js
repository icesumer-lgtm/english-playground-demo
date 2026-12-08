/* Operations / admin views. */
(function () {
  'use strict';

  const store = window.EP.store;
  const ui = window.EP.ui;
  const esc = ui.esc;

  function dashboard() {
    const pendingLeaders = store.state.leaders.filter((l) => l.status === 'pending');
    const pendingActivities = store.state.activities.filter((a) => a.status === 'pending_review');
    const openIncidents = store.getIncidents().filter((i) => i.status === 'open');
    const active = store.state.activities.filter((a) => ['recruiting', 'confirmed', 'ongoing'].includes(a.status));
    const registrations = store.state.registrations.filter((r) => r.status === 'confirmed');
    const completed = store.state.activities.filter((a) => a.status === 'completed');
    const maxCount = Math.max(1, ...store.state.leaders.map((leader) =>
      store.state.activities.filter((a) => a.leaderId === leader.id).length
    ));

    return `
      ${ui.pageHead({
        eyebrow: 'OPERATIONS CONSOLE',
        title: '运营总览',
        description: '准入、活动审核、事件处理和敏感操作追溯。安全与隐私指标优先于增长。',
        actions: '<span class="env-badge">DEMO 数据 · 非生产环境</span>'
      })}
      <section class="stats-grid">
        ${ui.statCard('待审领队', pendingLeaders.length, '未通过不能发布', 'users', 'amber')}
        ${ui.statCard('待审活动', pendingActivities.length, '安全字段和费用需逐项检查', 'clipboard', 'blue')}
        ${ui.statCard('未结事件', openIncidents.length, openIncidents.length ? '需要跟进处理' : '暂无待处理事件', 'alert', openIncidents.length ? 'red' : 'green')}
        ${ui.statCard('活跃活动', active.length, `${registrations.length} 条已确认报名`, 'calendar', 'teal')}
      </section>

      <section class="admin-dashboard-grid">
        <div class="content-card">
          <div class="card-title-row"><h2>待办审核</h2><a class="text-link" href="#/admin/activities">活动审核 ${ui.icon('arrowRight', 14)}</a></div>
          ${pendingActivities.length ? pendingActivities.map((a) => {
            const leader = store.getLeader(a.leaderId);
            return `<div class="review-row">
              <div><strong>${esc(a.title)}</strong><p>${esc(leader?.org || leader?.name)} · ${ui.fmtDate(a.startAt)} · ${esc(a.location)}</p></div>
              <div class="table-actions">
                <button class="btn btn-secondary btn-small" data-action="admin-view-activity" data-id="${a.id}">查看</button>
                <button class="btn btn-primary btn-small" data-action="approve-activity" data-id="${a.id}">通过</button>
                <button class="btn btn-danger-ghost btn-small" data-action="reject-activity" data-id="${a.id}">驳回</button>
              </div>
            </div>`;
          }).join('') : '<p class="subtle">没有待审核活动。</p>'}
          <div class="divider"></div>
          <div class="card-title-row"><h2>待审领队</h2><a class="text-link" href="#/admin/leaders">全部领队 ${ui.icon('arrowRight', 14)}</a></div>
          ${pendingLeaders.length ? pendingLeaders.map((leader) => `
            <div class="review-row">
              <div><strong>${esc(leader.name)} · ${esc(leader.org)}</strong><p>${esc(leader.bio)}</p></div>
              <div class="table-actions">
                <button class="btn btn-primary btn-small" data-action="approve-leader" data-id="${leader.id}">通过</button>
                <button class="btn btn-danger-ghost btn-small" data-action="reject-leader" data-id="${leader.id}">驳回</button>
              </div>
            </div>`).join('') : '<p class="subtle">没有待审核领队。</p>'}
        </div>

        <aside class="content-card">
          <div class="card-title-row"><h2>事件与安全</h2><a class="text-link" href="#/admin/incidents">全部 ${ui.icon('arrowRight', 14)}</a></div>
          ${openIncidents.length ? openIncidents.map((incident) => {
            const activity = store.getActivity(incident.activityId);
            return `<div class="incident-item">
              <div class="incident-head"><strong>${esc(incident.type)}</strong>${ui.statusBadge('incident', incident.status)}</div>
              <p>${esc(activity?.title || '未知活动')}</p>
              <p>${esc(incident.description)}</p>
              <button class="btn btn-secondary btn-small btn-block" data-action="resolve-incident" data-id="${incident.id}">记录处理结果</button>
            </div>`;
          }).join('') : '<div class="all-clear">' + ui.icon('shield', 30) + '<strong>暂无未结事件</strong><p>仍需保持活动当天人工值守。</p></div>'}
        </aside>
      </section>

      <section class="admin-dashboard-grid">
        <div class="content-card">
          <h2>领队活动数量</h2>
          ${store.state.leaders.map((leader) => {
            const count = store.state.activities.filter((a) => a.leaderId === leader.id).length;
            return `<div class="bar-row"><span>${esc(leader.name)}</span><div class="bar-track"><i style="width:${Math.round((count / maxCount) * 100)}%"></i></div><strong>${count}</strong></div>`;
          }).join('')}
        </div>
        <div class="content-card">
          <h2>基础数据</h2>
          <dl class="info-list compact">
            <div><dt>累计活动</dt><dd>${store.state.activities.length} 场</dd></div>
            <div><dt>已完成</dt><dd>${completed.length} 场</dd></div>
            <div><dt>报名记录</dt><dd>${store.state.registrations.length} 条（含取消/候补）</dd></div>
            <div><dt>任务记录</dt><dd>${store.state.submissions.length} 条</dd></div>
            <div><dt>审计日志</dt><dd>${store.state.auditLogs.length} 条</dd></div>
          </dl>
          <a class="btn btn-secondary btn-block" href="#/admin/audit">查看审计日志</a>
        </div>
      </section>
    `;
  }

  function leaders() {
    return `
      ${ui.pageHead({ eyebrow: 'SUPPLY REVIEW', title: '领队与机构', description: '未审核主体不能发布；暂停后不能创建新活动或继续招募。' })}
      <section class="content-card table-card">
        <div class="table-scroll">
          <table class="data-table">
            <thead><tr><th>领队 / 机构</th><th>城市</th><th>联系方式</th><th>活动数</th><th>状态</th><th>操作</th></tr></thead>
            <tbody>
              ${store.state.leaders.map((leader) => {
                const count = store.state.activities.filter((a) => a.leaderId === leader.id).length;
                return `<tr>
                  <td><div class="person-cell"><span class="avatar">${esc(leader.name.slice(0, 1))}</span><div><strong>${esc(leader.name)}</strong><small>${esc(leader.org)}</small></div></div></td>
                  <td>${esc(leader.city)}</td>
                  <td>${esc(leader.phone)}<small>安全联系：${esc(leader.safetyContact)}</small></td>
                  <td>${count}</td>
                  <td>${ui.statusBadge('leader', leader.status)}</td>
                  <td><div class="table-actions">
                    ${leader.status === 'pending' ? `
                      <button class="btn btn-primary btn-small" data-action="approve-leader" data-id="${leader.id}">通过</button>
                      <button class="btn btn-danger-ghost btn-small" data-action="reject-leader" data-id="${leader.id}">驳回</button>` : ''}
                    ${leader.status === 'approved' ? `<button class="btn btn-danger-ghost btn-small" data-action="suspend-leader" data-id="${leader.id}">暂停</button>` : ''}
                    ${leader.status === 'suspended' ? `<button class="btn btn-secondary btn-small" data-action="approve-leader" data-id="${leader.id}">恢复</button>` : ''}
                  </div></td>
                </tr>`;
              }).join('')}
            </tbody>
          </table>
        </div>
      </section>
    `;
  }

  function activities() {
    const list = [...store.state.activities].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    return `
      ${ui.pageHead({ eyebrow: 'ACTIVITY MODERATION', title: '活动审核与管理', description: '检查路线风险、人员配置、保险、费用和退改；可驳回、下架或暂停。' })}
      <section class="content-card table-card">
        <div class="table-scroll">
          <table class="data-table">
            <thead><tr><th>活动</th><th>组织者</th><th>时间</th><th>状态</th><th>报名</th><th>操作</th></tr></thead>
            <tbody>
              ${list.map((a) => {
                const leader = store.getLeader(a.leaderId);
                const counts = store.activityCounts(a);
                return `<tr>
                  <td><strong>${esc(a.title)}</strong><small>${esc(a.theme)} · ${esc(a.location)}</small></td>
                  <td>${esc(leader?.org || leader?.name)}<small>${esc(leader?.name)}</small></td>
                  <td>${ui.fmtDate(a.startAt)}<small>${ui.fmtTime(a.startAt)}</small></td>
                  <td>${ui.statusBadge('activity', a.status)}${a.reviewNote ? `<small>${esc(a.reviewNote)}</small>` : ''}</td>
                  <td>${counts.confirmed}/${a.capacity}<small>候补 ${counts.waitlist}</small></td>
                  <td><div class="table-actions">
                    <button class="btn btn-secondary btn-small" data-action="admin-view-activity" data-id="${a.id}">检查</button>
                    ${a.status === 'pending_review' ? `
                      <button class="btn btn-primary btn-small" data-action="approve-activity" data-id="${a.id}">通过</button>
                      <button class="btn btn-danger-ghost btn-small" data-action="reject-activity" data-id="${a.id}">驳回</button>` : ''}
                    ${['recruiting', 'confirmed', 'ongoing'].includes(a.status) ? `<button class="btn btn-danger-ghost btn-small" data-action="admin-takedown-activity" data-id="${a.id}">下架</button>` : ''}
                  </div></td>
                </tr>`;
              }).join('')}
            </tbody>
          </table>
        </div>
      </section>
    `;
  }

  function incidents() {
    const list = store.getIncidents();
    return `
      ${ui.pageHead({ eyebrow: 'INCIDENTS & COMPLAINTS', title: '投诉与安全事件', description: '普通领队不能删除事件记录；运营处理过程和结果会进入审计日志。' })}
      <section class="incident-list-admin">
        ${list.length ? list.map((incident) => {
          const activity = store.getActivity(incident.activityId);
          const leader = store.getLeader(activity?.leaderId);
          return `<article class="content-card incident-admin-card">
            <div class="incident-head">
              <div><span class="subtle">${esc(incident.id)}</span><h2>${esc(incident.type)}</h2></div>
              <div>${ui.statusBadge('incident', incident.status)}${incident.severity === 'high' ? ui.badge('高优先级', 'danger') : ui.badge('一般', 'neutral')}</div>
            </div>
            <p class="incident-activity">${esc(activity?.title || '活动已删除')} · ${esc(leader?.org || '')} · ${ui.fmtDateTime(incident.createdAt)}</p>
            <p>${esc(incident.description)}</p>
            ${incident.resolution ? `<div class="resolution-box"><strong>处理结果</strong><p>${esc(incident.resolution)}</p><span class="subtle">${incident.resolvedAt ? ui.fmtDateTime(incident.resolvedAt) : ''}</span></div>` : ''}
            ${incident.status === 'open' ? `<button class="btn btn-primary btn-small" data-action="resolve-incident" data-id="${incident.id}">记录处理结果</button>` : ''}
          </article>`;
        }).join('') : ui.emptyState('没有事件记录', '当前没有投诉或安全事件。')}
      </section>
    `;
  }

  function content() {
    const templates = Object.values(window.EP.data.TASK_TEMPLATES);
    return `
      ${ui.pageHead({ eyebrow: 'CONTENT GOVERNANCE', title: '场景任务模板', description: '首期只开放审核过的模板，不允许领队任意上传课程或教材。版权来源和版本需在正式内容库中维护。' })}
      <section class="content-template-grid">
        ${templates.map((template) => `
          <article class="content-card template-admin-card">
            <div class="template-icon">${ui.icon(template.id === 'museum' ? 'clipboard' : template.id === 'city' ? 'map' : 'leaf', 28)}</div>
            <div class="event-title-row"><h2>${esc(template.name)}</h2>${ui.badge('Demo 已审核', 'success')}</div>
            <p>${esc(template.description)}</p>
            <p class="subtle">${template.tasks.length} 个任务 · ${template.words.length} 个核心词 · ${template.sentences.length} 个句式</p>
            <div class="chip-cloud">${template.words.map((word) => `<span>${esc(word)}</span>`).join('')}</div>
            <dl class="info-list compact">
              <div><dt>版权来源</dt><dd>Demo 原创示例，正式版需登记</dd></div>
              <div><dt>安全审核</dt><dd>仅限低风险、成人陪同场景</dd></div>
              <div><dt>版本</dt><dd>v1.0</dd></div>
            </dl>
          </article>`).join('')}
      </section>
    `;
  }

  function audit() {
    const logs = store.state.auditLogs;
    return `
      ${ui.pageHead({ eyebrow: 'AUDIT TRAIL', title: '审计日志', description: '审核、敏感信息查看、费用状态、签到补录、事件处理和数据导出均应留痕。Demo 仅展示本地记录。' })}
      <section class="content-card table-card">
        <div class="table-scroll">
          <table class="data-table">
            <thead><tr><th>时间</th><th>操作人</th><th>动作</th><th>对象 / 详情</th></tr></thead>
            <tbody>${logs.map((log) => `<tr>
              <td>${ui.fmtDateTime(log.at)}</td><td>${esc(log.actor)}</td><td><strong>${esc(log.action)}</strong></td><td>${esc(log.detail)}</td>
            </tr>`).join('')}</tbody>
          </table>
        </div>
      </section>
    `;
  }

  window.EP.adminViews = { dashboard, leaders, activities, incidents, content, audit };
})();
