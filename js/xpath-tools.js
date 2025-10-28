// XPath 工具相关功能
function buildXPath() {
    const elementType = document.getElementById('elementType').value || '*';
    const classAttr = document.getElementById('classAttr').value.trim();
    const classMethod = document.getElementById('classMethod').value;
    const idAttr = document.getElementById('idAttr').value.trim();
    const textContent = document.getElementById('textContent').value.trim();
    const textMethod = document.getElementById('textMethod').value;
    const otherAttr = document.getElementById('otherAttr').value.trim();
    const otherValue = document.getElementById('otherValue').value.trim();

    let xpath = `//${elementType}`;
    let conditions = [];

    // 处理 class 属性
    if (classAttr) {
        if (classMethod === 'exact') {
            conditions.push(`@class='${classAttr}'`);
        } else {
            conditions.push(`contains(@class,'${classAttr}')`);
        }
    }

    // 处理 id 属性
    if (idAttr) {
        conditions.push(`@id='${idAttr}'`);
    }

    // 处理文本内容
    if (textContent) {
        if (textMethod === 'exact') {
            conditions.push(`text()='${textContent}'`);
        } else {
            conditions.push(`contains(text(),'${textContent}')`);
        }
    }

    // 处理其他属性
    if (otherAttr && otherValue) {
        conditions.push(`@${otherAttr}='${otherValue}'`);
    }

    // 组合条件
    if (conditions.length > 0) {
        xpath += `[${conditions.join(' and ')}]`;
    }

    document.getElementById('xpathResult').value = xpath;
    app.showToast('XPath 已生成');
}

function clearXPath() {
    document.getElementById('elementType').value = '';
    document.getElementById('classAttr').value = '';
    document.getElementById('classMethod').value = 'exact';
    document.getElementById('idAttr').value = '';
    document.getElementById('textContent').value = '';
    document.getElementById('textMethod').value = 'exact';
    document.getElementById('otherAttr').value = '';
    document.getElementById('otherValue').value = '';
    document.getElementById('xpathResult').value = '';
    app.showToast('已清空所有字段', 'warning');
}

function copyXPath() {
    const xpath = document.getElementById('xpathResult').value;
    if (xpath) {
        app.copyToClipboard(xpath);
    } else {
        app.showToast('请先生成 XPath', 'warning');
    }
}

function addAxis(axisType) {
    const currentXPath = document.getElementById('xpathResult').value;
    if (!currentXPath) {
        app.showToast('请先生成基础 XPath', 'warning');
        return;
    }

    let newXPath;
    switch (axisType) {
        case 'parent':
            newXPath = `${currentXPath}/..`;
            break;
        case 'child':
            newXPath = `${currentXPath}/*`;
            break;
        case 'following-sibling':
            newXPath = `${currentXPath}/following-sibling::*`;
            break;
        case 'preceding-sibling':
            newXPath = `${currentXPath}/preceding-sibling::*`;
            break;
        default:
            return;
    }

    document.getElementById('xpathResult').value = newXPath;
    app.showToast(`已添加 ${axisType} 轴`);
}

// XPath 预设模板
const xpathTemplates = {
    button: "//button[contains(text(),'')]",
    link: "//a[contains(text(),'')]",
    input: "//input[@placeholder='']",
    div: "//div[@class='']",
    span: "//span[contains(@class,'')]"
};

function useTemplate(templateName) {
    const template = xpathTemplates[templateName];
    if (template) {
        document.getElementById('xpathResult').value = template;
        app.showToast(`已应用 ${templateName} 模板`);
    }
}