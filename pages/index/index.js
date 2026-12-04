const store = require('../../utils/album-store');

const PAGE_SIZE = 12;
const TYPE_FILTERS = [
    { key: 'all', label: '全部', icon: '◍' },
    { key: 'image', label: '照片', icon: '▣' },
    { key: 'video', label: '视频', icon: '▶' },
];

function buildCategories(categories, media) {
    const counts = {};
    for (let i = 0; i < media.length; i += 1) {
        const key = media[i].categoryId || 'uncategorized';
        counts[key] = (counts[key] || 0) + 1;
    }
    const chips = [{ id: 'all', name: '全部', icon: '✦', color: '#ffb86b', count: media.length }];
    for (let i = 0; i < categories.length; i += 1) {
        const item = categories[i];
        chips.push({
            id: item.id,
            name: item.name,
            icon: item.icon,
            color: item.color,
            count: counts[item.id] || 0,
        });
    }
    if (counts.uncategorized) {
        chips.push({
            id: 'uncategorized',
            name: '未分类',
            icon: '🗂',
            color: '#94a3b8',
            count: counts.uncategorized,
        });
    }
    return chips;
}

function applyFilters(media, filters, categoryMap) {
    const keyword = String(filters.keyword || '').trim().toLowerCase();
    let list = media.filter((item) => {
        if (filters.type !== 'all' && item.type !== filters.type) {
            return false;
        }
        if (filters.categoryId && filters.categoryId !== 'all') {
            if (filters.categoryId === 'uncategorized') {
                if (item.categoryId) {
                    return false;
                }
            } else if (item.categoryId !== filters.categoryId) {
                return false;
            }
        }
        if (keyword) {
            const category = categoryMap[item.categoryId];
            const haystack = [item.title, item.note, item.location, category ? category.name : '']
                .join(' ')
                .toLowerCase();
            if (haystack.indexOf(keyword) === -1) {
                return false;
            }
        }
        return true;
    });

    list = list.slice().sort((a, b) => {
        if (filters.sort === 'oldest') {
            return a.createdAt - b.createdAt;
        }
        return b.createdAt - a.createdAt;
    });

    return list.map((item) => store.decorateMedia(item, categoryMap));
}

function splitColumns(list, columns) {
    const result = [];
    for (let i = 0; i < columns; i += 1) {
        result.push({ key: 'col-' + i, items: [] });
    }
    const heights = result.map(() => 0);
    for (let i = 0; i < list.length; i += 1) {
        let target = 0;
        for (let c = 1; c < columns; c += 1) {
            if (heights[c] < heights[target]) {
                target = c;
            }
        }
        result[target].items.push(list[i]);
        heights[target] += list[i].ratio + 0.34;
    }
    return result;
}

Page({
    data: {
        viewState: 'loading',
        media: [],
        categories: [],
        categoryChips: [],
        typeFilters: TYPE_FILTERS,
        sortOptions: store.SORT_OPTIONS,
        columns: [],
        visible: [],
        hasMore: false,
        loadingMore: false,
        scrollTop: 0,
        showScrollTop: false,
        filterOpen: false,
        settings: store.DEFAULT_SETTINGS,
        stats: { total: 0, image: 0, video: 0, categoryCount: 0 },
        activeCount: 0,
        filters: { type: 'all', categoryId: 'all', sort: 'newest', keyword: '' },
        columnStyle: '',
        cardWidth: 0,
        showSearch: false,
    },

    onLoad() {
        this.allMedia = [];
        this.filtered = [];
        this.categoryMap = {};
        this.pageIndex = 0;
        this.loadAlbum();
    },

    onShow() {
        if (this.loadedOnce) {
            this.loadAlbum({ silent: true });
        }
        this.loadedOnce = true;
    },

    onPullDownRefresh() {
        this.loadAlbum({ silent: true });
        wx.stopPullDownRefresh();
    },

    onReachBottom() {
        this.loadMore();
    },

    onPageScroll(event) {
        const shouldShow = event.scrollTop > 320;
        if (shouldShow !== this.data.showScrollTop) {
            this.setData({ showScrollTop: shouldShow });
        }
    },

    onUnload() {
        if (this.searchTimer) {
            clearTimeout(this.searchTimer);
        }
    },

    loadAlbum(options) {
        const opts = options || {};
        if (!opts.silent) {
            this.setData({ viewState: 'loading' });
        }
        try {
            store.ensureSeed();
            const settings = store.getSettings();
            const categories = store.getCategories();
            const media = store.getMediaList();

            const categoryMap = {};
            for (let i = 0; i < categories.length; i += 1) {
                categoryMap[categories[i].id] = categories[i];
            }

            let videoCount = 0;
            for (let i = 0; i < media.length; i += 1) {
                if (media[i].type === 'video') {
                    videoCount += 1;
                }
            }

            this.allMedia = media;
            this.categoryMap = categoryMap;
            this.pageIndex = 0;

            const chips = buildCategories(categories, media);
            const filters = Object.assign({}, this.data.filters);
            const chipsIds = chips.map((item) => item.id);
            if (chipsIds.indexOf(filters.categoryId) === -1) {
                filters.categoryId = 'all';
            }

            const info = wx.getWindowInfo ? wx.getWindowInfo() : wx.getSystemInfoSync();
            const windowWidth = info.windowWidth || 375;
            const padding = 12;
            const gap = 8;
            const columnCount = settings.columns || 2;
            const cardWidth = Math.floor(
                (windowWidth - padding * 2 - gap * (columnCount - 1)) / columnCount
            );

            this.filtered = applyFilters(media, filters, categoryMap);

            const activeCount =
                (filters.type !== 'all' ? 1 : 0) +
                (filters.categoryId !== 'all' ? 1 : 0) +
                (filters.sort !== 'newest' ? 1 : 0) +
                (filters.keyword ? 1 : 0);

            this.setData(
                {
                    viewState: this.filtered.length ? 'ready' : 'empty',
                    media: media,
                    categories: categories,
                    categoryChips: chips,
                    settings: settings,
                    filters: filters,
                    activeCount: activeCount,
                    stats: {
                        total: media.length,
                        image: media.length - videoCount,
                        video: videoCount,
                        categoryCount: categories.length,
                    },
                    cardWidth: cardWidth,
                    columnStyle: 'width:' + cardWidth + 'px',
                },
                () => {
                    this.renderPage(true);
                }
            );
        } catch (error) {
            this.setData({ viewState: 'error' });
        }
    },

    renderPage(reset) {
        if (reset) {
            this.pageIndex = 0;
        }
        const nextIndex = this.pageIndex + 1;
        const slice = this.filtered.slice(0, nextIndex * PAGE_SIZE);
        this.pageIndex = nextIndex;
        const columns = splitColumns(slice, this.data.settings.columns || 2);
        this.setData({
            columns: columns,
            visible: slice,
            hasMore: slice.length < this.filtered.length,
            loadingMore: false,
        });
    },

    loadMore() {
        if (!this.data.hasMore || this.data.loadingMore) {
            return;
        }
        this.setData({ loadingMore: true });
        setTimeout(() => {
            this.renderPage(false);
        }, 240);
    },

    handleRetry() {
        this.loadAlbum();
    },

    handleReset() {
        this.setData(
            {
                filters: { type: 'all', categoryId: 'all', sort: 'newest', keyword: '' },
                showSearch: false,
            },
            () => this.loadAlbum({ silent: true })
        );
    },

    handleCategoryTap(event) {
        const id = event.currentTarget.dataset.id;
        if (id === this.data.filters.categoryId) {
            return;
        }
        const filters = Object.assign({}, this.data.filters, { categoryId: id });
        this.setData({ filters: filters }, () => this.loadAlbum({ silent: true }));
    },

    handleTypeTap(event) {
        const type = event.currentTarget.dataset.type;
        const filters = Object.assign({}, this.data.filters, { type: type });
        this.setData({ filters: filters }, () => this.loadAlbum({ silent: true }));
    },

    handleSortTap(event) {
        const sort = event.currentTarget.dataset.sort;
        const filters = Object.assign({}, this.data.filters, { sort: sort });
        this.setData({ filters: filters }, () => this.loadAlbum({ silent: true }));
    },

    toggleFilterPanel() {
        this.setData({ filterOpen: !this.data.filterOpen });
    },

    closeFilterPanel() {
        this.setData({ filterOpen: false });
    },

    toggleSearch() {
        this.setData({ showSearch: !this.data.showSearch });
    },

    handleSearchInput(event) {
        const keyword = event.detail.value;
        this.setData({ 'filters.keyword': keyword });
        if (this.searchTimer) {
            clearTimeout(this.searchTimer);
        }
        this.searchTimer = setTimeout(() => {
            this.loadAlbum({ silent: true });
        }, 220);
    },

    handleSearchConfirm() {
        this.loadAlbum({ silent: true });
    },

    clearKeyword() {
        this.setData({ 'filters.keyword': '', showSearch: false }, () =>
            this.loadAlbum({ silent: true })
        );
    },

    handleCardTap(event) {
        const id = event.currentTarget.dataset.id;
        const ids = this.data.visible.map((item) => item.id);
        wx.navigateTo({
            url: '/pages/viewer/viewer?id=' + id + '&ids=' + ids.join(','),
        });
    },

    handleEditTap(event) {
        const id = event.currentTarget.dataset.id;
        wx.navigateTo({ url: '/pages/edit/edit?id=' + id });
    },

    handleLongPress(event) {
        const id = event.currentTarget.dataset.id;
        wx.showActionSheet({
            itemList: ['编辑信息', '移出相册'],
            success: (res) => {
                if (res.tapIndex === 0) {
                    wx.navigateTo({ url: '/pages/edit/edit?id=' + id });
                } else if (res.tapIndex === 1) {
                    this.confirmRemove(id);
                }
            },
        });
    },

    confirmRemove(id) {
        wx.showModal({
            title: '移出相册',
            content: '这条记录会从相册中移除，确定继续吗？',
            confirmText: '移除',
            confirmColor: '#e5484d',
            success: (res) => {
                if (!res.confirm) {
                    return;
                }
                const result = store.removeMedia(id);
                if (result.error) {
                    wx.showToast({ title: '操作失败，请重试', icon: 'none' });
                    return;
                }
                wx.showToast({ title: '已移除', icon: 'none' });
                this.loadAlbum({ silent: true });
            },
        });
    },

    handleAdd() {
        wx.navigateTo({ url: '/pages/edit/edit' });
    },

    handleManageCategory() {
        wx.navigateTo({ url: '/pages/category/category' });
    },

    toggleLayout() {
        const next = this.data.settings.layout === 'waterfall' ? 'grid' : 'waterfall';
        const columns = next === 'grid' ? 3 : 2;
        store.updateSettings({ layout: next, columns: columns });
        this.loadAlbum({ silent: true });
    },

    scrollToTop() {
        this.setData({ scrollTop: 0, showScrollTop: false });
        wx.pageScrollTo({ scrollTop: 0, duration: 260 });
    },
});
