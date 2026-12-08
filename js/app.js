/* Router, application shell, and all demo actions. */
(function () {
  'use strict';

  const store = window.EP.store;
  const ui = window.EP.ui;
  const esc = ui.esc;

  const ROLE_META = {
    parent: { label: '家长端', home: '/parent/home', identity: () => `${store.state.parent.name} · 孩子 ${store.state.parent.child.nickname}` },
    leader: { label: '领队端', home: '/leader/home', identity: () => `${store.getLeader(store.state.session.leaderId)?.org || '领队'} · ${store.getLeader(store.state.session.leaderId)?.name || ''}` },
    admin: { label: '运营后台', home: '/admin/home', identity: () => '运营 · 陈晴' }
  };

  const NAV = {
    parent: [
      { path: '/parent/home', label: '首页', icon: 'home' },
      { path: '/parent/activities', label: '发现活动', icon: 'compass' },
      { path: '/parent/my', label: '我的活动', icon: 'calendar' },
      { path: '/parent/growth', label: '成长手册', icon: 'star' }
    ],
    leader: [
      { path: '/leader/home', label: '工作台', icon: 'home' },
      { path: '/leader/activities', label: '活动管理', icon: 'calendar' },
      { path: '/leader/activity/act-live/live', label: '现场模式', icon: 'users' }
    ],
    admin: [
      { path: '/admin/home', label: '总览', icon: 'chart' },
      { path: '/admin/leaders', label: '领队审核', icon: 'users' },
      { path: '/admin/activities', label: '活动审核', icon: 'clipboard' },
      { path: '/admin/incidents', label: '事件投诉', icon: 'alert' },
      { path: '/admin/content', label: '任务内容', icon: 'leaf' },
      { path: '/admin/audit', label: '审计日志', icon: 'shield' }
    ]
  };

  function defaultPath(role = store.state.session.role) {
    return ROLE_META[role]?.home || '/parent/home';
  }

  function currentPath() {
    const raw = window.location.hash.replace(/^#/, '');
    return raw || defaultPath();
  }

  function navigate(path) {
    if (currentPath() === path) {
      render();
    } else {
      window.location.hash = `#${path}`;
    }
  }

  function shell(content) {
    const role = store.state.session.role;
    const meta = ROLE_META[role];
    const nav = NAV[role];
    const pendingCount = role === 'admin'
      ? store.state.leaders.filter((l) => l.status === 'pending').length +
        store.state.activities.filter((a) => a.status === 'pending_review').length
      : 0;

    return `
      <header class="topbar">
        <div class="topbar-inner">
          <a class="brand" href="#${meta.home}" aria-label="English Playground 首页">
            <span class="brand-mark">${ui.icon('leaf', 22)}</span>
            <span class="brand-text"><strong>English Playground</strong><small>真实场景 · 英语探索</small></span>
          </a>
          <nav class="main-nav" aria-label="主导航">
            ${nav.map((item) => `<a href="#${item.path}" class="nav-link" data-nav="${item.path}">${ui.icon(item.icon, 17)}<span>${item.label}</span>${item.path === '/admin/leaders' || item.path === '/admin/activities' ? '' : ''}</a>`).join('')}
          </nav>
          <div class="topbar-actions">
            <button class="icon-btn guide-btn" data-action="open-guide" aria-label="演示指南" title="演示指南">${ui.icon('info', 19)}</button>
            <select id="role-switch" class="role-switch" aria-label="切换演示角色">
              ${Object.entries(ROLE_META).map(([value, item]) => `<option value="${value}" ${role === value ? 'selected' : ''}>${item.label}</option>`).join('')}
            </select>
            <button class="icon-btn reset-btn" data-action="reset-demo" aria-label="重置演示数据" title="重置演示数据">${ui.icon('refresh', 18)}</button>
          </div>
        </div>
        <div class="identity-bar"><span>${esc(meta.identity())}</span><span>本地 Demo · 无真实登录 / 支付 / 通知</span></div>
      </header>
      <div class="demo-data-warning">演示环境 · 请只使用虚构数据，不要录入真实儿童姓名、电话、健康信息或上传真实儿童照片</div>
      ${!store.storageAvailable ? '<div class="storage-warning">浏览器未允许本地存储，本次修改只在当前页面有效。</div>' : ''}
      <main class="main-content role-${role}">${content}</main>
      <footer class="footer">
        <span>English Playground · Web 交互原型 v1.0</span>
        <span>人物与活动均为虚构；不是正式法律、教育或安全意见。</span>
      </footer>
    `;
  }

  function notFound() {
    return ui.emptyState('页面不存在', '地址可能有误，或你当前角色无权访问。', `<a class="btn btn-primary" href="#${defaultPath()}">返回${ROLE_META[store.state.session.role].label}首页</a>`);
  }

  function resolveRoute(path) {
    const parts = path.split('/').filter(Boolean);
    const role = parts[0];
    if (role !== store.state.session.role) return { redirect: defaultPath() };

    if (role === 'parent') {
      if (parts.length === 1 || parts[1] === 'home') return { html: window.EP.parentViews.home() };
      if (parts[1] === 'activities') return { html: window.EP.parentViews.activities() };
      if (parts[1] === 'activity' && parts[2]) return { html: window.EP.parentViews.detail(parts[2]) };
      if (parts[1] === 'my') return { html: window.EP.parentViews.myActivities() };
      if (parts[1] === 'tasks' && parts[2]) return { html: window.EP.parentViews.tasks(parts[2]) };
      if (parts[1] === 'growth') return { html: window.EP.parentViews.growth() };
    }

    if (role === 'leader') {
      if (parts.length === 1 || parts[1] === 'home') return { html: window.EP.leaderViews.dashboard() };
      if (parts[1] === 'activities') return { html: window.EP.leaderViews.activities() };
      if (parts[1] === 'activity' && parts[2]) {
        const id = parts[2];
        const sub = parts[3];
        if (sub === 'edit') return { html: window.EP.leaderViews.editor(id) };
        if (sub === 'live') return { html: window.EP.leaderViews.live(id) };
        if (sub === 'review') return { html: window.EP.leaderViews.review(id) };
        return { html: window.EP.leaderViews.manage(id) };
      }
    }

    if (role === 'admin') {
      if (parts.length === 1 || parts[1] === 'home') return { html: window.EP.adminViews.dashboard() };
      if (parts[1] === 'leaders') return { html: window.EP.adminViews.leaders() };
      if (parts[1] === 'activities') return { html: window.EP.adminViews.activities() };
      if (parts[1] === 'incidents') return { html: window.EP.adminViews.incidents() };
      if (parts[1] === 'content') return { html: window.EP.adminViews.content() };
      if (parts[1] === 'audit') return { html: window.EP.adminViews.audit() };
    }

    return { html: notFound() };
  }

  function initGrowthAtlas() {
    const map = document.getElementById('growth-map');
    if (!map) return;
    let drag = null;

    map.addEventListener('pointerdown', (event) => {
      const pin = event.target.closest('.growth-photo-pin');
      if (!pin || event.button !== 0) return;
      drag = {
        pin,
        pointerId: event.pointerId,
        startX: event.clientX,
        startY: event.clientY,
        originX: parseFloat(pin.style.left) || 50,
        originY: parseFloat(pin.style.top) || 50,
        moved: false
      };
      pin.setPointerCapture?.(event.pointerId);
      pin.classList.add('dragging');
    });

    map.addEventListener('pointermove', (event) => {
      if (!drag || event.pointerId !== drag.pointerId) return;
      const dx = event.clientX - drag.startX;
      const dy = event.clientY - drag.startY;
      if (!drag.moved && Math.hypot(dx, dy) > 5) {
        drag.moved = true;
        drag.pin.dataset.justDragged = '1';
      }
      if (!drag.moved) return;
      const rect = map.getBoundingClientRect();
      const x = Math.max(9, Math.min(91, drag.originX + (dx / rect.width) * 100));
      const y = Math.max(12, Math.min(88, drag.originY + (dy / rect.height) * 100));
      drag.pin.style.left = `${x.toFixed(2)}%`;
      drag.pin.style.top = `${y.toFixed(2)}%`;
      event.preventDefault();
    }, { passive: false });

    function finishDrag(event, cancelled = false) {
      if (!drag || (event.pointerId != null && event.pointerId !== drag.pointerId)) return;
      const { pin, moved } = drag;
      const photoId = pin.dataset.photoId;
      pin.classList.remove('dragging');
      if (!cancelled) {
        pin.dataset.suppressClick = '1';
        if (moved) {
          const x = parseFloat(pin.style.left);
          const y = parseFloat(pin.style.top);
          store.state.growthPhotoLayout[photoId] = { x, y };
          store.save();
        } else {
          openGrowthPhoto(photoId);
        }
        setTimeout(() => { delete pin.dataset.suppressClick; }, 120);
      }
      drag = null;
    }

    map.addEventListener('pointerup', finishDrag);
    map.addEventListener('pointercancel', (event) => finishDrag(event, true));
    map.addEventListener('click', (event) => {
      const pin = event.target.closest('.growth-photo-pin');
      if (pin?.dataset.justDragged === '1' || pin?.dataset.suppressClick === '1') {
        event.preventDefault();
        event.stopPropagation();
        setTimeout(() => {
          delete pin.dataset.justDragged;
          delete pin.dataset.suppressClick;
        }, 0);
      }
    }, true);
  }

  function render() {
    const path = currentPath();
    const result = resolveRoute(path);
    if (result.redirect) {
      window.location.hash = `#${result.redirect}`;
      return;
    }
    const app = document.getElementById('app');
    app.innerHTML = shell(result.html);

    const activePath = path.startsWith('/leader/activity/') && path.endsWith('/live')
      ? '/leader/activity/act-live/live'
      : path;
    document.querySelectorAll('[data-nav]').forEach((link) => {
      const target = link.getAttribute('data-nav');
      const active = target === '/leader/activities' && path.startsWith('/leader/activity/')
        ? true
        : activePath === target;
      link.classList.toggle('active', active);
      if (active) link.setAttribute('aria-current', 'page');
    });
    document.title = `English Playground · ${ROLE_META[store.state.session.role].label}`;
    if (path === '/parent/growth') initGrowthAtlas();
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  function rerender(message) {
    const saved = store.save();
    render();
    if (message) ui.toast(message, saved ? 'success' : 'error');
    if (!saved) ui.toast('浏览器未允许持久化，本次修改刷新后可能丢失', 'error');
  }

  function requireNonEmpty(form, names) {
    for (const name of names) {
      const field = form.elements[name];
      if (field && !String(field.value || '').trim()) {
        field.focus();
        ui.toast(`请填写${field.closest('label')?.querySelector('span')?.textContent || name}，不能只输入空格`, 'error');
        return false;
      }
    }
    return true;
  }

  function promoteWaitlist(activityId) {
    const activity = store.getActivity(activityId);
    if (!activity || !['recruiting', 'confirmed'].includes(activity.status)) return;
    const confirmedCount = store.getConfirmedRegistrations(activityId).length;
    if (confirmedCount >= activity.capacity) return;
    const next = store.getWaitlist(activityId).sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))[0];
    if (!next) return;
    next.status = 'confirmed';
    next.promotedAt = store.nowIso();
    store.log('候补自动递补', `${next.childNickname} 已递补到 ${activity.title}`);
  }

  // ---------- modal forms ----------

  function openSignup(activityId) {
    const activity = store.getActivity(activityId);
    if (!activity) return;
    const parent = store.state.parent;
    const previous = store.getCurrentParentRegistrations()
      .map((reg) => store.getRegistration(reg.id))
      .find(Boolean);
    const total = store.activityTotal(activity);
    const confirmed = store.getConfirmedRegistrations(activityId).length;
    const willWaitlist = confirmed >= activity.capacity;

    ui.openModal({
      title: willWaitlist ? '加入候补名单' : '报名活动',
      size: 'lg',
      body: `
        <form id="signup-form" data-form="signup" data-id="${activity.id}">
          <div class="modal-summary">
            <strong>${esc(activity.title)}</strong>
            <span>${ui.fmtRange(activity.startAt, activity.endAt)} · ${ui.money(total)} / 孩子</span>
            <p>${willWaitlist ? '当前名额已满，提交后进入候补；有名额时按报名顺序递补。' : '提交后即为已确认报名。Demo 不收取真实费用。'}</p>
          </div>
          <div class="form-grid two">
            <label class="field"><span>家长称呼 *</span><input name="parentName" required value="${esc(parent.name)}" /></label>
            <label class="field"><span>联系电话 *</span><input name="phone" required value="${esc(parent.phone)}" /></label>
            <label class="field"><span>孩子昵称 *</span><input name="childNickname" required value="${esc(parent.child.nickname)}" /></label>
            <label class="field"><span>孩子年龄 *</span><input type="number" name="childAge" min="3" max="18" required value="${esc(parent.child.age)}" /></label>
            <label class="field"><span>紧急联系人 *</span><input name="emergencyName" required value="${esc(previous?.emergencyName || '')}" placeholder="例如：小禾爸爸" /></label>
            <label class="field"><span>紧急联系电话 *</span><input name="emergencyPhone" required value="${esc(previous?.emergencyPhone || '')}" /></label>
            <label class="field span-2"><span>过敏 / 健康注意事项</span><textarea name="allergies" rows="2" placeholder="无则填“无”；仅填写本场安全所需信息">${esc(previous?.allergies || '无')}</textarea></label>
          </div>
          <div class="consent-box">
            <label class="consent-line required"><input type="checkbox" name="consentRisk" required /> <span><strong>活动风险告知与安全要求 *</strong><small>我已阅读路线、风险、陪同、保险、天气和退改说明，并同意遵守现场安排。我理解告知书不能替代组织者的安全保障义务。</small></span></label>
            <label class="consent-line required"><input type="checkbox" name="consentPrivacy" required /> <span><strong>儿童信息处理授权 *</strong><small>同意为报名、签到、紧急联络和活动成果处理孩子的昵称、年龄、健康注意事项及紧急联系人。</small></span></label>
            <label class="consent-line"><input type="checkbox" name="consentPhotos" /> <span><strong>照片 / 作品保存（可选）</strong><small>允许平台保存孩子本场活动照片或作品，默认仅家庭成员和必要工作人员可见。拒绝不影响报名。</small></span></label>
            <label class="consent-line"><input type="checkbox" name="consentVoice" /> <span><strong>录音保存（可选）</strong><small>允许保存孩子的语音表达。Demo 不提供录音；正式版需单独授权。</small></span></label>
          </div>
          <p class="form-hint">精准集合地点仅向已确认家庭展示。请勿在公开群聊转发孩子姓名、电话、健康信息和签到表。</p>
        </form>`,
      footer: `
        <button class="btn btn-secondary" data-action="modal-close">取消</button>
        <button class="btn btn-primary" type="submit" form="signup-form">${willWaitlist ? '提交候补' : '确认报名'}</button>`
    });
  }

  function openConsents(regId) {
    const reg = store.getRegistration(regId);
    if (!reg) return;
    const consents = reg.consents || {};
    ui.openModal({
      title: '隐私、影像与通知授权',
      body: `
        <form id="consent-form" data-form="consents" data-id="${reg.id}">
          <p class="form-hint">风险告知和活动必要信息处理是报名与现场安全的基础；照片、录音和后续通知可单独撤回。撤回照片授权后，Demo 会删除该孩子已保存的任务照片。</p>
          <div class="consent-box">
            <label class="consent-line"><input type="checkbox" name="photos" ${consents.photos ? 'checked' : ''} /> <span><strong>保存照片 / 作品</strong><small>默认仅家庭成员和必要工作人员可见；不代表同意用于平台宣传或公开传播。</small></span></label>
            <label class="consent-line"><input type="checkbox" name="voice" ${consents.voice ? 'checked' : ''} /> <span><strong>保存录音</strong><small>Demo 未提供录音功能；此选项仅用于演示授权状态。</small></span></label>
            <label class="consent-line"><input type="checkbox" name="marketing" ${consents.marketing ? 'checked' : ''} /> <span><strong>接收下一场活动通知</strong><small>可随时关闭；不影响已报名活动的必要安全通知。</small></span></label>
          </div>
          <p class="form-hint">如需撤回风险/隐私必要授权、更正或删除孩子资料，请联系活动组织者和平台运营。正式版应提供完整的数据权利申请流程。</p>
        </form>`,
      footer: `<button class="btn btn-secondary" data-action="modal-close">取消</button><button class="btn btn-primary" type="submit" form="consent-form">保存授权设置</button>`
    });
  }

  function openCheckout(regId) {
    const reg = store.getRegistration(regId);
    if (!reg) return;
    ui.openModal({
      title: '确认签退与接走人',
      body: `
        <form id="checkout-form" data-form="checkout" data-id="${reg.id}">
          <p>孩子：<strong>${esc(reg.childNickname)}</strong>。请核验接走人身份，不能只凭孩子自行离开。</p>
          <div class="form-grid two">
            <label class="field"><span>接走人姓名 *</span><input name="receiverName" required value="${esc(reg.checkedOutTo ? '' : reg.parentName)}" /></label>
            <label class="field"><span>与孩子关系 *</span><input name="receiverRelation" required value="家长" /></label>
            <label class="field span-2"><span>核验方式 *</span><select name="verificationMethod" required>
              <option value="reserved_parent">核对为报名/预留家长</option>
              <option value="callback">已回呼预留家长电话确认临时接送</option>
              <option value="written_authorization">已查验书面临时接送授权（P1 完整流程）</option>
            </select></label>
            <label class="field span-2"><span>核验备注</span><input name="note" placeholder="例如：已核对报名家长；临时接送已电话确认" /></label>
          </div>
        </form>`,
      footer: `<button class="btn btn-secondary" data-action="modal-close">取消</button><button class="btn btn-amber" type="submit" form="checkout-form">确认签退</button>`
    });
  }

  function openIncident(activityId) {
    const activity = store.getActivity(activityId);
    if (!activity) return;
    ui.openModal({
      title: '记录投诉 / 安全异常',
      size: 'lg',
      body: `
        <form id="incident-form" data-form="incident" data-id="${activity.id}">
          <div class="form-grid two">
            <label class="field"><span>类型 *</span><select name="type">
              <option>安全隐患</option><option>轻微受伤 / 身体不适</option><option>走失 / 人数异常</option>
              <option>食品 / 天气 / 交通</option><option>隐私 / 影像问题</option><option>收费 / 服务投诉</option><option>其他</option>
            </select></label>
            <label class="field"><span>优先级</span><select name="severity"><option value="low">一般</option><option value="high">高优先级 / 需立即升级</option></select></label>
            <label class="field span-2"><span>经过与已采取措施 *</span><textarea name="description" rows="4" required placeholder="说明时间、地点、涉及孩子、当前状态、通知家长和处置情况；不要填写不必要的敏感信息。"></textarea></label>
          </div>
          <div class="info-callout warning">${ui.icon('alert', 18)}<span>如涉及正在发生的人身危险、走失或严重伤害，先按线下应急预案救助并联系紧急服务，不要等待系统处理。</span></div>
        </form>`,
      footer: `<button class="btn btn-secondary" data-action="modal-close">取消</button><button class="btn btn-danger" type="submit" form="incident-form">提交记录</button>`
    });
  }

  function openResolveIncident(incidentId) {
    const incident = store.state.incidents.find((item) => item.id === incidentId);
    if (!incident) return;
    ui.openModal({
      title: '记录事件处理结果',
      body: `
        <form id="resolve-incident-form" data-form="resolve-incident" data-id="${incident.id}">
          <div class="incident-original"><strong>${esc(incident.type)}</strong><p>${esc(incident.description)}</p></div>
          <label class="field"><span>处理过程与结果 *</span><textarea name="resolution" rows="4" required placeholder="记录沟通、就医、退款、保险、整改和后续跟进。"></textarea></label>
        </form>`,
      footer: `<button class="btn btn-secondary" data-action="modal-close">取消</button><button class="btn btn-primary" type="submit" form="resolve-incident-form">标记已解决</button>`
    });
  }

  function openHeadcount(activityId) {
    const activity = store.getActivity(activityId);
    const counts = store.activityCounts(activity);
    ui.openModal({
      title: '记录现场人数清点',
      body: `
        <form id="headcount-form" data-form="headcount" data-id="${activity.id}">
          <div class="form-grid two">
            <label class="field"><span>清点节点 *</span><select name="label"><option>集合签到</option><option>转场清点</option><option>到达场地</option><option>返程清点</option></select></label>
            <label class="field"><span>应到人数 *</span><input type="number" name="expected" min="0" required value="${counts.confirmed}" /></label>
            <label class="field"><span>实到人数 *</span><input type="number" name="actual" min="0" required value="${counts.checkedIn}" /></label>
            <label class="field"><span>备注</span><input name="note" placeholder="缺人、迟到、临时退出等" /></label>
          </div>
        </form>`,
      footer: `<button class="btn btn-secondary" data-action="modal-close">取消</button><button class="btn btn-primary" type="submit" form="headcount-form">保存清点记录</button>`
    });
  }

  function openReasonForm({ title, message, action, id, submitText = '确认', danger = true }) {
    ui.openModal({
      title,
      body: `
        <p class="confirm-message">${esc(message)}</p>
        <form id="reason-form" data-form="${action}" data-id="${id}">
          <label class="field"><span>原因 / 说明 *</span><textarea name="reason" rows="3" required placeholder="该说明会保留在活动记录和审计日志中。"></textarea></label>
        </form>`,
      footer: `<button class="btn btn-secondary" data-action="modal-close">取消</button><button class="btn ${danger ? 'btn-danger' : 'btn-primary'}" type="submit" form="reason-form">${esc(submitText)}</button>`
    });
  }

  function viewRegistration(regId) {
    const reg = store.getRegistration(regId);
    const activity = store.getActivity(reg.activityId);
    if (!reg) return;
    store.log('查看儿童敏感信息', `${activity?.title || reg.activityId} / ${reg.childNickname}`);
    store.save();
    ui.openModal({
      title: `${reg.childNickname} · 报名与安全信息`,
      body: `
        <dl class="info-list">
          <div><dt>所属活动</dt><dd>${esc(activity?.title || '')}</dd></div>
          <div><dt>家长</dt><dd>${esc(reg.parentName)} · ${esc(reg.phone)}</dd></div>
          <div><dt>紧急联系人</dt><dd>${esc(reg.emergencyName)} · ${esc(reg.emergencyPhone)}</dd></div>
          <div><dt>过敏 / 健康注意</dt><dd>${esc(reg.allergies || '无')}</dd></div>
          <div><dt>报名 / 费用</dt><dd>${ui.statusBadge('registration', reg.status)} ${window.EP.leaderViews.feeBadge(reg.feeStatus)} ${window.EP.leaderViews.refundBadge(reg.refundStatus)} ${ui.money(reg.feeAmount)}</dd></div>
          <div><dt>出勤</dt><dd>${ui.statusBadge('attendance', reg.attendance)}${reg.checkedOutTo ? ` · 接走人 ${esc(reg.checkedOutTo)}` : ''}</dd></div>
          <div><dt>授权记录</dt><dd>风险告知：${reg.consents?.risk ? '已同意' : '未同意'}；隐私：${reg.consents?.privacy ? '已同意' : '未同意'}；照片/作品：${reg.consents?.photos ? '已同意' : '未同意'}；录音：${reg.consents?.voice ? '已同意' : '未同意'}</dd></div>
        </dl>
        <p class="form-hint">本次敏感信息查看已写入审计日志。请勿截图转发到无关群聊；活动结束后访问权限应按规则收回。</p>
        ${store.state.session.role !== 'parent' ? `
          <form class="feedback-form" data-form="leader-feedback" data-id="${reg.id}">
            <label class="field"><span>给家长的具体鼓励反馈</span><textarea name="leaderFeedback" rows="3" placeholder="例如：今天主动用 “I see…” 描述了叶子，并帮助同伴完成观察。不要写分数或能力排名。">${esc(reg.leaderFeedback || '')}</textarea></label>
            <button class="btn btn-primary btn-small" type="submit">保存反馈</button>
          </form>` : ''}`,
      footer: '<button class="btn btn-primary" data-action="modal-close">关闭</button>'
    });
  }

  function adminViewActivity(activityId) {
    const activity = store.getActivity(activityId);
    if (!activity) return;
    const leader = store.getLeader(activity.leaderId);
    const counts = store.activityCounts(activity);
    ui.openModal({
      title: '活动审核详情',
      size: 'lg',
      body: `
        <div class="modal-summary"><strong>${esc(activity.title)}</strong><span>${ui.statusBadge('activity', activity.status)} · ${esc(leader?.org || leader?.name)}</span></div>
        <dl class="info-list">
          <div><dt>时间 / 地点</dt><dd>${ui.fmtRange(activity.startAt, activity.endAt)}<br>${esc(activity.location)}</dd></div>
          <div><dt>年龄 / 人数</dt><dd>${esc(activity.ageMin)}–${esc(activity.ageMax)} 岁 · 上限 ${activity.capacity} · 最低 ${activity.minParticipants} · 已确认 ${counts.confirmed}</dd></div>
          <div><dt>活动内容</dt><dd>${esc(activity.description)}</dd></div>
          <div><dt>路线</dt><dd>${esc(activity.route)}</dd></div>
          <div><dt>风险</dt><dd>${esc(activity.risk)}</dd></div>
          <div><dt>人员</dt><dd>${esc(activity.safety?.adults)} 名成人 · ${esc(activity.safety?.groupPlan)}</dd></div>
          <div><dt>保险</dt><dd>${esc(activity.safety?.insurance)}</dd></div>
          <div><dt>急救</dt><dd>${esc(activity.safety?.firstAid)}</dd></div>
          <div><dt>天气预案</dt><dd>${esc(activity.safety?.weather)}</dd></div>
          <div><dt>费用</dt><dd>${ui.money(store.activityTotal(activity))} / 孩子（${Object.entries(activity.fee || {}).map(([k, v]) => `${k}:${ui.money(v)}`).join('，')}）</dd></div>
          <div><dt>审核备注</dt><dd>${esc(activity.reviewNote || '无')}</dd></div>
        </dl>
        <p class="form-hint">通过前应确认：实际组织者、场地许可、风险等级、人员配置、保险、费用退改、任务版权和儿童隐私文本。Demo 不替代专业审核。</p>`,
      footer: `
        <button class="btn btn-secondary" data-action="modal-close">关闭</button>
        ${activity.status === 'pending_review' ? `<button class="btn btn-danger-ghost" data-action="reject-activity" data-id="${activity.id}">驳回</button><button class="btn btn-primary" data-action="approve-activity" data-id="${activity.id}">通过并发布</button>` : ''}`
    });
  }

  function openGrowthPhoto(photoId) {
    const photo = store.state.growthPhotos.find((item) => item.id === photoId);
    const src = window.EP.parentViews.safePhotoSrc(photo);
    if (!photo || !src) {
      ui.toast('照片暂不可用', 'error');
      return;
    }
    ui.openModal({
      title: photo.caption || '成长瞬间',
      size: 'lg',
      body: `
        <img class="lightbox-image" src="${esc(src)}" alt="${esc(photo.caption || '成长照片')}" />
        <div class="lightbox-caption">
          <strong>${esc(photo.activityTitle || '我的探索记录')}</strong>
          <span>${photo.takenAt ? ui.fmtDate(photo.takenAt, true) : '上传于本次演示'}</span>
        </div>`,
      footer: `
        ${photo.custom ? `<button class="btn btn-danger-ghost" data-action="delete-growth-photo" data-id="${esc(photo.id)}">移除这张照片</button>` : ''}
        <button class="btn btn-primary" data-action="modal-close">关闭</button>`
    });
  }

  function openGuide() {
    ui.openModal({
      title: 'Demo 演示指南',
      size: 'lg',
      body: `
        <p>这是一个纯前端交互原型，所有数据保存在当前浏览器的 localStorage，不会上传到服务器。</p>
        <div class="guide-grid">
          <section><span>01</span><h3>家长端</h3><p>发现活动 → 报名并分别授权 → 在“我的活动”查看。当前“植物园小小观察家”已签到，可直接进入任务页上传文字/照片。</p></section>
          <section><span>02</span><h3>领队端</h3><p>审核已有活动、创建/编辑活动、确认成行、开始活动、分组、签到签退、记录清点与异常、填写复盘。建议从“植物园小小观察家”的现场模式开始。</p></section>
          <section><span>03</span><h3>运营后台</h3><p>审批待审领队“周野”和活动“农场里的英语小帮手”，处理蚊虫叮咬事件，查看任务内容与审计日志。</p></section>
        </div>
        <div class="info-callout">${ui.icon('info', 18)}<span>支付、短信/微信通知、地图、真实登录、录音、AI 纠音、外教和跨境结算均未接入；页面不会伪装这些能力已经可用。</span></div>
        <p class="form-hint">右上角可切换角色，刷新后数据仍保留。顶部刷新按钮可重置为初始演示数据。</p>`,
      footer: '<button class="btn btn-primary" data-action="modal-close">开始体验</button>'
    });
  }

  // ---------- event handlers ----------

  async function handleClick(event) {
    const trigger = event.target.closest('[data-action]');
    if (!trigger) return;
    const action = trigger.dataset.action;
    const id = trigger.dataset.id;

    if (action === 'modal-close') {
      ui.closeModal();
      return;
    }
    if (action === 'confirm-ok') {
      ui.settleConfirm(true);
      return;
    }

    if (action !== 'open-guide' && action !== 'reset-demo') event.preventDefault();

    try {
      switch (action) {
        case 'open-guide': openGuide(); break;
        case 'open-growth-photo': openGrowthPhoto(id); break;
        case 'reset-photo-layout': {
          store.state.growthPhotoLayout = {};
          rerender('照片位置已复原');
          break;
        }
        case 'delete-growth-photo': {
          const photo = store.state.growthPhotos.find((item) => item.id === id);
          const ok = await ui.confirmDialog({
            title: '移除这张照片？',
            message: `将从本机成长地图中删除“${photo?.caption || '这张照片'}”，此操作不可撤销。`,
            confirmText: '移除',
            danger: true
          });
          if (!ok) break;
          store.state.growthPhotos = store.state.growthPhotos.filter((item) => item.id !== id);
          delete store.state.growthPhotoLayout[id];
          store.save();
          ui.closeModal();
          rerender('照片已移除');
          break;
        }
        case 'reset-demo': {
          const ok = await ui.confirmDialog({ title: '重置演示数据？', message: '当前浏览器中的报名、签到、任务和审核修改都会恢复为初始数据。', confirmText: '重置', danger: true });
          if (ok) {
            store.reset();
            ui.toast('演示数据已重置');
            navigate(defaultPath('parent'));
            if (currentPath() === defaultPath('parent')) render();
          }
          break;
        }
        case 'open-signup': openSignup(id); break;
        case 'manage-consents': openConsents(id); break;
        case 'share-activity': {
          const url = `${window.location.href.split('#')[0]}#/parent/activity/${id}`;
          const ok = await ui.copyText(url);
          const suffix = window.location.protocol === 'file:' ? '；本机文件链接仅供当前电脑打开，分享请使用预览服务地址' : '';
          ui.toast(ok ? `活动链接已复制${suffix}` : '复制失败，请从浏览器地址栏复制', ok ? 'success' : 'error');
          break;
        }
        case 'clear-filter': {
          store.state.filters.parentActivityQuery = '';
          store.state.filters.parentTheme = '';
          rerender();
          break;
        }
        case 'cancel-registration': {
          const reg = store.getRegistration(id);
          if (!reg) break;
          const activity = store.getActivity(reg.activityId);
          if (activity?.status === 'cancelled') {
            ui.toast('活动已取消，无需重复取消报名；请查看退款状态或联系组织者', 'error');
            break;
          }
          if (['checked_in', 'checked_out'].includes(reg.attendance)) {
            ui.toast('已签到或已签退的报名不能在线取消，请联系领队处理', 'error');
            break;
          }
          const ok = await ui.confirmDialog({ title: '取消报名？', message: `确定取消 ${reg.childNickname} 的报名吗？如已有退款安排，请同时与领队确认。`, confirmText: '确认取消', danger: true });
          if (!ok) break;
          reg.status = 'cancelled';
          reg.cancelledAt = store.nowIso();
          if (reg.feeStatus === 'paid') reg.refundStatus = 'pending';
          store.log('家长取消报名', `${reg.childNickname} / ${store.getActivity(reg.activityId)?.title}`);
          if (reg.status === 'cancelled') promoteWaitlist(reg.activityId);
          rerender('报名已取消');
          break;
        }
        case 'confirm-activity': {
          const activity = store.getActivity(id);
          if (!activity) break;
          const count = store.getConfirmedRegistrations(id).length;
          if (count < activity.minParticipants) {
            ui.toast(`尚未达到最低 ${activity.minParticipants} 人`, 'error');
            break;
          }
          const ok = await ui.confirmDialog({ title: '确认成行？', message: `当前已确认 ${count} 人。确认后家长将看到“已成行”状态。`, confirmText: '确认成行' });
          if (!ok) break;
          activity.status = 'confirmed';
          activity.confirmedAt = store.nowIso();
          store.log('确认活动成行', activity.title);
          rerender('活动已确认成行');
          break;
        }
        case 'start-activity': {
          const activity = store.getActivity(id);
          if (!activity) break;
          if (activity.status !== 'confirmed') {
            ui.toast('只有已成行的活动可以开始', 'error');
            break;
          }
          activity.status = 'ongoing';
          activity.startedAt = store.nowIso();
          store.log('开始活动', activity.title);
          rerender('活动已开始，签到功能已开放');
          break;
        }
        case 'complete-activity': {
          const activity = store.getActivity(id);
          if (!activity) break;
          const counts = store.activityCounts(activity);
          if (counts.unaccounted > 0) {
            ui.toast(`${counts.missingCheckout} 人未签退、${counts.pendingArrival} 人未确认到场，不能结束`, 'error');
            break;
          }
          const highOpenIncidents = store.getIncidents(id).filter((incident) => incident.status === 'open' && incident.severity === 'high');
          if (highOpenIncidents.length > 0) {
            ui.toast(`仍有 ${highOpenIncidents.length} 件高优先级事件未由运营关闭，不能结束`, 'error');
            break;
          }
          const ok = await ui.confirmDialog({ title: '结束活动？', message: '结束后签到和任务提交将锁定，家长可查看活动成果。请确认人数、签退和异常记录均已处理。', confirmText: '结束活动' });
          if (!ok) break;
          activity.status = 'completed';
          activity.completedAt = store.nowIso();
          store.log('结束活动', activity.title);
          rerender('活动已结束，成果记录已生成');
          break;
        }
        case 'cancel-activity':
        case 'admin-takedown-activity': {
          const activity = store.getActivity(id);
          if (activity?.status === 'ongoing') {
            ui.toast('进行中的活动不能直接取消；请先按应急预案核对所有孩子并处理异常，再结束或由运营介入', 'error');
            break;
          }
          openReasonForm({
            title: action === 'admin-takedown-activity' ? '下架活动' : '取消活动',
            message: '取消后将停止报名和签到，家长端会显示活动已取消。已缴费用需另行登记退款。',
            action,
            id,
            submitText: action === 'admin-takedown-activity' ? '确认下架' : '确认取消'
          });
          break;
        }
        case 'check-in': {
          const reg = store.getRegistration(id);
          const activity = store.getActivity(reg.activityId);
          if (activity.status !== 'ongoing') {
            ui.toast('请先开始活动', 'error');
            break;
          }
          reg.attendance = 'checked_in';
          reg.checkedInAt = store.nowIso();
          store.log('现场签到', `${reg.childNickname} / ${activity.title}`);
          rerender(`${reg.childNickname} 已签到`);
          break;
        }
        case 'mark-absent': {
          const reg = store.getRegistration(id);
          const activity = store.getActivity(reg.activityId);
          const ok = await ui.confirmDialog({
            title: '标记未到 / 请假？',
            message: `请确认 ${reg.childNickname} 未到场或已请假。该记录会保留在活动台账中。`,
            confirmText: '确认未到',
            danger: true
          });
          if (!ok) break;
          reg.attendance = 'absent';
          reg.absentAt = store.nowIso();
          store.log('标记未到/请假', `${reg.childNickname} / ${activity.title}`);
          rerender(`${reg.childNickname} 已标记为未到/请假`);
          break;
        }
        case 'open-checkout': openCheckout(id); break;
        case 'view-registration': viewRegistration(id); break;
        case 'promote-registration': {
          const reg = store.getRegistration(id);
          const activity = store.getActivity(reg.activityId);
          if (!['recruiting', 'confirmed'].includes(activity.status)) {
            ui.toast('活动已取消或结束，不能继续递补', 'error');
            break;
          }
          if (store.getConfirmedRegistrations(activity.id).length >= activity.capacity) {
            ui.toast('当前没有空余名额', 'error');
            break;
          }
          reg.status = 'confirmed';
          reg.promotedAt = store.nowIso();
          store.log('候补手动递补', reg.childNickname);
          rerender(`${reg.childNickname} 已转为已确认`);
          break;
        }
        case 'open-incident':
        case 'report-incident': openIncident(id); break;
        case 'emergency-help': {
          const activity = store.getActivity(id);
          const leader = store.getLeader(activity?.leaderId);
          ui.openModal({
            title: '紧急联系与处理顺序',
            body: `
              <div class="emergency-number-grid">
                <a href="tel:120"><strong>120</strong><span>医疗急救</span></a>
                <a href="tel:110"><strong>110</strong><span>报警 / 走失</span></a>
                <a href="tel:119"><strong>119</strong><span>火警 / 救援</span></a>
              </div>
              <dl class="info-list">
                <div><dt>活动负责人</dt><dd>${esc(leader?.name || '待确认')} · ${esc(leader?.safetyContact || leader?.phone || '行前通知中提供')}</dd></div>
                <div><dt>集合地点</dt><dd>${esc(activity?.location || '')}</dd></div>
              </dl>
              <div class="info-callout warning">${ui.icon('alert', 18)}<span>先救助和报警，再联系活动负责人与平台。Demo 不发送真实通知，也不代表电话信息可用于真实活动。</span></div>`,
            footer: '<button class="btn btn-primary" data-action="modal-close">知道了</button>'
          });
          break;
        }
        case 'resolve-incident': openResolveIncident(id); break;
        case 'open-headcount': openHeadcount(id); break;
        case 'export-roster': {
          const activity = store.getActivity(id);
          const groups = store.getGroupsForActivity(id);
          const rows = [[
            '孩子昵称', '年龄', '小组', '家长', '联系电话', '紧急联系人', '紧急电话', '过敏/注意事项', '费用状态', '退款状态', '出勤状态', '接走人'
          ]];
          store.getConfirmedRegistrations(id).forEach((reg) => {
            rows.push([
              reg.childNickname, reg.childAge, store.getGroup(reg.groupId)?.name || '未分组',
              reg.parentName, reg.phone, reg.emergencyName, reg.emergencyPhone, reg.allergies,
              reg.feeStatus, reg.refundStatus || 'none', reg.attendance, reg.checkedOutTo || ''
            ]);
          });
          ui.downloadCsv(`${activity.title}-签到名单.csv`, rows);
          store.log('导出活动名单', activity.title);
          store.save();
          ui.toast('名单已导出；请妥善保管并按要求销毁纸质/本地副本');
          break;
        }
        case 'copy-checklist': {
          const text = '活动前检查：1 场地踩点与路线风险；2 总负责人、签到人和每组成人；3 保险与急救、最近医院；4 天气预案；5 费用分项与退改；6 隐私/影像授权；7 名单分组、紧急联系人、任务卡和急救包；8 集合、转场清点和签退规则。';
          const ok = await ui.copyText(text);
          ui.toast(ok ? '行前清单已复制' : '复制失败，请手动选择文本', ok ? 'success' : 'error');
          break;
        }
        case 'approve-leader': {
          const leader = store.getLeader(id);
          leader.status = 'approved';
          leader.reviewedAt = store.nowIso();
          store.state.activities.forEach((activity) => {
            if (activity.leaderId === id) activity.registrationPaused = false;
          });
          store.log('审核通过/恢复领队', `${leader.name} / ${leader.org}`);
          rerender('领队已通过审核，既有活动报名限制已解除');
          break;
        }
        case 'reject-leader': {
          openReasonForm({ title: '驳回领队申请', message: '驳回原因会保留在审核记录中。', action: 'reject-leader', id, submitText: '确认驳回' });
          break;
        }
        case 'suspend-leader': {
          const leader = store.getLeader(id);
          const ok = await ui.confirmDialog({ title: '暂停该领队？', message: '暂停后不能发布新活动。已有活动是否取消需另行评估和处理。', confirmText: '暂停', danger: true });
          if (!ok) break;
          leader.status = 'suspended';
          store.state.activities.forEach((activity) => {
            if (activity.leaderId === id && ['recruiting', 'confirmed'].includes(activity.status)) {
              activity.registrationPaused = true;
            }
          });
          store.log('暂停领队并暂停其活动报名', `${leader.name} / ${leader.org}`);
          rerender('领队已暂停，其招募/已成行活动已暂停新报名');
          break;
        }
        case 'approve-activity': {
          const activity = store.getActivity(id);
          const leader = store.getLeader(activity.leaderId);
          if (leader.status !== 'approved') {
            ui.toast('该活动组织者尚未通过领队审核', 'error');
            break;
          }
          activity.status = 'recruiting';
          activity.reviewedAt = store.nowIso();
          activity.reviewNote = '审核通过';
          store.log('审核通过活动', activity.title);
          ui.closeModal();
          rerender('活动已通过并进入招募');
          break;
        }
        case 'reject-activity': {
          openReasonForm({ title: '驳回活动', message: '请指出需要补充或修改的安全、费用、路线或内容信息。', action: 'reject-activity', id, submitText: '确认驳回' });
          break;
        }
        case 'admin-view-activity': adminViewActivity(id); break;
        default:
          break;
      }
    } catch (error) {
      console.error(error);
      ui.toast(error.message || '操作失败，请重试', 'error');
    }
  }

  async function handleSubmit(event) {
    const form = event.target.closest('form[data-form]');
    if (!form) return;
    event.preventDefault();
    const kind = form.dataset.form;
    const id = form.dataset.id;
    const submitter = event.submitter;
    const data = new FormData(form);

    try {
      if (kind === 'consents') {
        const reg = store.getRegistration(id);
        if (!reg) {
          ui.toast('报名记录不存在', 'error');
          return;
        }
        const hadPhotos = reg.consents?.photos === true;
        const allowPhotos = Boolean(data.get('photos'));
        reg.consents = {
          ...(reg.consents || {}),
          photos: allowPhotos,
          voice: Boolean(data.get('voice')),
          marketing: Boolean(data.get('marketing')),
          updatedAt: store.nowIso()
        };
        let removedPhotos = 0;
        if (hadPhotos && !allowPhotos) {
          store.state.submissions.forEach((submission) => {
            if (submission.registrationId === reg.id && submission.photo) {
              submission.photo = null;
              submission.photoRemovedAt = store.nowIso();
              removedPhotos += 1;
            }
          });
        }
        store.log('更新监护人授权', `${reg.childNickname} / 照片=${allowPhotos ? '允许' : '撤回'} / 录音=${data.get('voice') ? '允许' : '撤回'}`);
        store.save();
        ui.closeModal();
        ui.toast(removedPhotos ? `授权已更新，并删除 ${removedPhotos} 张已保存照片` : '授权设置已保存');
        render();
        return;
      }

      if (kind === 'signup') {
        if (!data.get('consentRisk') || !data.get('consentPrivacy')) {
          ui.toast('必须同意活动风险告知和儿童信息处理授权', 'error');
          return;
        }
        const activity = store.getActivity(id);
        if (!store.canRegister(activity)) {
          ui.toast('该活动当前不可报名', 'error');
          return;
        }
        if (store.getCurrentParentRegistration(id)) {
          ui.toast('你已经报名或在该活动候补名单中', 'error');
          return;
        }
        const confirmedCount = store.getConfirmedRegistrations(id).length;
        const status = confirmedCount >= activity.capacity ? 'waitlist' : 'confirmed';
        const reg = {
          id: store.uid('reg'),
          activityId: id,
          parentId: store.state.session.parentId,
          parentName: String(data.get('parentName') || '').trim(),
          phone: String(data.get('phone') || '').trim(),
          childNickname: String(data.get('childNickname') || '').trim(),
          childAge: Number(data.get('childAge')),
          emergencyName: String(data.get('emergencyName') || '').trim(),
          emergencyPhone: String(data.get('emergencyPhone') || '').trim(),
          allergies: String(data.get('allergies') || '无').trim(),
          consents: {
            risk: Boolean(data.get('consentRisk')),
            privacy: Boolean(data.get('consentPrivacy')),
            photos: Boolean(data.get('consentPhotos')),
            voice: Boolean(data.get('consentVoice')),
            version: 'demo-v1',
            consentedAt: store.nowIso()
          },
          status,
          feeStatus: 'unpaid',
          feeAmount: store.activityTotal(activity),
          refundStatus: 'none',
          groupId: null,
          attendance: 'none',
          createdAt: store.nowIso()
        };
        store.state.registrations.push(reg);
        store.log(status === 'waitlist' ? '加入活动候补' : '家长报名活动', `${reg.childNickname} / ${activity.title}`);
        store.save();
        ui.closeModal();
        ui.toast(status === 'waitlist' ? '已加入候补，有名额时将按顺序递补' : '报名成功，可在“我的活动”查看');
        navigate('/parent/my');
        render();
        return;
      }

      if (kind === 'checkout') {
        const reg = store.getRegistration(id);
        const receiverName = String(data.get('receiverName') || '').trim();
        const receiverRelation = String(data.get('receiverRelation') || '').trim();
        if (!receiverName || !receiverRelation) {
          ui.toast('接走人姓名和关系不能为空白', 'error');
          const field = form.querySelector(!receiverName ? '[name="receiverName"]' : '[name="receiverRelation"]');
          field?.focus();
          return;
        }
        if (reg.attendance !== 'checked_in') {
          ui.toast('只有已签到的孩子可以签退', 'error');
          return;
        }
        reg.attendance = 'checked_out';
        reg.checkedOutAt = store.nowIso();
        reg.checkedOutTo = `${receiverName}（${receiverRelation}）`;
        reg.checkoutVerification = String(data.get('verificationMethod') || 'reserved_parent');
        reg.checkoutNote = String(data.get('note') || '').trim();
        store.log('确认签退', `${reg.childNickname} / 接走人 ${reg.checkedOutTo}`);
        store.save();
        ui.closeModal();
        rerender(`${reg.childNickname} 已签退`);
        return;
      }

      if (kind === 'incident') {
        if (!requireNonEmpty(form, ['description'])) return;
        const activity = store.getActivity(id);
        const role = store.state.session.role;
        store.state.incidents.unshift({
          id: store.uid('incident'),
          activityId: id,
          reporterRole: role,
          type: String(data.get('type') || '其他'),
          severity: String(data.get('severity') || 'low'),
          description: String(data.get('description') || '').trim(),
          status: 'open',
          createdAt: store.nowIso(),
          resolution: null,
          resolvedAt: null
        });
        store.log('提交投诉/安全事件', `${activity?.title || id} / ${data.get('type')}`);
        store.save();
        ui.closeModal();
        ui.toast(role === 'parent' ? '事件已保存在 Demo；正式版需通知运营和负责人。紧急情况请先电话联系' : '异常记录已保存；正式版会按级别通知运营', 'success');
        render();
        return;
      }

      if (kind === 'resolve-incident') {
        if (!requireNonEmpty(form, ['resolution'])) return;
        const incident = store.state.incidents.find((item) => item.id === id);
        incident.status = 'resolved';
        incident.resolution = String(data.get('resolution') || '').trim();
        incident.resolvedAt = store.nowIso();
        store.log('处理并关闭事件', `${incident.type} / ${incident.resolution.slice(0, 40)}`);
        store.save();
        ui.closeModal();
        rerender('事件已标记解决');
        return;
      }

      if (kind === 'headcount') {
        const activity = store.getActivity(id);
        const expected = Number(data.get('expected'));
        const actual = Number(data.get('actual'));
        const mismatch = expected !== actual;
        const headcountId = store.uid('headcount');
        let incidentId = null;
        if (mismatch) {
          incidentId = store.uid('incident');
          store.state.incidents.unshift({
            id: incidentId,
            activityId: id,
            reporterRole: 'leader',
            type: '人数清点异常',
            severity: 'high',
            description: `${data.get('label') || '清点'}应到 ${expected} 人、实到 ${actual} 人。${String(data.get('note') || '').trim()}`,
            status: 'open',
            createdAt: store.nowIso(),
            resolution: null,
            resolvedAt: null
          });
        }
        store.state.headcounts.push({
          id: headcountId,
          activityId: id,
          label: String(data.get('label') || '清点'),
          expected,
          actual,
          note: String(data.get('note') || '').trim(),
          incidentId,
          at: store.nowIso(),
          by: store.getLeader(store.state.session.leaderId)?.name || '领队'
        });
        store.log('记录人数清点', `${activity.title} / 应到 ${expected} 实到 ${actual}${mismatch ? ' / 已生成高优先级事件' : ''}`);
        store.save();
        ui.closeModal();
        if (mismatch) ui.toast('人数不一致，已生成高优先级事件；核实前不能结束活动', 'error');
        else ui.toast('清点记录已保存');
        render();
        return;
      }

      if (kind === 'activity-editor') {
        const currentLeader = store.getLeader(store.state.session.leaderId);
        if (currentLeader?.status !== 'approved') {
          ui.toast('领队未通过审核或已被暂停，不能创建、修改或提交活动', 'error');
          return;
        }
        const intent = submitter?.value === 'pending_review' ? 'pending_review' : 'draft';
        if (intent === 'pending_review' && !form.reportValidity()) return;
        if (intent === 'pending_review' && !requireNonEmpty(form, [
          'title', 'location', 'description', 'route', 'risk',
          'groupPlan', 'insurance', 'firstAid', 'weather'
        ])) return;

        const startAt = new Date(String(data.get('startAt')));
        const endAt = new Date(String(data.get('endAt')));
        const ageMin = Number(data.get('ageMin'));
        const ageMax = Number(data.get('ageMax'));
        const capacity = Number(data.get('capacity'));
        const minParticipants = Number(data.get('minParticipants'));
        if (Number.isNaN(startAt.getTime()) || Number.isNaN(endAt.getTime()) || endAt <= startAt) {
          ui.toast('结束时间必须晚于开始时间', 'error');
          return;
        }
        if (ageMin > ageMax) {
          ui.toast('最小年龄不能大于最大年龄', 'error');
          return;
        }
        if (minParticipants > capacity) {
          ui.toast('最低成行人数不能超过人数上限', 'error');
          return;
        }

        const template = window.EP.data.TASK_TEMPLATES[String(data.get('templateId'))] || window.EP.data.TASK_TEMPLATES.park;
        const payload = {
          title: String(data.get('title') || '').trim() || '未命名活动',
          theme: String(data.get('theme') || '其他'),
          templateId: template.id,
          location: String(data.get('location') || '').trim(),
          startAt: startAt.toISOString(),
          endAt: endAt.toISOString(),
          ageMin,
          ageMax,
          capacity,
          minParticipants,
          parentRequired: data.get('parentRequired') === 'yes',
          description: String(data.get('description') || '').trim(),
          route: String(data.get('route') || '').trim(),
          risk: String(data.get('risk') || '').trim(),
          fee: {
            activity: Number(data.get('feeActivity') || 0),
            material: Number(data.get('feeMaterial') || 0),
            insurance: Number(data.get('feeInsurance') || 0),
            other: Number(data.get('feeOther') || 0)
          },
          safety: {
            adults: Number(data.get('adults') || 1),
            groupPlan: String(data.get('groupPlan') || '').trim(),
            insurance: String(data.get('insurance') || '').trim(),
            firstAid: String(data.get('firstAid') || '').trim(),
            weather: String(data.get('weather') || '').trim()
          }
        };

        let activity;
        if (id) {
          activity = store.getActivity(id);
          const previousTemplateId = activity.templateId;
          Object.assign(activity, payload);
          if (previousTemplateId !== template.id) {
            activity.tasks = template.tasks;
            activity.words = template.words;
            activity.sentences = template.sentences;
          }
          if (intent === 'pending_review') {
            activity.status = 'pending_review';
            activity.submittedAt = store.nowIso();
            activity.reviewNote = '';
          }
          store.log(intent === 'draft' ? '保存活动草稿' : '重新提交活动审核', activity.title);
        } else {
          activity = {
            id: store.uid('act'),
            leaderId: store.state.session.leaderId,
            ...payload,
            status: intent,
            tasks: template.tasks,
            words: template.words,
            sentences: template.sentences,
            createdAt: store.nowIso(),
            submittedAt: intent === 'pending_review' ? store.nowIso() : null,
            reviewedAt: null,
            reviewNote: ''
          };
          store.state.activities.push(activity);
          const leader = store.getLeader(store.state.session.leaderId);
          ['橡树队', '枫叶队'].forEach((name, index) => {
            store.state.groups.push({
              id: store.uid('group'),
              activityId: activity.id,
              name,
              adult: index === 0 ? leader?.name || '领队' : '待指定助手'
            });
          });
          store.log(intent === 'draft' ? '创建活动草稿' : '提交活动审核', activity.title);
        }

        store.save();
        ui.toast(intent === 'draft' ? '草稿已保存' : '已提交运营审核');
        navigate(`/leader/activity/${activity.id}`);
        render();
        return;
      }

      if (kind === 'activity-review') {
        const activity = store.getActivity(id);
        store.state.reviews[id] = {
          actualAttendance: Number(data.get('actualAttendance') || 0),
          income: Number(data.get('income') || 0),
          expense: Number(data.get('expense') || 0),
          parentFeedback: String(data.get('parentFeedback') || '').trim(),
          worked: String(data.get('worked') || '').trim(),
          improve: String(data.get('improve') || '').trim(),
          updatedAt: store.nowIso()
        };
        store.log('保存活动复盘', activity.title);
        store.save();
        ui.toast('复盘已保存');
        navigate(`/leader/activity/${id}`);
        render();
        return;
      }

      if (kind === 'leader-feedback') {
        const reg = store.getRegistration(id);
        if (!reg || store.state.session.role === 'parent') {
          ui.toast('无权保存该反馈', 'error');
          return;
        }
        reg.leaderFeedback = String(data.get('leaderFeedback') || '').trim();
        reg.feedbackUpdatedAt = store.nowIso();
        store.log('保存孩子活动反馈', `${reg.childNickname}`);
        store.save();
        ui.closeModal();
        ui.toast('鼓励反馈已保存，家长可在任务页查看');
        render();
        return;
      }

      if (kind === 'parent-task') {
        const activity = store.getActivity(id);
        const reg = store.getCurrentParentRegistration(id);
        if (!activity || !reg || activity.status !== 'ongoing' || reg.attendance !== 'checked_in') {
          ui.toast('当前不可提交任务：需活动进行中且孩子已签到', 'error');
          return;
        }
        const taskId = form.dataset.task;
        const existing = store.getSubmission(reg.id, taskId);
        const submitButton = form.querySelector('button[type="submit"]');
        if (submitButton) submitButton.disabled = true;
        let photo = existing?.photo || null;
        const file = form.querySelector('input[name="photo"]')?.files?.[0];
        if (file && reg.consents?.photos !== true) {
          if (submitButton) submitButton.disabled = false;
          ui.toast('未取得照片保存授权，不能上传照片', 'error');
          return;
        }
        if (file) {
          ui.toast('正在处理照片…');
          photo = await ui.compressImage(file);
        }
        const submission = existing || {
          id: store.uid('sub'),
          activityId: id,
          registrationId: reg.id,
          taskId,
          createdAt: store.nowIso()
        };
        submission.done = Boolean(data.get('done'));
        submission.note = String(data.get('note') || '').trim();
        submission.photo = photo;
        submission.updatedAt = store.nowIso();
        if (!existing) store.state.submissions.push(submission);
        store.log('保存孩子任务记录', `${reg.childNickname} / ${activity.tasks.find((t) => t.id === taskId)?.title || taskId}`);
        if (!store.save()) {
          if (submitButton) submitButton.disabled = false;
          ui.toast('浏览器未允许本地存储，任务尚未持久化；请检查存储权限后重试', 'error');
          return;
        }
        ui.toast('任务记录已保存');
        render();
        return;
      }

      if (kind === 'parent-filter') {
        store.state.filters.parentActivityQuery = String(data.get('q') || '');
        store.state.filters.parentTheme = String(data.get('theme') || '');
        render();
        return;
      }

      if (kind === 'live-search') {
        if (!store.state.filters) store.state.filters = {};
        if (!store.state.filters.liveQueries) store.state.filters.liveQueries = {};
        store.state.filters.liveQueries[id] = String(data.get('q') || '');
        render();
        return;
      }

      if (['cancel-activity', 'admin-takedown-activity', 'reject-activity', 'reject-leader'].includes(kind)) {
        const reason = String(data.get('reason') || '').trim();
        if (!reason) {
          ui.toast('请填写原因', 'error');
          return;
        }
        if (kind === 'reject-leader') {
          const leader = store.getLeader(id);
          leader.status = 'rejected';
          leader.reviewNote = reason;
          leader.reviewedAt = store.nowIso();
          store.log('驳回领队申请', `${leader.name} / ${reason}`);
        } else if (kind === 'reject-activity') {
          const activity = store.getActivity(id);
          activity.status = 'rejected';
          activity.reviewNote = reason;
          activity.reviewedAt = store.nowIso();
          store.log('驳回活动', `${activity.title} / ${reason}`);
        } else {
          const activity = store.getActivity(id);
          activity.status = 'cancelled';
          activity.cancelReason = reason;
          activity.cancelledAt = store.nowIso();
          store.getRegistrations(id).forEach((reg) => {
            if (['confirmed', 'waitlist'].includes(reg.status)) {
              reg.status = 'cancelled';
              reg.cancelledAt = store.nowIso();
              reg.cancelReason = `活动取消：${reason}`;
            }
            if (reg.feeStatus === 'paid') reg.refundStatus = 'pending';
          });
          store.log(kind === 'admin-takedown-activity' ? '运营下架活动' : '领队取消活动', `${activity.title} / ${reason}`);
        }
        store.save();
        ui.closeModal();
        rerender('处理结果已保存');
      }
    } catch (error) {
      console.error(error);
      ui.toast(error.message || '提交失败，请重试', 'error');
      if (submitter) submitter.disabled = false;
    }
  }

  async function handleChange(event) {
    const target = event.target;
    if (target.id === 'role-switch') {
      store.state.session.role = target.value;
      store.save();
      const path = defaultPath();
      window.location.hash = `#${path}`;
      if (currentPath() === path) render();
      return;
    }

    const action = target.dataset.action;
    if (action === 'assign-group') {
      const reg = store.getRegistration(target.dataset.id);
      reg.groupId = target.value || null;
      store.log('调整小组', `${reg.childNickname} → ${store.getGroup(reg.groupId)?.name || '未分组'}`);
      store.save();
      ui.toast('分组已保存');
      render();
      return;
    }

    if (action === 'set-fee-status') {
      const reg = store.getRegistration(target.dataset.id);
      reg.feeStatus = target.value;
      store.log('更新缴费状态', `${reg.childNickname} → ${target.value}`);
      store.save();
      ui.toast('缴费状态已更新（与退款、报名和签到状态独立）');
      render();
      return;
    }

    if (action === 'set-refund-status') {
      const reg = store.getRegistration(target.dataset.id);
      reg.refundStatus = target.value;
      reg.refundUpdatedAt = store.nowIso();
      store.log('更新退款状态', `${reg.childNickname} → ${target.value}`);
      store.save();
      ui.toast('退款状态已更新；实际打款需在持牌支付/银行渠道核对');
      render();
      return;
    }

    if (target.id === 'growth-photo-upload') {
      const files = Array.from(target.files || []).filter((file) => file.type.startsWith('image/')).slice(0, 6);
      if (!files.length) {
        ui.toast('请选择图片文件', 'error');
        return;
      }
      try {
        ui.toast(`正在处理 ${files.length} 张照片…`);
        const startIndex = store.state.growthPhotos.length;
        const added = [];
        for (let index = 0; index < files.length; index += 1) {
          const src = await ui.compressImage(files[index], 1100, 0.74);
          const serial = startIndex + index;
          added.push({
            id: store.uid('gp'),
            src,
            caption: '我的成长瞬间',
            activityTitle: '上传的探索照片',
            takenAt: store.nowIso(),
            x: 38 + (serial % 4) * 9,
            y: 42 + (serial % 3) * 12,
            rotation: serial % 2 ? 4 : -5,
            custom: true
          });
        }
        store.state.growthPhotos.push(...added);
        if (!store.save()) {
          store.state.growthPhotos.splice(startIndex);
          ui.toast('浏览器存储空间不足，照片未保存；请移除部分旧照片后重试', 'error');
          return;
        }
        ui.toast(`已添加 ${added.length} 张照片，可拖动排列`);
        render();
      } catch (error) {
        console.error(error);
        ui.toast(error.message || '照片处理失败', 'error');
      }
      return;
    }

    if (target.matches('input[type="file"][name="photo"]')) {
      const wrapper = target.closest('form');
      const name = target.files?.[0]?.name;
      const label = wrapper?.querySelector('.photo-name');
      if (label) label.textContent = name ? `已选择：${name}` : '';
    }
  }

  function init() {
    ui.initModalEvents();
    document.addEventListener('click', handleClick);
    document.addEventListener('submit', handleSubmit);
    document.addEventListener('change', handleChange);
    window.addEventListener('hashchange', render);
    if (!window.location.hash) {
      window.location.hash = `#${defaultPath()}`;
    } else {
      render();
    }
  }

  window.EP.app = { render, navigate };
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
