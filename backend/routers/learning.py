from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
from models import Project, Lesson, LearningProgress
from schemas import ProgressInfo, ProjectProgress

router = APIRouter(prefix="/api/learning", tags=["learning"])


@router.post("/progress")
def save_progress(progress: ProgressInfo, db: Session = Depends(get_db)):
    """F006: 保存学习进度"""
    existing = (
        db.query(LearningProgress)
        .filter(
            LearningProgress.project_id == progress.project_id,
            LearningProgress.lesson_id == progress.lesson_id,
        )
        .first()
    )
    if existing:
        existing.completed = progress.completed
    else:
        new = LearningProgress(
            project_id=progress.project_id,
            lesson_id=progress.lesson_id,
            completed=progress.completed,
            total_lessons=db.query(Lesson)
            .filter(Lesson.project_id == progress.project_id)
            .count(),
        )
        db.add(new)
    db.commit()
    return {"ok": True}


@router.get("/progress/{project_id}")
def get_progress(project_id: int, db: Session = Depends(get_db)):
    """获取项目学习进度"""
    total = db.query(Lesson).filter(Lesson.project_id == project_id).count()
    records = (
        db.query(LearningProgress)
        .filter(LearningProgress.project_id == project_id)
        .all()
    )
    completed = sum(1 for r in records if r.completed)
    return {
        "project_id": project_id,
        "total_lessons": total,
        "completed_lessons": completed,
        "progress_pct": round(completed / total * 100, 1) if total > 0 else 0,
    }


@router.get("/dashboard")
def get_dashboard(db: Session = Depends(get_db)):
    """F006: 首页——继续学习 + 我的项目"""
    projects = db.query(Project).order_by(Project.created_at.desc()).all()
    result = []
    for p in projects:
        total = db.query(Lesson).filter(Lesson.project_id == p.id).count()
        completed = (
            db.query(LearningProgress)
            .filter(LearningProgress.project_id == p.id, LearningProgress.completed == 1)
            .count()
        )
        next_lesson = None
        if completed < total:
            next_lesson = (
                db.query(Lesson)
                .filter(Lesson.project_id == p.id)
                .order_by(Lesson.flow_step)
                .offset(completed)
                .first()
            )
        result.append({
            "project_id": p.id,
            "project_name": p.name,
            "github_url": p.github_url,
            "total_lessons": total,
            "completed_lessons": completed,
            "progress_pct": round(completed / total * 100, 1) if total > 0 else 0,
            "next_lesson_id": next_lesson.id if next_lesson else None,
        })
    return result


@router.post("/reset/{project_id}")
def reset_progress(project_id: int, db: Session = Depends(get_db)):
    """F006: 重置学习进度——允许完整重学"""
    db.query(LearningProgress).filter(LearningProgress.project_id == project_id).delete()
    db.commit()
    return {"ok": True}
