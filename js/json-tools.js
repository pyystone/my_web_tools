// JSON 格式化工具相关功能
function formatJSON() {
    const input = document.getElementById('jsonInput').value.trim();
    const result = document.getElementById('jsonResult');
    
    if (!input) {
        app.showToast('请输入 JSON 内容', 'warning');
        return;
    }
    
    try {
        // 保存格式化前的状态
        saveToHistory(input, '格式化前状态');
        
        const parsed = JSON.parse(input);
        const formatted = JSON.stringify(parsed, null, 2);
        result.value = formatted;
        
        // 保存格式化后的状态
        saveToHistory(formatted, 'JSON格式化');
        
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
        updateUndoRedoButtons(); // 更新按钮状态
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
    const structure = analyzeJSONStructure(jsonObj);
    
    analysis.innerHTML = `
        <div class="json-analysis-header">
            <h4><i class="fas fa-search"></i> JSON 结构分析</h4>
            <div class="analysis-actions">
                <button onclick="generateSimplifiedJSON()" class="btn-primary btn-sm">
                    <i class="fas fa-compress-alt"></i> 生成简化结构
                </button>
                <button onclick="showFieldEditor()" class="btn-secondary btn-sm">
                    <i class="fas fa-edit"></i> 字段编辑器
                </button>
                <button onclick="clearDeletedFields()" class="btn-validate btn-sm">
                    <i class="fas fa-trash-restore"></i> 清理空对象
                </button>
                <button onclick="undoOperation()" class="btn-undo btn-sm" disabled>
                    <i class="fas fa-undo"></i> 撤销
                </button>
                <button onclick="redoOperation()" class="btn-redo btn-sm" disabled>
                    <i class="fas fa-redo"></i> 重做
                </button>
            </div>
        </div>
        
        <div class="structure-overview">
            <div class="analysis-item">
                <span class="analysis-label">根类型:</span>
                <span class="analysis-value">${stats.type}</span>
            </div>
            <div class="analysis-item">
                <span class="analysis-label">总字段数:</span>
                <span class="analysis-value">${stats.keyCount}</span>
            </div>
            <div class="analysis-item">
                <span class="analysis-label">最大深度:</span>
                <span class="analysis-value">${stats.maxDepth}</span>
            </div>
            <div class="analysis-item">
                <span class="analysis-label">数据大小:</span>
                <span class="analysis-value">${stats.size} 字符</span>
            </div>
        </div>
        
        <div class="structure-tree">
            <div class="tree-header">
                <h5><i class="fas fa-sitemap"></i> 数据结构</h5>
                <div class="tree-controls">
                    <button onclick="expandAllNodes()" class="btn-tree-control" title="展开所有">
                        <i class="fas fa-expand-alt"></i>
                    </button>
                    <button onclick="collapseAllNodes()" class="btn-tree-control" title="收起所有">
                        <i class="fas fa-compress-alt"></i>
                    </button>
                </div>
            </div>
            <div class="tree-container">${structure}</div>
        </div>
    `;
    
    // 更新撤销重做按钮状态
    updateUndoRedoButtons();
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

// 分析JSON结构
function analyzeJSONStructure(obj, path = '', depth = 0) {
    if (depth > 10) return '<div class="structure-item max-depth-item">...（超过最大深度）</div>';
    
    let html = '';
    
    if (Array.isArray(obj)) {
        if (obj.length === 0) {
            html += `<div class="structure-item array-item" data-path="${path}" data-depth="${depth}">
                <div class="item-content">
                    <span class="indent-guide" style="width: ${depth * 20}px;"></span>
                    <i class="fas fa-list"></i>
                    <span class="field-type">[]</span>
                    <span class="field-desc">空数组</span>
                    <button class="btn-remove-field" onclick="removeField('${path}')" title="删除此字段">×</button>
                </div>
            </div>`;
        } else {
            html += `<div class="structure-item array-item expandable" data-path="${path}" data-depth="${depth}">
                <div class="item-content">
                    <span class="indent-guide" style="width: ${depth * 20}px;"></span>
                    <i class="fas fa-chevron-down expand-icon" onclick="toggleExpand(this)"></i>
                    <i class="fas fa-list"></i>
                    <span class="field-type">[${obj.length}]</span>
                    <span class="field-desc" title="数组，${obj.length}个元素">数组，${obj.length}个元素</span>
                    <button class="btn-copy-path" onclick="copyFieldPath('${path}')" title="复制路径">
                        <i class="fas fa-copy"></i>
                    </button>
                    <button class="btn-copy-sample" onclick="copyFieldSample('${path}')" title="复制样例数据">
                        <i class="fas fa-file-code"></i>
                    </button>
                    <button class="btn-remove-field" onclick="removeField('${path}')" title="删除此字段">×</button>
                </div>
                <div class="children-container">`;
            
            // 只分析第一个元素的结构
            if (obj[0] !== undefined) {
                const firstItemPath = path ? `${path}[0]` : '[0]';
                html += `<div class="array-sample-indicator" data-depth="${depth + 1}">
                    <span class="indent-guide" style="width: ${(depth + 1) * 20}px;"></span>
                    <i class="fas fa-arrow-right"></i>
                    <span class="sample-text">示例元素结构 (基于第1个元素)</span>
                </div>`;
                html += analyzeJSONStructure(obj[0], firstItemPath, depth + 2);
            }
            html += `</div></div>`;
        }
    } else if (typeof obj === 'object' && obj !== null) {
        const keys = Object.keys(obj);
        if (keys.length === 0) {
            html += `<div class="structure-item object-item" data-path="${path}" data-depth="${depth}">
                <div class="item-content">
                    <span class="indent-guide" style="width: ${depth * 20}px;"></span>
                    <i class="fas fa-cube"></i>
                    <span class="field-type">{}</span>
                    <span class="field-desc">空对象</span>
                    <button class="btn-remove-field" onclick="removeField('${path}')" title="删除此字段">×</button>
                </div>
            </div>`;
        } else {
            keys.forEach((key, index) => {
                const value = obj[key];
                const currentPath = path ? `${path}.${key}` : key;
                const valueType = getValueType(value);
                const isLast = index === keys.length - 1;
                const hasChildren = typeof value === 'object' && value !== null;
                
                html += `<div class="structure-item object-item ${hasChildren ? 'expandable' : ''}" data-path="${currentPath}" data-depth="${depth}">
                    <div class="item-content">
                        <span class="indent-guide" style="width: ${depth * 20}px;"></span>
                        ${hasChildren ? 
                            `<i class="fas fa-chevron-down expand-icon" onclick="toggleExpand(this)"></i>` : 
                            `<span class="expand-placeholder"></span>`
                        }
                        <i class="fas fa-key"></i>
                        <span class="field-name" onclick="copyFieldPath('${currentPath}')" title="点击复制路径: ${currentPath}">${key}</span>:
                        <span class="field-type">${valueType.type}</span>
                        <span class="field-desc" title="${valueType.desc}">${valueType.desc}</span>
                        <button class="btn-copy-path" onclick="copyFieldPath('${currentPath}')" title="复制路径">
                            <i class="fas fa-copy"></i>
                        </button>
                        <button class="btn-copy-sample" onclick="copyFieldSample('${currentPath}')" title="复制样例数据">
                            <i class="fas fa-file-code"></i>
                        </button>
                        <button class="btn-remove-field" onclick="removeField('${currentPath}')" title="删除此字段">×</button>
                    </div>`;
                
                if (hasChildren) {
                    html += `<div class="children-container">`;
                    html += analyzeJSONStructure(value, currentPath, depth + 1);
                    html += `</div>`;
                }
                
                html += `</div>`;
            });
        }
    } else {
        // 基础类型值
        const valueType = getValueType(obj);
        html += `<div class="structure-item primitive-item" data-path="${path}" data-depth="${depth}">
            <div class="item-content">
                <span class="indent-guide" style="width: ${depth * 20}px;"></span>
                <span class="expand-placeholder"></span>
                <i class="fas fa-dot-circle"></i>
                <span class="field-type">${valueType.type}</span>
                <span class="field-desc">${valueType.desc}</span>
                <button class="btn-remove-field" onclick="removeField('${path}')" title="删除此字段">×</button>
            </div>
        </div>`;
    }
    
    return html;
}

// 切换展开/收起
function toggleExpand(icon) {
    const item = icon.closest('.structure-item');
    const container = item.querySelector('.children-container');
    
    if (container) {
        const isExpanded = icon.classList.contains('fa-chevron-down');
        
        if (isExpanded) {
            // 收起
            icon.classList.remove('fa-chevron-down');
            icon.classList.add('fa-chevron-right');
            container.style.display = 'none';
            item.classList.add('collapsed');
        } else {
            // 展开
            icon.classList.remove('fa-chevron-right');
            icon.classList.add('fa-chevron-down');
            container.style.display = 'block';
            item.classList.remove('collapsed');
        }
    }
}

// 展开所有节点
function expandAllNodes() {
    document.querySelectorAll('.expand-icon.fa-chevron-right').forEach(icon => {
        toggleExpand(icon);
    });
}

// 收起所有节点
function collapseAllNodes() {
    document.querySelectorAll('.expand-icon.fa-chevron-down').forEach(icon => {
        toggleExpand(icon);
    });
}

// 获取值类型和描述
function getValueType(value) {
    if (Array.isArray(value)) {
        const elementTypes = value.length > 0 ? getArrayElementTypes(value) : '';
        return {
            type: `array[${value.length}]`,
            desc: value.length === 0 ? '空数组' : `包含${value.length}个元素 ${elementTypes}`
        };
    } else if (typeof value === 'object' && value !== null) {
        const keys = Object.keys(value);
        return {
            type: 'object',
            desc: keys.length === 0 ? '空对象' : `包含${keys.length}个属性: ${keys.slice(0, 3).join(', ')}${keys.length > 3 ? '...' : ''}`
        };
    } else if (typeof value === 'string') {
        const preview = value.length > 30 ? value.substring(0, 30) + '...' : value;
        return {
            type: 'string',
            desc: `"${preview}" (长度: ${value.length})`
        };
    } else if (typeof value === 'number') {
        return {
            type: Number.isInteger(value) ? 'integer' : 'float',
            desc: `${value}`
        };
    } else if (typeof value === 'boolean') {
        return {
            type: 'boolean',
            desc: `${value}`
        };
    } else if (value === null) {
        return {
            type: 'null',
            desc: 'null值'
        };
    } else {
        return {
            type: typeof value,
            desc: '未知类型'
        };
    }
}

// 获取数组元素类型统计
function getArrayElementTypes(arr) {
    const types = {};
    arr.slice(0, 10).forEach(item => { // 只检查前10个元素
        const type = Array.isArray(item) ? 'array' : 
                    (typeof item === 'object' && item !== null) ? 'object' : 
                    typeof item;
        types[type] = (types[type] || 0) + 1;
    });
    
    const typeStr = Object.entries(types)
        .map(([type, count]) => `${type}${count > 1 ? `×${count}` : ''}`)
        .join(', ');
    
    return arr.length > 10 ? `(${typeStr}...)` : `(${typeStr})`;
}

// 复制字段路径
function copyFieldPath(path) {
    app.copyToClipboard(path);
    app.showToast(`已复制路径: ${path}`);
}

// 复制字段样例数据
function copyFieldSample(path) {
    const input = document.getElementById('jsonInput').value.trim();
    
    if (!input) {
        app.showToast('没有JSON数据', 'warning');
        return;
    }
    
    try {
        const parsed = JSON.parse(input);
        const sampleValue = getValueByPath(parsed, path);
        
        let sampleText;
        if (Array.isArray(sampleValue)) {
            // 对于数组，只复制第一个元素
            if (sampleValue.length > 0) {
                const firstItem = sampleValue[0];
                if (typeof firstItem === 'object') {
                    sampleText = JSON.stringify(firstItem, null, 2);
                } else {
                    sampleText = String(firstItem);
                }
            } else {
                sampleText = '[]'; // 空数组
            }
        } else if (typeof sampleValue === 'object' && sampleValue !== null) {
            sampleText = JSON.stringify(sampleValue, null, 2);
        } else {
            sampleText = String(sampleValue);
        }
        
        app.copyToClipboard(sampleText);
        const copyMessage = Array.isArray(sampleValue) ? 
            `已复制数组样例项: ${path}[0]` : 
            `已复制样例数据: ${path}`;
        app.showToast(copyMessage);
    } catch (error) {
        app.showToast(`复制样例失败: ${error.message}`, 'error');
    }
}

// 根据路径获取值
function getValueByPath(obj, path) {
    const pathParts = parsePath(path);
    let current = obj;
    
    for (const part of pathParts) {
        if (current === null || current === undefined) {
            return undefined;
        }
        
        if (part.type === 'property') {
            current = current[part.key];
        } else if (part.type === 'array') {
            if (Array.isArray(current) && part.index < current.length) {
                current = current[part.index];
            } else {
                return undefined;
            }
        }
    }
    
    return current;
}

// 高亮字段路径
function highlightPath(path) {
    // 移除之前的高亮
    document.querySelectorAll('.structure-item.highlighted').forEach(item => {
        item.classList.remove('highlighted');
    });
    
    // 高亮当前路径
    const item = document.querySelector(`[data-path="${path}"]`);
    if (item) {
        item.classList.add('highlighted');
        item.scrollIntoView({ behavior: 'smooth', block: 'center' });
        
        // 3秒后移除高亮
        setTimeout(() => {
            item.classList.remove('highlighted');
        }, 3000);
    }
}

// 生成简化的JSON结构
function generateSimplifiedJSON() {
    const input = document.getElementById('jsonInput').value.trim();
    if (!input) {
        app.showToast('请先输入JSON数据', 'warning');
        return;
    }
    
    try {
        const parsed = JSON.parse(input);
        const simplified = simplifyJSONStructure(parsed);
        document.getElementById('jsonResult').value = JSON.stringify(simplified, null, 2);
        app.showToast('已生成简化结构');
    } catch (error) {
        app.showToast('JSON格式错误', 'error');
    }
}

// 简化JSON结构（数组只保留第一个元素，复杂对象简化）
function simplifyJSONStructure(obj) {
    if (Array.isArray(obj)) {
        if (obj.length === 0) return [];
        return [simplifyJSONStructure(obj[0])];
    } else if (typeof obj === 'object' && obj !== null) {
        const simplified = {};
        Object.keys(obj).forEach(key => {
            simplified[key] = simplifyJSONStructure(obj[key]);
        });
        return simplified;
    } else {
        return obj;
    }
}

// 显示字段编辑器
function showFieldEditor() {
    const input = document.getElementById('jsonInput').value.trim();
    if (!input) {
        app.showToast('请先输入JSON数据', 'warning');
        return;
    }
    
    try {
        const parsed = JSON.parse(input);
        const fieldList = getAllFields(parsed);
        
        let editorHTML = `
        <div class="field-editor">
            <h5><i class="fas fa-edit"></i> 字段编辑器</h5>
            <p class="editor-desc">选择要保留的字段，取消选择的字段将被删除</p>
            <div class="field-list">`;
        
        fieldList.forEach((field, index) => {
            editorHTML += `
                <div class="field-checkbox-item">
                    <label>
                        <input type="checkbox" id="field_${index}" data-path="${field.path}" checked>
                        <span class="field-info">
                            <span class="field-path">${field.path}</span>
                            <span class="field-type-badge">${field.type}</span>
                        </span>
                    </label>
                </div>`;
        });
        
        editorHTML += `
            </div>
            <div class="editor-actions">
                <button onclick="selectAllFields()" class="btn-secondary btn-sm">全选</button>
                <button onclick="deselectAllFields()" class="btn-secondary btn-sm">全不选</button>
                <button onclick="applyFieldSelection()" class="btn-primary btn-sm">应用选择</button>
                <button onclick="hideFieldEditor()" class="btn-secondary btn-sm">取消</button>
            </div>
        </div>`;
        
        document.getElementById('jsonAnalysis').innerHTML = editorHTML;
        
    } catch (error) {
        app.showToast('JSON格式错误', 'error');
    }
}

// 获取所有字段路径
function getAllFields(obj, path = '', fields = []) {
    if (Array.isArray(obj)) {
        fields.push({
            path: path,
            type: `array[${obj.length}]`,
            value: obj
        });
        
        if (obj.length > 0 && typeof obj[0] === 'object' && obj[0] !== null) {
            getAllFields(obj[0], path + '[0]', fields);
        }
    } else if (typeof obj === 'object' && obj !== null) {
        if (path) {
            fields.push({
                path: path,
                type: 'object',
                value: obj
            });
        }
        
        Object.keys(obj).forEach(key => {
            const newPath = path ? `${path}.${key}` : key;
            const value = obj[key];
            
            if (typeof value === 'object' && value !== null) {
                getAllFields(value, newPath, fields);
            } else {
                fields.push({
                    path: newPath,
                    type: typeof value,
                    value: value
                });
            }
        });
    }
    
    return fields;
}

// 应用字段选择
function applyFieldSelection() {
    const input = document.getElementById('jsonInput').value.trim();
    
    try {
        // 保存应用前的状态
        saveToHistory(input, '字段筛选前状态');
        
        const parsed = JSON.parse(input);
        const checkboxes = document.querySelectorAll('.field-checkbox-item input[type="checkbox"]');
        const selectedPaths = [];
        
        checkboxes.forEach(cb => {
            if (cb.checked) {
                selectedPaths.push(cb.dataset.path);
            }
        });
        
        const filteredJSON = filterJSONByPaths(parsed, selectedPaths);
        const resultJSON = JSON.stringify(filteredJSON, null, 2);
        
        document.getElementById('jsonInput').value = resultJSON;
        document.getElementById('jsonResult').value = resultJSON;
        
        // 保存应用后的状态
        saveToHistory(resultJSON, `字段筛选: 保留了 ${selectedPaths.length} 个字段`);
        
        // 重新分析
        analyzeJSON(filteredJSON);
        
        app.showToast(`已应用字段筛选，保留了 ${selectedPaths.length} 个字段`);
        hideFieldEditor();
        
    } catch (error) {
        app.showToast('处理失败', 'error');
    }
}

// 根据路径筛选JSON
function filterJSONByPaths(obj, selectedPaths) {
    const result = Array.isArray(obj) ? [] : {};
    
    function shouldIncludePath(path) {
        return selectedPaths.some(selectedPath => {
            return selectedPath === path || selectedPath.startsWith(path + '.') || path.startsWith(selectedPath + '.');
        });
    }
    
    function buildFilteredObject(source, targetPath = '') {
        if (Array.isArray(source)) {
            if (shouldIncludePath(targetPath)) {
                const filteredArray = [];
                if (source.length > 0) {
                    const firstItem = buildFilteredObject(source[0], targetPath + '[0]');
                    if (Object.keys(firstItem).length > 0 || typeof firstItem !== 'object') {
                        filteredArray.push(firstItem);
                    }
                }
                return filteredArray;
            }
            return [];
        } else if (typeof source === 'object' && source !== null) {
            const filteredObj = {};
            
            Object.keys(source).forEach(key => {
                const currentPath = targetPath ? `${targetPath}.${key}` : key;
                
                if (shouldIncludePath(currentPath)) {
                    const value = source[key];
                    
                    if (typeof value === 'object' && value !== null) {
                        const filteredValue = buildFilteredObject(value, currentPath);
                        if ((Array.isArray(filteredValue) && filteredValue.length > 0) || 
                            (!Array.isArray(filteredValue) && Object.keys(filteredValue).length > 0)) {
                            filteredObj[key] = filteredValue;
                        }
                    } else {
                        filteredObj[key] = value;
                    }
                }
            });
            
            return filteredObj;
        } else {
            return shouldIncludePath(targetPath) ? source : undefined;
        }
    }
    
    return buildFilteredObject(obj);
}

// 字段编辑器辅助函数
function selectAllFields() {
    document.querySelectorAll('.field-checkbox-item input[type="checkbox"]').forEach(cb => {
        cb.checked = true;
    });
}

function deselectAllFields() {
    document.querySelectorAll('.field-checkbox-item input[type="checkbox"]').forEach(cb => {
        cb.checked = false;
    });
}

function hideFieldEditor() {
    const input = document.getElementById('jsonInput').value.trim();
    if (input) {
        try {
            const parsed = JSON.parse(input);
            analyzeJSON(parsed);
        } catch (error) {
            document.getElementById('jsonAnalysis').innerHTML = '';
        }
    }
}

// 操作历史记录
let operationHistory = [];
let currentHistoryIndex = -1;

// 保存操作历史
function saveToHistory(jsonString, operation) {
    // 如果当前不在历史记录的末尾，删除后面的记录
    if (currentHistoryIndex < operationHistory.length - 1) {
        operationHistory = operationHistory.slice(0, currentHistoryIndex + 1);
    }
    
    operationHistory.push({
        json: jsonString,
        operation: operation,
        timestamp: Date.now()
    });
    
    // 限制历史记录数量（最多保留20条）
    if (operationHistory.length > 20) {
        operationHistory = operationHistory.slice(-20);
    }
    
    currentHistoryIndex = operationHistory.length - 1;
    updateUndoRedoButtons();
}

// 删除字段功能
function removeField(path) {
    const input = document.getElementById('jsonInput').value.trim();
    
    if (!input) {
        app.showToast('没有JSON数据', 'warning');
        return;
    }
    
    try {
        // 保存当前状态到历史记录
        saveToHistory(input, `删除前状态`);
        
        const parsed = JSON.parse(input);
        const result = removeFieldFromJSON(parsed, path);
        
        // 更新输入框和结果框
        const newJSONString = JSON.stringify(result, null, 2);
        document.getElementById('jsonInput').value = newJSONString;
        document.getElementById('jsonResult').value = newJSONString;
        
        // 保存删除后的状态
        saveToHistory(newJSONString, `删除字段: ${path}`);
        
        // 重新分析
        analyzeJSON(result);
        
        app.showToast(`已删除字段: ${path}`);
    } catch (error) {
        app.showToast(`删除字段失败: ${error.message}`, 'error');
        console.error('删除字段错误:', error);
    }
}

// 撤销操作
function undoOperation() {
    if (currentHistoryIndex > 0) {
        currentHistoryIndex--;
        const historyItem = operationHistory[currentHistoryIndex];
        
        document.getElementById('jsonInput').value = historyItem.json;
        document.getElementById('jsonResult').value = historyItem.json;
        
        try {
            const parsed = JSON.parse(historyItem.json);
            analyzeJSON(parsed);
        } catch (error) {
            document.getElementById('jsonAnalysis').innerHTML = '';
        }
        
        updateUndoRedoButtons();
        app.showToast(`已撤销: ${operationHistory[currentHistoryIndex + 1]?.operation || '操作'}`);
    }
}

// 重做操作
function redoOperation() {
    if (currentHistoryIndex < operationHistory.length - 1) {
        currentHistoryIndex++;
        const historyItem = operationHistory[currentHistoryIndex];
        
        document.getElementById('jsonInput').value = historyItem.json;
        document.getElementById('jsonResult').value = historyItem.json;
        
        try {
            const parsed = JSON.parse(historyItem.json);
            analyzeJSON(parsed);
        } catch (error) {
            document.getElementById('jsonAnalysis').innerHTML = '';
        }
        
        updateUndoRedoButtons();
        app.showToast(`已重做: ${historyItem.operation}`);
    }
}

// 更新撤销重做按钮状态
function updateUndoRedoButtons() {
    const undoBtn = document.querySelector('.btn-undo');
    const redoBtn = document.querySelector('.btn-redo');
    
    if (undoBtn) {
        undoBtn.disabled = currentHistoryIndex <= 0;
        undoBtn.style.opacity = undoBtn.disabled ? '0.5' : '1';
    }
    
    if (redoBtn) {
        redoBtn.disabled = currentHistoryIndex >= operationHistory.length - 1;
        redoBtn.style.opacity = redoBtn.disabled ? '0.5' : '1';
    }
}

// 从JSON对象中删除指定路径的字段
function removeFieldFromJSON(obj, path) {
    // 深拷贝对象，避免修改原始数据
    const result = JSON.parse(JSON.stringify(obj));
    
    // 解析路径
    const pathParts = parsePath(path);
    
    if (pathParts.length === 0) return result;
    
    // 找到父级对象和要删除的键名
    let current = result;
    const lastKey = pathParts[pathParts.length - 1];
    
    // 遍历到父级对象
    for (let i = 0; i < pathParts.length - 1; i++) {
        const part = pathParts[i];
        
        if (part.type === 'property') {
            current = current[part.key];
        } else if (part.type === 'array') {
            current = current[part.index];
        }
        
        if (current === undefined || current === null) {
            throw new Error(`路径不存在: ${path}`);
        }
    }
    
    // 删除字段
    if (lastKey.type === 'property') {
        if (typeof current === 'object' && current !== null && !Array.isArray(current)) {
            delete current[lastKey.key];
        } else {
            throw new Error(`无法从非对象删除属性: ${path}`);
        }
    } else if (lastKey.type === 'array') {
        if (Array.isArray(current)) {
            current.splice(lastKey.index, 1);
        } else {
            throw new Error(`无法从非数组删除元素: ${path}`);
        }
    }
    
    return result;
}

// 解析路径字符串
function parsePath(path) {
    console.log('解析路径:', path);
    const parts = [];
    
    // 处理空路径
    if (!path || path.trim() === '') {
        return parts;
    }
    
    // 分割路径，但要保持数组索引完整
    const pathSegments = [];
    let current = '';
    let inBracket = false;
    
    for (let i = 0; i < path.length; i++) {
        const char = path[i];
        
        if (char === '[') {
            inBracket = true;
            current += char;
        } else if (char === ']') {
            inBracket = false;
            current += char;
        } else if (char === '.' && !inBracket) {
            if (current) {
                pathSegments.push(current);
                current = '';
            }
        } else {
            current += char;
        }
    }
    
    if (current) {
        pathSegments.push(current);
    }
    
    console.log('路径段:', pathSegments);
    
    pathSegments.forEach(segment => {
        // 处理数组索引，如 "users[0]" 或 "[0]"
        const arrayMatch = segment.match(/^(.*)?\[(\d+)\]$/);
        
        if (arrayMatch) {
            const [, propertyName, indexStr] = arrayMatch;
            
            // 如果有属性名，先添加属性
            if (propertyName && propertyName.trim()) {
                parts.push({ type: 'property', key: propertyName.trim() });
            }
            
            // 添加数组索引
            parts.push({ type: 'array', index: parseInt(indexStr) });
        } else if (segment && segment.trim()) {
            // 普通属性
            parts.push({ type: 'property', key: segment.trim() });
        }
    });
    
    console.log('解析结果:', parts);
    return parts;
}

// 批量删除字段
function removeMultipleFields(paths) {
    const input = document.getElementById('jsonInput').value.trim();
    
    if (!input) {
        app.showToast('没有JSON数据', 'warning');
        return;
    }
    
    try {
        let parsed = JSON.parse(input);
        
        // 按路径深度排序，深的路径先删除，避免路径变化
        const sortedPaths = paths.sort((a, b) => {
            const aDepth = (a.match(/\./g) || []).length + (a.match(/\[/g) || []).length;
            const bDepth = (b.match(/\./g) || []).length + (b.match(/\[/g) || []).length;
            return bDepth - aDepth;
        });
        
        // 依次删除字段
        sortedPaths.forEach(path => {
            try {
                parsed = removeFieldFromJSON(parsed, path);
            } catch (error) {
                console.warn(`删除字段 ${path} 失败:`, error.message);
            }
        });
        
        // 更新界面
        const newJSONString = JSON.stringify(parsed, null, 2);
        document.getElementById('jsonInput').value = newJSONString;
        document.getElementById('jsonResult').value = newJSONString;
        
        // 重新分析
        analyzeJSON(parsed);
        
        app.showToast(`已删除 ${sortedPaths.length} 个字段`);
    } catch (error) {
        app.showToast(`批量删除失败: ${error.message}`, 'error');
    }
}

// 清理空对象和空数组
function clearDeletedFields() {
    const input = document.getElementById('jsonInput').value.trim();
    
    if (!input) {
        app.showToast('没有JSON数据', 'warning');
        return;
    }
    
    try {
        // 保存清理前的状态
        saveToHistory(input, '清理前状态');
        
        const parsed = JSON.parse(input);
        const cleaned = cleanEmptyFields(parsed);
        
        const newJSONString = JSON.stringify(cleaned, null, 2);
        document.getElementById('jsonInput').value = newJSONString;
        document.getElementById('jsonResult').value = newJSONString;
        
        // 保存清理后的状态
        saveToHistory(newJSONString, '清理空对象和空数组');
        
        analyzeJSON(cleaned);
        app.showToast('已清理空对象和空数组');
    } catch (error) {
        app.showToast(`清理失败: ${error.message}`, 'error');
    }
}

// 递归清理空对象和空数组
function cleanEmptyFields(obj) {
    if (Array.isArray(obj)) {
        // 处理数组：递归清理每个元素，然后过滤掉空值
        const cleaned = obj
            .map(item => cleanEmptyFields(item))
            .filter(item => {
                if (item === null || item === undefined) return false;
                if (typeof item === 'object') {
                    if (Array.isArray(item)) return item.length > 0;
                    return Object.keys(item).length > 0;
                }
                return true;
            });
        
        return cleaned;
    } else if (typeof obj === 'object' && obj !== null) {
        // 处理对象：递归清理每个属性，然后删除空值属性
        const cleaned = {};
        
        Object.keys(obj).forEach(key => {
            const cleanedValue = cleanEmptyFields(obj[key]);
            
            // 保留非空值
            if (cleanedValue !== null && cleanedValue !== undefined) {
                if (typeof cleanedValue === 'object') {
                    if (Array.isArray(cleanedValue)) {
                        if (cleanedValue.length > 0) {
                            cleaned[key] = cleanedValue;
                        }
                    } else {
                        if (Object.keys(cleanedValue).length > 0) {
                            cleaned[key] = cleanedValue;
                        }
                    }
                } else {
                    cleaned[key] = cleanedValue;
                }
            }
        });
        
        return cleaned;
    } else {
        // 基础类型直接返回
        return obj;
    }
}

// 获取字段统计信息
function getFieldStats() {
    const input = document.getElementById('jsonInput').value.trim();
    
    if (!input) {
        return { total: 0, objects: 0, arrays: 0, primitives: 0 };
    }
    
    try {
        const parsed = JSON.parse(input);
        return calculateFieldStats(parsed);
    } catch (error) {
        return { total: 0, objects: 0, arrays: 0, primitives: 0 };
    }
}

function calculateFieldStats(obj, stats = { total: 0, objects: 0, arrays: 0, primitives: 0 }) {
    if (Array.isArray(obj)) {
        stats.arrays++;
        stats.total++;
        obj.forEach(item => calculateFieldStats(item, stats));
    } else if (typeof obj === 'object' && obj !== null) {
        stats.objects++;
        stats.total++;
        Object.values(obj).forEach(value => calculateFieldStats(value, stats));
    } else {
        stats.primitives++;
        stats.total++;
    }
    
    return stats;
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
        "salary": 15000.50,
        "projects": [
            {
                "id": 1,
                "name": "项目A",
                "status": "进行中",
                "members": ["张三", "李四"],
                "details": {
                    "budget": 100000,
                    "deadline": "2024-12-31"
                }
            },
            {
                "id": 2,
                "name": "项目B",
                "status": "已完成",
                "members": ["张三", "王五", "赵六"],
                "details": {
                    "budget": 50000,
                    "deadline": "2024-06-30"
                }
            }
        ]
    };
    
    document.getElementById('jsonInput').value = JSON.stringify(sample, null, 2);
    app.showToast('已加载示例 JSON 数据');
}