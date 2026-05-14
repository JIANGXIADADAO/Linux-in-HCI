import json
from openai import AsyncOpenAI


def get_client(api_key: str) -> AsyncOpenAI:
    return AsyncOpenAI(
        api_key=api_key,
        base_url="https://api.deepseek.com",
    )


async def analyze_project(client: AsyncOpenAI, readme: str, tree: list) -> dict:
    """Analyze project: extract tech stack and core features."""
    tree_str = "\n".join([f"{item['path']} ({'dir' if item['type'] == 'tree' else 'file'})" for item in tree[:100]])

    prompt = f"""你是一个经验丰富的软件工程师。分析以下 GitHub 项目，返回 JSON。

README 内容：
{readme[:3000]}

目录结构（前100条）：
{tree_str}

返回严格 JSON 格式：
{{
  "tech_stack": {{
    "frontend": "前端技术或 null",
    "backend": "后端技术或 null",
    "ai_ml": "AI/ML技术或 null",
    "database": "数据库或 null",
    "tools": ["工具列表"]
  }},
  "core_features": [
    {{
      "name": "功能名称",
      "description": "一句话说明这个功能做什么",
      "order": 1
    }}
  ],
  "project_name": "推断的项目名称"
}}"""

    resp = await client.chat.completions.create(
        model="deepseek-chat",
        messages=[{"role": "user", "content": prompt}],
        temperature=0.3,
    )
    raw = resp.choices[0].message.content.strip()
    # try to extract JSON from markdown code blocks
    if raw.startswith("```"):
        raw = raw.split("```")[1]
        if raw.startswith("json"):
            raw = raw[4:]
    return json.loads(raw)


async def generate_flow(client: AsyncOpenAI, project_info: dict) -> dict:
    """Generate feature implementation flow."""
    prompt = f"""你是一个软件架构师。根据项目信息，生成"功能实现流"——按功能实现的实际顺序编排学习路径。

项目信息：
{json.dumps(project_info, ensure_ascii=False, indent=2)}

返回严格 JSON：
{{
  "flow_name": "项目名称的实现流",
  "steps": [
    {{
      "step": 1,
      "feature_name": "功能名",
      "description": "这一步要实现什么",
      "why": "为什么需要这一步",
      "depends_on": []
    }}
  ]
}}"""

    resp = await client.chat.completions.create(
        model="deepseek-chat",
        messages=[{"role": "user", "content": prompt}],
        temperature=0.3,
    )
    raw = resp.choices[0].message.content.strip()
    if raw.startswith("```"):
        raw = raw.split("```")[1]
        if raw.startswith("json"):
            raw = raw[4:]
    return json.loads(raw)


async def generate_lesson(client: AsyncOpenAI, step: dict, project_context: dict) -> dict:
    """Generate a single micro-lesson in 'building blocks' format."""
    prompt = f"""你是一个新手友好的编程老师。为下面这一步功能实现，生成一节微课程。

采用"搭积木"教学模式，返回严格 JSON：

项目上下文：
{json.dumps(project_context, ensure_ascii=False, indent=2)[:2000]}

当前这一步：
{json.dumps(step, ensure_ascii=False, indent=2)}

返回格式：
{{
  "title": "课程标题",
  "goal": "要搭什么——一句话说清这步要实现的功能",
  "missing_block": "缺什么积木——实现它需要的关键技术/概念，只讲1个，用工具化语言（不是'你需要学会API请求'，而是'你需要一个方法让前端通知后端'）",
  "position_in_flow": "放在哪里——在功能实现流中的位置说明",
  "key_code": "项目中实现这一步的真实关键代码片段（只展示核心几行，不要超过15行）",
  "hands_on": "动手——给用户一个小操作（如运行一条命令、改一个参数看效果），让用户参与进来",
  "achievement": "搭上了——成就反馈，加上当前功能完成进度提示"
}}"""

    resp = await client.chat.completions.create(
        model="deepseek-chat",
        messages=[{"role": "user", "content": prompt}],
        temperature=0.5,
    )
    raw = resp.choices[0].message.content.strip()
    if raw.startswith("```"):
        raw = raw.split("```")[1]
        if raw.startswith("json"):
            raw = raw[4:]
    return json.loads(raw)


async def generate_linux_summary(client: AsyncOpenAI, project_context: dict) -> list:
    """Generate Linux command summary with project-contextual explanations."""
    prompt = f"""你是一个 Linux 实战老师。根据以下项目的完整信息，列出项目中所有涉及的 Linux/命令行操作。

项目完整信息：
{json.dumps(project_context, ensure_ascii=False, indent=2)[:4000]}

返回严格 JSON 数组，每个命令对象格式：
[
  {{
    "command": "命令（如 git clone, pip install, python app.py, npm run dev）",
    "usage": "在这个项目里，这条命令具体用来做什么——结合项目实际场景解释，不要写字典式定义。例如不要说'pip install 是 Python 包管理工具'，而要说'安装 opencv-python，让项目能读取和处理摄像头画面'"
  }}
]

注意：
- 覆盖项目中所有用到的命令行操作
- 每个 usage 必须结合项目具体场景
- 按出现频率或重要性排序"""

    resp = await client.chat.completions.create(
        model="deepseek-chat",
        messages=[{"role": "user", "content": prompt}],
        temperature=0.3,
    )
    raw = resp.choices[0].message.content.strip()
    if raw.startswith("```"):
        raw = raw.split("```")[1]
        if raw.startswith("json"):
            raw = raw[4:]
    return json.loads(raw)
