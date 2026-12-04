const store = require('../../utils/album-store');

Page({
    data: {
        items: [],
        current: 0,
        currentItem: null,
        showInfo: false,
        showChrome: true,
        categoryChips: [],
        errorText: '',
    },

    onLoad(query) {
        const id = query.id || '';
        const ids = (query.ids || '').split(',').filter(Boolean);
        const categories = store.getCategories();
        const categoryMap = {};
        for (let i = 0; i < categories.length; i += 1) {
            categoryMap[categories[i].id] = categories[i];
        }

        let items = [];
        if (ids.length) {
            for (let i = 0; i < ids.length; i += 1) {
                const raw = store.findMedia(ids[i]);
                if (raw) {
                    items.push(store.decorateMedia(raw, categoryMap));
                }
            }
        }
        if (!items.length && id) {
            const raw = store.findMedia(id);
            if (raw) {
                items.push(store.decorateMedia(raw, categoryMap));
            }
        }
        if (!items.length) {
            this.setData({ errorText: '这条内容已经不在相册里了' });
            return;
        }

        let current = 0;
        for (let i = 0; i < items.length; i += 1) {
            if (items[i].id === id) {
                current = i;
                break;
            }
        }

        wx.setNavigationBarTitle({ title: items[current].title });
        this.setData({
            items: items,
            current: current,
            currentItem: items[current],
            categoryChips: categories,
        });
    },

    onShow() {
        if (!this.data.items.length) {
            return;
        }
        const categories = store.getCategories();
        const categoryMap = {};
        for (let i = 0; i < categories.length; i += 1) {
            categoryMap[categories[i].id] = categories[i];
        }
        const currentId = this.data.currentItem.id;
        const items = [];
        for (let i = 0; i < this.data.items.length; i += 1) {
            const raw = store.findMedia(this.data.items[i].id);
            if (raw) {
                items.push(store.decorateMedia(raw, categoryMap));
            }
        }
        if (!items.length) {
            this.setData({ errorText: '这条内容已经不在相册里了', items: [] });
            return;
        }
        let current = 0;
        for (let i = 0; i < items.length; i += 1) {
            if (items[i].id === currentId) {
                current = i;
                break;
            }
        }
        this.setData({ items: items, current: current, currentItem: items[current] });
    },

    onSwiperChange(event) {
        const index = event.detail.current;
        const item = this.data.items[index];
        if (!item) {
            return;
        }
        this.setData({ current: index, currentItem: item });
        wx.setNavigationBarTitle({ title: item.title });
    },

    toggleChrome() {
        this.setData({ showChrome: !this.data.showChrome });
    },

    toggleInfo() {
        this.setData({ showInfo: !this.data.showInfo });
    },

    handleEdit() {
        const item = this.data.currentItem;
        if (!item) {
            return;
        }
        wx.navigateTo({ url: '/pages/edit/edit?id=' + item.id });
    },

    handleSave() {
        const item = this.data.currentItem;
        if (!item) {
            return;
        }
        if (item.isVideo) {
            wx.showToast({ title: '视频暂不支持保存', icon: 'none' });
            return;
        }
        wx.showLoading({ title: '保存中' });
        wx.downloadFile({
            url: item.url,
            success: (res) => {
                if (res.statusCode !== 200) {
                    wx.hideLoading();
                    wx.showToast({ title: '下载失败', icon: 'none' });
                    return;
                }
                wx.saveImageToPhotosAlbum({
                    filePath: res.tempFilePath,
                    success: () => {
                        wx.hideLoading();
                        wx.showToast({ title: '已保存到相册', icon: 'success' });
                    },
                    fail: () => {
                        wx.hideLoading();
                        wx.showToast({ title: '保存失败，请检查相册权限', icon: 'none' });
                    },
                });
            },
            fail: () => {
                wx.hideLoading();
                wx.showToast({ title: '下载失败', icon: 'none' });
            },
        });
    },

    handleDelete() {
        const item = this.data.currentItem;
        if (!item) {
            return;
        }
        wx.showModal({
            title: '移出相册',
            content: '“' + item.title + '”会从相册中移除，确定继续吗？',
            confirmText: '移除',
            confirmColor: '#e5484d',
            success: (res) => {
                if (!res.confirm) {
                    return;
                }
                const result = store.removeMedia(item.id);
                if (result.error) {
                    wx.showToast({ title: '操作失败', icon: 'none' });
                    return;
                }
                wx.showToast({ title: '已移除', icon: 'none' });
                setTimeout(() => wx.navigateBack(), 320);
            },
        });
    },

    handleBack() {
        const pages = getCurrentPages();
        if (pages.length > 1) {
            wx.navigateBack();
            return;
        }
        wx.reLaunch({ url: '/pages/index/index' });
    },
});
