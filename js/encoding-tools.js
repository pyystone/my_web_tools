// 编码转换工具相关功能
function encodeURL() {
    const input = document.getElementById('encodingInput').value;
    const result = document.getElementById('encodingResult');
    
    if (!input.trim()) {
        app.showToast('请输入要编码的内容', 'warning');
        return;
    }
    
    try {
        const encoded = encodeURIComponent(input);
        result.value = encoded;
        app.showToast('URL 编码完成');
    } catch (error) {
        app.showToast('URL 编码失败', 'error');
    }
}

function decodeURL() {
    const input = document.getElementById('encodingInput').value;
    const result = document.getElementById('encodingResult');
    
    if (!input.trim()) {
        app.showToast('请输入要解码的内容', 'warning');
        return;
    }
    
    try {
        const decoded = decodeURIComponent(input);
        result.value = decoded;
        app.showToast('URL 解码完成');
    } catch (error) {
        app.showToast('URL 解码失败，请检查输入格式', 'error');
    }
}

function encodeBase64() {
    const input = document.getElementById('encodingInput').value;
    const result = document.getElementById('encodingResult');
    
    if (!input.trim()) {
        app.showToast('请输入要编码的内容', 'warning');
        return;
    }
    
    try {
        const encoded = btoa(unescape(encodeURIComponent(input)));
        result.value = encoded;
        app.showToast('Base64 编码完成');
    } catch (error) {
        app.showToast('Base64 编码失败', 'error');
    }
}

function decodeBase64() {
    const input = document.getElementById('encodingInput').value;
    const result = document.getElementById('encodingResult');
    
    if (!input.trim()) {
        app.showToast('请输入要解码的内容', 'warning');
        return;
    }
    
    try {
        const decoded = decodeURIComponent(escape(atob(input)));
        result.value = decoded;
        app.showToast('Base64 解码完成');
    } catch (error) {
        app.showToast('Base64 解码失败，请检查输入格式', 'error');
    }
}

function encodeUnicode() {
    const input = document.getElementById('encodingInput').value;
    const result = document.getElementById('encodingResult');
    
    if (!input.trim()) {
        app.showToast('请输入要编码的内容', 'warning');
        return;
    }
    
    try {
        let encoded = '';
        for (let i = 0; i < input.length; i++) {
            const code = input.charCodeAt(i);
            if (code > 127) {
                encoded += '\\u' + code.toString(16).padStart(4, '0');
            } else {
                encoded += input.charAt(i);
            }
        }
        result.value = encoded;
        app.showToast('Unicode 编码完成');
    } catch (error) {
        app.showToast('Unicode 编码失败', 'error');
    }
}

function decodeUnicode() {
    const input = document.getElementById('encodingInput').value;
    const result = document.getElementById('encodingResult');
    
    if (!input.trim()) {
        app.showToast('请输入要解码的内容', 'warning');
        return;
    }
    
    try {
        const decoded = input.replace(/\\u[\dA-F]{4}/gi, function(match) {
            return String.fromCharCode(parseInt(match.replace(/\\u/g, ''), 16));
        });
        result.value = decoded;
        app.showToast('Unicode 解码完成');
    } catch (error) {
        app.showToast('Unicode 解码失败，请检查输入格式', 'error');
    }
}

function copyEncodingResult() {
    const result = document.getElementById('encodingResult').value;
    if (result) {
        app.copyToClipboard(result);
    } else {
        app.showToast('没有结果可以复制', 'warning');
    }
}

// HTML 编码/解码
function encodeHTML() {
    const input = document.getElementById('encodingInput').value;
    const result = document.getElementById('encodingResult');
    
    if (!input.trim()) {
        app.showToast('请输入要编码的内容', 'warning');
        return;
    }
    
    const htmlEntities = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;',
        ' ': '&nbsp;'
    };
    
    const encoded = input.replace(/[&<>"' ]/g, function(match) {
        return htmlEntities[match];
    });
    
    result.value = encoded;
    app.showToast('HTML 编码完成');
}

function decodeHTML() {
    const input = document.getElementById('encodingInput').value;
    const result = document.getElementById('encodingResult');
    
    if (!input.trim()) {
        app.showToast('请输入要解码的内容', 'warning');
        return;
    }
    
    const htmlEntities = {
        '&amp;': '&',
        '&lt;': '<',
        '&gt;': '>',
        '&quot;': '"',
        '&#39;': "'",
        '&nbsp;': ' '
    };
    
    let decoded = input;
    Object.keys(htmlEntities).forEach(entity => {
        decoded = decoded.replace(new RegExp(entity, 'g'), htmlEntities[entity]);
    });
    
    result.value = decoded;
    app.showToast('HTML 解码完成');
}

// 十六进制编码/解码
function encodeHex() {
    const input = document.getElementById('encodingInput').value;
    const result = document.getElementById('encodingResult');
    
    if (!input.trim()) {
        app.showToast('请输入要编码的内容', 'warning');
        return;
    }
    
    try {
        let hex = '';
        for (let i = 0; i < input.length; i++) {
            hex += input.charCodeAt(i).toString(16).padStart(2, '0');
        }
        result.value = hex.toUpperCase();
        app.showToast('十六进制编码完成');
    } catch (error) {
        app.showToast('十六进制编码失败', 'error');
    }
}

function decodeHex() {
    const input = document.getElementById('encodingInput').value.replace(/\s+/g, '');
    const result = document.getElementById('encodingResult');
    
    if (!input.trim()) {
        app.showToast('请输入要解码的内容', 'warning');
        return;
    }
    
    if (!/^[0-9A-Fa-f]+$/.test(input) || input.length % 2 !== 0) {
        app.showToast('请输入有效的十六进制字符串', 'error');
        return;
    }
    
    try {
        let decoded = '';
        for (let i = 0; i < input.length; i += 2) {
            decoded += String.fromCharCode(parseInt(input.substr(i, 2), 16));
        }
        result.value = decoded;
        app.showToast('十六进制解码完成');
    } catch (error) {
        app.showToast('十六进制解码失败', 'error');
    }
}

// MD5 哈希（需要引入 MD5 库）
function generateMD5() {
    const input = document.getElementById('encodingInput').value;
    const result = document.getElementById('encodingResult');
    
    if (!input.trim()) {
        app.showToast('请输入要生成哈希的内容', 'warning');
        return;
    }
    
    // 这里需要引入 MD5 库，暂时显示提示信息
    result.value = '需要引入 MD5 库才能使用此功能';
    app.showToast('MD5 功能需要额外的库支持', 'warning');
}

// 批量转换功能
function batchConvert() {
    const input = document.getElementById('encodingInput').value;
    const result = document.getElementById('encodingResult');
    
    if (!input.trim()) {
        app.showToast('请输入要转换的内容', 'warning');
        return;
    }
    
    const conversions = {
        'URL编码': encodeURIComponent(input),
        'Base64编码': btoa(unescape(encodeURIComponent(input))),
        'Unicode编码': input.split('').map(char => 
            char.charCodeAt(0) > 127 ? 
            '\\u' + char.charCodeAt(0).toString(16).padStart(4, '0') : 
            char
        ).join(''),
        '十六进制': input.split('').map(char => 
            char.charCodeAt(0).toString(16).padStart(2, '0')
        ).join('').toUpperCase()
    };
    
    let output = '批量转换结果:\n\n';
    Object.entries(conversions).forEach(([type, converted]) => {
        output += `${type}:\n${converted}\n\n`;
    });
    
    result.value = output;
    app.showToast('批量转换完成');
}