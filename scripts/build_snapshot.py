#!/usr/bin/env python3
"""
Mission Control — Build Snapshot
Scans a directory of git repos and generates a projects.js data file
for the Mission Control dashboard.

Usage:
    python3 build_snapshot.py                  # scan parent directory
    python3 build_snapshot.py --path ~/code    # scan specific directory
    python3 build_snapshot.py --serve          # build + start HTTP server
    python3 build_snapshot.py --port 8080      # custom port (default: 3000)
"""

import argparse
import json
import os
import re
import subprocess
import sys
import http.server
import socketserver
import threading
from datetime import datetime, timezone
from pathlib import Path

# Optional: pyyaml for config file support
try:
    import yaml
    HAS_YAML = True
except ImportError:
    HAS_YAML = False

# ---------------------------------------------------------------------------
# Constants
# ---------------------------------------------------------------------------

SCRIPT_DIR = Path(__file__).resolve().parent
PROJECT_ROOT = SCRIPT_DIR.parent
DATA_DIR = PROJECT_ROOT / "data"
OUTPUT_FILE = DATA_DIR / "projects.js"

# Categories auto-assigned by keyword matching
AUTO_CATEGORIES = {
    "api":        "Backend",
    "server":     "Backend",
    "backend":    "Backend",
    "service":    "Backend",
    "gateway":    "Backend",
    "web":        "Frontend",
    "frontend":   "Frontend",
    "app":        "Frontend",
    "ui":         "Frontend",
    "dashboard":  "Frontend",
    "site":       "Frontend",
    "mobile":     "Mobile",
    "ios":        "Mobile",
    "android":    "Mobile",
    "react-native": "Mobile",
    "flutter":    "Mobile",
    "docs":       "Docs",
    "doc":        "Docs",
    "wiki":       "Docs",
    "readme":     "Docs",
    "infra":      "Infrastructure",
    "deploy":     "Infrastructure",
    "terraform":  "Infrastructure",
    "k8s":        "Infrastructure",
    "docker":     "Infrastructure",
    "ci":         "Infrastructure",
    "cd":         "Infrastructure",
    "pipeline":   "Data",
    "data":       "Data",
    "analytics":  "Data",
    "etl":        "Data",
    "ml":         "Data",
    "model":      "Data",
    "design":     "Design System",
    "component":  "Design System",
    "lib":        "Library",
    "library":    "Library",
    "sdk":        "Library",
    "package":    "Library",
    "tool":       "Tooling",
    "script":     "Tooling",
    "cli":        "Tooling",
    "auth":       "Security",
    "security":   "Security",
    "test":       "Testing",
    "e2e":        "Testing",
}

STATUS_COLORS = {
    "active":    "#22c55e",
    "stable":    "#3b82f6",
    "stale":     "#eab308",
    "archived":  "#6b7280",
    "new":       "#a855f7",
}


# ---------------------------------------------------------------------------
# Git helpers
# ---------------------------------------------------------------------------

def run_git(repo_path, *args):
    """Run a git command in the given repo and return stdout."""
    try:
        result = subprocess.run(
            ["git", "-C", str(repo_path)] + list(args),
            capture_output=True, text=True, timeout=10
        )
        return result.stdout.strip() if result.returncode == 0 else ""
    except (subprocess.TimeoutExpired, FileNotFoundError):
        return ""


def is_git_repo(path):
    """Check if a directory is a git repository."""
    return (path / ".git").is_dir() or run_git(path, "rev-parse", "--git-dir") != ""


def get_default_branch(repo_path):
    """Determine the default branch (main, master, etc.)."""
    for branch in ["main", "master", "develop", "dev"]:
        if run_git(repo_path, "rev-parse", "--verify", f"refs/heads/{branch}"):
            return branch
    # Fall back to current branch
    return run_git(repo_path, "rev-parse", "--abbrev-ref", "HEAD") or "main"


def get_recent_commits(repo_path, count=10):
    """Get recent commits as a list of dicts."""
    fmt = "%H|||%an|||%ae|||%at|||%s"
    log = run_git(repo_path, "log", f"-{count}", f"--format={fmt}", "--all")
    if not log:
        return []

    commits = []
    for line in log.strip().split("\n"):
        parts = line.split("|||")
        if len(parts) == 5:
            commits.append({
                "hash": parts[0][:8],
                "author": parts[1],
                "email": parts[2],
                "timestamp": int(parts[3]),
                "message": parts[4],
            })
    return commits


def get_contributors(repo_path):
    """Get unique contributors with commit counts."""
    log = run_git(repo_path, "shortlog", "-sne", "--all")
    if not log:
        return []

    contributors = []
    for line in log.strip().split("\n"):
        match = re.match(r"\s*(\d+)\s+(.+?)\s+<(.+?)>", line)
        if match:
            contributors.append({
                "name": match.group(2),
                "email": match.group(3),
                "commits": int(match.group(1)),
            })
    return sorted(contributors, key=lambda c: c["commits"], reverse=True)


def get_file_count(repo_path):
    """Count tracked files."""
    output = run_git(repo_path, "ls-files")
    return len(output.split("\n")) if output else 0


def get_languages(repo_path):
    """Detect languages by file extension."""
    output = run_git(repo_path, "ls-files")
    if not output:
        return {}

    ext_map = {
        ".py": "Python", ".js": "JavaScript", ".ts": "TypeScript",
        ".jsx": "React", ".tsx": "React", ".go": "Go", ".rs": "Rust",
        ".rb": "Ruby", ".java": "Java", ".kt": "Kotlin", ".swift": "Swift",
        ".c": "C", ".cpp": "C++", ".h": "C/C++", ".cs": "C#",
        ".html": "HTML", ".css": "CSS", ".scss": "SCSS",
        ".sh": "Shell", ".bash": "Shell", ".zsh": "Shell",
        ".sql": "SQL", ".r": "R", ".R": "R",
        ".md": "Markdown", ".yaml": "YAML", ".yml": "YAML",
        ".json": "JSON", ".toml": "TOML",
        ".dockerfile": "Docker", ".tf": "Terraform",
    }

    lang_counts = {}
    for filepath in output.split("\n"):
        ext = Path(filepath).suffix.lower()
        lang = ext_map.get(ext)
        if lang:
            lang_counts[lang] = lang_counts.get(lang, 0) + 1

    # Return top 5 languages by file count
    sorted_langs = sorted(lang_counts.items(), key=lambda x: x[1], reverse=True)
    return {lang: count for lang, count in sorted_langs[:5]}


def get_repo_age(repo_path):
    """Get the date of the first commit."""
    output = run_git(repo_path, "log", "--reverse", "--format=%at", "--max-count=1")
    if output:
        return int(output)
    return 0


def get_last_activity(repo_path):
    """Get the timestamp of the most recent commit."""
    output = run_git(repo_path, "log", "-1", "--format=%at", "--all")
    if output:
        return int(output)
    return 0


def get_branch_count(repo_path):
    """Count local branches."""
    output = run_git(repo_path, "branch")
    if not output:
        return 0
    return len([b for b in output.split("\n") if b.strip()])


def get_readme_first_line(repo_path):
    """Extract the first meaningful line from README for use as purpose."""
    for name in ["README.md", "README.rst", "README.txt", "README"]:
        readme_path = repo_path / name
        if readme_path.is_file():
            try:
                with open(readme_path, "r", encoding="utf-8", errors="ignore") as f:
                    for line in f:
                        line = line.strip()
                        # Skip headings, badges, blank lines
                        if line and not line.startswith("#") and not line.startswith("[") \
                           and not line.startswith("!") and not line.startswith("---"):
                            return line[:200]
            except OSError:
                pass
    return ""


# ---------------------------------------------------------------------------
# Auto-classification
# ---------------------------------------------------------------------------

def auto_display_name(repo_name):
    """Convert repo-name to Display Name."""
    # Replace hyphens/underscores with spaces, title case
    return repo_name.replace("-", " ").replace("_", " ").title()


def auto_category(repo_name):
    """Guess category from repo name keywords."""
    name_lower = repo_name.lower()
    parts = re.split(r"[-_.]", name_lower)

    for part in parts:
        if part in AUTO_CATEGORIES:
            return AUTO_CATEGORIES[part]

    # Check if any keyword is a substring
    for keyword, category in AUTO_CATEGORIES.items():
        if keyword in name_lower:
            return category

    return "Project"


def auto_status(last_activity_ts):
    """Determine project status based on last activity."""
    if last_activity_ts == 0:
        return "new"

    now = datetime.now(timezone.utc).timestamp()
    days_since = (now - last_activity_ts) / 86400

    if days_since < 7:
        return "active"
    elif days_since < 30:
        return "stable"
    elif days_since < 90:
        return "stale"
    else:
        return "archived"


def auto_next_steps(commits):
    """Generate next steps from recent commit messages."""
    if not commits:
        return ["Initialize project", "Add README"]

    steps = []
    messages = [c["message"].lower() for c in commits[:5]]

    # Look for patterns in recent commits
    has_fix = any("fix" in m for m in messages)
    has_feat = any("feat" in m or "add" in m for m in messages)
    has_wip = any("wip" in m or "progress" in m for m in messages)
    has_refactor = any("refactor" in m or "clean" in m for m in messages)
    has_test = any("test" in m for m in messages)
    has_docs = any("doc" in m or "readme" in m for m in messages)

    if has_wip:
        steps.append("Complete work in progress")
    if has_fix:
        steps.append("Verify recent bug fixes")
    if has_feat:
        steps.append("Write tests for new features")
    if has_refactor:
        steps.append("Review refactored code")
    if not has_test:
        steps.append("Add test coverage")
    if not has_docs:
        steps.append("Update documentation")

    return steps[:3] if steps else ["Continue development"]


# ---------------------------------------------------------------------------
# Config loading
# ---------------------------------------------------------------------------

def load_config(config_path):
    """Load optional mission-control.yaml config."""
    if not config_path.is_file():
        return {}

    if not HAS_YAML:
        print(f"⚠  Config file found at {config_path} but pyyaml is not installed.")
        print("   Install it with: pip install pyyaml")
        return {}

    try:
        with open(config_path, "r") as f:
            config = yaml.safe_load(f) or {}
        print(f"✓  Loaded config from {config_path}")
        return config
    except Exception as e:
        print(f"⚠  Error reading config: {e}")
        return {}


def load_fleet_config(fleet_path):
    """Load optional fleet.yaml config."""
    if not fleet_path.is_file():
        return None

    if not HAS_YAML:
        return None

    try:
        with open(fleet_path, "r") as f:
            return yaml.safe_load(f)
    except Exception:
        return None


def load_mount_aliases(config):
    """Extract mount aliases from config."""
    return config.get("mount_aliases", {})


# ---------------------------------------------------------------------------
# Scanning
# ---------------------------------------------------------------------------

def scan_repo(repo_path, config_entry=None):
    """Scan a single git repo and return project data."""
    repo_name = repo_path.name
    config_entry = config_entry or {}

    print(f"  📂 Scanning {repo_name}...")

    # Gather git data
    commits = get_recent_commits(repo_path)
    contributors = get_contributors(repo_path)
    languages = get_languages(repo_path)
    last_activity = get_last_activity(repo_path)
    repo_age = get_repo_age(repo_path)
    file_count = get_file_count(repo_path)
    branch_count = get_branch_count(repo_path)
    readme_line = get_readme_first_line(repo_path)

    # Use config overrides or auto-generate
    display_name = config_entry.get("name", auto_display_name(repo_name))
    category = config_entry.get("category", auto_category(repo_name))
    purpose = config_entry.get("purpose", readme_line or f"{display_name} project")
    status = config_entry.get("status", auto_status(last_activity))
    next_steps = config_entry.get("next_steps", auto_next_steps(commits))

    # Build project object
    project = {
        "id": repo_name,
        "name": display_name,
        "codename": config_entry.get("codename", repo_name.upper().replace("-", "_")),
        "category": category,
        "status": status,
        "statusColor": STATUS_COLORS.get(status, "#6b7280"),
        "purpose": purpose,
        "path": str(repo_path),
        "languages": languages,
        "fileCount": file_count,
        "branchCount": branch_count,
        "repoAge": repo_age,
        "lastActivity": last_activity,
        "lastActivityHuman": format_time_ago(last_activity),
        "defaultBranch": get_default_branch(repo_path),
        "agents": [
            {
                "name": c["name"],
                "email": c["email"],
                "commits": c["commits"],
                "avatar": generate_avatar_url(c["email"]),
            }
            for c in contributors[:5]
        ],
        "recentCommits": [
            {
                "hash": c["hash"],
                "message": c["message"],
                "author": c["author"],
                "timestamp": c["timestamp"],
                "timeAgo": format_time_ago(c["timestamp"]),
            }
            for c in commits
        ],
        "nextSteps": next_steps,
    }

    return project


def format_time_ago(timestamp):
    """Format a unix timestamp as a human-readable time-ago string."""
    if not timestamp:
        return "never"

    now = datetime.now(timezone.utc).timestamp()
    diff = now - timestamp

    if diff < 60:
        return "just now"
    elif diff < 3600:
        mins = int(diff / 60)
        return f"{mins}m ago"
    elif diff < 86400:
        hours = int(diff / 3600)
        return f"{hours}h ago"
    elif diff < 604800:
        days = int(diff / 86400)
        return f"{days}d ago"
    elif diff < 2592000:
        weeks = int(diff / 604800)
        return f"{weeks}w ago"
    else:
        months = int(diff / 2592000)
        return f"{months}mo ago"


def generate_avatar_url(email):
    """Generate a Gravatar URL from email."""
    import hashlib
    email_hash = hashlib.md5(email.lower().strip().encode()).hexdigest()
    return f"https://gravatar.com/avatar/{email_hash}?d=identicon&s=64"


def scan_directory(scan_path, config):
    """Scan all git repos in a directory."""
    repos_config = config.get("repos", {})
    mount_aliases = load_mount_aliases(config)
    exclude = config.get("exclude", [])

    projects = []
    scan_path = Path(scan_path).resolve()

    if not scan_path.is_dir():
        print(f"✗  Directory not found: {scan_path}")
        return []

    print(f"\n🔍 Scanning {scan_path} for git repositories...\n")

    entries = sorted(scan_path.iterdir())
    for entry in entries:
        if not entry.is_dir():
            continue
        if entry.name.startswith("."):
            continue
        if entry.name in exclude:
            print(f"  ⏭  Skipping {entry.name} (excluded)")
            continue

        # Resolve mount aliases
        actual_path = entry
        if entry.name in mount_aliases:
            alias_target = Path(mount_aliases[entry.name])
            if alias_target.is_dir():
                actual_path = alias_target

        if not is_git_repo(actual_path):
            continue

        config_entry = repos_config.get(entry.name, {})
        project = scan_repo(actual_path, config_entry)
        if project:
            projects.append(project)

    return projects


# ---------------------------------------------------------------------------
# Output
# ---------------------------------------------------------------------------

def write_output(projects, fleet_config):
    """Write the projects.js data file."""
    DATA_DIR.mkdir(parents=True, exist_ok=True)

    # Build the output
    snapshot = {
        "generated": datetime.now(timezone.utc).isoformat(),
        "projectCount": len(projects),
        "projects": projects,
    }

    if fleet_config:
        snapshot["fleet"] = fleet_config

    js_content = f"// Auto-generated by Mission Control — {datetime.now(timezone.utc).strftime('%Y-%m-%d %H:%M UTC')}\n"
    js_content += f"// Scanned {len(projects)} repositories\n"
    js_content += f"const MISSION_DATA = {json.dumps(snapshot, indent=2)};\n"

    with open(OUTPUT_FILE, "w") as f:
        f.write(js_content)

    print(f"\n✓  Generated {OUTPUT_FILE}")
    print(f"   {len(projects)} projects written")


# ---------------------------------------------------------------------------
# HTTP Server
# ---------------------------------------------------------------------------

def start_server(port):
    """Start a simple HTTP server to serve the dashboard."""
    os.chdir(PROJECT_ROOT)

    handler = http.server.SimpleHTTPRequestHandler
    handler.extensions_map.update({
        ".js": "application/javascript",
        ".css": "text/css",
        ".html": "text/html",
    })

    with socketserver.TCPServer(("", port), handler) as httpd:
        print(f"\n🚀 Mission Control is live at http://localhost:{port}")
        print("   Press Ctrl+C to stop\n")
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\n👋 Server stopped")


# ---------------------------------------------------------------------------
# Main
# ---------------------------------------------------------------------------

def main():
    parser = argparse.ArgumentParser(
        description="Mission Control — Scan git repos and build dashboard data",
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog="""
Examples:
  %(prog)s                          Scan parent directory
  %(prog)s --path ~/projects        Scan specific directory
  %(prog)s --path . --serve         Build and serve dashboard
  %(prog)s --serve --port 8080      Serve on custom port
        """,
    )
    parser.add_argument(
        "--path", "-p",
        default=str(PROJECT_ROOT.parent),
        help="Directory containing git repos to scan (default: parent of this project)",
    )
    parser.add_argument(
        "--serve", "-s",
        action="store_true",
        help="Start an HTTP server after building",
    )
    parser.add_argument(
        "--port",
        type=int,
        default=3000,
        help="Port for HTTP server (default: 3000)",
    )
    parser.add_argument(
        "--config", "-c",
        default=str(PROJECT_ROOT / "mission-control.yaml"),
        help="Path to config file (default: mission-control.yaml in project root)",
    )

    args = parser.parse_args()

    print("=" * 60)
    print("  🛰  MISSION CONTROL — Build Snapshot")
    print("=" * 60)

    # Load optional configs
    config = load_config(Path(args.config))
    fleet_config = load_fleet_config(PROJECT_ROOT / "fleet.yaml")

    # Scan repos
    projects = scan_directory(args.path, config)

    if not projects:
        print("\n⚠  No git repositories found.")
        print(f"   Looked in: {args.path}")
        print("   Make sure the directory contains git repos.")
        sys.exit(1)

    # Sort by last activity (most recent first)
    projects.sort(key=lambda p: p.get("lastActivity", 0), reverse=True)

    # Write output
    write_output(projects, fleet_config)

    # Optionally serve
    if args.serve:
        start_server(args.port)


if __name__ == "__main__":
    main()
