document.addEventListener('DOMContentLoaded', function() {
    const toggleBtn = document.getElementById('toggleBtn');
    const statusDiv = document.getElementById('status');
    const intervalInput = document.getElementById('interval');
    const autoSubmitCheckbox = document.getElementById('autoSubmit');

    // 加载保存的设置
    chrome.storage.sync.get(['interval', 'autoSubmit'], function(result) {
        if (result.interval) {
            intervalInput.value = result.interval;
        }
        if (result.autoSubmit !== undefined) {
            autoSubmitCheckbox.checked = result.autoSubmit;
        }
    });

    // 保存设置
    function saveSettings() {
        chrome.storage.sync.set({
            interval: parseInt(intervalInput.value),
            autoSubmit: autoSubmitCheckbox.checked
        });
    }

    intervalInput.addEventListener('change', saveSettings);
    autoSubmitCheckbox.addEventListener('change', saveSettings);

    // 切换抢票状态
    toggleBtn.addEventListener('click', function() {
        chrome.tabs.query({active: true, currentWindow: true}, function(tabs) {
            if (tabs.length > 0) {
                const tab = tabs[0];
                if (tab.url && tab.url.includes('damai.cn')) {
                    // 发送消息到内容脚本
                    chrome.tabs.sendMessage(tab.id, {
                        action: 'toggleTicketBot',
                        interval: parseInt(intervalInput.value),
                        autoSubmit: autoSubmitCheckbox.checked
                    }, function(response) {
                        if (response && response.status) {
                            updateUI(response.status);
                        }
                    });
                } else {
                    alert('请在大麦网页面使用此插件！');
                }
            }
        });
    });

    // 更新UI状态
    function updateUI(status) {
        if (status === 'running') {
            toggleBtn.textContent = '停止抢票';
            toggleBtn.className = 'btn stop-btn';
            statusDiv.textContent = '正在抢票中...';
            statusDiv.className = 'status running';
        } else {
            toggleBtn.textContent = '开始抢票';
            toggleBtn.className = 'btn start-btn';
            statusDiv.textContent = '已停止';
            statusDiv.className = 'status stopped';
        }
    }

    // 检查当前标签页的抢票状态
    chrome.tabs.query({active: true, currentWindow: true}, function(tabs) {
        if (tabs.length > 0) {
            chrome.tabs.sendMessage(tabs[0].id, {action: 'getStatus'}, function(response) {
                if (response && response.status) {
                    updateUI(response.status);
                }
            });
        }
    });
});