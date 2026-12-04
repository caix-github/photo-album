const { formatDate, formatDateTime, formatDuration, formatSize, relativeTime } = require('./format');

const MEDIA_STORAGE_KEY = 'wb_album_media_v1';
const CATEGORY_STORAGE_KEY = 'wb_album_category_v1';
const SETTINGS_STORAGE_KEY = 'wb_album_settings_v1';

const DEFAULT_SETTINGS = {
    layout: 'waterfall',
    columns: 2,
    showMeta: true,
};

const SEED_CATEGORIES = [
    { id: 'travel', name: '旅行', icon: '✈️', color: '#3b82f6', createdAt: 1700000000000 },
    { id: 'life', name: '生活', icon: '☕', color: '#f59e0b', createdAt: 1700000000000 },
    { id: 'pet', name: '毛孩子', icon: '🐾', color: '#10b981', createdAt: 1700000000000 },
    { id: 'food', name: '美食', icon: '🍜', color: '#ef4444', createdAt: 1700000000000 },
];

// 示例图片统一走 picsum 占位图服务，宽度固定，高度按比例换算，便于瀑布流自适应
function photo(id, width, height, extra) {
    const w = 720;
    const h = Math.round((height / width) * w);
    const size = Math.round(width * height * 0.42);
    return Object.assign(
        {
            id,
            type: 'image',
            url: 'https://picsum.photos/id/' + id + '/' + w + '/' + h,
            poster: '',
            width,
            height,
            duration: 0,
            size,
        },
        extra
    );
}

const NOW = Date.now();
const DAY = 24 * 60 * 60 * 1000;

const SEED_MEDIA = [
    photo(1015, 900, 1200, {
        title: '雪山与湖',
        categoryId: 'travel',
        note: '清晨六点，湖面像一块没打磨完的镜子。',
        location: '瑞士 · 采尔马特',
        createdAt: NOW - DAY * 1,
    }),
    photo(1039, 1200, 900, {
        title: '屋顶的晚霞',
        categoryId: 'travel',
        note: '在老城巷子里抬头，刚好赶上最后一点光。',
        location: '里斯本 · 阿尔法玛',
        createdAt: NOW - DAY * 2,
    }),
    photo(1025, 900, 1300, {
        title: '路边的小狗',
        categoryId: 'pet',
        note: '它一直跟着我走了两条街。',
        location: '街角咖啡店',
        createdAt: NOW - DAY * 3,
    }),
    photo(1080, 1200, 900, {
        title: '周末的咖啡',
        categoryId: 'life',
        note: '一杯手冲，一本书，一下午。',
        location: '家',
        createdAt: NOW - DAY * 4,
    }),
    photo(1084, 900, 1100, {
        title: '一碗热汤面',
        categoryId: 'food',
        note: '降温的夜里，最治愈的东西。',
        location: '巷子口面馆',
        createdAt: NOW - DAY * 5,
    }),
    photo(1043, 1200, 1200, {
        title: '林间小路',
        categoryId: 'travel',
        note: '光从树叶缝里漏下来。',
        location: '京都 · 哲学之道',
        createdAt: NOW - DAY * 6,
    }),
    photo(1069, 900, 1200, {
        title: '窗台上的猫',
        categoryId: 'pet',
        note: '它晒太阳的样子，比我还放松。',
        location: '家',
        createdAt: NOW - DAY * 8,
    }),
    photo(292, 1200, 800, {
        title: '海边公路',
        categoryId: 'travel',
        note: '一路往南开，副驾驶放着同一首歌。',
        location: '加州 · 一号公路',
        createdAt: NOW - DAY * 10,
    }),
    photo(431, 900, 900, {
        title: '餐桌一角',
        categoryId: 'food',
        note: '朋友来家里吃饭，摆盘比平时认真。',
        location: '家',
        createdAt: NOW - DAY * 12,
    }),
    photo(1074, 1200, 900, {
        title: '雨后的街道',
        categoryId: 'life',
        note: '路灯把水洼照得亮亮的。',
        location: '东京 · 涩谷',
        createdAt: NOW - DAY * 15,
    }),
    photo(1080, 900, 1200, {
        title: '山谷里的云',
        categoryId: 'travel',
        note: '云比山低，我们站在云上面。',
        location: '川西 · 折多山',
        createdAt: NOW - DAY * 20,
    }),
    photo(1073, 1200, 800, {
        title: '早餐桌',
        categoryId: 'food',
        note: '面包、果酱、还有一点点阳光。',
        location: '家',
        createdAt: NOW - DAY * 26,
    }),
    photo(1050, 900, 1100, {
        title: '旧书与花',
        categoryId: 'life',
        note: '在二手书店淘到的第一版。',
        location: '巴黎 · 塞纳河畔',
        createdAt: NOW - DAY * 32,
    }),
    photo(110, 1200, 900, {
        title: '山间溪流',
        categoryId: 'travel',
        note: '水声大到听不见别人说话。',
        location: '贵州 · 荔波',
        createdAt: NOW - DAY * 40,
    }),
    photo(1027, 900, 1300, {
        title: '合影',
        categoryId: 'life',
        note: '一年一次的聚会，人都到齐了。',
        location: '老地方',
        createdAt: NOW - DAY * 48,
    }),
    photo(1062, 1200, 1200, {
        title: '午后的狗',
        categoryId: 'pet',
        note: '睡着了也要守在门口。',
        location: '家',
        createdAt: NOW - DAY * 60,
    }),
    {
        id: 'video-1',
        type: 'video',
        url: 'https://media.w3.org/2010/05/sintel/trailer.mp4',
        poster: 'https://picsum.photos/id/1011/900/1200',
        width: 900,
        height: 1200,
        duration: 52,
        size: 11800000,
        title: '海边日落延时',
        categoryId: 'travel',
        note: '架了三脚架，录了四十分钟，剪成五十秒。',
        location: '海南 · 后海',
        createdAt: NOW - DAY * 7,
    },
    {
        id: 'video-2',
        type: 'video',
        url: 'https://media.w3.org/2010/05/bunny/trailer.mp4',
        poster: 'https://picsum.photos/id/1040/1200/900',
        width: 1200,
        height: 900,
        duration: 33,
        size: 8400000,
        title: '它第一次学会握手',
        categoryId: 'pet',
        note: '练了三天，终于会了。',
        location: '家',
        createdAt: NOW - DAY * 18,
    },
];

function readStorage(key, fallback) {
    try {
        const value = wx.getStorageSync(key);
        if (value === '' || value === null || value === undefined) {
            return fallback;
        }
        return value;
    } catch (error) {
        return fallback;
    }
}

function writeStorage(key, value) {
    try {
        wx.setStorageSync(key, value);
        return { data: value, error: null };
    } catch (error) {
        return { data: null, error: 'CLIENT_EXCEPTION' };
    }
}

function clone(value) {
    return JSON.parse(JSON.stringify(value));
}

function makeId(prefix) {
    return prefix + '-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 7);
}

function ensureSeed() {
    const media = readStorage(MEDIA_STORAGE_KEY, null);
    if (!Array.isArray(media)) {
        writeStorage(MEDIA_STORAGE_KEY, clone(SEED_MEDIA));
    }
    const categories = readStorage(CATEGORY_STORAGE_KEY, null);
    if (!Array.isArray(categories)) {
        writeStorage(CATEGORY_STORAGE_KEY, clone(SEED_CATEGORIES));
    }
    const settings = readStorage(SETTINGS_STORAGE_KEY, null);
    if (!settings || typeof settings !== 'object') {
        writeStorage(SETTINGS_STORAGE_KEY, clone(DEFAULT_SETTINGS));
    }
}

function getMediaList() {
    const list = readStorage(MEDIA_STORAGE_KEY, []);
    return Array.isArray(list) ? list : [];
}

function getCategories() {
    const list = readStorage(CATEGORY_STORAGE_KEY, []);
    return Array.isArray(list) ? list : [];
}

function getSettings() {
    const settings = readStorage(SETTINGS_STORAGE_KEY, DEFAULT_SETTINGS);
    return Object.assign({}, DEFAULT_SETTINGS, settings || {});
}

function updateSettings(patch) {
    const next = Object.assign({}, getSettings(), patch || {});
    return writeStorage(SETTINGS_STORAGE_KEY, next);
}

function getCategory(categoryId) {
    const categories = getCategories();
    for (let i = 0; i < categories.length; i += 1) {
        if (categories[i].id === categoryId) {
            return categories[i];
        }
    }
    return null;
}

function addCategory(payload) {
    const name = String((payload && payload.name) || '').trim();
    if (!name) {
        return { data: null, error: 'INVALID_PAYLOAD' };
    }
    const categories = getCategories();
    for (let i = 0; i < categories.length; i += 1) {
        if (categories[i].name === name) {
            return { data: null, error: 'DUPLICATE_NAME' };
        }
    }
    const category = {
        id: makeId('cat'),
        name,
        icon: String((payload && payload.icon) || '🏷️').slice(0, 4),
        color: String((payload && payload.color) || '#64748b'),
        createdAt: Date.now(),
    };
    categories.push(category);
    const result = writeStorage(CATEGORY_STORAGE_KEY, categories);
    if (result.error) {
        return result;
    }
    return { data: category, error: null };
}

function removeCategory(categoryId) {
    if (!categoryId) {
        return { data: null, error: 'INVALID_ID' };
    }
    const categories = getCategories();
    const next = categories.filter((item) => item.id !== categoryId);
    if (next.length === categories.length) {
        return { data: null, error: 'NOT_FOUND_OR_FORBIDDEN' };
    }
    const result = writeStorage(CATEGORY_STORAGE_KEY, next);
    if (result.error) {
        return result;
    }
    const media = getMediaList().map((item) =>
        item.categoryId === categoryId ? Object.assign({}, item, { categoryId: '' }) : item
    );
    writeStorage(MEDIA_STORAGE_KEY, media);
    return { data: true, error: null };
}

function createMedia(payload) {
    const url = String((payload && payload.url) || '').trim();
    if (!url) {
        return { data: null, error: 'INVALID_PAYLOAD' };
    }
    const type = payload.type === 'video' ? 'video' : 'image';
    const width = Number(payload.width) || 3;
    const height = Number(payload.height) || 4;
    const item = {
        id: makeId('media'),
        type,
        url,
        poster: String(payload.poster || ''),
        width,
        height,
        duration: Number(payload.duration) || 0,
        size: Number(payload.size) || 0,
        title: String(payload.title || '').trim() || (type === 'video' ? '未命名视频' : '未命名照片'),
        categoryId: String(payload.categoryId || ''),
        note: String(payload.note || '').trim(),
        location: String(payload.location || '').trim(),
        createdAt: Number(payload.createdAt) || Date.now(),
    };
    const list = getMediaList();
    list.unshift(item);
    const result = writeStorage(MEDIA_STORAGE_KEY, list);
    if (result.error) {
        return result;
    }
    return { data: item, error: null };
}

function updateMedia(mediaId, patch) {
    if (!mediaId) {
        return { data: null, error: 'INVALID_ID' };
    }
    const list = getMediaList();
    let target = null;
    const next = list.map((item) => {
        if (item.id !== mediaId) {
            return item;
        }
        const merged = Object.assign({}, item);
        const keys = ['title', 'note', 'location', 'categoryId', 'poster', 'type'];
        for (let i = 0; i < keys.length; i += 1) {
            const key = keys[i];
            if (patch && Object.prototype.hasOwnProperty.call(patch, key)) {
                merged[key] = patch[key];
            }
        }
        if (patch && Object.prototype.hasOwnProperty.call(patch, 'createdAt')) {
            merged.createdAt = Number(patch.createdAt) || item.createdAt;
        }
        if (patch && Object.prototype.hasOwnProperty.call(patch, 'url')) {
            merged.url = String(patch.url || item.url);
        }
        target = merged;
        return merged;
    });
    if (!target) {
        return { data: null, error: 'NOT_FOUND_OR_FORBIDDEN' };
    }
    const result = writeStorage(MEDIA_STORAGE_KEY, next);
    if (result.error) {
        return result;
    }
    return { data: target, error: null };
}

function removeMedia(mediaId) {
    if (!mediaId) {
        return { data: null, error: 'INVALID_ID' };
    }
    const list = getMediaList();
    const next = list.filter((item) => item.id !== mediaId);
    if (next.length === list.length) {
        return { data: null, error: 'NOT_FOUND_OR_FORBIDDEN' };
    }
    const result = writeStorage(MEDIA_STORAGE_KEY, next);
    if (result.error) {
        return result;
    }
    return { data: true, error: null };
}

function findMedia(mediaId) {
    const list = getMediaList();
    for (let i = 0; i < list.length; i += 1) {
        if (list[i].id === mediaId) {
            return list[i];
        }
    }
    return null;
}

function resetDemoData() {
    const a = writeStorage(MEDIA_STORAGE_KEY, clone(SEED_MEDIA));
    if (a.error) {
        return a;
    }
    const b = writeStorage(CATEGORY_STORAGE_KEY, clone(SEED_CATEGORIES));
    if (b.error) {
        return b;
    }
    return writeStorage(SETTINGS_STORAGE_KEY, clone(DEFAULT_SETTINGS));
}

function clearAll() {
    const a = writeStorage(MEDIA_STORAGE_KEY, []);
    if (a.error) {
        return a;
    }
    return writeStorage(CATEGORY_STORAGE_KEY, []);
}

const TYPE_LABELS = {
    all: '全部',
    image: '照片',
    video: '视频',
};

const SORT_OPTIONS = [
    { key: 'newest', label: '最新优先' },
    { key: 'oldest', label: '最早优先' },
];

function decorateMedia(item, categoryMap) {
    const category = categoryMap[item.categoryId] || null;
    const isVideo = item.type === 'video';
    return {
        id: item.id,
        type: item.type,
        typeLabel: TYPE_LABELS[item.type] || '媒体',
        url: item.url,
        poster: item.poster || item.url,
        thumbUrl: isVideo ? item.poster || item.url : item.url,
        ratio: Math.round(((item.height || 4) / (item.width || 3)) * 1000) / 1000,
        title: item.title || '未命名',
        note: item.note || '',
        location: item.location || '',
        categoryId: item.categoryId || '',
        categoryName: category ? category.name : '未分类',
        categoryIcon: category ? category.icon : '🗂',
        categoryColor: category ? category.color : '#94a3b8',
        durationText: isVideo ? formatDuration(item.duration) : '',
        sizeText: formatSize(item.size),
        dateText: formatDateTime(item.createdAt),
        dayText: formatDate(item.createdAt),
        timeText: relativeTime(item.createdAt),
        isVideo,
        createdAt: item.createdAt,
    };
}

function formatDateOf(timestamp) {
    const date = new Date(timestamp);
    if (Number.isNaN(date.getTime())) {
        return '';
    }
    return date.getFullYear() + '-' + date.getMonth() + '-' + date.getDate();
}

module.exports = {
    DEFAULT_SETTINGS,
    TYPE_LABELS,
    SORT_OPTIONS,
    ensureSeed,
    getMediaList,
    getCategories,
    getCategory,
    getSettings,
    updateSettings,
    addCategory,
    removeCategory,
    createMedia,
    updateMedia,
    removeMedia,
    findMedia,
    decorateMedia,
    resetDemoData,
    clearAll,
    formatDateTime,
};
