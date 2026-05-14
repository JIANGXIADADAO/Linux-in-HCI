import httpx

HEADERS = {
    "Accept": "application/vnd.github.v3+json",
}


async def fetch_readme(owner: str, repo: str) -> str | None:
    """Fetch README content from GitHub."""
    url = f"https://api.github.com/repos/{owner}/{repo}/readme"
    async with httpx.AsyncClient(headers=HEADERS) as client:
        resp = await client.get(url)
        if resp.status_code == 200:
            import base64
            return base64.b64decode(resp.json()["content"]).decode("utf-8")
        return None


async def fetch_tree(owner: str, repo: str) -> list | None:
    """Fetch repository directory tree."""
    url = f"https://api.github.com/repos/{owner}/{repo}/git/trees/main?recursive=1"
    async with httpx.AsyncClient(headers=HEADERS) as client:
        resp = await client.get(url)
        if resp.status_code != 200:
            # try master branch
            url = f"https://api.github.com/repos/{owner}/{repo}/git/trees/master?recursive=1"
            resp = await client.get(url)
        if resp.status_code == 200:
            return resp.json().get("tree", [])
        return None


def parse_github_url(url: str) -> tuple[str, str]:
    """Extract owner and repo from GitHub URL."""
    # https://github.com/owner/repo
    # https://github.com/owner/repo.git
    # https://github.com/owner/repo/tree/branch/...
    parts = url.rstrip("/").replace("https://github.com/", "").replace(".git", "").split("/")
    if len(parts) >= 2:
        return parts[0], parts[1]
    raise ValueError(f"无法解析 GitHub 链接: {url}")
