from datetime import datetime
from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey, Float
from sqlalchemy.orm import relationship
from database import Base


class Project(Base):
    __tablename__ = "projects"

    id = Column(Integer, primary_key=True, autoincrement=True)
    github_url = Column(String(500), nullable=False)
    name = Column(String(200))
    readme = Column(Text)
    directory_structure = Column(Text)
    tech_stack = Column(Text)       # JSON string
    features = Column(Text)         # JSON string of extracted features
    created_at = Column(DateTime, default=datetime.utcnow)

    flow = relationship("Flow", back_populates="project", uselist=False, cascade="all, delete-orphan")
    lessons = relationship("Lesson", back_populates="project", cascade="all, delete-orphan")
    linux_summary = relationship("LinuxSummary", back_populates="project", uselist=False, cascade="all, delete-orphan")


class Flow(Base):
    __tablename__ = "flows"

    id = Column(Integer, primary_key=True, autoincrement=True)
    project_id = Column(Integer, ForeignKey("projects.id"), unique=True)
    content = Column(Text)          # JSON: steps with order, description, dependencies

    project = relationship("Project", back_populates="flow")


class Lesson(Base):
    __tablename__ = "lessons"

    id = Column(Integer, primary_key=True, autoincrement=True)
    project_id = Column(Integer, ForeignKey("projects.id"))
    flow_step = Column(Integer)     # order in the flow
    title = Column(String(300))
    goal = Column(Text)             # 要搭什么
    missing_block = Column(Text)    # 缺什么积木
    position_in_flow = Column(Text) # 放在哪里
    key_code = Column(Text)         # 关键代码
    hands_on = Column(Text)         # 动手
    achievement = Column(Text)      # 搭上了

    project = relationship("Project", back_populates="lessons")


class LinuxSummary(Base):
    __tablename__ = "linux_summaries"

    id = Column(Integer, primary_key=True, autoincrement=True)
    project_id = Column(Integer, ForeignKey("projects.id"), unique=True)
    content = Column(Text)          # JSON: [{command, project_context_usage}]

    project = relationship("Project", back_populates="linux_summary")


class LearningProgress(Base):
    __tablename__ = "learning_progress"

    id = Column(Integer, primary_key=True, autoincrement=True)
    project_id = Column(Integer, ForeignKey("projects.id"))
    lesson_id = Column(Integer, ForeignKey("lessons.id"))
    completed = Column(Integer, default=0)    # 0 or 1
    completed_at = Column(DateTime, nullable=True)
    total_lessons = Column(Integer, default=0)
