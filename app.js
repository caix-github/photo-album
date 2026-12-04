const store = require('./utils/album-store');

App({
    globalData: {
        appName: '光影相册',
        // 首页与详情页之间共享筛选后的结果，避免重复计算
        pendingFilter: null,
    },

    onLaunch() {
        store.ensureSeed();
    },
});
