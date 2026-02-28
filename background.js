// Background script for handling notifications and alarms
chrome.runtime.onInstalled.addListener(() => {
    console.log('大麦抢票助手已安装');
});

// Handle notifications click
chrome.notifications.onClicked.addListener((notificationId) => {
    chrome.tabs.create({url: 'https://www.damai.cn/'});
});