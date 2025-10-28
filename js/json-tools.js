// JSON 格式化工具相关功能
function formatJSON() {
    const input = document.getElementById('jsonInput').value.trim();
    const result = document.getElementById('jsonResult');
    
    if (!input) {
        app.showToast('请输入 JSON 内容', 'warning');
        return;
    }
    
    try {
        const parsed = JSON.parse(input);
        const formatted = JSON.stringify(parsed, null, 2);
        result.value = formatted;
        analyzeJSON(parsed);
        app.showToast('JSON 格式化完成');
    } catch (error) {
        app.showToast(`JSON 格式错误: ${error.message}`, 'error');
        result.value = `错误: ${error.message}`;
    }
}

function minifyJSON() {
    const input = document.getElementById('jsonInput').value.trim();
    const result = document.getElementById('jsonResult');
    
    if (!input) {
        app.showToast('请输入 JSON 内容', 'warning');
        return;
    }
    
    try {
        const parsed = JSON.parse(input);
        const minified = JSON.stringify(parsed);
        result.value = minified;
        app.showToast('JSON 压缩完成');
    } catch (error) {
        app.showToast(`JSON 格式错误: ${error.message}`, 'error');
        result.value = `错误: ${error.message}`;
    }
}

function validateJSON() {
    const input = document.getElementById('jsonInput').value.trim();
    const result = document.getElementById('jsonResult');
    
    if (!input) {
        app.showToast('请输入 JSON 内容', 'warning');
        return;
    }
    
    try {
        const parsed = JSON.parse(input);
        result.value = 'JSON 格式验证通过 ✓\n\n' + JSON.stringify(parsed, null, 2);
        analyzeJSON(parsed);
        app.showToast('JSON 验证通过', 'success');
    } catch (error) {
        const errorInfo = getDetailedJSONError(input, error);
        result.value = `JSON 格式验证失败 ✗\n\n错误信息: ${error.message}\n\n${errorInfo}`;
        document.getElementById('jsonAnalysis').innerHTML = `
            <div class="analysis-item">
                <span class="analysis-label">验证状态:</span>
                <span class="analysis-value" style="color: #e74c3c;">失败 ✗</span>
            </div>
        `;
        app.showToast(`JSON 验证失败: ${error.message}`, 'error');
    }
}

function clearJSON() {
    document.getElementById('jsonInput').value = '';
    document.getElementById('jsonResult').value = '';
    document.getElementById('jsonAnalysis').innerHTML = '';
    app.showToast('已清空 JSON 内容', 'warning');
}

function copyJSONResult() {
    const result = document.getElementById('jsonResult').value;
    if (result) {
        app.copyToClipboard(result);
    } else {
        app.showToast('没有结果可以复制', 'warning');
    }
}

function analyzeJSON(jsonObj) {
    const analysis = document.getElementById('jsonAnalysis');
    const stats = getJSONStats(jsonObj);
    
    analysis.innerHTML = `
        <div class="analysis-item">
            <span class="analysis-label">验证状态:</span>
            <span class="analysis-value" style="color: #27ae60;">有效 ✓</span>
        </div>
        <div class="analysis-item">
            <span class="analysis-label">数据类型:</span>
            <span class="analysis-value">${stats.type}</span>
        </div>
        <div class="analysis-item">
            <span class="analysis-label">键数量:</span>
            <span class="analysis-value">${stats.keyCount}</span>
        </div>
        <div class="analysis-item">
            <span class="analysis-label">嵌套层数:</span>
            <span class="analysis-value">${stats.maxDepth}</span>
        </div>
        <div class="analysis-item">
            <span class="analysis-label">数组数量:</span>
            <span class="analysis-value">${stats.arrayCount}</span>
        </div>
        <div class="analysis-item">
            <span class="analysis-label">对象数量:</span>
            <span class="analysis-value">${stats.objectCount}</span>
        </div>
        <div class="analysis-item">
            <span class="analysis-label">字符串数量:</span>
            <span class="analysis-value">${stats.stringCount}</span>
        </div>
        <div class="analysis-item">
            <span class="analysis-label">数字数量:</span>
            <span class="analysis-value">${stats.numberCount}</span>
        </div>
        <div class="analysis-item">
            <span class="analysis-label">布尔值数量:</span>
            <span class="analysis-value">${stats.booleanCount}</span>
        </div>
        <div class="analysis-item">
            <span class="analysis-label">null 值数量:</span>
            <span class="analysis-value">${stats.nullCount}</span>
        </div>
        <div class="analysis-item">
            <span class="analysis-label">文件大小:</span>
            <span class="analysis-value">${stats.size} 字符</span>
        </div>
    `;
}

function getJSONStats(obj, depth = 0) {
    const stats = {
        type: Array.isArray(obj) ? '数组' : typeof obj === 'object' && obj !== null ? '对象' : typeof obj,
        keyCount: 0,
        maxDepth: depth,
        arrayCount: 0,
        objectCount: 0,
        stringCount: 0,
        numberCount: 0,
        booleanCount: 0,
        nullCount: 0,
        size: JSON.stringify(obj).length
    };
    
    function traverse(item, currentDepth) {
        if (currentDepth > stats.maxDepth) {
            stats.maxDepth = currentDepth;
        }
        
        if (Array.isArray(item)) {
            stats.arrayCount++;
            item.forEach(element => traverse(element, currentDepth + 1));
        } else if (typeof item === 'object' && item !== null) {
            stats.objectCount++;
            stats.keyCount += Object.keys(item).length;
            Object.values(item).forEach(value => traverse(value, currentDepth + 1));
        } else if (typeof item === 'string') {
            stats.stringCount++;
        } else if (typeof item === 'number') {
            stats.numberCount++;
        } else if (typeof item === 'boolean') {
            stats.booleanCount++;
        } else if (item === null) {
            stats.nullCount++;
        }
    }
    
    traverse(obj, 0);
    return stats;
}

function getDetailedJSONError(jsonString, error) {
    const lines = jsonString.split('\n');
    let errorLine = 'unknown';
    let errorColumn = 'unknown';
    
    // 尝试从错误信息中提取行号
    const positionMatch = error.message.match(/position (\d+)/);
    if (positionMatch) {
        const position = parseInt(positionMatch[1]);
        let currentPosition = 0;
        
        for (let i = 0; i < lines.length; i++) {
            if (currentPosition + lines[i].length >= position) {
                errorLine = i + 1;
                errorColumn = position - currentPosition + 1;
                break;
            }
            currentPosition += lines[i].length + 1; // +1 for newline
        }
    }
    
    return `可能的错误位置: 第 ${errorLine} 行，第 ${errorColumn} 列`;
}

// JSON 路径查找
function findJSONPath() {
    const input = document.getElementById('jsonInput').value.trim();
    const key = prompt('请输入要查找的键名:');
    
    if (!input || !key) return;
    
    try {
        const parsed = JSON.parse(input);
        const paths = findAllPaths(parsed, key);
        
        if (paths.length > 0) {
            const pathsText = paths.map(path => `$.${path}`).join('\n');
            document.getElementById('jsonResult').value = `找到 ${paths.length} 个匹配的路径:\n\n${pathsText}`;
            app.showToast(`找到 ${paths.length} 个匹配项`);
        } else {
            document.getElementById('jsonResult').value = `未找到键名 "${key}"`;
            app.showToast('未找到匹配项', 'warning');
        }
    } catch (error) {
        app.showToast('JSON 格式错误', 'error');
    }
}

function findAllPaths(obj, targetKey, currentPath = '') {
    const paths = [];
    
    function search(item, path) {
        if (Array.isArray(item)) {
            item.forEach((element, index) => {
                search(element, `${path}[${index}]`);
            });
        } else if (typeof item === 'object' && item !== null) {
            Object.keys(item).forEach(key => {
                const newPath = path ? `${path}.${key}` : key;
                if (key === targetKey) {
                    paths.push(newPath);
                }
                search(item[key], newPath);
            });
        }
    }
    
    search(obj, currentPath);
    return paths;
}

// JSON 转换为其他格式
function convertJSONToCSV() {
    const input = document.getElementById('jsonInput').value.trim();
    
    if (!input) {
        app.showToast('请输入 JSON 内容', 'warning');
        return;
    }
    
    try {
        const parsed = JSON.parse(input);
        if (!Array.isArray(parsed)) {
            app.showToast('CSV 转换需要 JSON 数组格式', 'warning');
            return;
        }
        
        if (parsed.length === 0) {
            app.showToast('JSON 数组为空', 'warning');
            return;
        }
        
        // 获取所有可能的键
        const allKeys = new Set();
        parsed.forEach(item => {
            if (typeof item === 'object' && item !== null) {
                Object.keys(item).forEach(key => allKeys.add(key));
            }
        });
        
        const keys = Array.from(allKeys);
        let csv = keys.join(',') + '\n';
        
        parsed.forEach(item => {
            const row = keys.map(key => {
                const value = item && typeof item === 'object' ? item[key] : '';
                return typeof value === 'string' && value.includes(',') ? `"${value}"` : value;
            });
            csv += row.join(',') + '\n';
        });
        
        document.getElementById('jsonResult').value = csv;
        app.showToast('JSON 转 CSV 完成');
    } catch (error) {
        app.showToast('JSON 格式错误', 'error');
    }
}

// 示例 JSON 数据
function loadSampleJSON() {
    const sample = {
        "name": "张三",
        "age": 30,
        "city": "北京",
        "hobbies": ["读书", "游泳", "编程"],
        "address": {
            "street": "朝阳区某街道123号",
            "zipcode": "100000"
        },
        "married": true,
        "children": null,
        "salary": 15000.50
    };
    
    document.getElementById('jsonInput').value = JSON.stringify(sample, null, 2);
    app.showToast('已加载示例 JSON 数据');
}