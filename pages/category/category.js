const store = require('../../utils/album-store');

const ICONS = ['✈️', '☕', '🐾', '🍜', '🎬', '🌊', '🏔', '🎂', '🎨', '📚', '🏷️'];
const COLORS = ['#3b82f6', '#f59e0b', '#10b981', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4', '#64748b'];

Page({
    data: {
        categories: [],
        icons: ICONS,
        colors: COLORS,
        formOpen: false,
        formName: '',
        formIcon: ICONS[0],
        formColor: COLORS[0],
        total: 0,
        viewState: 'ready',
    },

    onLoad() {
        this.loadCategories();
    },

    onShow() {
        this.loadCategories();
    },

    loadCategories() {
        try {
            const categories = store.getCategories();
            const media = store.getMediaList();
            const counts = {};
            for (let i = 0; i < media.length; i += 1) {
                const key = media[i].categoryId || '';
                counts[key] = (counts[key] || 0) + 1;
            }
            const list = categories.map((item) => ({
                id: item.id,
                name: item.name,
                icon: item.icon,
                color: item.color,
                count: counts[item.id] || 0,
            }));
            this.setData({
                categories: list,
                total: counts[''] || 0,
                viewState: list.length ? 'ready' : 'empty',
            });
        } catch (error) {
            this.setData({ viewState: 'error' });
        }
    },

    openForm() {
        this.setData({
            formOpen: true,
            formName: '',
            formIcon: ICONS[Math.floor(Math.random() * ICONS.length)],
            formColor: COLORS[Math.floor(Math.random() * COLORS.length)],
        });
    },

    closeForm() {
        this.setData({ formOpen: false });
    },

    handleNameInput(event) {
        this.setData({ formName: event.detail.value });
    },

    handleIconSelect(event) {
        this.setData({ formIcon: event.currentTarget.dataset.icon });
    },

    handleColorSelect(event) {
        this.setData({ formColor: event.currentTarget.dataset.color });
    },

    handleCreate() {
        const name = String(this.data.formName || '').trim();
        if (!name) {
            wx.showToast({ title: '请输入分类名称', icon: 'none' });
            return;
        }
        const result = store.addCategory({
            name: name,
            icon: this.data.formIcon,
            color: this.data.formColor,
        });
        if (result.error) {
            wx.showToast({
                title: result.error === 'DUPLICATE_NAME' ? '该分类已存在' : '创建失败',
                icon: 'none',
            });
            return;
        }
        this.setData({ formOpen: false });
        wx.showToast({ title: '已创建', icon: 'success' });
        this.loadCategories();
    },

    handleDelete(event) {
        const id = event.currentTarget.dataset.id;
        const name = event.currentTarget.dataset.name;
        const count = event.currentTarget.dataset.count;
        wx.showModal({
            title: '删除分类',
            content:
                count > 0
                    ? '「' + name + '」下有 ' + count + ' 个内容，删除后它们会变为未分类。'
                    : '确定删除分类「' + name + '」吗？',
            confirmText: '删除',
            confirmColor: '#e5484d',
            success: (res) => {
                if (!res.confirm) {
                    return;
                }
                const result = store.removeCategory(id);
                if (result.error) {
                    wx.showToast({ title: '删除失败', icon: 'none' });
                    return;
                }
                wx.showToast({ title: '已删除', icon: 'none' });
                this.loadCategories();
            },
        });
    },

    handleResetDemo() {
        wx.showModal({
            title: '恢复示例数据',
            content: '会用示例照片和视频覆盖当前相册内容，确定继续吗？',
            confirmText: '恢复',
            success: (res) => {
                if (!res.confirm) {
                    return;
                }
                store.resetDemoData();
                wx.showToast({ title: '已恢复', icon: 'success' });
                this.loadCategories();
            },
        });
    },

    handleClearAll() {
        wx.showModal({
            title: '清空相册',
            content: '会删除所有媒体记录与分类，该操作不可撤销。',
            confirmText: '清空',
            confirmColor: '#e5484d',
            success: (res) => {
                if (!res.confirm) {
                    return;
                }
                store.clearAll();
                wx.showToast({ title: '已清空', icon: 'none' });
                this.loadCategories();
            },
        });
    },
});
