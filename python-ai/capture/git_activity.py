import git
import os

def get_recent_git_activity(repo_path, max_commits=5):
    if not os.path.exists(repo_path):
        return []
    try:
        repo = git.Repo(repo_path)
        commits = list(repo.iter_commits('HEAD', max_count=max_commits))
        return [
            {
                'hexsha': c.hexsha,
                'author': c.author.name,
                'date': c.committed_datetime.isoformat(),
                'message': c.message.strip()
            }
            for c in commits
        ]
    except Exception as e:
        return [str(e)]
