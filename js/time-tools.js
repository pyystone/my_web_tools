// 时间工具相关功能
function updateCurrentTimestamp() {
    const now = Date.now();
    document.getElementById('currentTimestamp').value = now;
}

function timestampToDate() {
    const timestampInput = document.getElementById('timestampInput');
    const resultTextarea = document.getElementById('timeResult');
    const timestamp = timestampInput.value.trim();

    if (!timestamp) {
        app.showToast('请输入时间戳', 'warning');
        return;
    }

    try {
        // 处理秒级时间戳（10位）和毫秒级时间戳（13位）
        let ts = parseInt(timestamp);
        if (timestamp.length === 10) {
            ts = ts * 1000;
        }

        const date = new Date(ts);
        if (isNaN(date.getTime())) {
            throw new Error('无效的时间戳');
        }

        const result = `时间戳: ${timestamp}
转换结果:
本地时间: ${date.toLocaleString('zh-CN')}
UTC时间: ${date.toUTCString()}
ISO格式: ${date.toISOString()}
年月日: ${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}
时分秒: ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}:${String(date.getSeconds()).padStart(2, '0')}`;

        resultTextarea.value = result;
        app.showToast('时间戳转换完成');
    } catch (error) {
        app.showToast('时间戳格式错误', 'error');
    }
}

function dateToTimestamp() {
    const dateInput = document.getElementById('dateInput');
    const resultTextarea = document.getElementById('timeResult');
    const dateValue = dateInput.value;

    if (!dateValue) {
        app.showToast('请选择日期时间', 'warning');
        return;
    }

    try {
        const date = new Date(dateValue);
        const timestamp = date.getTime();
        const timestampSeconds = Math.floor(timestamp / 1000);

        const result = `输入时间: ${dateValue}
转换结果:
毫秒时间戳: ${timestamp}
秒时间戳: ${timestampSeconds}
本地时间: ${date.toLocaleString('zh-CN')}
UTC时间: ${date.toUTCString()}
ISO格式: ${date.toISOString()}`;

        resultTextarea.value = result;
        app.showToast('日期转换完成');
    } catch (error) {
        app.showToast('日期格式错误', 'error');
    }
}

function generateTimeCode(language) {
    const codeTextarea = document.getElementById('timeCodeResult');
    const now = new Date();
    const timestamp = now.getTime();
    const timestampSeconds = Math.floor(timestamp / 1000);

    let code = '';

    switch (language) {
        case 'js':
            code = `// JavaScript 时间处理代码
// 获取当前时间戳
const now = Date.now(); // 毫秒时间戳: ${timestamp}
const nowSeconds = Math.floor(Date.now() / 1000); // 秒时间戳: ${timestampSeconds}

// 时间戳转日期
const date = new Date(${timestamp});
console.log('本地时间:', date.toLocaleString());
console.log('UTC时间:', date.toUTCString());
console.log('ISO格式:', date.toISOString());

// 日期转时间戳
const customDate = new Date('${now.toISOString().slice(0, 16)}');
const customTimestamp = customDate.getTime();

// 格式化日期
const formatDate = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const seconds = String(date.getSeconds()).padStart(2, '0');
    return \`\${year}-\${month}-\${day} \${hours}:\${minutes}:\${seconds}\`;
};

console.log('格式化时间:', formatDate(new Date()));`;
            break;

        case 'python':
            code = `# Python 时间处理代码
import time
from datetime import datetime

# 获取当前时间戳
now_timestamp = time.time()  # 秒时间戳: ${timestampSeconds / 1000}
now_ms = int(time.time() * 1000)  # 毫秒时间戳: ${timestamp}

# 时间戳转日期
timestamp = ${timestampSeconds}
dt = datetime.fromtimestamp(timestamp)
print('本地时间:', dt.strftime('%Y-%m-%d %H:%M:%S'))
print('UTC时间:', datetime.utcfromtimestamp(timestamp).strftime('%Y-%m-%d %H:%M:%S'))
print('ISO格式:', dt.isoformat())

# 日期转时间戳
from datetime import datetime
dt_str = '${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}'
dt = datetime.strptime(dt_str, '%Y-%m-%d %H:%M:%S')
timestamp = int(dt.timestamp())

# 格式化日期
now = datetime.now()
formatted = now.strftime('%Y-%m-%d %H:%M:%S')
print('格式化时间:', formatted)`;
            break;

        case 'nodejs':
            code = `// Node.js 时间处理代码
const moment = require('moment'); // 需要安装: npm install moment

// 获取当前时间戳
const now = Date.now(); // ${timestamp}
const nowSeconds = Math.floor(Date.now() / 1000); // ${timestampSeconds}

// 使用 moment.js
const momentNow = moment();
console.log('当前时间:', momentNow.format('YYYY-MM-DD HH:mm:ss'));
console.log('时间戳:', momentNow.valueOf());

// 时间戳转日期
const fromTimestamp = moment(${timestamp});
console.log('时间戳转换:', fromTimestamp.format('YYYY-MM-DD HH:mm:ss'));

// 日期字符串转时间戳
const fromString = moment('${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}', 'YYYY-MM-DD HH:mm:ss');
console.log('字符串转时间戳:', fromString.valueOf());

// 时区处理
console.log('UTC时间:', momentNow.utc().format('YYYY-MM-DD HH:mm:ss'));
console.log('本地时间:', momentNow.local().format('YYYY-MM-DD HH:mm:ss'));

// 相对时间
console.log('相对时间:', momentNow.fromNow());

// 原生 Node.js (不使用 moment)
const date = new Date();
console.log('原生格式化:', date.toISOString().replace('T', ' ').slice(0, 19));`;
            break;
    }

    codeTextarea.value = code;
    
    // 更新语言标签
    const languageLabel = document.getElementById('timeCodeLanguage');
    if (languageLabel) {
        const languageNames = {
            'js': 'JavaScript',
            'python': 'Python',
            'nodejs': 'Node.js'
        };
        languageLabel.textContent = languageNames[language] || language.toUpperCase();
    }
    
    // 添加语言相关的CSS类
    codeTextarea.className = `code-content ${language}`;
    
    app.showToast(`${language.toUpperCase()} 代码已生成`);
}

function copyTimeCode() {
    const code = document.getElementById('timeCodeResult').value;
    if (code) {
        app.copyToClipboard(code);
    } else {
        app.showToast('请先生成时间代码', 'warning');
    }
}

// 时区转换功能
function convertTimezone(timestamp, fromTz, toTz) {
    // 这里可以扩展时区转换功能
    // 需要使用类似 moment-timezone 的库
}

// 时间差计算
function calculateTimeDiff() {
    const startTime = prompt('请输入开始时间 (YYYY-MM-DD HH:mm:ss):');
    const endTime = prompt('请输入结束时间 (YYYY-MM-DD HH:mm:ss):');
    
    if (startTime && endTime) {
        try {
            const start = new Date(startTime);
            const end = new Date(endTime);
            const diff = end.getTime() - start.getTime();
            
            const days = Math.floor(diff / (1000 * 60 * 60 * 24));
            const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
            const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
            const seconds = Math.floor((diff % (1000 * 60)) / 1000);
            
            const result = `时间差计算结果:
开始时间: ${startTime}
结束时间: ${endTime}
相差天数: ${days} 天
相差小时: ${hours} 小时
相差分钟: ${minutes} 分钟
相差秒数: ${seconds} 秒
总毫秒数: ${diff} 毫秒`;

            document.getElementById('timeResult').value = result;
            app.showToast('时间差计算完成');
        } catch (error) {
            app.showToast('时间格式错误', 'error');
        }
    }
}