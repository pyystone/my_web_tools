// JWT 工具相关功能
function parseJWT() {
    const input = document.getElementById('jwtInput').value.trim();
    const headerResult = document.getElementById('jwtHeader');
    const payloadResult = document.getElementById('jwtPayload');
    const verifyResult = document.getElementById('jwtVerifyResult');
    
    if (!input) {
        app.showToast('请输入 JWT Token', 'warning');
        return;
    }
    
    // 验证 JWT 格式
    const parts = input.split('.');
    if (parts.length !== 3) {
        app.showToast('无效的 JWT 格式，应包含 3 个部分', 'error');
        return;
    }
    
    try {
        // 解析 Header
        const header = JSON.parse(base64UrlDecode(parts[0]));
        headerResult.value = JSON.stringify(header, null, 2);
        
        // 解析 Payload
        const payload = JSON.parse(base64UrlDecode(parts[1]));
        payloadResult.value = JSON.stringify(payload, null, 2);
        
        // 显示 JWT 信息
        displayJWTInfo(header, payload);
        
        // 清空之前的验证结果
        verifyResult.innerHTML = '';
        
        app.showToast('JWT 解析完成');
    } catch (error) {
        app.showToast(`JWT 解析失败: ${error.message}`, 'error');
        headerResult.value = `解析错误: ${error.message}`;
        payloadResult.value = `解析错误: ${error.message}`;
    }
}

function verifyJWT() {
    const input = document.getElementById('jwtInput').value.trim();
    const secret = document.getElementById('jwtSecret').value.trim();
    const verifyResult = document.getElementById('jwtVerifyResult');
    
    if (!input) {
        app.showToast('请输入 JWT Token', 'warning');
        return;
    }
    
    if (!secret) {
        app.showToast('请输入验证密钥', 'warning');
        return;
    }
    
    const parts = input.split('.');
    if (parts.length !== 3) {
        verifyResult.innerHTML = `
            <div class="verify-result error">
                <i class="fas fa-times-circle"></i>
                JWT 格式无效
            </div>
        `;
        return;
    }
    
    try {
        // 解析 header 获取算法
        const header = JSON.parse(base64UrlDecode(parts[0]));
        const algorithm = header.alg;
        
        // 这里应该使用实际的 JWT 验证库
        // 由于浏览器环境限制，这里只是模拟验证过程
        verifyResult.innerHTML = `
            <div class="verify-result warning">
                <i class="fas fa-exclamation-triangle"></i>
                注意：浏览器环境下无法进行真实的 JWT 签名验证
                <br>算法: ${algorithm}
                <br>需要在服务端进行真实验证
            </div>
        `;
        
        app.showToast('签名验证需要服务端支持', 'warning');
    } catch (error) {
        verifyResult.innerHTML = `
            <div class="verify-result error">
                <i class="fas fa-times-circle"></i>
                验证失败: ${error.message}
            </div>
        `;
    }
}

function base64UrlDecode(str) {
    // 将 base64url 转换为标准 base64
    str = str.replace(/-/g, '+').replace(/_/g, '/');
    
    // 添加填充
    while (str.length % 4) {
        str += '=';
    }
    
    // 解码
    return decodeURIComponent(escape(atob(str)));
}

function base64UrlEncode(str) {
    return btoa(unescape(encodeURIComponent(str)))
        .replace(/\+/g, '-')
        .replace(/\//g, '_')
        .replace(/=/g, '');
}

function displayJWTInfo(header, payload) {
    // 在验证结果区域显示 JWT 的详细信息
    const verifyResult = document.getElementById('jwtVerifyResult');
    
    let info = '<div class="jwt-info">';
    info += '<h4>JWT 信息概览</h4>';
    
    // Header 信息
    info += '<div class="info-section">';
    info += '<h5><i class="fas fa-file-code"></i> Header 信息</h5>';
    info += `<p><strong>算法:</strong> ${header.alg || 'unknown'}</p>`;
    info += `<p><strong>类型:</strong> ${header.typ || 'unknown'}</p>`;
    if (header.kid) info += `<p><strong>密钥ID:</strong> ${header.kid}</p>`;
    info += '</div>';
    
    // Payload 信息
    info += '<div class="info-section">';
    info += '<h5><i class="fas fa-user"></i> Payload 信息</h5>';
    
    // 标准声明
    if (payload.iss) info += `<p><strong>签发者 (iss):</strong> ${payload.iss}</p>`;
    if (payload.sub) info += `<p><strong>主题 (sub):</strong> ${payload.sub}</p>`;
    if (payload.aud) info += `<p><strong>受众 (aud):</strong> ${Array.isArray(payload.aud) ? payload.aud.join(', ') : payload.aud}</p>`;
    
    // 时间相关声明
    if (payload.exp) {
        const expDate = new Date(payload.exp * 1000);
        const isExpired = expDate < new Date();
        info += `<p><strong>过期时间 (exp):</strong> ${expDate.toLocaleString()} ${isExpired ? '<span style="color: red;">(已过期)</span>' : '<span style="color: green;">(有效)</span>'}</p>`;
    }
    
    if (payload.nbf) {
        const nbfDate = new Date(payload.nbf * 1000);
        info += `<p><strong>生效时间 (nbf):</strong> ${nbfDate.toLocaleString()}</p>`;
    }
    
    if (payload.iat) {
        const iatDate = new Date(payload.iat * 1000);
        info += `<p><strong>签发时间 (iat):</strong> ${iatDate.toLocaleString()}</p>`;
    }
    
    if (payload.jti) info += `<p><strong>JWT ID (jti):</strong> ${payload.jti}</p>`;
    
    // 自定义声明
    const standardClaims = ['iss', 'sub', 'aud', 'exp', 'nbf', 'iat', 'jti'];
    const customClaims = Object.keys(payload).filter(key => !standardClaims.includes(key));
    
    if (customClaims.length > 0) {
        info += '<h5><i class="fas fa-cogs"></i> 自定义声明</h5>';
        customClaims.forEach(claim => {
            const value = typeof payload[claim] === 'object' ? 
                JSON.stringify(payload[claim]) : 
                payload[claim];
            info += `<p><strong>${claim}:</strong> ${value}</p>`;
        });
    }
    
    info += '</div>';
    info += '</div>';
    
    verifyResult.innerHTML = info;
}

// 生成 JWT Token (仅用于演示，实际应在服务端进行)
function generateSampleJWT() {
    const header = {
        "alg": "HS256",
        "typ": "JWT"
    };
    
    const payload = {
        "sub": "1234567890",
        "name": "张三",
        "iat": Math.floor(Date.now() / 1000),
        "exp": Math.floor(Date.now() / 1000) + (60 * 60), // 1小时后过期
        "role": "admin",
        "email": "zhangsan@example.com"
    };
    
    const headerEncoded = base64UrlEncode(JSON.stringify(header));
    const payloadEncoded = base64UrlEncode(JSON.stringify(payload));
    
    // 注意：这里没有真实的签名，只是演示格式
    const signature = "signature_placeholder";
    
    const jwt = `${headerEncoded}.${payloadEncoded}.${signature}`;
    
    document.getElementById('jwtInput').value = jwt;
    app.showToast('已生成示例 JWT（仅用于格式演示）', 'warning');
}

// JWT 时间戳转换
function convertJWTTimestamp(timestamp) {
    return new Date(timestamp * 1000).toLocaleString();
}

// JWT 验证规则检查
function checkJWTRules(payload) {
    const now = Math.floor(Date.now() / 1000);
    const issues = [];
    
    // 检查过期时间
    if (payload.exp && payload.exp < now) {
        issues.push('Token 已过期');
    }
    
    // 检查生效时间
    if (payload.nbf && payload.nbf > now) {
        issues.push('Token 尚未生效');
    }
    
    // 检查签发时间是否在未来
    if (payload.iat && payload.iat > now + 60) { // 允许1分钟时钟偏差
        issues.push('签发时间在未来，可能存在时钟偏差');
    }
    
    return issues;
}

// 复制 JWT 部分
function copyJWTHeader() {
    const header = document.getElementById('jwtHeader').value;
    if (header) {
        app.copyToClipboard(header);
    }
}

function copyJWTPayload() {
    const payload = document.getElementById('jwtPayload').value;
    if (payload) {
        app.copyToClipboard(payload);
    }
}

// 添加 JWT 信息的 CSS 样式
const jwtStyles = `
<style>
.jwt-info {
    font-family: Arial, sans-serif;
    line-height: 1.6;
}

.jwt-info h4 {
    color: #2c3e50;
    border-bottom: 2px solid #3498db;
    padding-bottom: 8px;
    margin-bottom: 15px;
}

.info-section {
    margin-bottom: 20px;
    padding: 15px;
    background: #f8f9fa;
    border-left: 4px solid #3498db;
    border-radius: 4px;
}

.info-section h5 {
    color: #34495e;
    margin-bottom: 10px;
    display: flex;
    align-items: center;
    gap: 8px;
}

.info-section p {
    margin: 5px 0;
    color: #555;
}

.info-section strong {
    color: #2c3e50;
}
</style>
`;

// 将样式添加到文档头部
if (!document.querySelector('#jwt-styles')) {
    const styleElement = document.createElement('style');
    styleElement.id = 'jwt-styles';
    styleElement.textContent = jwtStyles.replace(/<\/?style>/g, '');
    document.head.appendChild(styleElement);
}