/* Shared UI helpers: icons, formatting, badges, modals, toasts. */
(function () {
  'use strict';

  const ICON_PATHS = {
    home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M9 21v-6h6v6"/>',
    compass: '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5 5-2Z"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c.8-4 4-6 8-6s7.2 2 8 6"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/><path d="m9 12 2 2 4-4"/>',
    chart: '<path d="M3 3v18h18"/><path d="m7 15 4-4 3 3 5-6"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    arrowRight: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    arrowLeft: '<path d="M19 12H5M11 18l-6-6 6-6"/>',
    check: '<path d="m5 12 4 4L19 6"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    alert: '<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z"/><path d="M12 9v4M12 17h.01"/>',
    leaf: '<path d="M11 20A7 7 0 0 1 4 13c0-6 5-10 16-10 0 11-4 16-10 16Z"/><path d="M4 21c3-5 7-9 12-12"/>',
    star: '<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-2.9-5.6 2.9 1.1-6.2L3 9.6l6.2-.9L12 3Z"/>',
    close: '<path d="M18 6 6 18M6 6l12 12"/>',
    refresh: '<path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4v7h-7"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
    map: '<path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3V6Z"/><path d="M9 3v15M15 6v15"/>',
    wallet: '<path d="M3 7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z"/><path d="M16 13h5v4h-5a2 2 0 0 1 0-4Z"/>',
    clipboard: '<rect x="5" y="4" width="14" height="18" rx="2"/><path d="M9 4a3 3 0 0 1 6 0M9 10h6M9 14h6M9 18h4"/>',
    camera: '<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3Z"/><circle cx="12" cy="13" r="4"/>',
    lock: '<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
    download: '<path d="M12 3v12M7 10l5 5 5-5"/><path d="M4 21h16"/>',
    play: '<path d="m8 5 11 7-11 7V5Z"/>',
    pause: '<path d="M8 5v14M16 5v14"/>',
    edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5Z"/>',
    more: '<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',
    checkCircle: '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
    flag: '<path d="M4 22V3M4 4h12l-2 4 2 4H4"/>',
    external: '<path d="M14 4h6v6M20 4l-9 9"/><path d="M18 13v6a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h6"/>'
  };

  function icon(name, size = 20, className = '') {
    const paths = ICON_PATHS[name] || ICON_PATHS.info;
    return `<svg class="icon ${className}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
  }

  function esc(value) {
    return String(value ?? '')
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&#039;');
  }

  const dateFormatter = new Intl.DateTimeFormat('zh-CN', {
    month: 'long',
    day: 'numeric',
    weekday: 'short'
  });
  const fullDateFormatter = new Intl.DateTimeFormat('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'short'
  });
  const timeFormatter = new Intl.DateTimeFormat('zh-CN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  });

  function parseDate(value) {
    return value instanceof Date ? value : new Date(value);
  }

  function fmtDate(value, full = false) {
    const d = parseDate(value);
    if (Number.isNaN(d.getTime())) return '待定';
    return (full ? fullDateFormatter : dateFormatter).format(d);
  }

  function fmtTime(value) {
    const d = parseDate(value);
    if (Number.isNaN(d.getTime())) return '--:--';
    return timeFormatter.format(d);
  }

  function fmtDateTime(value) {
    return `${fmtDate(value, true)} ${fmtTime(value)}`;
  }

  function fmtRange(start, end) {
    const s = parseDate(start);
    const e = parseDate(end);
    if (Number.isNaN(s.getTime()) || Number.isNaN(e.getTime())) return '时间待定';
    const sameDay = s.toDateString() === e.toDateString();
    return sameDay
      ? `${fmtDate(s)} ${fmtTime(s)}–${fmtTime(e)}`
      : `${fmtDateTime(s)} – ${fmtDateTime(e)}`;
  }

  function toDatetimeLocal(value) {
    const d = parseDate(value);
    if (Number.isNaN(d.getTime())) return '';
    const pad = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }

  function money(value) {
    const number = Number(value || 0);
    return `¥${Number.isInteger(number) ? number : number.toFixed(2)}`;
  }

  const ACTIVITY_STATUS = {
    draft: ['草稿', 'neutral'],
    pending_review: ['待审核', 'warning'],
    recruiting: ['招募中', 'success'],
    confirmed: ['已成行', 'info'],
    ongoing: ['进行中', 'teal'],
    completed: ['已完成', 'neutral'],
    rejected: ['已驳回', 'danger'],
    cancelled: ['已取消', 'danger']
  };

  const REG_STATUS = {
    confirmed: ['已确认', 'success'],
    waitlist: ['候补中', 'warning'],
    cancelled: ['已取消', 'neutral'],
    pending: ['待确认', 'warning']
  };

  const ATTENDANCE = {
    none: ['未签到', 'neutral'],
    checked_in: ['已签到', 'teal'],
    checked_out: ['已签退', 'success'],
    absent: ['未到/请假', 'warning']
  };

  const LEADER_STATUS = {
    pending: ['待审核', 'warning'],
    approved: ['已通过', 'success'],
    rejected: ['已驳回', 'danger'],
    suspended: ['已暂停', 'danger']
  };

  const INCIDENT_STATUS = {
    open: ['待处理', 'danger'],
    resolved: ['已解决', 'success']
  };

  function badge(label, tone = 'neutral') {
    return `<span class="badge badge-${tone}">${esc(label)}</span>`;
  }

  function statusBadge(kind, status) {
    const maps = {
      activity: ACTIVITY_STATUS,
      registration: REG_STATUS,
      attendance: ATTENDANCE,
      leader: LEADER_STATUS,
      incident: INCIDENT_STATUS
    };
    const [label, tone] = maps[kind]?.[status] || [status || '未知', 'neutral'];
    return badge(label, tone);
  }

  function pageHead({ eyebrow = '', title, description = '', actions = '' }) {
    return `
      <section class="page-head">
        <div>
          ${eyebrow ? `<div class="eyebrow">${esc(eyebrow)}</div>` : ''}
          <h1>${esc(title)}</h1>
          ${description ? `<p class="page-description">${esc(description)}</p>` : ''}
        </div>
        ${actions ? `<div class="page-actions">${actions}</div>` : ''}
      </section>`;
  }

  function statCard(label, value, hint, iconName = 'chart', tone = 'green') {
    return `
      <article class="stat-card stat-${tone}">
        <div class="stat-icon">${icon(iconName, 20)}</div>
        <div class="stat-body">
          <div class="stat-label">${esc(label)}</div>
          <div class="stat-value">${esc(value)}</div>
          ${hint ? `<div class="stat-hint">${esc(hint)}</div>` : ''}
        </div>
      </article>`;
  }

  function emptyState(title, description, action = '') {
    return `
      <div class="empty-state">
        <div class="empty-icon">${icon('leaf', 28)}</div>
        <h3>${esc(title)}</h3>
        <p>${esc(description)}</p>
        ${action}
      </div>`;
  }

  let toastTimer = null;

  function toast(message, type = 'success') {
    const region = document.getElementById('toast-region');
    if (!region) return;
    region.querySelectorAll('.toast').forEach((existing) => existing.remove());
    const item = document.createElement('div');
    item.className = `toast toast-${type}`;
    item.innerHTML = `${icon(type === 'error' ? 'alert' : 'checkCircle', 18)}<span>${esc(message)}</span>`;
    region.appendChild(item);
    requestAnimationFrame(() => item.classList.add('show'));
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      item.classList.remove('show');
      setTimeout(() => item.remove(), 220);
    }, 3200);
  }

  function openModal({ title, body = '', footer = '', size = 'md' }) {
    const dialog = document.getElementById('modal');
    if (!dialog) return;
    dialog.className = `modal modal-${size}`;
    dialog.innerHTML = `
      <div class="modal-shell">
        <div class="modal-head">
          <h2>${esc(title)}</h2>
          <button type="button" class="icon-btn" data-action="modal-close" aria-label="关闭弹窗">${icon('close', 20)}</button>
        </div>
        <div class="modal-body">${body}</div>
        ${footer ? `<div class="modal-footer">${footer}</div>` : ''}
      </div>`;
    if (!dialog.open) dialog.showModal();
    document.body.classList.add('modal-open');
  }

  function closeModal() {
    const dialog = document.getElementById('modal');
    if (dialog?.open) dialog.close();
    document.body.classList.remove('modal-open');
  }

  let confirmResolver = null;

  function confirmDialog({ title = '确认操作', message, confirmText = '确认', cancelText = '取消', danger = false }) {
    return new Promise((resolve) => {
      confirmResolver = resolve;
      openModal({
        title,
        body: `<p class="confirm-message">${esc(message)}</p>`,
        footer: `
          <button type="button" class="btn btn-secondary" data-action="modal-close">${esc(cancelText)}</button>
          <button type="button" class="btn ${danger ? 'btn-danger' : 'btn-primary'}" data-action="confirm-ok">${esc(confirmText)}</button>`
      });
    });
  }

  function settleConfirm(value) {
    const resolver = confirmResolver;
    confirmResolver = null;
    closeModal();
    if (resolver) resolver(value);
  }

  function initModalEvents() {
    const dialog = document.getElementById('modal');
    if (!dialog) return;
    dialog.addEventListener('close', () => {
      document.body.classList.remove('modal-open');
      if (confirmResolver) {
        const resolver = confirmResolver;
        confirmResolver = null;
        resolver(false);
      }
    });
    dialog.addEventListener('click', (event) => {
      if (event.target === dialog) {
        const rect = dialog.getBoundingClientRect();
        const inside = event.clientX >= rect.left && event.clientX <= rect.right &&
          event.clientY >= rect.top && event.clientY <= rect.bottom;
        if (!inside) closeModal();
      }
    });
  }

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (error) {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      let ok = false;
      try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      textarea.remove();
      return ok;
    }
  }

  function compressImage(file, maxSize = 900, quality = 0.72) {
    return new Promise((resolve, reject) => {
      if (!file || !file.type.startsWith('image/')) {
        reject(new Error('请选择图片文件'));
        return;
      }
      if (file.size > 8 * 1024 * 1024) {
        reject(new Error('图片不能超过 8MB'));
        return;
      }
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('图片读取失败'));
      reader.onload = () => {
        const image = new Image();
        image.onerror = () => reject(new Error('图片解析失败'));
        image.onload = () => {
          const scale = Math.min(1, maxSize / Math.max(image.width, image.height));
          const canvas = document.createElement('canvas');
          canvas.width = Math.round(image.width * scale);
          canvas.height = Math.round(image.height * scale);
          const ctx = canvas.getContext('2d');
          ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL('image/jpeg', quality));
        };
        image.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  function downloadCsv(filename, rows) {
    const escapeCell = (value) => {
      let text = String(value ?? '');
      if (typeof value === 'string' && /^[=+\-@\t\r]/.test(text)) text = `'${text}`;
      return `"${text.replaceAll('"', '""')}"`;
    };
    const csv = '﻿' + rows.map((row) => row.map(escapeCell).join(',')).join('\r\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 500);
  }

  window.EP = window.EP || {};
  window.EP.ui = {
    icon,
    esc,
    fmtDate,
    fmtDateTime,
    fmtTime,
    fmtRange,
    toDatetimeLocal,
    money,
    badge,
    statusBadge,
    pageHead,
    statCard,
    emptyState,
    toast,
    openModal,
    closeModal,
    confirmDialog,
    settleConfirm,
    initModalEvents,
    copyText,
    compressImage,
    downloadCsv
  };
})();
