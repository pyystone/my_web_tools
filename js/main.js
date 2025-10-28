// 主要功能脚本
class WebToolsApp {
    constructor() {
        this.currentTool = null;
        this.cookieData = [];
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.initializeSearch();
        this.expandDefaultCategory();
    }

    setupEventListeners() {
        // 搜索功能
        document.getElementById('searchInput').addEventListener('input', (e) => {
            this.filterTools(e.target.value);
        });

        // 分类展开/收起
        document.querySelectorAll('.category-header').forEach(header => {
            header.addEventListener('click', () => {
                this.toggleCategory(header);
            });
        });

        // 工具切换
        document.querySelectorAll('.menu-item').forEach(item => {
            item.addEventListener('click', () => {
                this.switchTool(item.dataset.tool);
                this.setActiveMenuItem(item);
            });
        });
    }

    initializeSearch() {
        // 初始化所有工具为可见状态
        document.querySelectorAll('.menu-item, .menu-category').forEach(item => {
            item.classList.remove('hidden');
        });
    }

    expandDefaultCategory() {
        // 默认展开第一个分类
        const firstCategory = document.querySelector('.category-header');
        if (firstCategory) {
            this.toggleCategory(firstCategory, true);
        }
    }

    toggleCategory(header, forceExpand = false) {
        const category = header.parentElement;
        const submenu = category.querySelector('.submenu');
        const arrow = header.querySelector('.arrow');
        
        const isExpanded = header.classList.contains('expanded');
        
        if (!isExpanded || forceExpand) {
            header.classList.add('expanded');
            submenu.classList.add('expanded');
        } else {
            header.classList.remove('expanded');
            submenu.classList.remove('expanded');
        }
    }

    filterTools(searchTerm) {
        const term = searchTerm.toLowerCase();
        const categories = document.querySelectorAll('.menu-category');
        
        categories.forEach(category => {
            const categoryName = category.querySelector('.category-header span').textContent.toLowerCase();
            const items = category.querySelectorAll('.menu-item');
            let hasVisibleItems = false;

            items.forEach(item => {
                const itemName = item.textContent.toLowerCase();
                if (itemName.includes(term) || categoryName.includes(term)) {
                    item.classList.remove('hidden');
                    hasVisibleItems = true;
                } else {
                    item.classList.add('hidden');
                }
            });

            // 如果分类名匹配或有可见项目，显示分类
            if (categoryName.includes(term) || hasVisibleItems) {
                category.classList.remove('hidden');
                if (term && hasVisibleItems) {
                    this.toggleCategory(category.querySelector('.category-header'), true);
                }
            } else {
                category.classList.add('hidden');
            }
        });
    }

    setActiveMenuItem(activeItem) {
        // 移除所有活动状态
        document.querySelectorAll('.menu-item').forEach(item => {
            item.classList.remove('active');
        });
        
        // 设置当前项为活动状态
        activeItem.classList.add('active');
    }

    switchTool(toolName) {
        this.currentTool = toolName;
        this.updateContentHeader(toolName);
        this.loadToolContent(toolName);
    }

    updateContentHeader(toolName) {
        const headers = {
            'xpath-builder': {
                title: 'XPath 编写工具',
                description: '快速构建和测试 XPath 表达式'
            },
            'cookie-manager': {
                title: 'Cookie 替换工具',
                description: '管理和生成 Cookie 设置代码'
            },
            'time-tools': {
                title: '时间相关工具',
                description: '时间戳转换和日期处理'
            },
            'encoding-tools': {
                title: '编码转换工具',
                description: 'URL、Base64、Unicode 等编码转换'
            },
            'json-formatter': {
                title: 'JSON 格式化工具',
                description: 'JSON 格式化、验证和分析'
            },
            'jwt-tools': {
                title: 'JWT 解析工具',
                description: 'JWT Token 解析和验证'
            }
        };

        const header = headers[toolName];
        if (header) {
            document.getElementById('toolTitle').textContent = header.title;
            document.getElementById('toolDescription').textContent = header.description;
        }
    }

    loadToolContent(toolName) {
        const contentDiv = document.getElementById('toolContent');
        const template = document.getElementById(`${toolName}-template`);
        
        if (template) {
            contentDiv.innerHTML = template.innerHTML;
            this.initializeToolSpecificFeatures(toolName);
        }
    }

    initializeToolSpecificFeatures(toolName) {
        switch (toolName) {
            case 'time-tools':
                updateCurrentTimestamp();
                break;
            case 'cookie-manager':
                this.initializeCookieManager();
                break;
            case 'json-formatter':
                this.initializeJSONFormatter();
                break;
        }
    }

    initializeJSONFormatter() {
        // 重置历史记录
        if (typeof operationHistory !== 'undefined') {
            operationHistory = [];
            currentHistoryIndex = -1;
            updateUndoRedoButtons();
        }

        // 添加键盘快捷键支持
        document.addEventListener('keydown', (e) => {
            // 检查是否在JSON工具页面
            if (this.currentTool === 'json-formatter') {
                if ((e.ctrlKey || e.metaKey) && e.key === 'z' && !e.shiftKey) {
                    e.preventDefault();
                    if (typeof undoOperation !== 'undefined') {
                        undoOperation();
                    }
                } else if ((e.ctrlKey || e.metaKey) && (e.key === 'y' || (e.key === 'z' && e.shiftKey))) {
                    e.preventDefault();
                    if (typeof redoOperation !== 'undefined') {
                        redoOperation();
                    }
                }
            }
        });
    }

    initializeCookieManager() {
        // 初始化 cookie 管理器的特定功能
        this.cookieData = [];
        this.updateCookieList();
    }

    // 工具提示功能
    showToast(message, type = 'success') {
        // 移除现有的提示
        const existingToast = document.querySelector('.toast');
        if (existingToast) {
            existingToast.remove();
        }

        // 创建新提示
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.textContent = message;
        
        document.body.appendChild(toast);
        
        // 3秒后自动移除
        setTimeout(() => {
            toast.remove();
        }, 3000);
    }

    // 复制到剪贴板
    async copyToClipboard(text) {
        try {
            await navigator.clipboard.writeText(text);
            this.showToast('已复制到剪贴板');
        } catch (err) {
            // 降级方案
            const textArea = document.createElement('textarea');
            textArea.value = text;
            document.body.appendChild(textArea);
            textArea.select();
            document.execCommand('copy');
            document.body.removeChild(textArea);
            this.showToast('已复制到剪贴板');
        }
    }

    // 简单的语法高亮（基础版）
    highlightSyntax(code, language) {
        if (!code) return code;
        
        switch (language) {
            case 'javascript':
            case 'js':
                return this.highlightJavaScript(code);
            case 'json':
                return this.highlightJSON(code);
            case 'python':
                return this.highlightPython(code);
            default:
                return code;
        }
    }

    highlightJavaScript(code) {
        // 简单的JavaScript语法高亮
        const keywords = ['const', 'let', 'var', 'function', 'return', 'if', 'else', 'for', 'while', 'new', 'class'];
        let highlighted = code;
        
        // 这里可以添加更复杂的正则表达式来高亮关键词
        // 由于textarea不支持HTML，这里主要是为了演示结构
        return highlighted;
    }

    highlightJSON(code) {
        // JSON格式化时已经有了基本的结构
        return code;
    }

    highlightPython(code) {
        // Python语法高亮的基础实现
        return code;
    }
}

// 初始化应用
const app = new WebToolsApp();

// 全局工具函数
function copyText(elementId) {
    const element = document.getElementById(elementId);
    if (element) {
        app.copyToClipboard(element.value);
    }
}

// 字体大小控制
function changeFontSize(elementId, delta) {
    const element = document.getElementById(elementId);
    if (!element) return;
    
    const currentSize = parseInt(window.getComputedStyle(element).fontSize);
    const newSize = Math.max(10, Math.min(20, currentSize + delta));
    
    element.style.fontSize = newSize + 'px';
    
    // 保存字体大小设置到localStorage
    localStorage.setItem(`fontSize_${elementId}`, newSize);
}

// 恢复保存的字体大小
function restoreFontSize(elementId) {
    const savedSize = localStorage.getItem(`fontSize_${elementId}`);
    if (savedSize) {
        const element = document.getElementById(elementId);
        if (element) {
            element.style.fontSize = savedSize + 'px';
        }
    }
}