"""Run the backup editor non-interactively with a bounded runtime."""
import os
import signal
import subprocess
import sys

HANDOFF = """
你正在接手同一期的采编。先检查工作目录与现有稿件，复用已完成且可核验的内容，
补齐缺失产物。保持指定日期与目标版本，避免重复添加更新日志。
使用实时网页搜索核验来源。原任务中的工具名称以本机可用能力为准，
可自行完成本档 6 篇深度文章 + 8 条精选 AI 简讯并落盘至 slot-batch.json（或按分批文件以 --save-batch 落盘至 slot-batch.json），按指定命令以 --merge --base-ids 合并进当日期刊且不覆盖当日更早档期，缺少生图能力时使用指定的本地封面脚本。
仅完成采编与校验，构建、发布、Git 同步和通知均由外层脚本负责。
"""


def main():
    prompt = sys.stdin.read() + "\n" + HANDOFF
    command = [
        "codex", "exec", "--ignore-user-config", "--ephemeral",
        "--sandbox", "workspace-write", "-c", 'approval_policy="never"',
        "-c", 'web_search="live"', "-",
    ]
    process = subprocess.Popen(
        command, stdin=subprocess.PIPE, text=True, start_new_session=True
    )
    try:
        process.communicate(prompt, timeout=40 * 60)
    except subprocess.TimeoutExpired:
        print("Codex 备用采编超过 40 分钟，结束该进程组", file=sys.stderr)
        os.killpg(process.pid, signal.SIGKILL)
        process.wait()
        return 124
    return process.returncode


if __name__ == "__main__":
    sys.exit(main())
