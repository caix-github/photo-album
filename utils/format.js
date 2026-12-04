function pad(value) {
    return value < 10 ? '0' + value : String(value);
}

function formatDate(timestamp) {
    const date = new Date(timestamp);
    if (Number.isNaN(date.getTime())) {
        return '';
    }
    return date.getFullYear() + '.' + pad(date.getMonth() + 1) + '.' + pad(date.getDate());
}

function formatDateTime(timestamp) {
    const date = new Date(timestamp);
    if (Number.isNaN(date.getTime())) {
        return '';
    }
    return (
        date.getFullYear() +
        '.' +
        pad(date.getMonth() + 1) +
        '.' +
        pad(date.getDate()) +
        ' ' +
        pad(date.getHours()) +
        ':' +
        pad(date.getMinutes())
    );
}

function formatDuration(seconds) {
    const total = Math.max(0, Math.round(Number(seconds) || 0));
    const minute = Math.floor(total / 60);
    const second = total % 60;
    return minute + ':' + pad(second);
}

function formatSize(bytes) {
    const size = Number(bytes) || 0;
    if (size <= 0) {
        return '';
    }
    if (size < 1024 * 1024) {
        return Math.max(1, Math.round(size / 1024)) + ' KB';
    }
    return (size / 1024 / 1024).toFixed(1) + ' MB';
}

function relativeTime(timestamp) {
    const diff = Date.now() - Number(timestamp || 0);
    if (diff < 0) {
        return '刚刚';
    }
    const minute = 60 * 1000;
    const hour = 60 * minute;
    const day = 24 * hour;
    if (diff < minute) {
        return '刚刚';
    }
    if (diff < hour) {
        return Math.floor(diff / minute) + ' 分钟前';
    }
    if (diff < day) {
        return Math.floor(diff / hour) + ' 小时前';
    }
    if (diff < day * 30) {
        return Math.floor(diff / day) + ' 天前';
    }
    return formatDate(timestamp);
}

module.exports = {
    formatDate,
    formatDateTime,
    formatDuration,
    formatSize,
    relativeTime,
};
