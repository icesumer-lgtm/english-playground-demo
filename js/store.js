/* Persistence and domain selectors for the local demo. */
(function () {
  'use strict';

  const KEY = 'english-playground-web-demo-v1';
  let memoryFallback = null;
  let storageAvailable = true;

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function load() {
    try {
      const raw = window.localStorage.getItem(KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.version === 1 && Array.isArray(parsed.activities)) return parsed;
      }
    } catch (error) {
      storageAvailable = false;
      console.warn('localStorage unavailable, using in-memory demo data.', error);
    }
    return window.EP.data.seed();
  }

  let state = load();
  if (!Array.isArray(state.headcounts)) state.headcounts = [];
  if (!Array.isArray(state.growthPhotos)) {
    state.growthPhotos = window.EP.data.seed().growthPhotos;
  }
  if (!state.growthPhotoLayout || typeof state.growthPhotoLayout !== 'object') {
    state.growthPhotoLayout = {};
  }
  state.registrations.forEach((registration) => {
    if (!registration.feeStatus) registration.feeStatus = 'paid';
    if (registration.feeAmount == null) registration.feeAmount = 0;
  });

  function save() {
    try {
      window.localStorage.setItem(KEY, JSON.stringify(state));
      storageAvailable = true;
      return true;
    } catch (error) {
      storageAvailable = false;
      memoryFallback = state;
      console.warn('Unable to persist demo changes.', error);
      return false;
    }
  }

  function reset() {
    state = window.EP.data.seed();
    memoryFallback = null;
    save();
    return state;
  }

  function uid(prefix) {
    return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
  }

  function nowIso() {
    return new Date().toISOString();
  }

  function log(action, detail) {
    const role = state.session.role;
    const actor = role === 'leader'
      ? `领队·${getLeader(state.session.leaderId)?.name || '未知'}`
      : role === 'admin'
        ? '运营·陈晴'
        : `家长·${state.parent.name}`;
    state.auditLogs.unshift({
      id: uid('log'),
      actor,
      action,
      detail,
      at: nowIso()
    });
  }

  function getActivity(id) {
    return state.activities.find((item) => item.id === id);
  }

  function getLeader(id) {
    return state.leaders.find((item) => item.id === id);
  }

  function getGroup(id) {
    return state.groups.find((item) => item.id === id);
  }

  function getRegistration(id) {
    return state.registrations.find((item) => item.id === id);
  }

  function getRegistrations(activityId, options = {}) {
    return state.registrations.filter((item) => {
      if (item.activityId !== activityId) return false;
      if (!options.includeCancelled && item.status === 'cancelled') return false;
      if (options.status && item.status !== options.status) return false;
      return true;
    });
  }

  function getConfirmedRegistrations(activityId) {
    return getRegistrations(activityId).filter((item) => item.status === 'confirmed');
  }

  function getWaitlist(activityId) {
    return getRegistrations(activityId, { status: 'waitlist' });
  }

  function getGroupsForActivity(activityId) {
    return state.groups.filter((item) => item.activityId === activityId);
  }

  function getCurrentParentRegistrations(options = {}) {
    return state.registrations
      .filter((item) => item.parentId === state.session.parentId && (options.includeCancelled || item.status !== 'cancelled'))
      .sort((a, b) => {
        const actA = getActivity(a.activityId);
        const actB = getActivity(b.activityId);
        return new Date(actB?.startAt || 0) - new Date(actA?.startAt || 0);
      });
  }

  function getCurrentParentRegistration(activityId) {
    return state.registrations.find((item) =>
      item.activityId === activityId &&
      item.parentId === state.session.parentId &&
      item.status !== 'cancelled'
    );
  }

  function getSubmissions(activityId, registrationId) {
    return state.submissions.filter((item) =>
      item.activityId === activityId &&
      (!registrationId || item.registrationId === registrationId)
    );
  }

  function getSubmission(registrationId, taskId) {
    return state.submissions.find((item) =>
      item.registrationId === registrationId && item.taskId === taskId
    );
  }

  function getIncidents(activityId) {
    return state.incidents
      .filter((item) => !activityId || item.activityId === activityId)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }

  function activityTotal(activity) {
    if (!activity?.fee) return 0;
    return Object.values(activity.fee).reduce((sum, value) => sum + Number(value || 0), 0);
  }

  function activityCounts(activity) {
    const regs = getRegistrations(activity.id);
    const confirmed = regs.filter((item) => item.status === 'confirmed');
    const waitlist = regs.filter((item) => item.status === 'waitlist');
    const checkedIn = confirmed.filter((item) => item.attendance === 'checked_in').length;
    const checkedOut = confirmed.filter((item) => item.attendance === 'checked_out').length;
    const missingCheckout = confirmed.filter((item) => item.attendance === 'checked_in').length;
    const pendingArrival = confirmed.filter((item) => item.attendance === 'none').length;
    const absent = confirmed.filter((item) => item.attendance === 'absent').length;
    return {
      confirmed: confirmed.length,
      waitlist: waitlist.length,
      checkedIn,
      checkedOut,
      missingCheckout,
      pendingArrival,
      absent,
      unaccounted: missingCheckout + pendingArrival,
      total: regs.length
    };
  }

  function canRegister(activity) {
    if (!activity || !['recruiting', 'confirmed'].includes(activity.status)) return false;
    const leader = getLeader(activity.leaderId);
    return leader?.status === 'approved' && activity.registrationPaused !== true;
  }

  function isActivityManager(activity) {
    return state.session.role === 'admin' ||
      (state.session.role === 'leader' && activity?.leaderId === state.session.leaderId);
  }

  window.EP.store = {
    get state() { return state; },
    get storageAvailable() { return storageAvailable; },
    save,
    reset,
    uid,
    nowIso,
    log,
    getActivity,
    getLeader,
    getGroup,
    getRegistration,
    getRegistrations,
    getConfirmedRegistrations,
    getWaitlist,
    getGroupsForActivity,
    getCurrentParentRegistrations,
    getCurrentParentRegistration,
    getSubmissions,
    getSubmission,
    getIncidents,
    activityTotal,
    activityCounts,
    canRegister,
    isActivityManager
  };
})();
