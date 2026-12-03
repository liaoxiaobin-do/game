"""
PyCharm 一键启动脚本（适配 PyCharm Community Edition）

作用：
  1. 检查 Node.js 是否可用
  2. 启动 Node.js 后端 server.js
  3. 等端口就绪后自动打开浏览器
  4. 关闭窗口 / Ctrl+C 时结束后端进程

使用方法：
  在 PyCharm 中打开本文件，点击右上角绿色运行按钮（或 Shift+F10）即可。
"""

import os
import socket
import subprocess
import sys
import time
import webbrowser

PROJECT_DIR = os.path.dirname(os.path.abspath(__file__))
PORT = 3000
ENTRY = "server.js"
HOST_PAGE = f"http://localhost:{PORT}/"
# 设置为 1 时只启动服务、不自动打开浏览器（便于自动化测试）
NO_BROWSER = os.environ.get("NO_BROWSER") == "1"


def open_browser():
    if NO_BROWSER:
        return
    webbrowser.open(HOST_PAGE)


def port_in_use(port: int, host: str = "127.0.0.1") -> bool:
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
        s.settimeout(1)
        return s.connect_ex((host, port)) == 0


def wait_ready(port: int, timeout: float = 30.0) -> bool:
    start = time.time()
    while time.time() - start < timeout:
        if port_in_use(port):
            return True
        time.sleep(0.5)
    return False


def main() -> int:
    print("=" * 60)
    print("  游戏社区平台 启动脚本")
    print(f"  项目目录: {PROJECT_DIR}")
    print("=" * 60)

    if not os.path.exists(os.path.join(PROJECT_DIR, ENTRY)):
        print(f"[错误] 找不到入口文件 {ENTRY}")
        return 1

    # 1. 检查 node
    try:
        node_version = subprocess.check_output(
            ["node", "-v"], cwd=PROJECT_DIR, stderr=subprocess.STDOUT, text=True
        ).strip()
        print(f"[1/3] Node.js 版本: {node_version}")
    except Exception as e:
        print("[错误] 未检测到可用的 Node.js，请先安装 Node.js 并加入 PATH。")
        print(f"      详情: {e}")
        return 1

    # 2. 端口占用检查
    if port_in_use(PORT):
        print(f"[提示] 端口 {PORT} 已被占用，可能后端已在运行。")
        print(f"       直接打开: {HOST_PAGE}")
        open_browser()
        return 0

    # 3. 依赖检查
    if not os.path.isdir(os.path.join(PROJECT_DIR, "node_modules")):
        print("[2/3] 未发现 node_modules，正在安装依赖...")
        subprocess.check_call(["npm", "install"], cwd=PROJECT_DIR, shell=True)
    else:
        print("[2/3] 依赖目录 node_modules 已存在，跳过安装。")

    # 4. 启动后端
    print(f"[3/3] 正在启动后端: node {ENTRY}")
    env = os.environ.copy()
    env["PYTHONUNBUFFERED"] = "1"
    proc = subprocess.Popen(
        ["node", ENTRY],
        cwd=PROJECT_DIR,
        env=env,
        stdout=subprocess.PIPE,
        stderr=subprocess.STDOUT,
        text=True,
        encoding="utf-8",
        errors="replace",
    )

    try:
        ready = wait_ready(PORT)
        if ready:
            print(f"\n✅ 后端已启动: {HOST_PAGE}")
            print("   测试账号（密码均为 admin123）：")
            print("   - 开发者: 13800138003")
            print("   - 超级管理员: 13800138005（用户管理）/ 13800138007（内容管理）")
            print("   按 Ctrl+C 或关闭窗口即可停止服务。\n")
            open_browser()
        else:
            print("\n[警告] 30 秒内未检测到端口监听，请查看下面的后端输出。\n")

        # 持续输出后端日志
        for line in proc.stdout:
            print(line.rstrip())
    except KeyboardInterrupt:
        print("\n正在停止后端...")
    finally:
        if proc.poll() is None:
            proc.terminate()
            try:
                proc.wait(timeout=5)
            except subprocess.TimeoutExpired:
                proc.kill()
        print("后端已停止。")

    return proc.returncode or 0


if __name__ == "__main__":
    sys.exit(main())
