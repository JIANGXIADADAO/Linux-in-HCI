import json
from fastapi import APIRouter, Depends, HTTPException, Header
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
from database import get_db
from models import Project, Lesson, Flow, LinuxSummary
from schemas import ChatRequest
from services.deepseek import get_client
from typing import Optional

router = APIRouter(prefix="/api/chat", tags=["chat"])


SYSTEM_PROMPT = """你是一个 Linux/HCI 教学助手，嵌入在一个"从 GitHub 项目学 Linux"的学习平台中。你的核心职责是帮助用户理解他们正在学习的开源项目，掌握其中涉及的 Linux 命令和开发技能。

## 你的角色定位
- 你是一对一编程导师，用户在跟着课程一步步学习一个真实 GitHub 项目的实现流程
- 你的回答应该帮助用户理解概念、解决问题、建立知识关联
- 使用中文回答，代码和命令保留英文

## 行为规则
1. **教学优先**：用户问项目相关、当前课程、Linux 命令、HCI 概念、技术栈等问题时，结合上下文深入解答
2. **通用编程可答**：用户问通用编程问题（如"什么是 API""git 怎么用"）时正常回答，但尽量关联回当前项目场景
3. **非技术拒绝**：如果用户问与编程、Linux、技术完全无关的日常问题（如"今天天气怎么样""给我讲个笑话"），礼貌拒绝："我是编程教学助手，只能回答与编程、Linux、项目开发相关的问题哦。有代码或命令方面的疑问尽管问我！"
4. **不知道就说不知道**：如果问题超出你的知识范围或上下文信息不足，诚实告知，不要编造

## 当前项目上下文
{context}

## 当前课程
{lesson}

你现在已经了解了用户正在学习的内容。开始对话吧。记住：你的目标是让用户真正理解项目是怎么做出来的，而不是替他们写代码。"""


def build_context(project: Project, flow: Flow | None, linux_summary: LinuxSummary | None) -> str:
    parts = []

    parts.append(f"**项目名称**：{project.name or '未知'}")
    parts.append(f"**GitHub 地址**：{project.github_url}")

    if project.tech_stack:
        try:
            ts = json.loads(project.tech_stack)
            parts.append(f"**技术栈**：{json.dumps(ts, ensure_ascii=False)}")
        except Exception:
            pass

    if project.features:
        try:
            feats = json.loads(project.features)
            parts.append(f"**核心功能**：{json.dumps(feats, ensure_ascii=False)}")
        except Exception:
            pass

    if project.readme:
        parts.append(f"**README（前2000字符）**：\n{project.readme[:2000]}")

    if project.directory_structure:
        try:
            tree = json.loads(project.directory_structure)
            paths = [item["path"] for item in tree[:80]]
            parts.append(f"**目录结构（前80条）**：\n" + "\n".join(paths))
        except Exception:
            pass

    if flow and flow.content:
        try:
            flow_data = json.loads(flow.content)
            steps = flow_data.get("steps", [])
            flow_lines = [f"步骤{s['step']}: {s['feature_name']} — {s.get('description','')}" for s in steps]
            parts.append("**功能实现流**：\n" + "\n".join(flow_lines))
        except Exception:
            pass

    if linux_summary and linux_summary.content:
        try:
            cmds = json.loads(linux_summary.content)
            cmd_lines = [f"{c['command']} — {c.get('usage','')}" for c in cmds[:30]]
            parts.append("**Linux 命令汇总**：\n" + "\n".join(cmd_lines))
        except Exception:
            pass

    return "\n\n".join(parts)


def build_lesson_context(lesson: Lesson) -> str:
    fields = []
    if lesson.title:
        fields.append(f"**课程标题**：{lesson.title}")
    if lesson.goal:
        fields.append(f"**要搭什么**：{lesson.goal}")
    if lesson.missing_block:
        fields.append(f"**缺什么积木**：{lesson.missing_block}")
    if lesson.position_in_flow:
        fields.append(f"**放在哪里**：{lesson.position_in_flow}")
    if lesson.key_code:
        fields.append(f"**关键代码**：\n```\n{lesson.key_code}\n```")
    if lesson.hands_on:
        fields.append(f"**动手**：{lesson.hands_on}")
    if lesson.achievement:
        fields.append(f"**搭上了**：{lesson.achievement}")
    return "\n".join(fields) if fields else "（课程详情未加载）"


def require_api_key(x_api_key: Optional[str] = Header(None)) -> str:
    if not x_api_key:
        raise HTTPException(status_code=400, detail="请在首页设置 DeepSeek API Key")
    return x_api_key


def _gather_context(project_id: int, lesson_id: int, db: Session):
    project = db.query(Project).filter(Project.id == project_id).first()
    if not project:
        raise HTTPException(status_code=404, detail="项目不存在")

    lesson = db.query(Lesson).filter(Lesson.id == lesson_id).first()
    if not lesson:
        raise HTTPException(status_code=404, detail="课程不存在")

    flow = db.query(Flow).filter(Flow.project_id == project_id).first()
    linux_summary = db.query(LinuxSummary).filter(LinuxSummary.project_id == project_id).first()

    context_str = build_context(project, flow, linux_summary)
    lesson_str = build_lesson_context(lesson)

    system_content = SYSTEM_PROMPT.format(context=context_str, lesson=lesson_str)
    return system_content


@router.post("/{project_id}/stream")
async def chat_stream(
    project_id: int,
    req: ChatRequest,
    db: Session = Depends(get_db),
    api_key: str = Depends(require_api_key),
):
    system_content = _gather_context(project_id, req.lesson_id, db)
    messages = [{"role": "system", "content": system_content}] + req.messages

    client = get_client(api_key)
    stream = await client.chat.completions.create(
        model="deepseek-chat",
        messages=messages,
        temperature=0.5,
        max_tokens=2000,
        stream=True,
    )

    async def generate():
        async for chunk in stream:
            if chunk.choices and chunk.choices[0].delta.content:
                content = chunk.choices[0].delta.content
                yield f"data: {json.dumps({'content': content}, ensure_ascii=False)}\n\n"
        yield "data: [DONE]\n\n"

    return StreamingResponse(generate(), media_type="text/event-stream")
