/* Parent-facing views. */
(function () {
  'use strict';

  const store = window.EP.store;
  const ui = window.EP.ui;
  const esc = ui.esc;

  function visibleLocation(activity, registration) {
    if (registration?.status === 'confirmed' && activity.preciseLocation) return activity.preciseLocation;
    return activity.location;
  }

  function activityCard(activity) {
    const leader = store.getLeader(activity.leaderId);
    const counts = store.activityCounts(activity);
    const total = store.activityTotal(activity);
    const spots = Math.max(0, activity.capacity - counts.confirmed);
    const progress = Math.min(100, Math.round((counts.confirmed / activity.capacity) * 100));
    return `
      <article class="activity-card">
        <a class="activity-card-cover theme-${esc(activity.templateId || 'park')}" href="#/parent/activity/${activity.id}" aria-label="查看${esc(activity.title)}">
          <span class="cover-theme">${esc(activity.theme)}</span>
          <span class="cover-icon">${ui.icon(activity.templateId === 'museum' ? 'clipboard' : activity.templateId === 'city' ? 'map' : 'leaf', 34)}</span>
          ${ui.statusBadge('activity', activity.status)}
        </a>
        <div class="activity-card-body">
          <div class="activity-date">${ui.icon('calendar', 15)} ${ui.fmtRange(activity.startAt, activity.endAt)}</div>
          <h3><a href="#/parent/activity/${activity.id}">${esc(activity.title)}</a></h3>
          <p class="activity-meta">${ui.icon('map', 15)} ${esc(activity.location)}</p>
          <p class="activity-meta">${ui.icon('users', 15)} ${esc(activity.ageMin)}–${esc(activity.ageMax)} 岁 · ${esc(leader?.org || '社区领队')}</p>
          <div class="capacity-line">
            <div class="progress"><span style="width:${progress}%"></span></div>
            <span>${spots > 0 ? `剩余 ${spots} 个名额` : '已满，可候补'}</span>
          </div>
          <div class="activity-card-footer">
            <div class="price"><strong>${ui.money(total)}</strong><span>/ 孩子</span></div>
            <a class="btn btn-small btn-secondary" href="#/parent/activity/${activity.id}">查看详情 ${ui.icon('arrowRight', 15)}</a>
          </div>
        </div>
      </article>`;
  }

  function home() {
    const parent = store.state.parent;
    const registrations = store.getCurrentParentRegistrations();
    const live = registrations.find((reg) => {
      const activity = store.getActivity(reg.activityId);
      return activity?.status === 'ongoing' && reg.attendance === 'checked_in';
    });
    const upcomingRegs = registrations.filter((reg) => {
      const activity = store.getActivity(reg.activityId);
      return activity && ['recruiting', 'confirmed'].includes(activity.status) && reg.status !== 'cancelled';
    });
    const completedRegs = registrations.filter((reg) =>
      store.getActivity(reg.activityId)?.status === 'completed' && reg.attendance === 'checked_out'
    );
    const allSubmissions = registrations.flatMap((reg) => store.getSubmissions(reg.activityId, reg.id));
    const recommended = store.state.activities
      .filter((activity) => ['recruiting', 'confirmed'].includes(activity.status))
      .filter((activity) => !store.getCurrentParentRegistration(activity.id))
      .sort((a, b) => new Date(a.startAt) - new Date(b.startAt))
      .slice(0, 3);

    const nextReg = upcomingRegs.sort((a, b) => new Date(store.getActivity(a.activityId).startAt) - new Date(store.getActivity(b.activityId).startAt))[0];
    const nextActivity = nextReg ? store.getActivity(nextReg.activityId) : null;

    return `
      <section class="parent-hero">
        <div class="hero-copy">
          <div class="eyebrow light">HELLO, ${esc(parent.child.nickname.toUpperCase())} 的家长</div>
          <h1>把英语放回<br><span>真实的世界里。</span></h1>
          <p>在公园、街区和博物馆里，和同伴一起找、看、说、合作。不是又一堂课，而是一次值得记住的探索。</p>
          <div class="hero-actions">
            <a class="btn btn-amber" href="#/parent/activities">发现附近活动 ${ui.icon('arrowRight', 17)}</a>
            <a class="btn btn-ghost-light" href="#/parent/growth">查看成长记录</a>
          </div>
        </div>
        <div class="hero-art" aria-hidden="true">
          <div class="sun"></div>
          <div class="hill hill-back"></div>
          <div class="hill hill-front"></div>
          <div class="hero-card hero-card-1">${ui.icon('leaf', 18)}<span>I see a leaf!</span></div>
          <div class="hero-card hero-card-2">${ui.icon('star', 17)}<span>勇敢开口</span></div>
        </div>
      </section>

      ${live ? `
        <section class="live-banner">
          <div class="live-dot"></div>
          <div>
            <strong>${esc(store.getActivity(live.activityId).title)} 正在进行</strong>
            <p>小禾已签到，可以进入本次任务页记录发现。</p>
          </div>
          <a class="btn btn-primary btn-small" href="#/parent/tasks/${live.activityId}">进入任务 ${ui.icon('arrowRight', 15)}</a>
        </section>` : ''}

      <section class="stats-grid">
        ${ui.statCard('已完成活动', `${completedRegs.length} 场`, '每一次探索都有记录', 'checkCircle', 'green')}
        ${ui.statCard('任务完成', `${allSubmissions.filter((s) => s.done).length} 项`, '包括词句、观察与合作', 'clipboard', 'amber')}
        ${ui.statCard('获得徽章', `${Math.min(completedRegs.length + (live ? 1 : 0), 6)} 枚`, '荣誉不可交易或提现', 'star', 'blue')}
        ${ui.statCard('下一场', nextActivity ? ui.fmtDate(nextActivity.startAt) : '暂未报名', nextActivity ? nextActivity.title : '去看看新的探索活动', 'calendar', 'teal')}
      </section>

      <section class="section-block">
        <div class="section-head">
          <div><h2>${nextActivity ? '我的下一场' : '为你推荐'}</h2><p>${nextActivity ? '行前信息和报名状态都在这里。' : '从一个低风险的公园场景开始。'}</p></div>
          <a class="text-link" href="#/parent/my">我的活动 ${ui.icon('arrowRight', 15)}</a>
        </div>
        ${nextActivity && nextReg ? `
          <article class="next-event-card">
            <div class="event-date-block">
              <strong>${new Date(nextActivity.startAt).getDate()}</strong>
              <span>${new Intl.DateTimeFormat('zh-CN', { month: 'short' }).format(new Date(nextActivity.startAt))}</span>
            </div>
            <div class="next-event-main">
              <div class="event-title-row"><h3>${esc(nextActivity.title)}</h3>${ui.statusBadge('registration', nextReg.status)}</div>
              <p>${ui.fmtRange(nextActivity.startAt, nextActivity.endAt)}</p>
              <p>${ui.icon('map', 15)} ${esc(nextActivity.location)} · 精准集合点仅向已确认家庭展示</p>
            </div>
            <div class="next-event-actions">
              <a class="btn btn-secondary btn-small" href="#/parent/activity/${nextActivity.id}">活动详情</a>
              <a class="btn btn-primary btn-small" href="#/parent/my">查看报名</a>
            </div>
          </article>` : `
          <div class="card-grid">${recommended.map(activityCard).join('')}</div>`}
      </section>

      ${nextActivity ? `
        <section class="section-block">
          <div class="section-head"><div><h2>更多探索</h2><p>下一次，可以换一个场景。</p></div><a class="text-link" href="#/parent/activities">全部活动 ${ui.icon('arrowRight', 15)}</a></div>
          <div class="card-grid">${recommended.map(activityCard).join('')}</div>
        </section>` : ''}
    `;
  }

  function activities() {
    const filters = store.state.filters;
    const query = (filters.parentActivityQuery || '').toLowerCase();
    const theme = filters.parentTheme || '';
    let list = store.state.activities.filter((activity) => ['recruiting', 'confirmed'].includes(activity.status));
    if (query) {
      list = list.filter((activity) =>
        [activity.title, activity.location, activity.theme, activity.description]
          .join(' ').toLowerCase().includes(query)
      );
    }
    if (theme) list = list.filter((activity) => activity.theme === theme);
    list.sort((a, b) => new Date(a.startAt) - new Date(b.startAt));
    const themes = [...new Set(store.state.activities.map((a) => a.theme).filter(Boolean))];

    return `
      ${ui.pageHead({
        eyebrow: 'EXPLORE',
        title: '发现探索活动',
        description: '先看安全、费用和任务，再决定是否报名。所有活动均为 Demo 虚构数据。'
      })}
      <form class="filter-bar" data-form="parent-filter">
        <label class="search-field">${ui.icon('search', 18)}<input name="q" value="${esc(filters.parentActivityQuery || '')}" placeholder="搜索公园、博物馆、街区…" /></label>
        <select name="theme" aria-label="按主题筛选">
          <option value="">全部主题</option>
          ${themes.map((item) => `<option value="${esc(item)}" ${theme === item ? 'selected' : ''}>${esc(item)}</option>`).join('')}
        </select>
        <button class="btn btn-primary" type="submit">筛选</button>
        <button class="btn btn-ghost" type="button" data-action="clear-filter">清除</button>
      </form>
      ${list.length ? `<div class="card-grid">${list.map(activityCard).join('')}</div>` : ui.emptyState('没有找到合适的活动', '换一个关键词或主题试试。', '<a class="btn btn-secondary" href="#/parent/activities">查看全部</a>')}
    `;
  }

  function detail(id) {
    const activity = store.getActivity(id);
    if (!activity) return ui.emptyState('活动不存在', '链接可能已失效，请返回活动列表。', '<a class="btn btn-primary" href="#/parent/activities">返回活动列表</a>');
    const leader = store.getLeader(activity.leaderId);
    const counts = store.activityCounts(activity);
    const total = store.activityTotal(activity);
    const reg = store.getCurrentParentRegistration(id);
    const confirmed = counts.confirmed;
    const progress = Math.min(100, Math.round((confirmed / activity.capacity) * 100));
    const canRegister = store.canRegister(activity) && !reg;
    if (['draft', 'pending_review', 'rejected'].includes(activity.status)) {
      return ui.emptyState('活动暂未公开发布', '该活动还在准备或审核中，普通家长暂不能查看完整报名信息。请等待领队分享正式链接。', '<a class="btn btn-primary" href="#/parent/activities">返回活动列表</a>');
    }
    const feeRows = Object.entries(activity.fee || {})
      .filter(([, value]) => Number(value) > 0)
      .map(([key, value]) => {
        const labels = { activity: '活动组织/服务费', material: '任务卡/教具', insurance: '保险', other: '其他代收' };
        return `<div class="fee-row"><span>${labels[key] || key}</span><strong>${ui.money(value)}</strong></div>`;
      }).join('');

    let signupAction = '';
    if (reg) {
      if (activity.status === 'ongoing' && reg.attendance === 'checked_in') {
        signupAction = `<a class="btn btn-primary btn-block" href="#/parent/tasks/${activity.id}">进入孩子任务页</a>`;
      } else if (activity.status === 'completed') {
        signupAction = `<a class="btn btn-primary btn-block" href="#/parent/tasks/${activity.id}">查看活动成果</a>`;
      } else {
        signupAction = `<a class="btn btn-primary btn-block" href="#/parent/my">查看我的报名</a>`;
      }
      signupAction += `<div class="signup-status">${ui.statusBadge('registration', reg.status)} ${ui.statusBadge('attendance', reg.attendance)}</div>`;
    } else if (canRegister) {
      signupAction = `
        <button class="btn btn-primary btn-block" data-action="open-signup" data-id="${activity.id}">
          ${confirmed >= activity.capacity ? '加入候补' : '立即报名'}
        </button>
        <p class="form-hint">Demo 不收取真实费用；报名后可在“我的活动”取消。</p>`;
    } else {
      signupAction = `<button class="btn btn-disabled btn-block" disabled>当前不可报名</button>`;
    }

    return `
      <a class="back-link" href="#/parent/activities">${ui.icon('arrowLeft', 16)} 返回活动列表</a>
      ${activity.status === 'cancelled' ? `<div class="info-callout danger">${ui.icon('alert', 18)}<span><strong>活动已取消。</strong>${esc(activity.cancelReason || '请联系组织者了解改期或退款安排。')} 已缴费用请在“我的活动”查看退款状态。</span></div>` : ''}
      <section class="detail-hero">
        <div class="detail-hero-main">
          <div class="detail-badges">${ui.statusBadge('activity', activity.status)}<span class="pill">${esc(activity.theme)}</span><span class="pill">${esc(activity.ageMin)}–${esc(activity.ageMax)} 岁</span></div>
          <h1>${esc(activity.title)}</h1>
          <p>${esc(activity.description)}</p>
          <div class="detail-meta-grid">
            <div>${ui.icon('calendar', 19)}<span><small>活动时间</small><strong>${ui.fmtRange(activity.startAt, activity.endAt)}</strong></span></div>
            <div>${ui.icon('map', 19)}<span><small>集合地点</small><strong>${esc(visibleLocation(activity, reg))}</strong><small>${reg?.status === 'confirmed' ? '精准集合信息仅向本场有效报名家庭展示' : '精准集合点仅向已确认家庭展示'}</small></span></div>
            <div>${ui.icon('users', 19)}<span><small>实际组织者</small><strong>${esc(leader?.org || leader?.name || '待确认')}</strong></span></div>
          </div>
        </div>
        <div class="detail-hero-art theme-${esc(activity.templateId || 'park')}">
          ${ui.icon(activity.templateId === 'museum' ? 'clipboard' : activity.templateId === 'city' ? 'map' : 'leaf', 64)}
          <span>真实场景 · 小组合作 · 低压力表达</span>
        </div>
      </section>

      <div class="detail-layout">
        <div class="detail-content">
          <section class="content-card">
            <div class="card-title-row"><h2>孩子会做什么</h2><span class="subtle">${activity.tasks?.length || 0} 个任务</span></div>
            <div class="task-preview-list">
              ${(activity.tasks || []).map((task, index) => `
                <div class="task-preview">
                  <span class="task-number">${index + 1}</span>
                  <div><strong>${esc(task.title)}</strong><p>${esc(task.instruction)}</p><div class="sentence-chip">${esc(task.prompt)}</div></div>
                </div>`).join('')}
            </div>
            <div class="info-callout">${ui.icon('info', 18)}<span>孩子可以指认、拍照、说单词或与同伴一起完成，不公开排名，不强迫单独发言。</span></div>
          </section>

          <section class="content-card">
            <h2>路线、安全与天气</h2>
            <dl class="info-list">
              <div><dt>活动路线</dt><dd>${esc(activity.route)}</dd></div>
              <div><dt>主要风险</dt><dd>${esc(activity.risk)}</dd></div>
              <div><dt>人员配置</dt><dd>${esc(activity.safety?.adults || 0)} 名成人 · ${esc(activity.safety?.groupPlan || '分组安排待确认')}</dd></div>
              <div><dt>保险</dt><dd>${esc(activity.safety?.insurance || '待确认')}</dd></div>
              <div><dt>急救与医院</dt><dd>${esc(activity.safety?.firstAid || '待确认')}</dd></div>
              <div><dt>天气预案</dt><dd>${esc(activity.safety?.weather || '待确认')}</dd></div>
            </dl>
          </section>

          <section class="content-card">
            <h2>费用与退改</h2>
            ${feeRows}
            <div class="fee-row fee-total"><span>合计 / 孩子</span><strong>${ui.money(total)}</strong></div>
            <p class="form-hint">实际收取方：${esc(leader?.org || '活动组织者')}。平台 Demo 不代收、不形成资金池。退改规则：人数不足、天气或场地原因取消时按报名页公示处理；家长临时退出按主办方规则执行。正式规则需在上线前由律师审核。</p>
          </section>

          <section class="content-card">
            <h2>组织者与投诉</h2>
            <div class="organizer-row">
              <div class="avatar">${esc((leader?.name || '领').slice(0, 1))}</div>
              <div><strong>${esc(leader?.name)} · ${esc(leader?.org)}</strong><p>联系方式仅向已报名家庭展示；活动结束后按规则收回。</p></div>
              ${ui.statusBadge('leader', leader?.status)}
            </div>
            <div class="inline-actions">
              <button class="text-btn" data-action="emergency-help" data-id="${activity.id}">${ui.icon('shield', 15)} 紧急联系</button>
              <button class="text-btn" data-action="report-incident" data-id="${activity.id}">${ui.icon('flag', 15)} 投诉或报告安全问题</button>
              <button class="text-btn" data-action="share-activity" data-id="${activity.id}">${ui.icon('external', 15)} 复制活动链接</button>
            </div>
          </section>
        </div>

        <aside class="signup-card">
          <div class="signup-price"><strong>${ui.money(total)}</strong><span>/ 孩子</span></div>
          <div class="signup-counts"><span>${ui.icon('users', 16)} 已确认 ${confirmed} 人</span><span>最少 ${activity.minParticipants} 人成行</span></div>
          <div class="progress"><span style="width:${progress}%"></span></div>
          <p class="form-hint">${activity.status === 'completed' ? '活动已结束；这里展示的是本场报名与费用信息。' : activity.status === 'cancelled' ? '活动已取消；已缴费用请查看退款状态或联系组织者。' : activity.status === 'ongoing' ? '活动正在进行；签到与签退以领队现场记录为准。' : activity.status === 'confirmed' ? '活动已确认成行，请留意行前通知。' : confirmed >= activity.minParticipants ? '已达到最低成行人数，等待领队确认成行。' : `还差 ${Math.max(0, activity.minParticipants - confirmed)} 人达到最低成行人数。`}</p>
          ${signupAction}
          <ul class="signup-assurances">
            <li>${ui.icon('shield', 15)} 风险告知与隐私授权分别确认</li>
            <li>${ui.icon('lock', 15)} 精准集合点和儿童信息不公开</li>
            <li>${ui.icon('checkCircle', 15)} 签到、转场清点与签退记录</li>
          </ul>
        </aside>
      </div>
    `;
  }

  function myActivities() {
    const regs = store.getCurrentParentRegistrations({ includeCancelled: true });
    const upcoming = [];
    const history = [];
    regs.forEach((reg) => {
      const activity = store.getActivity(reg.activityId);
      if (!activity) return;
      if (reg.status === 'cancelled' || activity.status === 'completed' || activity.status === 'cancelled') history.push({ reg, activity });
      else upcoming.push({ reg, activity });
    });

    function renderItem({ reg, activity }) {
      let action = `<a class="btn btn-secondary btn-small" href="#/parent/activity/${activity.id}">活动详情</a>`;
      if (activity.status === 'ongoing' && reg.attendance === 'checked_in') {
        action = `<a class="btn btn-primary btn-small" href="#/parent/tasks/${activity.id}">进入任务</a>`;
      } else if (activity.status === 'completed') {
        action = `<a class="btn btn-primary btn-small" href="#/parent/tasks/${activity.id}">查看成果</a>`;
      } else if (reg.status === 'confirmed' || reg.status === 'waitlist') {
        action += `<button class="btn btn-ghost btn-small" data-action="cancel-registration" data-id="${reg.id}">取消报名</button>`;
      }
      return `
        <article class="registration-card">
          <div class="registration-date">
            <strong>${new Date(activity.startAt).getDate()}</strong>
            <span>${new Intl.DateTimeFormat('zh-CN', { month: 'short' }).format(new Date(activity.startAt))}</span>
          </div>
          <div class="registration-main">
            <div class="event-title-row"><h3>${esc(activity.title)}</h3>${ui.statusBadge('activity', activity.status)}</div>
            <p>${ui.fmtRange(activity.startAt, activity.endAt)}</p>
            <p>${ui.icon('map', 15)} ${esc(visibleLocation(activity, reg))}</p>
            <div class="registration-status-row">
              ${ui.statusBadge('registration', reg.status)}
              ${ui.statusBadge('attendance', reg.attendance)}
              ${window.EP.leaderViews.feeBadge(reg.feeStatus)}
              ${window.EP.leaderViews.refundBadge(reg.refundStatus)}
              <span class="subtle">孩子：${esc(reg.childNickname)} · ${esc(reg.childAge)} 岁</span>
            </div>
          </div>
          <div class="registration-actions">${action}</div>
        </article>`;
    }

    return `
      ${ui.pageHead({ eyebrow: 'MY ACTIVITIES', title: '我的活动', description: '查看报名状态、签到签退、行前信息和孩子的活动成果。' })}
      <section class="section-block">
        <div class="section-head"><div><h2>待参加 / 进行中</h2><p>${upcoming.length} 场活动</p></div></div>
        ${upcoming.length ? `<div class="registration-list">${upcoming.map(renderItem).join('')}</div>` : ui.emptyState('还没有待参加的活动', '去发现一场适合孩子的真实场景探索。', '<a class="btn btn-primary" href="#/parent/activities">发现活动</a>')}
      </section>
      <section class="section-block">
        <div class="section-head"><div><h2>历史记录</h2><p>成果只保存参与事实，不作为英语能力测评。</p></div></div>
        ${history.length ? `<div class="registration-list">${history.map(renderItem).join('')}</div>` : ui.emptyState('还没有历史活动', '完成第一场活动后，孩子的成果会出现在这里。')}
      </section>
    `;
  }

  function tasks(activityId) {
    const activity = store.getActivity(activityId);
    const reg = store.getCurrentParentRegistration(activityId);
    if (!activity || !reg) {
      return ui.emptyState('找不到孩子的报名记录', '请先报名活动，或从“我的活动”进入。', '<a class="btn btn-primary" href="#/parent/activities">查看活动</a>');
    }
    const submissions = store.getSubmissions(activityId, reg.id);
    const editable = activity.status === 'ongoing' && reg.attendance === 'checked_in';
    const readOnly = activity.status === 'completed' || activity.status === 'cancelled';
    const photosAllowed = reg.consents?.photos === true;
    const doneCount = submissions.filter((s) => s.done).length;
    const total = activity.tasks?.length || 0;
    const progress = total ? Math.round((doneCount / total) * 100) : 0;

    return `
      <a class="back-link" href="#/parent/my">${ui.icon('arrowLeft', 16)} 返回我的活动</a>
      ${ui.pageHead({
        eyebrow: editable ? 'LIVE TASK' : 'ACTIVITY RECORD',
        title: activity.title,
        description: editable ? '和孩子一起完成任务。可以说、指、拍或写，不追求完美发音。' : '这里保存孩子本场活动的任务与表达记录。',
        actions: `<div class="page-action-group">${ui.statusBadge('attendance', reg.attendance)}<button class="btn btn-secondary btn-small" data-action="manage-consents" data-id="${reg.id}">隐私与授权</button></div>`
      })}
      <section class="child-progress-card">
        <div class="child-avatar">${esc(reg.childNickname.slice(0, 1))}</div>
        <div class="child-progress-main">
          <h2>${esc(reg.childNickname)} 的探索手册</h2>
          <p>${doneCount} / ${total} 项任务已记录 · ${esc(activity.theme)}</p>
          <div class="progress"><span style="width:${progress}%"></span></div>
        </div>
        <div class="progress-percent">${progress}%</div>
      </section>

      ${reg.leaderFeedback ? `<div class="leader-feedback"><strong>领队的观察反馈</strong><p>${esc(reg.leaderFeedback)}</p></div>` : ''}

      ${!editable && !readOnly ? `<div class="info-callout">${ui.icon('clock', 18)}<span>活动开始并完成签到后可提交任务。现在可以先查看任务卡和句式。</span></div>` : ''}
      ${editable ? `<div class="info-callout">${ui.icon('camera', 18)}<span>Demo 支持文字和作品照片。正式版如需录音，必须单独取得监护人的录音授权。</span></div>` : ''}

      <div class="task-layout">
        <div class="task-list">
          ${(activity.tasks || []).map((task, index) => {
            const submission = submissions.find((s) => s.taskId === task.id);
            const canEdit = editable;
            return `
              <article class="task-card ${submission?.done ? 'is-done' : ''}" id="task-${esc(task.id)}">
                <div class="task-card-head">
                  <span class="task-number">${submission?.done ? ui.icon('check', 17) : index + 1}</span>
                  <div><h3>${esc(task.title)}</h3><p>${esc(task.instruction)}</p></div>
                  ${submission?.done ? ui.badge('已完成', 'success') : ui.badge('待探索', 'neutral')}
                </div>
                <div class="sentence-chip">${esc(task.prompt)}</div>
                ${canEdit ? `
                  <form data-form="parent-task" data-id="${activity.id}" data-activity="${activity.id}" data-task="${task.id}">
                    <label class="field-label" for="note-${esc(task.id)}">孩子的表达 / 观察记录</label>
                    <textarea id="note-${esc(task.id)}" name="note" rows="2" placeholder="例如：I see a green leaf.">${esc(submission?.note || '')}</textarea>
                    <div class="form-row form-row-between">
                      <label class="checkbox-line"><input type="checkbox" name="done" ${submission?.done ? 'checked' : ''} /> 标记本项已完成</label>
                      ${photosAllowed ? `<label class="file-btn">${ui.icon('camera', 16)} 上传作品照片<input type="file" name="photo" accept="image/*" hidden /></label>` : `<button type="button" class="text-btn" data-action="manage-consents" data-id="${reg.id}">未授权照片保存 · 前往设置</button>`}
                    </div>
                    ${photosAllowed && submission?.photo ? `<div class="submission-photo"><img src="${submission.photo}" alt="已上传的任务作品" /><span>已有照片，重新上传将替换</span></div>` : '<div class="photo-name subtle"></div>'}
                    <div class="form-actions"><button class="btn btn-primary btn-small" type="submit">保存记录</button></div>
                  </form>` : `
                  <div class="submission-result">
                    ${submission?.note ? `<p>${esc(submission.note)}</p>` : '<p class="subtle">尚未留下文字记录。</p>'}
                    ${photosAllowed && submission?.photo ? `<img class="submission-photo-large" src="${submission.photo}" alt="孩子的任务作品" />` : ''}
                    ${submission?.updatedAt ? `<span class="subtle">记录于 ${ui.fmtDateTime(submission.updatedAt)}</span>` : ''}
                  </div>`}
              </article>`;
          }).join('')}
        </div>
        <aside class="language-card">
          <h3>本场核心词</h3>
          <div class="chip-cloud">${(activity.words || []).map((word) => `<span>${esc(word)}</span>`).join('')}</div>
          <h3>可以反复使用的句子</h3>
          <ul>${(activity.sentences || []).map((sentence) => `<li>${esc(sentence)}</li>`).join('')}</ul>
          <div class="info-callout small">${ui.icon('shield', 16)}<span>不纠正每一个发音，不公开排名，鼓励比完美更重要。</span></div>
        </aside>
      </div>
    `;
  }

  function safePhotoSrc(photo) {
    const src = String(photo?.src || '');
    return /^(assets\/photos\/|data:image\/(jpeg|png|webp);base64,)/.test(src) ? src : '';
  }

  function growthAtlas() {
    const photos = store.state.growthPhotos || [];
    const layout = store.state.growthPhotoLayout || {};
    const map = window.EP.hangzhouMap || { width: 1000, height: 700, paths: [], labels: [] };
    const mapPaths = map.paths.map((district) => `
      <path class="map-district" d="${district.d}" data-district="${esc(district.name)}">
        <title>${esc(district.name)}</title>
      </path>`).join('');
    const mapLabels = map.labels.map((label) => `
      <text class="map-label" x="${label.x}" y="${label.y}" text-anchor="middle">${esc(label.name)}</text>`).join('');

    const pins = photos.map((photo, index) => {
      const position = layout[photo.id] || { x: photo.x ?? 50, y: photo.y ?? 50 };
      const rotation = position.rotation ?? photo.rotation ?? 0;
      const src = safePhotoSrc(photo);
      return `
        <div class="growth-photo-pin" data-photo-id="${esc(photo.id)}"
             style="left:${Number(position.x)}%;top:${Number(position.y)}%;--rotation:${Number(rotation)}deg;z-index:${index + 2}">
          <button type="button" class="polaroid" data-action="open-growth-photo" data-id="${esc(photo.id)}"
                  aria-label="放大照片：${esc(photo.caption)}">
            <span class="polaroid-image">${src ? `<img src="${esc(src)}" alt="${esc(photo.caption)}" draggable="false" />` : '<span class="photo-missing">照片暂不可用</span>'}</span>
            <span class="polaroid-caption">${esc(photo.caption || '成长瞬间')}</span>
          </button>
        </div>`;
    }).join('');

    return `
      <section class="growth-resume" aria-labelledby="growth-resume-title">
        <div class="resume-head">
          <div>
            <div class="eyebrow">GROWTH ATLAS · HANGZHOU</div>
            <h2 id="growth-resume-title">成长履历 <span>杭州探索地图</span></h2>
            <p>把活动照片贴在地图上。拖动照片自由排列，点击照片放大；位置会保存在当前浏览器。</p>
          </div>
          <div class="resume-actions">
            <label class="btn btn-primary btn-small upload-photo-btn">${ui.icon('camera', 16)} 上传照片
              <input type="file" id="growth-photo-upload" accept="image/*" multiple hidden />
            </label>
            <button class="btn btn-secondary btn-small" data-action="reset-photo-layout">复原布局</button>
          </div>
        </div>
        <div class="resume-summary">
          <span><strong>杭州</strong>探索城市</span>
          <span><strong>${photos.length}</strong>张照片</span>
          <span><strong>3</strong>类场景</span>
          <span class="resume-year">2026 · 秋 / 冬</span>
        </div>
        <div class="map-stage" id="growth-map">
          <svg class="hangzhou-map" viewBox="0 0 ${map.width} ${map.height}" role="img" aria-label="杭州行政区地图">
            <defs>
              <filter id="map-shadow" x="-10%" y="-10%" width="120%" height="120%">
                <feDropShadow dx="0" dy="5" stdDeviation="7" flood-color="#244c3d" flood-opacity="0.08"/>
              </filter>
              <pattern id="map-dots" width="18" height="18" patternUnits="userSpaceOnUse">
                <circle cx="1.4" cy="1.4" r="1.1" fill="#9cb7a8" opacity="0.32"/>
              </pattern>
            </defs>
            <rect x="0" y="0" width="${map.width}" height="${map.height}" fill="url(#map-dots)"/>
            <g filter="url(#map-shadow)">${mapPaths}</g>
            <g class="map-labels">${mapLabels}</g>
          </svg>
          <div class="map-title-card">
            <span class="map-kicker">MY HANGZHOU</span>
            <strong>在真实世界里<br>留下英语足迹</strong>
            <span class="map-compass">N ↑</span>
          </div>
          <div class="map-route-chip">
            <span class="route-dot"></span>
            自然观察 → 城市街区 → 博物馆
          </div>
          ${pins}
          ${!photos.length ? '<div class="map-empty">还没有照片，点击“上传照片”开始布置成长地图。</div>' : ''}
        </div>
        <div class="resume-foot">
          <span>${ui.icon('info', 14)} 示例照片来自 Unsplash；你上传的照片只保存在本机浏览器，不会上传到服务器。</span>
          <span>拖拽排列 · 点击放大</span>
        </div>
      </section>`;
  }

  function growth() {
    const regs = store.getCurrentParentRegistrations().filter((reg) =>
      store.getActivity(reg.activityId)?.status === 'completed' && reg.attendance === 'checked_out'
    );
    const items = regs.map((reg) => {
      const activity = store.getActivity(reg.activityId);
      const submissions = store.getSubmissions(activity.id, reg.id).filter((s) => s.done);
      return { reg, activity, submissions };
    });
    const totalTasks = items.reduce((sum, item) => sum + item.submissions.length, 0);
    const badges = [
      { name: '自然观察家', icon: 'leaf', earned: items.some((item) => item.activity.templateId === 'park'), desc: '完成自然场景探索' },
      { name: '城市探索者', icon: 'map', earned: items.some((item) => item.activity.templateId === 'city'), desc: '完成街区方向任务' },
      { name: '小小研究员', icon: 'clipboard', earned: items.some((item) => item.activity.templateId === 'museum'), desc: '完成博物馆观察' },
      { name: '勇敢表达', icon: 'star', earned: totalTasks >= 3, desc: '留下 3 次表达记录' }
    ];

    return `
      ${ui.pageHead({ eyebrow: 'GROWTH', title: '小禾的成长手册', description: '这里记录真实场景中的参与和表达，不提供分数、排名或英语能力诊断。' })}
      ${growthAtlas()}
      <section class="stats-grid three">
        ${ui.statCard('完成活动', `${items.length} 场`, '真实场景中的探索', 'calendar', 'green')}
        ${ui.statCard('任务记录', `${totalTasks} 项`, '文字、作品与合作', 'clipboard', 'amber')}
        ${ui.statCard('获得徽章', `${badges.filter((b) => b.earned).length} 枚`, '仅作为活动荣誉', 'star', 'blue')}
      </section>
      <section class="section-block">
        <div class="section-head"><div><h2>徽章墙</h2><p>徽章不可交易、不可提现，也不能兑换外教课时。</p></div></div>
        <div class="badge-grid">
          ${badges.map((badge) => `
            <article class="badge-card ${badge.earned ? 'earned' : 'locked'}">
              <div class="badge-medal">${ui.icon(badge.icon, 28)}</div>
              <h3>${esc(badge.name)}</h3><p>${esc(badge.desc)}</p><span>${badge.earned ? '已获得' : '待解锁'}</span>
            </article>`).join('')}
        </div>
      </section>
      <section class="section-block">
        <div class="section-head"><div><h2>活动足迹</h2><p>按时间回顾孩子说过的话和完成的作品。</p></div></div>
        ${items.length ? items.map(({ activity, submissions }) => `
          <article class="growth-event">
            <div class="growth-dot">${ui.icon('leaf', 18)}</div>
            <div class="growth-event-body">
              <div class="event-title-row"><h3>${esc(activity.title)}</h3><span class="subtle">${ui.fmtDate(activity.startAt, true)}</span></div>
              <p>${submissions.length} 项任务完成</p>
              <div class="growth-quotes">
                ${submissions.filter((s) => s.note).slice(0, 3).map((s) => `<blockquote>${esc(s.note)}</blockquote>`).join('') || '<p class="subtle">本场没有留下文字记录。</p>'}
              </div>
              <a class="text-link" href="#/parent/tasks/${activity.id}">查看完整记录 ${ui.icon('arrowRight', 14)}</a>
            </div>
          </article>`).join('') : ui.emptyState('成长手册还是空的', '完成一场活动后，这里会留下孩子的探索足迹。', '<a class="btn btn-primary" href="#/parent/activities">发现活动</a>')}
      </section>
    `;
  }

  window.EP.parentViews = { home, activities, detail, myActivities, tasks, growth, safePhotoSrc };
})();
