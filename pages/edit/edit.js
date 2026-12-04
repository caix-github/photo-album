const store = require('../../utils/album-store');

const MAX_VIDEO_DURATION = 60;

function pickMediaFile(mediaType) {
    return new Promise((resolve, reject) => {
        wx.chooseMedia({
            count: 1,
            mediaType: [mediaType],
            sourceType: ['album', 'camera'],
            maxDuration: MAX_VIDEO_DURATION,
            camera: 'back',
            success: (res) => {
                const file = (res.tempFiles && res.tempFiles[0]) || null;
                if (!file) {
                    reject(new Error('EMPTY'));
                    return;
                }
                resolve(file);
            },
            fail: reject,
        });
    });
}

function getImageSize(filePath) {
    return new Promise((resolve) => {
        wx.getImageInfo({
            src: filePath,
            success: (res) => resolve({ width: res.width, height: res.height }),
            fail: () => resolve({ width: 0, height: 0 }),
        });
    });
}

function getVideoMeta(file) {
    return new Promise((resolve) => {
        if (file && file.width && file.height) {
            resolve({
                width: file.width,
                height: file.height,
                duration: file.duration || 0,
            });
            return;
        }
        wx.getVideoInfo({
            src: file.tempFilePath,
            success: (res) =>
                resolve({
                    width: res.width || 0,
                    height: res.height || 0,
                    duration: res.duration || 0,
                }),
            fail: () => resolve({ width: 0, height: 0, duration: 0 }),
        });
    });
}

Page({
    data: {
        mode: 'create',
        mediaId: '',
        mediaType: 'image',
        previewPath: '',
        title: '',
        note: '',
        location: '',
        categoryId: '',
        categories: [],
        picked: false,
        pending: false,
        errorText: '',
        dateText: '',
        ratio: 0.75,
        durationText: '',
        sizeText: '',
        width: 0,
        height: 0,
    },

    onLoad(query) {
        const mediaId = (query && query.id) || '';
        const categories = store.getCategories();
        const dateText = store.formatDateTime(Date.now());

        if (!mediaId) {
            wx.setNavigationBarTitle({ title: '添加媒体' });
            this.setData({
                mode: 'create',
                categories: categories,
                categoryId: categories.length ? categories[0].id : '',
                dateText: dateText,
            });
            return;
        }

        const raw = store.findMedia(mediaId);
        if (!raw) {
            wx.setNavigationBarTitle({ title: '编辑媒体' });
            this.setData({ errorText: '这条内容已经不存在了' });
            return;
        }

        wx.setNavigationBarTitle({ title: '编辑媒体' });
        const isVideo = raw.type === 'video';
        this.setData({
            mode: 'edit',
            mediaId: mediaId,
            mediaType: raw.type,
            previewPath: isVideo ? raw.poster || '' : raw.url,
            title: raw.title || '',
            note: raw.note || '',
            location: raw.location || '',
            categoryId: raw.categoryId || '',
            categories: categories,
            picked: true,
            dateText: store.formatDateTime(raw.createdAt),
            width: raw.width,
            height: raw.height,
            ratio: Math.round(((raw.height || 4) / (raw.width || 3)) * 1000) / 1000,
            durationText: isVideo ? store.formatDuration(raw.duration) : '',
            sizeText: store.formatSize(raw.size),
            existingUrl: raw.url,
            existingPoster: raw.poster || '',
            existingDuration: raw.duration || 0,
            existingSize: raw.size || 0,
        });
    },

    handlePick() {
        if (this.data.pending) {
            return;
        }
        wx.showActionSheet({
            itemList: ['从相册选照片', '从相册选视频'],
            success: (res) => {
                if (res.tapIndex === 0) {
                    this.chooseFile('image');
                } else if (res.tapIndex === 1) {
                    this.chooseFile('video');
                }
            },
        });
    },

    chooseFile(mediaType) {
        this.setData({ pending: true });
        pickMediaFile(mediaType)
            .then((file) => this.applyPickedFile(mediaType, file))
            .catch(() => {
                this.setData({ pending: false });
            });
    },

    applyPickedFile(mediaType, file) {
        const filePath = file.tempFilePath;
        if (mediaType === 'video') {
            getVideoMeta(file).then((meta) => {
                this.setData({
                    pending: false,
                    mediaType: 'video',
                    previewPath: file.thumbTempFilePath || '',
                    picked: true,
                    localPath: filePath,
                    localPoster: file.thumbTempFilePath || '',
                    width: meta.width,
                    height: meta.height,
                    ratio: meta.height ? Math.round((meta.height / meta.width) * 1000) / 1000 : 0.75,
                    durationText: store.formatDuration(meta.duration),
                    sizeText: store.formatSize(file.size),
                    localDuration: meta.duration,
                    localSize: file.size || 0,
                    errorText: '',
                });
            });
            return;
        }

        getImageSize(filePath).then((meta) => {
            const width = meta.width || 0;
            const height = meta.height || 0;
            this.setData({
                pending: false,
                mediaType: 'image',
                previewPath: filePath,
                picked: true,
                localPath: filePath,
                width: width,
                height: height,
                ratio: width && height ? Math.round((height / width) * 1000) / 1000 : 0.75,
                sizeText: store.formatSize(file.size),
                localSize: file.size || 0,
                errorText: '',
            });
        });
    },

    handleTitleInput(event) {
        this.setData({ title: event.detail.value });
    },

    handleNoteInput(event) {
        this.setData({ note: event.detail.value });
    },

    handleLocationInput(event) {
        this.setData({ location: event.detail.value });
    },

    handleCategorySelect(event) {
        const id = event.currentTarget.dataset.id;
        this.setData({ categoryId: id === this.data.categoryId ? '' : id });
    },

    handleAddCategory() {
        wx.showModal({
            title: '新建分类',
            editable: true,
            placeholderText: '输入分类名称，如「宠物」',
            confirmText: '创建',
            success: (res) => {
                if (!res.confirm) {
                    return;
                }
                const name = String(res.content || '').trim();
                if (!name) {
                    wx.showToast({ title: '名称不能为空', icon: 'none' });
                    return;
                }
                const result = store.addCategory({ name: name });
                if (result.error) {
                    wx.showToast({
                        title: result.error === 'DUPLICATE_NAME' ? '该分类已存在' : '创建失败',
                        icon: 'none',
                    });
                    return;
                }
                this.setData({
                    categories: store.getCategories(),
                    categoryId: result.data.id,
                });
                wx.showToast({ title: '已创建', icon: 'none' });
            },
        });
    },

    handleSave() {
        if (this.data.pending) {
            return;
        }
        if (this.data.mode === 'create' && !this.data.localPath) {
            this.setData({ errorText: '请先选择一张照片或一个视频' });
            return;
        }
        this.setData({ pending: true, errorText: '' });

        const isCreate = this.data.mode === 'create';
        const payload = {
            type: this.data.mediaType,
            title: this.data.title,
            note: this.data.note,
            location: this.data.location,
            categoryId: this.data.categoryId,
        };

        const finish = (result) => {
            this.setData({ pending: false });
            if (result.error) {
                this.setData({ errorText: '保存失败，请稍后重试（' + result.error + '）' });
                return;
            }
            wx.showToast({ title: isCreate ? '已添加到相册' : '已保存', icon: 'success' });
            setTimeout(() => wx.navigateBack(), 420);
        };

        if (isCreate) {
            payload.url = this.data.localPath;
            payload.poster = this.data.localPoster || '';
            payload.width = this.data.width || 3;
            payload.height = this.data.height || 4;
            payload.duration = this.data.localDuration || 0;
            payload.size = this.data.localSize || 0;
            payload.createdAt = Date.now();
            finish(store.createMedia(payload));
            return;
        }

        if (this.data.localPath) {
            payload.url = this.data.localPath;
            payload.poster = this.data.localPoster || this.data.existingPoster || '';
            payload.type = this.data.mediaType;
        }
        finish(store.updateMedia(this.data.mediaId, payload));
    },

    handleCancel() {
        wx.navigateBack();
    },
});
