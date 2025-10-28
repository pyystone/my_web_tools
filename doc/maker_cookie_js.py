import pickle
from datetime import datetime, timedelta

def read_cookie_pkl_and_gen_js(pkl_file_path, output_js_path=None):
    """
    读取包含Cookie键值对的pkl文件，生成浏览器控制台代码
    假设pkl文件中是简单的键值对字典（key: cookie名称, value: cookie值）
    """
    try:
        # 读取pkl文件
        with open(pkl_file_path, 'rb') as f:
            cookie_dict = pickle.load(f)
    except Exception as e:
        print(f"读取pkl文件失败: {e}")
        return

    # 验证数据格式（必须是字典）
    if not isinstance(cookie_dict, dict):
        print("pkl文件内容必须是字典（key: Cookie名称, value: Cookie值）")
        return

    # 生成JavaScript代码
    js_lines = ["// Cookie设置代码（从pkl文件生成）", "// 在目标网站的控制台执行以下代码"]
    js_lines.append("")

    # 统一设置过期时间（默认7天，可修改）
    expire_time = datetime.now() + timedelta(days=30)
    expire_utc = expire_time.strftime('%a, %d %b %Y %H:%M:%S GMT')

    for name, value in cookie_dict.items():
        # 转义特殊字符（单引号、空格等）
        escaped_name = name.replace("'", "\\'")
        escaped_value = str(value).replace("'", "\\'")  # 确保值为字符串
        
        # 构建Cookie设置语句（path=/，默认当前域名，非secure）
        js_line = f"document.cookie = '{escaped_name}={escaped_value}; expires={expire_utc}; path=/';"
        js_lines.append(js_line)

    # 组合代码
    js_code = '\n'.join(js_lines)

    # 输出结果
    if output_js_path:
        try:
            with open(output_js_path, 'w', encoding='utf-8') as f:
                f.write(js_code)
            print(f"生成成功，JS文件保存至：{output_js_path}")
        except Exception as e:
            print(f"保存文件失败: {e}")
    else:
        print("生成的浏览器控制台代码：\n")
        print(js_code)

# 使用示例
if __name__ == "__main__":
    pkl_path = "gym_cookies_18072066872.pkl"  # 替换为你的pkl文件路径
    # 可选：指定输出JS文件路径，如 "set_cookies.js"
    read_cookie_pkl_and_gen_js(pkl_path, output_js_path="set_cookies.js")