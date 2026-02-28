let isRunning = false;
let intervalId = null;
let currentInterval = 1000;
let autoSubmitEnabled = false;

// 监听来自popup的消息
chrome.runtime.onMessage.addListener(function(request, sender, sendResponse) {
    if (request.action === 'toggleTicketBot') {
        if (isRunning) {
            stopTicketBot();
            sendResponse({status: 'stopped'});
        } else {
            startTicketBot(request.interval, request.autoSubmit);
            sendResponse({status: 'running'});
        }
    } else if (request.action === 'getStatus') {
        sendResponse({status: isRunning ? 'running' : 'stopped'});
    }
});

function startTicketBot(interval, autoSubmit) {
    isRunning = true;
    currentInterval = interval || 1000;
    autoSubmitEnabled = autoSubmit || false;
    
    console.log('大麦抢票插件已启动，间隔:', currentInterval, 'ms, 自动提交:', autoSubmitEnabled);
    
    // 立即执行一次检查
    checkAndBuyTickets();
    
    // 设置定时器
    intervalId = setInterval(checkAndBuyTickets, currentInterval);
}

function stopTicketBot() {
    isRunning = false;
    if (intervalId) {
        clearInterval(intervalId);
        intervalId = null;
    }
    console.log('大麦抢票插件已停止');
}

function checkAndBuyTickets() {
    try {
        // 检查页面是否加载完成
        if (document.readyState !== 'complete') {
            return;
        }
        
        // 大麦网的票务按钮通常有特定的类名或ID
        // 这里包含多种可能的选择器
        const buyButtons = [
            'button[data-spm-click*="buy"]',
            '.buy__button',
            '.perform-buy',
            '.btn-buy',
            '[class*="buy"][class*="button"]',
            '.item-button--buy',
            '.next-btn-primary'
        ];
        
        let foundButton = null;
        for (const selector of buyButtons) {
            const buttons = document.querySelectorAll(selector);
            for (const button of buttons) {
                // 检查按钮是否可用（不是灰色/禁用状态）
                if (button && 
                    !button.disabled && 
                    button.offsetParent !== null && // 元素可见
                    (!button.classList.contains('disabled') && 
                     !button.classList.contains('soldout') &&
                     !button.textContent.includes('缺货') &&
                     !button.textContent.includes('售罄'))) {
                    foundButton = button;
                    break;
                }
            }
            if (foundButton) break;
        }
        
        if (foundButton) {
            console.log('发现可购买的票务按钮:', foundButton);
            
            if (autoSubmitEnabled) {
                // 自动点击购买按钮
                foundButton.click();
                console.log('已自动点击购买按钮');
                
                // 停止抢票（避免重复点击）
                stopTicketBot();
                
                // 通知用户
                showNotification('找到票了！已自动点击购买按钮！');
            } else {
                // 高亮显示按钮并发出提示音
                highlightButton(foundButton);
                playAlertSound();
                showNotification('找到可购买的票！请手动点击购买按钮');
            }
        }
    } catch (error) {
        console.error('抢票检查出错:', error);
    }
}

function highlightButton(button) {
    // 临时高亮按钮
    const originalStyle = button.style.cssText;
    button.style.cssText += '; background-color: #ffeb3b !important; border: 3px solid #f44336 !important; z-index: 9999;';
    
    setTimeout(() => {
        button.style.cssText = originalStyle;
    }, 2000);
}

function playAlertSound() {
    // 创建音频上下文并播放提示音
    try {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        oscillator.frequency.value = 800;
        oscillator.type = 'sine';
        gainNode.gain.value = 0.3;
        
        oscillator.start();
        setTimeout(() => {
            oscillator.stop();
        }, 500);
    } catch (e) {
        // 如果无法播放音频，至少在控制台输出提示
        console.log('🔔 找到票了！快去购买！');
    }
}

function showNotification(message) {
    // 使用Chrome通知API
    if (Notification.permission === 'granted') {
        chrome.notifications.create({
            type: 'basic',
            iconUrl: 'icon.png',
            title: '大麦抢票提醒',
            message: message,
            priority: 2
        });
    }
}

// 请求通知权限
if (typeof Notification !== 'undefined') {
    Notification.requestPermission();
}

// 页面卸载时清理
window.addEventListener('beforeunload', function() {
    if (intervalId) {
        clearInterval(intervalId);
    }
});