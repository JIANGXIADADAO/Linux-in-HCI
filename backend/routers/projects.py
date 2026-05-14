from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
from models import Project
from schemas import ProjectInput, ProjectInfo
from services.github import fetch_readme, fetch_tree, parse_github_url
import json

router = APIRouter(prefix="/api/projects", tags=["projects"])


@router.post("/", response_model=ProjectInfo)
async def create_project(input: ProjectInput, db: Session = Depends(get_db)):
    """F001: 接收 GitHub 链接，拉取 README 和目录结构"""
    owner, repo = parse_github_url(input.github_url)
    readme = await fetch_readme(owner, repo)
    tree = await fetch_tree(owner, repo)
    if tree is None:
        raise HTTPException(status_code=400, detail="无法获取仓库目录结构，请检查链接")

    project = Project(
        github_url=input.github_url,
        name=repo,
        readme=readme,
        directory_structure=json.dumps(tree, ensure_ascii=False),
    )
    db.add(project)
    db.commit()
    db.refresh(project)
    return project


@router.get("/{project_id}", response_model=ProjectInfo)
def get_project(project_id: int, db: Session = Depends(get_db)):
    project = db.query(Project).filter(Project.id == project_id).first()
    if not project:
        raise HTTPException(status_code=404, detail="项目不存在")
    return project


@router.get("/")
def list_projects(db: Session = Depends(get_db)):
    return db.query(Project).order_by(Project.created_at.desc()).all()
