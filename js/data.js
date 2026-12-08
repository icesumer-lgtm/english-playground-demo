/* English Playground demo data. All people and activities are fictional. */
(function () {
  'use strict';

  const DAY = 24 * 60 * 60 * 1000;
  const now = new Date();

  function at(offsetDays, hour = 9, minute = 30) {
    const d = new Date(now.getTime() + offsetDays * DAY);
    if (hour !== null) d.setHours(hour, minute, 0, 0);
    return d.toISOString();
  }

  function hoursFromNow(hours) {
    return new Date(now.getTime() + hours * 60 * 60 * 1000).toISOString();
  }

  const TASK_TEMPLATES = {
    park: {
      id: 'park',
      name: '公园自然探索',
      description: '观察颜色、形状和自然物，用简单英语描述发现。',
      words: ['tree', 'leaf', 'flower', 'stone', 'bird', 'cloud'],
      sentences: ['I see a ______.', 'It is ______.', 'Can you find ______?', 'I like the ______.'],
      tasks: [
        {
          id: 'colors',
          title: '寻找三种颜色',
          instruction: '找到 3 种不同颜色的自然物。可以指认、拍照或说出颜色。',
          prompt: 'I see a green leaf. It is green.',
          evidence: 'photo_or_sentence'
        },
        {
          id: 'words',
          title: '找到五个自然词',
          instruction: '在 tree、leaf、flower、stone、bird、cloud 中找到至少 4 个。',
          prompt: 'Can you find a tree?',
          evidence: 'checklist'
        },
        {
          id: 'describe',
          title: '描述最喜欢的发现',
          instruction: '选一个最喜欢的物体，用 “I see…” 和 “It is…” 说 1–2 句。',
          prompt: 'I like the ______ because ______.',
          evidence: 'sentence'
        },
        {
          id: 'ask',
          title: '向同伴提问',
          instruction: '在成人陪同下，用 “Can you find…?” 请同伴找一找。',
          prompt: 'Can you find a leaf?',
          evidence: 'sentence'
        }
      ]
    },
    city: {
      id: 'city',
      name: '城市街区观察',
      description: '认识建筑、交通和方向，在真实街区练习礼貌提问。',
      words: ['street', 'shop', 'bus', 'sign', 'door', 'crossing'],
      sentences: ['Where is the ______?', 'I can see ______.', 'Go straight.', 'Thank you.'],
      tasks: [
        {
          id: 'signs',
          title: '寻找街区标识',
          instruction: '找到 3 个标识或店铺，用英语说出你认识的词。',
          prompt: 'I can see a ______.',
          evidence: 'photo_or_sentence'
        },
        {
          id: 'directions',
          title: '规划一条路线',
          instruction: '和小组一起从集合点找到指定地点，练习方向词。',
          prompt: 'Go straight. Turn left/right.',
          evidence: 'checklist'
        },
        {
          id: 'polite',
          title: '完成一次礼貌对话',
          instruction: '在成人陪同下向工作人员提问，并说 Thank you。',
          prompt: 'Where is the ______? Thank you.',
          evidence: 'sentence'
        }
      ]
    },
    museum: {
      id: 'museum',
      name: '博物馆发现任务',
      description: '观察展品、材料和细节，用英语描述大小、颜色和形状。',
      words: ['old', 'new', 'big', 'small', 'metal', 'paper'],
      sentences: ['Look at the ______.', 'It is big/small.', 'What can you see?', 'I have a question.'],
      tasks: [
        {
          id: 'details',
          title: '发现三个细节',
          instruction: '选择一件展品，观察颜色、材料和形状，记录三个细节。',
          prompt: 'It is made of ______.',
          evidence: 'sentence'
        },
        {
          id: 'compare',
          title: '比较两件展品',
          instruction: '用 big/small、old/new 或 same/different 比较两件展品。',
          prompt: 'A is bigger than B.',
          evidence: 'sentence'
        },
        {
          id: 'question',
          title: '提出一个问题',
          instruction: '在家长或领队陪同下，写下或说出一个关于展品的问题。',
          prompt: 'What is this used for?',
          evidence: 'sentence'
        }
      ]
    }
  };

  const CHILDREN = [
    ['豆豆', 7], ['果果', 8], ['乐乐', 9], ['安安', 6], ['小满', 10],
    ['柚子', 8], ['石头', 9], ['朵朵', 7], ['一一', 10], ['团团', 6],
    ['苗苗', 8], ['多多', 9]
  ];

  function consents(photos = true, voice = false) {
    return { risk: true, privacy: true, photos, voice };
  }

  function registration(id, activityId, child, age, options = {}) {
    return {
      id,
      activityId,
      parentId: options.parentId || 'parent-demo',
      parentName: options.parentName || `${child}妈妈`,
      phone: options.phone || '138****0000',
      childNickname: child,
      childAge: age,
      emergencyName: options.emergencyName || `${child}爸爸`,
      emergencyPhone: '139****0000',
      allergies: options.allergies || '无',
      consents: consents(options.photos !== false, options.voice || false),
      status: options.status || 'confirmed',
      feeStatus: options.feeStatus || 'paid',
      feeAmount: options.feeAmount || 0,
      refundStatus: options.refundStatus || 'none',
      groupId: options.groupId || null,
      attendance: options.attendance || 'none',
      checkedInAt: options.checkedInAt || null,
      checkedOutAt: options.checkedOutAt || null,
      createdAt: options.createdAt || at(-4, 10, 0),
      cancelledAt: null
    };
  }

  function seedRegistrations(activityId, count, prefix, options = {}) {
    const rows = [];
    for (let i = 0; i < count; i += 1) {
      const [child, age] = CHILDREN[i % CHILDREN.length];
      const groupId = options.groups && options.groups[i % options.groups.length];
      let attendance = 'none';
      if (options.attendance === 'all_checked_in') attendance = 'checked_in';
      if (options.attendance === 'all_checked_out') attendance = 'checked_out';
      rows.push(registration(`${prefix}-${i + 1}`, activityId, child, age, {
        groupId,
        attendance,
        checkedInAt: attendance !== 'none' ? at(0, 9, 20) : null,
        checkedOutAt: attendance === 'checked_out' ? at(0, 11, 20) : null,
        createdAt: at(-6, 10, i % 50)
      }));
    }
    return rows;
  }

  function seed() {
    const activities = [
      {
        id: 'act-park',
        leaderId: 'leader-lin',
        title: '公园自然颜色英语探索',
        theme: '自然观察',
        templateId: 'park',
        location: '城西森林公园 · 东门区域',
        preciseLocation: '东门售票处北侧白色凉亭（仅向已确认家庭展示）',
        city: '杭州',
        startAt: at(5, 9, 30),
        endAt: at(5, 11, 30),
        ageMin: 6,
        ageMax: 10,
        capacity: 20,
        minParticipants: 8,
        fee: { activity: 68, material: 12, insurance: 5, other: 0 },
        status: 'recruiting',
        description: '和同伴一起寻找颜色、叶子和自然物，用简单英语描述自己的发现。不是室内英语课，不排名、不强迫单独发言。',
        route: '东门 → 林间步道 → 自然观察区 → 草坪分享圈，全程约 2 公里。',
        risk: '路面以步道为主；需注意蚊虫、水边和走失风险。孩子须由家长全程陪同。',
        safety: {
          adults: 4,
          groupPlan: '分 2 组，每组有明确成人负责人',
          insurance: '统一购买户外活动意外险（Demo）',
          firstAid: '配备急救包与急救员，最近医院约 15 分钟车程',
          weather: '如遇中雨、高温或气象预警，将提前通知改期或取消'
        },
        tasks: TASK_TEMPLATES.park.tasks,
        words: TASK_TEMPLATES.park.words,
        sentences: TASK_TEMPLATES.park.sentences,
        createdAt: at(-8, 14, 0),
        submittedAt: at(-8, 15, 0),
        reviewedAt: at(-7, 10, 0),
        reviewNote: '资料齐全，同意发布。'
      },
      {
        id: 'act-live',
        leaderId: 'leader-lin',
        title: '植物园小小观察家',
        theme: '自然观察',
        templateId: 'park',
        location: '植物园 · 北门',
        city: '杭州',
        startAt: hoursFromNow(-1),
        endAt: hoursFromNow(1.5),
        ageMin: 6,
        ageMax: 9,
        capacity: 16,
        minParticipants: 8,
        fee: { activity: 58, material: 10, insurance: 5, other: 0 },
        status: 'ongoing',
        description: '在温室和户外园区观察植物的颜色、形状与细节，完成小组探索任务。',
        route: '北门 → 温室外围 → 植物观察径 → 集合草坪。',
        risk: '游客较多，需防止走散；不触摸不明植物，不品尝果实。',
        safety: {
          adults: 4,
          groupPlan: '两组行动，每 20 分钟清点人数',
          insurance: '已购买活动意外险（Demo）',
          firstAid: '急救包、防蚊用品、最近医院信息已准备',
          weather: '阴天，适合活动；如预警升级立即撤离'
        },
        tasks: TASK_TEMPLATES.park.tasks,
        words: TASK_TEMPLATES.park.words,
        sentences: TASK_TEMPLATES.park.sentences,
        createdAt: at(-12, 9, 0),
        reviewedAt: at(-10, 9, 0)
      },
      {
        id: 'act-museum',
        leaderId: 'leader-lin',
        title: '博物馆奇妙细节 · 英语任务日',
        theme: '博物馆',
        templateId: 'museum',
        location: '城市博物馆 · 大厅服务台旁',
        city: '杭州',
        startAt: at(12, 10, 0),
        endAt: at(12, 12, 0),
        ageMin: 7,
        ageMax: 12,
        capacity: 24,
        minParticipants: 10,
        fee: { activity: 88, material: 15, insurance: 5, other: 0 },
        status: 'confirmed',
        description: '带着观察任务看展品、比大小、找材料，并用英语提出一个问题。',
        route: '大厅集合 → 二层展厅 → 互动讨论区 → 大厅签退。',
        risk: '馆内人流较多，禁止奔跑和触摸展品；需遵守馆方拍摄规定。',
        safety: {
          adults: 5,
          groupPlan: '分 3 组，每组一名成人负责人',
          insurance: '统一购买活动意外险（Demo）',
          firstAid: '与馆方服务台和医务室建立联系',
          weather: '室内活动，极端天气时按馆方通知调整'
        },
        tasks: TASK_TEMPLATES.museum.tasks,
        words: TASK_TEMPLATES.museum.words,
        sentences: TASK_TEMPLATES.museum.sentences,
        createdAt: at(-6, 11, 0),
        reviewedAt: at(-5, 11, 0)
      },
      {
        id: 'act-done',
        leaderId: 'leader-lin',
        title: '秋日街区色彩寻宝',
        theme: '城市街区',
        templateId: 'city',
        location: '社区步行街 · 南广场',
        city: '杭州',
        startAt: at(-18, 9, 30),
        endAt: at(-18, 11, 30),
        ageMin: 6,
        ageMax: 10,
        capacity: 18,
        minParticipants: 8,
        fee: { activity: 48, material: 10, insurance: 5, other: 0 },
        status: 'completed',
        description: '在安全步行街区寻找店铺、标识和颜色，完成礼貌提问任务。',
        route: '南广场 → 步行街 → 社区花园 → 南广场。',
        risk: '路口和人流较多，全程走人行道，孩子不得单独行动。',
        safety: {
          adults: 4,
          groupPlan: '两组，路口由成人先观察再通行',
          insurance: '已购买活动意外险（Demo）',
          firstAid: '急救包与附近社区医院信息已准备',
          weather: '天气良好'
        },
        tasks: TASK_TEMPLATES.city.tasks,
        words: TASK_TEMPLATES.city.words,
        sentences: TASK_TEMPLATES.city.sentences,
        createdAt: at(-25, 10, 0),
        reviewedAt: at(-24, 10, 0)
      },
      {
        id: 'act-pending',
        leaderId: 'leader-lin',
        title: '农场里的英语小帮手',
        theme: '农场自然',
        templateId: 'park',
        location: '城郊生态农场 · 游客中心',
        city: '杭州',
        startAt: at(20, 9, 0),
        endAt: at(20, 11, 30),
        ageMin: 6,
        ageMax: 12,
        capacity: 24,
        minParticipants: 12,
        fee: { activity: 78, material: 18, insurance: 8, other: 20 },
        status: 'pending_review',
        description: '观察农场植物和工具，完成分类、颜色和合作指令任务。',
        route: '游客中心 → 种植区 → 休息棚 → 游客中心。',
        risk: '涉及泥土、工具和动物接触，需确认农场许可、过敏信息和工具安全。',
        safety: {
          adults: 6,
          groupPlan: '分 3 组，农场工作人员全程配合',
          insurance: '拟统一购买意外险',
          firstAid: '农场急救点与最近医院信息待补充',
          weather: '雨天改为室内自然观察，具体以通知为准'
        },
        tasks: TASK_TEMPLATES.park.tasks,
        words: TASK_TEMPLATES.park.words,
        sentences: TASK_TEMPLATES.park.sentences,
        createdAt: at(-1, 16, 0),
        submittedAt: at(-1, 16, 30)
      },
      {
        id: 'act-city',
        leaderId: 'leader-chen',
        title: '城市小小问路员',
        theme: '城市街区',
        templateId: 'city',
        location: '市中心书店 · 一楼入口',
        city: '杭州',
        startAt: at(8, 14, 0),
        endAt: at(8, 16, 0),
        ageMin: 7,
        ageMax: 12,
        capacity: 18,
        minParticipants: 8,
        fee: { activity: 60, material: 10, insurance: 5, other: 0 },
        status: 'recruiting',
        description: '在书店和周边安全街区学习问路、方向和礼貌表达。',
        route: '书店一楼 → 室内活动区 → 周边人行道 → 书店。',
        risk: '避免进入车道和陌生人聚集区域，采访须由成人陪同。',
        safety: {
          adults: 4,
          groupPlan: '两组，书店内不奔跑、不大声喧哗',
          insurance: '统一购买活动意外险（Demo）',
          firstAid: '急救包与书店服务台联系机制',
          weather: '高温时减少户外停留'
        },
        tasks: TASK_TEMPLATES.city.tasks,
        words: TASK_TEMPLATES.city.words,
        sentences: TASK_TEMPLATES.city.sentences,
        createdAt: at(-5, 9, 0),
        reviewedAt: at(-4, 9, 0)
      }
    ];

    const groups = [];
    activities.forEach((activity) => {
      const count = activity.id === 'act-museum' || activity.id === 'act-pending' ? 3 : 2;
      for (let i = 0; i < count; i += 1) {
        groups.push({
          id: `group-${activity.id}-${i + 1}`,
          activityId: activity.id,
          name: `${['橡树队', '枫叶队', '星星队'][i]}`,
          adult: ['林悦', '周野', '陈晴'][i] || '辅助成人'
        });
      }
    });

    const registrations = [];
    registrations.push(...seedRegistrations('act-park', 9, 'reg-park', {
      groups: [`group-act-park-1`, `group-act-park-2`]
    }));
    registrations.push(...seedRegistrations('act-museum', 11, 'reg-museum', {
      groups: [`group-act-museum-1`, `group-act-museum-2`, `group-act-museum-3`]
    }));
    registrations.push(...seedRegistrations('act-live', 9, 'reg-live', {
      groups: [`group-act-live-1`, `group-act-live-2`],
      attendance: 'all_checked_in'
    }));
    registrations.push(...seedRegistrations('act-done', 10, 'reg-done', {
      groups: [`group-act-done-1`, `group-act-done-2`],
      attendance: 'all_checked_out'
    }));
    registrations.push(...seedRegistrations('act-city', 6, 'reg-city', {
      groups: [`group-act-city-1`, `group-act-city-2`]
    }));

    registrations.push(registration('reg-current-museum', 'act-museum', '小禾', 8, {
      parentId: 'parent-current',
      parentName: '林女士',
      phone: '138****2468',
      emergencyName: '小禾爸爸',
      emergencyPhone: '138****1357',
      allergies: '无',
      groupId: 'group-act-museum-1',
      createdAt: at(-3, 20, 0)
    }));

    registrations.push(registration('reg-current-live', 'act-live', '小禾', 8, {
      parentId: 'parent-current',
      parentName: '林女士',
      phone: '138****2468',
      emergencyName: '小禾爸爸',
      emergencyPhone: '138****1357',
      allergies: '无',
      groupId: 'group-act-live-1',
      attendance: 'checked_in',
      checkedInAt: hoursFromNow(-0.5),
      createdAt: at(-5, 20, 0)
    }));

    registrations.push(registration('reg-current-done', 'act-done', '小禾', 8, {
      parentId: 'parent-current',
      parentName: '林女士',
      phone: '138****2468',
      emergencyName: '小禾爸爸',
      emergencyPhone: '138****1357',
      allergies: '无',
      groupId: 'group-act-done-1',
      attendance: 'checked_out',
      checkedInAt: at(-18, 9, 20),
      checkedOutAt: at(-18, 11, 25),
      createdAt: at(-20, 20, 0)
    }));

    const submissions = [
      {
        id: 'sub-done-1',
        activityId: 'act-done',
        registrationId: 'reg-current-done',
        taskId: 'signs',
        done: true,
        note: 'I can see a book shop. It is big.',
        photo: null,
        updatedAt: at(-18, 10, 20)
      },
      {
        id: 'sub-done-2',
        activityId: 'act-done',
        registrationId: 'reg-current-done',
        taskId: 'polite',
        done: true,
        note: 'Where is the crossing? Thank you!',
        photo: null,
        updatedAt: at(-18, 10, 50)
      },
      {
        id: 'sub-live-demo',
        activityId: 'act-live',
        registrationId: 'reg-live-1',
        taskId: 'colors',
        done: true,
        note: 'I see a yellow flower.',
        photo: null,
        updatedAt: hoursFromNow(-0.2)
      }
    ];

    const incidents = [
      {
        id: 'incident-1',
        activityId: 'act-live',
        type: '轻微受伤/蚊虫叮咬',
        severity: 'low',
        description: '豆豆手臂被蚊虫叮咬，已由家长和急救员处理，孩子状态正常。',
        status: 'open',
        createdAt: hoursFromNow(-0.35),
        resolution: null,
        resolvedAt: null
      }
    ];

    const reviews = {
      'act-done': {
        actualAttendance: 12,
        income: 756,
        expense: 520,
        worked: '分组寻宝和礼貌提问最受欢迎，孩子参与度高。',
        improve: '下次减少任务数量，给收尾分享留更多时间。',
        parentFeedback: '家长希望提前看到任务卡，并增加照片成果。',
        createdAt: at(-18, 12, 0)
      }
    };

    const auditLogs = [
      { id: 'log-1', actor: '运营·陈晴', action: '审核通过活动', detail: '公园自然颜色英语探索', at: at(-7, 10, 0) },
      { id: 'log-2', actor: '领队·林悦', action: '发布活动', detail: '农场里的英语小帮手', at: at(-1, 16, 30) },
      { id: 'log-3', actor: '系统', action: '初始化演示数据', detail: '所有人物与活动均为虚构', at: new Date().toISOString() }
    ];

    const feeById = Object.fromEntries(activities.map((activity) => [
      activity.id,
      Object.values(activity.fee || {}).reduce((sum, value) => sum + Number(value || 0), 0)
    ]));
    registrations.forEach((registration) => {
      registration.feeAmount = feeById[registration.activityId] || 0;
    });

    return {
      version: 1,
      session: {
        role: 'parent',
        parentId: 'parent-current',
        leaderId: 'leader-lin',
        adminId: 'admin-chen'
      },
      parent: {
        id: 'parent-current',
        name: '林女士',
        phone: '138****2468',
        child: { id: 'child-xiaohe', nickname: '小禾', age: 8 }
      },
      leaders: [
        {
          id: 'leader-lin',
          name: '林悦',
          org: '青禾亲子社区',
          city: '杭州',
          phone: '138****6688',
          status: 'approved',
          bio: '组织亲子徒步、自然观察和社区活动 5 年。',
          safetyContact: '139****6688',
          createdAt: at(-180, 10, 0),
          reviewedAt: at(-179, 10, 0)
        },
        {
          id: 'leader-chen',
          name: '陈晴',
          org: '城市小探索家',
          city: '杭州',
          phone: '137****2233',
          status: 'approved',
          bio: '专注城市街区和博物馆亲子任务设计。',
          safetyContact: '136****2233',
          createdAt: at(-120, 10, 0),
          reviewedAt: at(-119, 10, 0)
        },
        {
          id: 'leader-zhou',
          name: '周野',
          org: '山野少年团',
          city: '杭州',
          phone: '136****9911',
          status: 'pending',
          bio: '户外领队，希望增加英语任务和家长成果反馈。',
          safetyContact: '135****9911',
          createdAt: at(-1, 9, 0)
        }
      ],
      activities,
      groups,
      registrations,
      submissions,
      incidents,
      reviews,
      headcounts: [],
      growthPhotos: [
        { id: 'gp-forest', src: 'assets/photos/forest.jpg', caption: '林间小路', activityTitle: '公园自然观察', takenAt: at(-42, 10, 0), x: 20, y: 45, rotation: -7, custom: false },
        { id: 'gp-flowers', src: 'assets/photos/leaves.jpg', caption: '找到金色的颜色', activityTitle: '自然颜色任务', takenAt: at(-35, 10, 0), x: 44, y: 21, rotation: 5, custom: false },
        { id: 'gp-lake', src: 'assets/photos/lake.jpg', caption: '湖边的发现', activityTitle: '植物园小小观察家', takenAt: at(-21, 10, 0), x: 72, y: 23, rotation: -4, custom: false },
        { id: 'gp-path', src: 'assets/photos/path.jpg', caption: '和同伴一起走完', activityTitle: '秋日街区探索', takenAt: at(-18, 10, 0), x: 25, y: 75, rotation: 4, custom: false },
        { id: 'gp-city', src: 'assets/photos/city.jpg', caption: '第一次礼貌问路', activityTitle: '城市小小问路员', takenAt: at(-12, 14, 0), x: 51, y: 63, rotation: -6, custom: false },
        { id: 'gp-museum', src: 'assets/photos/museum.jpg', caption: '博物馆里的细节', activityTitle: '博物馆奇妙细节', takenAt: at(-6, 10, 0), x: 77, y: 66, rotation: 6, custom: false }
      ],
      growthPhotoLayout: {},
      auditLogs,
      notifications: [],
      filters: { parentActivityQuery: '', parentTheme: '' }
    };
  }

  window.EP = window.EP || {};
  window.EP.data = { seed, at, hoursFromNow, TASK_TEMPLATES };
})();
