/* Leader / organizer views. */
(function () {
  'use strict';

  const store = window.EP.store;
  const ui = window.EP.ui;
  const esc = ui.esc;

  const FEE_STATUS = {
    unpaid: ['待确认缴费', 'warning'],
    paid: ['已缴费', 'success'],
    waived: ['免缴', 'neutral']
  };

  const REFUND_STATUS = {
    none: ['无退款', 'neutral'],
    pending: ['退款待处理', 'warning'],
    processing: ['退款处理中', 'info'],
    completed: ['已退款', 'success'],
    rejected: ['退款未通过', 'danger']
  };

  function feeBadge(status) {
    const [label, tone] = FEE_STATUS[status] || [status || '未登记', 'neutral'];
    return ui.badge(label, tone);
  }

  function refundBadge(status) {
    if (!status || status === 'none') return '';
    const [label, tone] = REFUND_STATUS[status] || [status, 'warning'];
    return ui.badge(label, tone);
  }

  function maskPhone(phone) {
    const value = String(phone || '');
    if (value.includes('*')) return value;
    return value.length >= 7 ? `${value.slice(0, 3)}****${value.slice(-4)}` : value;
  }

  function myActivities() {
    return store.state.activities.filter((activity) => activity.leaderId === store.state.session.leaderId);
  }

  function actionButtons(activity) {
    const id = activity.id;
    const buttons = [];
    if (['draft', 'rejected'].includes(activity.status)) {
      buttons.push(`<a class="btn btn-primary btn-small" href="#/leader/activity/${id}/edit">继续编辑</a>`);
    }
    if (activity.status === 'pending_review') {
      buttons.push(`<a class="btn btn-secondary btn-small" href="#/leader/activity/${id}">查看审核</a>`);
    }
    if (activity.status === 'recruiting') {
      const counts = store.activityCounts(activity);
      const enough = counts.confirmed >= activity.minParticipants;
      buttons.push(`<button class="btn btn-primary btn-small" data-action="confirm-activity" data-id="${id}" ${enough ? '' : 'disabled title="达到最低成行人数后可确认"'}>确认成行</button>`);
    }
    if (activity.status === 'confirmed') {
      buttons.push(`<a class="btn btn-secondary btn-small" href="#/leader/activity/${id}/live">现场名单</a>`);
      buttons.push(`<button class="btn btn-primary btn-small" data-action="start-activity" data-id="${id}">开始活动</button>`);
    }
    if (activity.status === 'ongoing') {
      buttons.push(`<a class="btn btn-primary btn-small" href="#/leader/activity/${id}/live">进入现场模式</a>`);
      buttons.push(`<button class="btn btn-secondary btn-small" data-action="complete-activity" data-id="${id}">结束活动</button>`);
    }
    if (activity.status === 'completed') {
      buttons.push(`<a class="btn btn-secondary btn-small" href="#/leader/activity/${id}">活动台账</a>`);
      buttons.push(`<a class="btn btn-primary btn-small" href="#/leader/activity/${id}/review">${store.state.reviews[id] ? '编辑复盘' : '填写复盘'}</a>`);
    }
    if (['recruiting', 'confirmed', 'ongoing'].includes(activity.status)) {
      buttons.push(`<button class="btn btn-ghost btn-small text-danger" data-action="cancel-activity" data-id="${id}">取消</button>`);
    }
    return buttons.join('');
  }

  function dashboard() {
    const leader = store.getLeader(store.state.session.leaderId);
    const activities = myActivities();
    const upcoming = activities.filter((a) => ['recruiting', 'confirmed', 'ongoing'].includes(a.status));
    const pendingReview = activities.filter((a) => a.status === 'pending_review').length;
    const participants = upcoming.reduce((sum, a) => sum + store.activityCounts(a).confirmed, 0);
    const openIncidents = store.getIncidents().filter((i) => i.status === 'open' && activities.some((a) => a.id === i.activityId)).length;
    const next = [...upcoming].sort((a, b) => new Date(a.startAt) - new Date(b.startAt))[0];

    return `
      ${ui.pageHead({
        eyebrow: 'LEADER WORKSPACE',
        title: `${esc(leader?.name || '领队')}的工作台`,
        description: '先保障人数与安全，再让英语任务和家长成果自然发生。',
        actions: `<a class="btn btn-primary" href="#/leader/activity/new/edit">${ui.icon('plus', 17)} 创建活动</a>`
      })}
      ${leader?.status !== 'approved' ? `<div class="info-callout warning">${ui.icon('alert', 18)}<span>你的领队资料尚未通过审核，当前不能公开发布活动。</span></div>` : ''}
      ${pendingReview ? `<div class="info-callout">${ui.icon('clock', 18)}<span>有 ${pendingReview} 场活动正在等待运营审核。审核通过后会进入招募列表。</span></div>` : ''}
      <section class="stats-grid">
        ${ui.statCard('即将开展', `${upcoming.length} 场`, '招募、已成行或进行中', 'calendar', 'green')}
        ${ui.statCard('已确认孩子', `${participants} 人`, '跨 upcoming 活动合计', 'users', 'blue')}
        ${ui.statCard('待审核活动', `${pendingReview} 场`, '通过后可招募', 'clipboard', 'amber')}
        ${ui.statCard('未结事件', `${openIncidents} 件`, '投诉、受伤或异常', 'alert', openIncidents ? 'red' : 'green')}
      </section>

      <section class="leader-dashboard-grid">
        <div class="content-card">
          <div class="card-title-row"><h2>最近活动</h2><a class="text-link" href="#/leader/activities">全部 ${ui.icon('arrowRight', 14)}</a></div>
          ${next ? `
            <div class="leader-next-event">
              <div class="event-date-block"><strong>${new Date(next.startAt).getDate()}</strong><span>${new Intl.DateTimeFormat('zh-CN', { month: 'short' }).format(new Date(next.startAt))}</span></div>
              <div class="leader-next-main">
                <div class="event-title-row"><h3>${esc(next.title)}</h3>${ui.statusBadge('activity', next.status)}</div>
                <p>${ui.fmtRange(next.startAt, next.endAt)}</p>
                <p>${ui.icon('map', 15)} ${esc(next.location)}</p>
                <div class="leader-next-actions">${actionButtons(next)}</div>
              </div>
            </div>` : ui.emptyState('还没有即将开展的活动', '创建一场低风险公园活动，开始验证报名与任务闭环。', '<a class="btn btn-primary" href="#/leader/activity/new/edit">创建活动</a>')}
          <div class="activity-mini-list">
            ${upcoming.filter((a) => a.id !== next?.id).slice(0, 3).map((a) => {
              const counts = store.activityCounts(a);
              return `<a href="#/leader/activity/${a.id}" class="activity-mini-row">
                <div><strong>${esc(a.title)}</strong><span>${ui.fmtDate(a.startAt)} · ${counts.confirmed}/${a.capacity} 人</span></div>
                ${ui.statusBadge('activity', a.status)}
              </a>`;
            }).join('')}
          </div>
        </div>
        <aside class="content-card leader-checklist">
          <h2>活动前检查</h2>
          <ol class="checklist">
            <li><span>1</span><div><strong>场地与路线</strong><p>完成踩点，确认风险、集合点、撤离点和最近医院。</p></div></li>
            <li><span>2</span><div><strong>人员与保险</strong><p>明确总负责人、签到人和每组成人，核对保险。</p></div></li>
            <li><span>3</span><div><strong>费用与授权</strong><p>公示分项费用、退改规则，分别取得隐私和影像授权。</p></div></li>
            <li><span>4</span><div><strong>名单与任务</strong><p>分组、打印紧急信息表，准备任务卡和急救包。</p></div></li>
          </ol>
          <button class="btn btn-secondary btn-block" data-action="copy-checklist">复制行前清单到微信群</button>
        </aside>
      </section>
    `;
  }

  function activities() {
    const list = myActivities().sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    return `
      ${ui.pageHead({
        eyebrow: 'ACTIVITIES',
        title: '我的活动',
        description: '从草稿、送审、招募到现场交付和复盘，所有状态都在这里。',
        actions: `<a class="btn btn-primary" href="#/leader/activity/new/edit">${ui.icon('plus', 17)} 创建活动</a>`
      })}
      <section class="content-card table-card">
        <div class="table-scroll">
          <table class="data-table">
            <thead><tr><th>活动</th><th>时间</th><th>状态</th><th>报名</th><th>费用/人</th><th>操作</th></tr></thead>
            <tbody>
              ${list.map((a) => {
                const counts = store.activityCounts(a);
                return `<tr>
                  <td><a class="table-primary-link" href="#/leader/activity/${a.id}">${esc(a.title)}</a><small>${esc(a.theme)} · ${esc(a.location)}</small></td>
                  <td>${ui.fmtDate(a.startAt)}<small>${ui.fmtTime(a.startAt)}–${ui.fmtTime(a.endAt)}</small></td>
                  <td>${ui.statusBadge('activity', a.status)}${a.reviewNote ? `<small title="${esc(a.reviewNote)}">审核备注</small>` : ''}</td>
                  <td><strong>${counts.confirmed}</strong> / ${a.capacity}<small>候补 ${counts.waitlist}</small></td>
                  <td>${ui.money(store.activityTotal(a))}</td>
                  <td><div class="table-actions">${actionButtons(a)}<a class="btn btn-ghost btn-small" href="#/leader/activity/${a.id}">详情</a></div></td>
                </tr>`;
              }).join('')}
            </tbody>
          </table>
        </div>
      </section>
    `;
  }

  function manage(id) {
    const activity = store.getActivity(id);
    if (!activity || activity.leaderId !== store.state.session.leaderId) {
      return ui.emptyState('活动不存在或无权访问', '请返回我的活动。', '<a class="btn btn-primary" href="#/leader/activities">我的活动</a>');
    }
    const groups = store.getGroupsForActivity(id);
    const regs = store.getRegistrations(id);
    const confirmed = regs.filter((r) => r.status === 'confirmed');
    const waitlist = regs.filter((r) => r.status === 'waitlist');
    const counts = store.activityCounts(activity);
    const incidents = store.getIncidents(id);
    const review = store.state.reviews[id];
    const total = store.activityTotal(activity);

    return `
      <a class="back-link" href="#/leader/activities">${ui.icon('arrowLeft', 16)} 返回我的活动</a>
      ${ui.pageHead({
        eyebrow: 'ACTIVITY MANAGEMENT',
        title: activity.title,
        description: `${ui.fmtRange(activity.startAt, activity.endAt)} · ${activity.location}`,
        actions: `<div class="page-action-group">${ui.statusBadge('activity', activity.status)}${actionButtons(activity)}</div>`
      })}
      ${activity.reviewNote && ['rejected', 'recruiting'].includes(activity.status) ? `<div class="info-callout ${activity.status === 'rejected' ? 'danger' : ''}">${ui.icon('info', 18)}<span><strong>审核备注：</strong>${esc(activity.reviewNote)}</span></div>` : ''}
      <section class="stats-grid compact">
        ${ui.statCard('已确认', `${counts.confirmed} / ${activity.capacity}`, `最低 ${activity.minParticipants} 人成行`, 'users', 'blue')}
        ${ui.statCard('已签到', counts.checkedIn, `已签退 ${counts.checkedOut}`, 'checkCircle', 'teal')}
        ${ui.statCard('未签退', counts.missingCheckout, counts.missingCheckout ? '活动结束前必须核对' : '暂无未签退孩子', 'shield', counts.missingCheckout ? 'red' : 'green')}
        ${ui.statCard('候补', counts.waitlist, '名额释放后可递补', 'clock', 'amber')}
      </section>

      <div class="manage-grid">
        <section class="content-card">
          <div class="card-title-row">
            <div><h2>报名与分组</h2><p class="subtle">联系方式和健康信息仅用于本场安全管理；查看敏感信息会记录审计日志。</p></div>
            <button class="btn btn-secondary btn-small" data-action="export-roster" data-id="${id}">${ui.icon('download', 15)} 导出名单</button>
          </div>
          <div class="table-scroll">
            <table class="data-table roster-table">
              <thead><tr><th>孩子</th><th>小组</th><th>家长 / 电话</th><th>费用状态</th><th>出勤</th><th>敏感信息</th></tr></thead>
              <tbody>
                ${confirmed.map((reg) => `
                  <tr>
                    <td><strong>${esc(reg.childNickname)}</strong><small>${esc(reg.childAge)} 岁 · ${esc(reg.allergies || '无过敏信息')}</small></td>
                    <td>
                      <select class="table-select" data-action="assign-group" data-id="${reg.id}" aria-label="为${esc(reg.childNickname)}分配小组">
                        <option value="">未分组</option>
                        ${groups.map((g) => `<option value="${g.id}" ${reg.groupId === g.id ? 'selected' : ''}>${esc(g.name)} · ${esc(g.adult)}</option>`).join('')}
                      </select>
                    </td>
                    <td>${esc(reg.parentName)}<small>${esc(maskPhone(reg.phone))}</small></td>
                    <td><select class="table-select" data-action="set-fee-status" data-id="${reg.id}" aria-label="缴费状态">
                      ${Object.entries(FEE_STATUS).map(([value, [label]]) => `<option value="${value}" ${reg.feeStatus === value ? 'selected' : ''}>${label}</option>`).join('')}
                    </select><small>${ui.money(reg.feeAmount || total)}</small>
                    <select class="table-select refund-select" data-action="set-refund-status" data-id="${reg.id}" aria-label="退款状态">
                      ${Object.entries(REFUND_STATUS).map(([value, [label]]) => `<option value="${value}" ${(reg.refundStatus || 'none') === value ? 'selected' : ''}>${label}</option>`).join('')}
                    </select></td>
                    <td>${ui.statusBadge('attendance', reg.attendance)}${reg.checkedOutTo ? `<small>接走：${esc(reg.checkedOutTo)}</small>` : ''}</td>
                    <td><button class="text-btn" data-action="view-registration" data-id="${reg.id}">查看详情</button></td>
                  </tr>`).join('')}
              </tbody>
            </table>
          </div>
          ${waitlist.length ? `<div class="waitlist-box"><h3>候补名单（${waitlist.length}）</h3>${waitlist.map((reg) => `
            <div class="waitlist-row"><span>${esc(reg.childNickname)} · ${esc(reg.childAge)} 岁</span><span>${esc(reg.parentName)}</span><button class="btn btn-small btn-secondary" data-action="promote-registration" data-id="${reg.id}">有名额时递补</button></div>`).join('')}</div>` : ''}
        </section>

        <aside class="manage-side">
          <section class="content-card">
            <h2>费用概览</h2>
            <div class="fee-row"><span>每名孩子</span><strong>${ui.money(total)}</strong></div>
            <div class="fee-row"><span>已确认家庭</span><strong>${confirmed.length}</strong></div>
            <div class="fee-row"><span>已登记缴费</span><strong>${confirmed.filter((r) => r.feeStatus === 'paid').length}</strong></div>
            <p class="form-hint">报名状态、缴费状态和签到状态分开记录。平台不提供余额、提现或自动分账。</p>
          </section>
          <section class="content-card">
            <div class="card-title-row"><h2>安全与事件</h2><button class="icon-btn" data-action="open-incident" data-id="${id}" aria-label="记录事件">${ui.icon('plus', 18)}</button></div>
            ${incidents.length ? incidents.map((incident) => `
              <div class="incident-item">
                <div class="incident-head"><strong>${esc(incident.type)}</strong>${ui.statusBadge('incident', incident.status)}</div>
                <p>${esc(incident.description)}</p>
                <span class="subtle">${ui.fmtDateTime(incident.createdAt)}</span>
                ${incident.status === 'open' && store.state.session.role === 'admin' ? `<button class="text-btn" data-action="resolve-incident" data-id="${incident.id}">处理</button>` : ''}
              </div>`).join('') : '<p class="subtle">暂无投诉或安全事件。</p>'}
            <a class="btn btn-secondary btn-block" href="#/leader/activity/${id}/live">打开现场模式</a>
          </section>
        </aside>
      </div>

      <section class="content-card">
        <div class="card-title-row"><h2>活动信息</h2>${['draft', 'rejected'].includes(activity.status) ? `<a class="btn btn-secondary btn-small" href="#/leader/activity/${id}/edit">编辑</a>` : ''}</div>
        <dl class="info-list two-col">
          <div><dt>路线</dt><dd>${esc(activity.route)}</dd></div>
          <div><dt>主要风险</dt><dd>${esc(activity.risk)}</dd></div>
          <div><dt>人员配置</dt><dd>${esc(activity.safety?.groupPlan || '待补充')}（${esc(activity.safety?.adults || 0)} 名成人）</dd></div>
          <div><dt>保险</dt><dd>${esc(activity.safety?.insurance || '待补充')}</dd></div>
          <div><dt>急救</dt><dd>${esc(activity.safety?.firstAid || '待补充')}</dd></div>
          <div><dt>天气预案</dt><dd>${esc(activity.safety?.weather || '待补充')}</dd></div>
        </dl>
      </section>

      ${review ? `<section class="content-card"><h2>已提交复盘</h2><div class="review-summary"><p><strong>实到：</strong>${esc(review.actualAttendance)} 人 · <strong>收入：</strong>${ui.money(review.income)} · <strong>支出：</strong>${ui.money(review.expense)}</p><p>${esc(review.worked)}</p><p class="subtle">${esc(review.improve)}</p></div></section>` : ''}
    `;
  }

  function live(id) {
    const activity = store.getActivity(id);
    if (!activity || activity.leaderId !== store.state.session.leaderId) {
      return ui.emptyState('活动不存在或无权访问', '请返回我的活动。', '<a class="btn btn-primary" href="#/leader/activities">我的活动</a>');
    }
    const query = store.state.filters?.liveQueries?.[id] || '';
    const groups = store.getGroupsForActivity(id);
    let regs = store.getConfirmedRegistrations(id);
    if (query) {
      const q = query.toLowerCase();
      regs = regs.filter((r) => [r.childNickname, r.parentName, r.phone, r.groupId].join(' ').toLowerCase().includes(q));
    }
    const counts = store.activityCounts(activity);
    const headcounts = (store.state.headcounts || []).filter((h) => h.activityId === id).slice(-5).reverse();
    const readOnly = ['completed', 'cancelled'].includes(activity.status);

    return `
      <div class="live-topbar">
        <a class="back-link" href="#/leader/activity/${id}">${ui.icon('arrowLeft', 16)} 活动台账</a>
        <div>${ui.statusBadge('activity', activity.status)}</div>
      </div>
      <section class="live-title">
        <div><div class="eyebrow">LIVE ROSTER</div><h1>${esc(activity.title)}</h1><p>${esc(activity.location)} · ${ui.fmtTime(activity.startAt)}–${ui.fmtTime(activity.endAt)}</p></div>
        <button class="btn btn-danger-ghost" data-action="open-incident" data-id="${id}">${ui.icon('flag', 17)} 报告异常</button>
      </section>
      <section class="live-counts">
        <div><span>应到</span><strong>${counts.confirmed}</strong></div>
        <div><span>已签到</span><strong>${counts.checkedIn}</strong></div>
        <div><span>已签退</span><strong>${counts.checkedOut}</strong></div>
        <div class="${counts.missingCheckout ? 'has-alert' : ''}"><span>未签退</span><strong>${counts.missingCheckout}</strong></div>
      </section>
      ${counts.missingCheckout ? `<div class="live-alert">${ui.icon('alert', 20)}<span>仍有 ${counts.missingCheckout} 名孩子未签退。结束活动前必须逐一核对接走人。</span></div>` : ''}
      ${activity.status === 'confirmed' ? `<div class="info-callout warning">${ui.icon('clock', 18)}<span>活动尚未开始。可先核对名单和分组；点击“开始活动”后开放签到。</span><button class="btn btn-primary btn-small" data-action="start-activity" data-id="${id}">开始活动</button></div>` : ''}
      ${activity.status === 'completed' ? `<div class="info-callout">${ui.icon('checkCircle', 18)}<span>活动已结束，名单为只读记录。</span></div>` : ''}

      <div class="live-toolbar">
        <form class="search-field compact" data-form="live-search">${ui.icon('search', 17)}<input name="q" value="${esc(query)}" placeholder="搜索孩子、家长或电话" /></form>
        <button class="btn btn-secondary" data-action="open-headcount" data-id="${id}">${ui.icon('users', 17)} 记录清点</button>
      </div>

      <section class="live-roster">
        ${regs.map((reg) => {
          const group = store.getGroup(reg.groupId);
          return `
            <article class="live-child-card">
              <div class="live-child-main">
                <div class="child-avatar small">${esc(reg.childNickname.slice(0, 1))}</div>
                <div>
                  <h3>${esc(reg.childNickname)} <span>${esc(reg.childAge)} 岁</span></h3>
                  <p>${esc(group?.name || '未分组')} · ${esc(reg.parentName)} · ${esc(maskPhone(reg.phone))}</p>
                  ${reg.allergies && reg.allergies !== '无' ? `<p class="allergy-note">${ui.icon('alert', 14)} ${esc(reg.allergies)}</p>` : ''}
                  ${reg.checkedOutTo ? `<p class="subtle">签退给：${esc(reg.checkedOutTo)} · ${ui.fmtTime(reg.checkedOutAt)}</p>` : ''}
                </div>
              </div>
              <div class="live-child-actions">
                ${ui.statusBadge('attendance', reg.attendance)}
                <button class="icon-btn" data-action="view-registration" data-id="${reg.id}" aria-label="查看紧急联系人">${ui.icon('info', 18)}</button>
                ${!readOnly && activity.status === 'ongoing' && reg.attendance === 'none' ? `<button class="btn btn-primary btn-small" data-action="check-in" data-id="${reg.id}">签到</button><button class="btn btn-ghost btn-small" data-action="mark-absent" data-id="${reg.id}">未到/请假</button>` : ''}
                ${!readOnly && activity.status === 'ongoing' && reg.attendance === 'checked_in' ? `<button class="btn btn-amber btn-small" data-action="open-checkout" data-id="${reg.id}">签退</button>` : ''}
              </div>
            </article>`;
        }).join('')}
        ${regs.length === 0 ? ui.emptyState('没有匹配的孩子', '请更换关键词或清除搜索；总人数仍以本场已确认名单为准。') : ''}
      </section>

      <section class="content-card">
        <div class="card-title-row"><h2>清点记录</h2><span class="subtle">集合、转场和返程都应留痕</span></div>
        ${headcounts.length ? headcounts.map((h) => `
          <div class="headcount-row ${h.actual !== h.expected ? 'mismatch' : ''}">
            <div><strong>${esc(h.label)}</strong><span>${ui.fmtDateTime(h.at)}</span></div>
            <div>应到 ${h.expected} · 实到 ${h.actual}${h.note ? ` · ${esc(h.note)}` : ''}</div>
          </div>`).join('') : '<p class="subtle">尚未记录清点。建议每次转场都记录应到与实到人数。</p>'}
      </section>

      ${activity.status === 'ongoing' ? `<div class="live-bottom-bar"><span>${counts.unaccounted ? `${counts.missingCheckout} 人未签退、${counts.pendingArrival} 人尚未确认到场，不能正常结束。` : '所有孩子均已签退或标记未到，可以结束活动。'}</span><button class="btn btn-primary" data-action="complete-activity" data-id="${id}" ${counts.unaccounted ? 'disabled' : ''}>结束并生成成果</button></div>` : ''}
    `;
  }

  function editor(id) {
    const isNew = id === 'new';
    const activity = isNew ? null : store.getActivity(id);
    if (!isNew && (!activity || activity.leaderId !== store.state.session.leaderId)) {
      return ui.emptyState('活动不存在或无权编辑', '请返回我的活动。', '<a class="btn btn-primary" href="#/leader/activities">我的活动</a>');
    }
    if (activity && !['draft', 'rejected'].includes(activity.status)) {
      return ui.emptyState('当前状态不可编辑', '已提交或已通过的活动不能直接覆盖，请联系运营或复制新场次。', `<a class="btn btn-primary" href="#/leader/activity/${id}">返回活动</a>`);
    }
    const currentLeader = store.getLeader(store.state.session.leaderId);
    if (currentLeader?.status !== 'approved') {
      return ui.emptyState('领队资料未通过审核或已暂停', '当前不能创建、修改或提交活动。请联系运营了解审核或整改状态。', '<a class="btn btn-primary" href="#/leader/home">返回工作台</a>');
    }
    const start = activity?.startAt || new Date(Date.now() + 7 * 86400000).setHours(9, 30, 0, 0);
    const end = activity?.endAt || new Date(Date.now() + 7 * 86400000).setHours(11, 30, 0, 0);
    const fee = activity?.fee || { activity: 58, material: 12, insurance: 5, other: 0 };
    const safety = activity?.safety || {};
    const value = (key, fallback = '') => esc(activity?.[key] ?? fallback);

    return `
      <a class="back-link" href="${isNew ? '#/leader/activities' : `#/leader/activity/${id}`}">${ui.icon('arrowLeft', 16)} 返回</a>
      ${ui.pageHead({ eyebrow: isNew ? 'NEW ACTIVITY' : 'EDIT ACTIVITY', title: isNew ? '创建活动' : '编辑活动', description: '带 * 的字段为提交审核前的必要信息。安全与费用信息不完整时只能保存草稿。' })}
      ${activity?.status === 'rejected' ? `<div class="info-callout danger">${ui.icon('alert', 18)}<span><strong>驳回原因：</strong>${esc(activity.reviewNote || '请根据运营意见修改')}</span></div>` : ''}
      <form class="activity-form" data-form="activity-editor" data-id="${isNew ? '' : id}">
        <section class="content-card form-section">
          <h2>1. 基本信息</h2>
          <div class="form-grid two">
            <label class="field span-2"><span>活动标题 *</span><input name="title" required maxlength="60" value="${value('title')}" placeholder="例如：公园自然颜色英语探索" /></label>
            <label class="field"><span>主题</span><select name="theme">${['自然观察', '城市街区', '博物馆', '农场自然', '其他'].map((t) => `<option ${activity?.theme === t ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
            <label class="field"><span>任务模板 *</span><select name="templateId">${Object.values(window.EP.data.TASK_TEMPLATES).map((t) => `<option value="${t.id}" ${(activity?.templateId || 'park') === t.id ? 'selected' : ''}>${esc(t.name)}</option>`).join('')}</select></label>
            <label class="field"><span>开始时间 *</span><input type="datetime-local" name="startAt" required value="${ui.toDatetimeLocal(start)}" /></label>
            <label class="field"><span>结束时间 *</span><input type="datetime-local" name="endAt" required value="${ui.toDatetimeLocal(end)}" /></label>
            <label class="field span-2"><span>集合地点 *</span><input name="location" required value="${value('location')}" placeholder="公园东门/博物馆服务台；精准定位仅向已确认家庭展示" /></label>
            <label class="field"><span>最小年龄 *</span><input type="number" name="ageMin" min="3" max="18" required value="${value('ageMin', 6)}" /></label>
            <label class="field"><span>最大年龄 *</span><input type="number" name="ageMax" min="3" max="18" required value="${value('ageMax', 12)}" /></label>
            <label class="field"><span>人数上限 *</span><input type="number" name="capacity" min="1" max="200" required value="${value('capacity', 20)}" /></label>
            <label class="field"><span>最低成行人数 *</span><input type="number" name="minParticipants" min="1" max="200" required value="${value('minParticipants', 8)}" /></label>
            <label class="field"><span>家长陪同</span><select name="parentRequired"><option value="yes" ${activity?.parentRequired !== false ? 'selected' : ''}>建议/要求家长全程陪同</option><option value="no" ${activity?.parentRequired === false ? 'selected' : ''}>允许按 SOP 交接给工作人员（需另行审核）</option></select></label>
            <label class="field"><span>成人配置数 *</span><input type="number" name="adults" min="1" max="100" required value="${esc(safety.adults || 4)}" /></label>
            <label class="field span-2"><span>活动介绍 *</span><textarea name="description" rows="3" required placeholder="说明孩子做什么、如何参与，不要写提分或效果保证。">${value('description')}</textarea></label>
          </div>
        </section>

        <section class="content-card form-section">
          <h2>2. 路线、风险与安全预案 *</h2>
          <div class="form-grid two">
            <label class="field span-2"><span>活动路线 *</span><textarea name="route" rows="2" required placeholder="集合点、途经点、撤离点和大约距离">${value('route')}</textarea></label>
            <label class="field span-2"><span>主要风险 *</span><textarea name="risk" rows="2" required placeholder="水边、路口、走失、蚊虫、过敏、人流等">${value('risk')}</textarea></label>
            <label class="field span-2"><span>分组与成人负责安排 *</span><textarea name="groupPlan" rows="2" required placeholder="例如：分 2 组，每组一名成人，每 20 分钟清点人数">${esc(safety.groupPlan || '')}</textarea></label>
            <label class="field"><span>保险安排 *</span><input name="insurance" required value="${esc(safety.insurance || '')}" placeholder="保险公司/保障范围/保单查询" /></label>
            <label class="field"><span>急救与最近医院 *</span><input name="firstAid" required value="${esc(safety.firstAid || '')}" placeholder="急救员、急救包、最近医院" /></label>
            <label class="field span-2"><span>天气与取消预案 *</span><textarea name="weather" rows="2" required>${esc(safety.weather || '')}</textarea></label>
          </div>
        </section>

        <section class="content-card form-section">
          <h2>3. 费用明细 *</h2>
          <p class="form-hint">逐项填写收取方和用途。平台 Demo 不收款、不设资金池；正式上线前需确认收款、发票、退款和税务方案。</p>
          <div class="form-grid four">
            <label class="field"><span>活动/服务费</span><input type="number" name="feeActivity" min="0" step="0.01" value="${esc(fee.activity ?? 0)}" /></label>
            <label class="field"><span>任务卡/教具</span><input type="number" name="feeMaterial" min="0" step="0.01" value="${esc(fee.material ?? 0)}" /></label>
            <label class="field"><span>保险</span><input type="number" name="feeInsurance" min="0" step="0.01" value="${esc(fee.insurance ?? 0)}" /></label>
            <label class="field"><span>其他代收</span><input type="number" name="feeOther" min="0" step="0.01" value="${esc(fee.other ?? 0)}" /></label>
          </div>
        </section>

        <div class="form-submit-bar">
          <button type="submit" class="btn btn-secondary" name="intent" value="draft" formnovalidate>保存草稿</button>
          <button type="submit" class="btn btn-primary" name="intent" value="pending_review">提交运营审核</button>
        </div>
      </form>
    `;
  }

  function review(id) {
    const activity = store.getActivity(id);
    if (!activity || activity.leaderId !== store.state.session.leaderId) {
      return ui.emptyState('活动不存在或无权访问', '请返回我的活动。', '<a class="btn btn-primary" href="#/leader/activities">我的活动</a>');
    }
    const reviewData = store.state.reviews[id] || {};
    const counts = store.activityCounts(activity);
    return `
      <a class="back-link" href="#/leader/activity/${id}">${ui.icon('arrowLeft', 16)} 返回活动台账</a>
      ${ui.pageHead({ eyebrow: 'RETROSPECTIVE', title: '活动复盘', description: activity.title })}
      <form class="content-card activity-form" data-form="activity-review" data-id="${id}">
        <div class="form-grid two">
          <label class="field"><span>实际到场孩子数</span><input type="number" name="actualAttendance" min="0" value="${esc(reviewData.actualAttendance ?? counts.checkedOut)}" /></label>
          <label class="field"><span>实际收入（元）</span><input type="number" name="income" min="0" step="0.01" value="${esc(reviewData.income ?? 0)}" /></label>
          <label class="field"><span>实际支出（元）</span><input type="number" name="expense" min="0" step="0.01" value="${esc(reviewData.expense ?? 0)}" /></label>
          <label class="field"><span>家长反馈摘要</span><input name="parentFeedback" value="${esc(reviewData.parentFeedback || '')}" placeholder="家长最满意/最担心的内容" /></label>
          <label class="field span-2"><span>哪些环节有效？</span><textarea name="worked" rows="3" placeholder="任务、分组、流程、安全安排等">${esc(reviewData.worked || '')}</textarea></label>
          <label class="field span-2"><span>下次需要改进什么？</span><textarea name="improve" rows="3" placeholder="人数配比、任务量、通知、物料、路线等">${esc(reviewData.improve || '')}</textarea></label>
        </div>
        <div class="form-actions"><button class="btn btn-primary" type="submit">保存复盘</button><a class="btn btn-secondary" href="#/leader/activity/${id}">取消</a></div>
      </form>
    `;
  }

  window.EP.leaderViews = { dashboard, activities, manage, live, editor, review, actionButtons, feeBadge, refundBadge, maskPhone };
})();
