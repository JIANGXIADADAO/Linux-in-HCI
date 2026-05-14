from fastapi import APIRouter, Depends, HTTPException, Header
from sqlalchemy.orm import Session
from database import get_db
from models import Project, Flow, Lesson, LinuxSummary
from schemas import FlowInfo, LessonInfo, LinuxSummaryInfo
from services.deepseek import (
    get_client,
    analyze_project,
    generate_flow,
    generate_lesson,
    generate_linux_summary,
)
import json
from typing import Optional

router = APIRouter(prefix="/api/lessons", tags=["lessons"])


def require_api_key(x_api_key: Optional[str] = Header(None)) -> str:
    if not x_api_key:
        raise HTTPException(status_code=400, detail="请在首页设置 DeepSeek API Key")
    return x_api_key


@router.post("/analyze/{project_id}")
async def analyze_project_endpoint(project_id: int, db: Session = Depends(get_db), api_key: str = Depends(require_api_key)):
    """F002: AI 分析项目——技术栈+核心功能"""
    project = db.query(Project).filter(Project.id == project_id).first()
    if not project:
        raise HTTPException(status_code=404, detail="项目不存在")

    tree = json.loads(project.directory_structure) if project.directory_structure else []
    client = get_client(api_key)
    result = await analyze_project(client, project.readme or "", tree)

    project.tech_stack = json.dumps(result.get("tech_stack", {}), ensure_ascii=False)
    project.features = json.dumps(result.get("core_features", []), ensure_ascii=False)
    project.name = result.get("project_name", project.name)
    db.commit()

    return {
        "tech_stack": result.get("tech_stack", {}),
        "core_features": result.get("core_features", []),
        "project_name": result.get("project_name", ""),
    }


@router.post("/flow/{project_id}", response_model=FlowInfo)
async def generate_flow_endpoint(project_id: int, db: Session = Depends(get_db), api_key: str = Depends(require_api_key)):
    """F003: 生成功能实现流"""
    project = db.query(Project).filter(Project.id == project_id).first()
    if not project:
        raise HTTPException(status_code=404, detail="项目不存在")
    if not project.features:
        raise HTTPException(status_code=400, detail="请先执行 AI 分析")

    client = get_client(api_key)
    project_info = {
        "name": project.name,
        "tech_stack": json.loads(project.tech_stack) if project.tech_stack else {},
        "features": json.loads(project.features) if project.features else [],
    }
    result = await generate_flow(client, project_info)

    # delete old flow if exists
    db.query(Flow).filter(Flow.project_id == project_id).delete()
    flow = Flow(project_id=project_id, content=json.dumps(result, ensure_ascii=False))
    db.add(flow)
    db.commit()
    db.refresh(flow)
    return flow


@router.get("/flow/{project_id}", response_model=FlowInfo | None)
def get_flow(project_id: int, db: Session = Depends(get_db)):
    flow = db.query(Flow).filter(Flow.project_id == project_id).first()
    return flow


@router.post("/generate/{project_id}")
async def generate_lessons(project_id: int, db: Session = Depends(get_db), api_key: str = Depends(require_api_key)):
    """F004: 为每个 flow step 生成微课程"""
    flow = db.query(Flow).filter(Flow.project_id == project_id).first()
    if not flow:
        raise HTTPException(status_code=400, detail="请先生成功能实现流")

    project = db.query(Project).filter(Project.id == project_id).first()
    project_context = {
        "name": project.name,
        "tech_stack": json.loads(project.tech_stack) if project.tech_stack else {},
        "features": json.loads(project.features) if project.features else [],
    }
    flow_data = json.loads(flow.content)
    steps = flow_data.get("steps", [])

    client = get_client(api_key)

    # delete old lessons
    db.query(Lesson).filter(Lesson.project_id == project_id).delete()

    lessons = []
    for step in steps:
        lesson_data = await generate_lesson(client, step, project_context)
        lesson = Lesson(
            project_id=project_id,
            flow_step=step["step"],
            title=lesson_data.get("title", step["feature_name"]),
            goal=lesson_data.get("goal", ""),
            missing_block=lesson_data.get("missing_block", ""),
            position_in_flow=lesson_data.get("position_in_flow", ""),
            key_code=lesson_data.get("key_code", ""),
            hands_on=lesson_data.get("hands_on", ""),
            achievement=lesson_data.get("achievement", ""),
        )
        db.add(lesson)
        lessons.append(lesson)

    db.commit()
    return {"count": len(lessons), "lessons": [
        {"id": l.id, "title": l.title, "flow_step": l.flow_step} for l in lessons
    ]}


@router.get("/list/{project_id}")
def list_lessons(project_id: int, db: Session = Depends(get_db)):
    """获取项目的所有课程"""
    lessons = db.query(Lesson).filter(Lesson.project_id == project_id).order_by(Lesson.flow_step).all()
    return lessons


@router.get("/detail/{lesson_id}", response_model=LessonInfo)
def get_lesson_detail(lesson_id: int, db: Session = Depends(get_db)):
    """获取单节课程详情"""
    lesson = db.query(Lesson).filter(Lesson.id == lesson_id).first()
    if not lesson:
        raise HTTPException(status_code=404, detail="课程不存在")
    return lesson


@router.post("/linux-summary/{project_id}")
async def generate_linux_summary_endpoint(project_id: int, db: Session = Depends(get_db), api_key: str = Depends(require_api_key)):
    """F005: 生成 Linux 命令汇总（项目场景化解释）"""
    project = db.query(Project).filter(Project.id == project_id).first()
    if not project:
        raise HTTPException(status_code=404, detail="项目不存在")

    lessons = db.query(Lesson).filter(Lesson.project_id == project_id).all()
    flow = db.query(Flow).filter(Flow.project_id == project_id).first()

    project_context = {
        "name": project.name,
        "tech_stack": json.loads(project.tech_stack) if project.tech_stack else {},
        "features": json.loads(project.features) if project.features else [],
        "flow": json.loads(flow.content) if flow else {},
        "lessons": [
            {"title": l.title, "goal": l.goal, "key_code": l.key_code, "hands_on": l.hands_on}
            for l in lessons
        ],
    }

    client = get_client(api_key)
    commands = await generate_linux_summary(client, project_context)

    db.query(LinuxSummary).filter(LinuxSummary.project_id == project_id).delete()
    summary = LinuxSummary(project_id=project_id, content=json.dumps(commands, ensure_ascii=False))
    db.add(summary)
    db.commit()
    return commands


@router.get("/linux-summary/{project_id}", response_model=LinuxSummaryInfo | None)
def get_linux_summary(project_id: int, db: Session = Depends(get_db)):
    summary = db.query(LinuxSummary).filter(LinuxSummary.project_id == project_id).first()
    return summary
