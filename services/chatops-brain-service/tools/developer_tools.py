"""Developer Tools - File operations, testing, and code management"""
import os
import subprocess
from pathlib import Path
from typing import Dict, Any
from .base_tool import BaseTool

PROJECT_ROOT = os.getenv("PROJECT_ROOT", "/tmp/cc-agent/60825909/project")

ALLOWED_WRITE_DIRS = ["services", "apps", "infra", "scripts", "tests"]
PROTECTED_FILES = [
    "docker-compose.yml",
    ".env",
    "package.json",
    "package-lock.json",
    "tsconfig.json",
    ".gitignore"
]

def is_safe_path(path: str, for_write: bool = False) -> tuple[bool, str]:
    """Validate file path for safety"""
    abs_path = os.path.abspath(os.path.join(PROJECT_ROOT, path))

    if not abs_path.startswith(PROJECT_ROOT):
        return False, "Path outside project root"

    if for_write:
        filename = os.path.basename(abs_path)
        if filename in PROTECTED_FILES:
            return False, f"Protected file: {filename}"

        rel_path = os.path.relpath(abs_path, PROJECT_ROOT)
        if not any(rel_path.startswith(d) for d in ALLOWED_WRITE_DIRS):
            return False, f"Write not allowed outside {ALLOWED_WRITE_DIRS}"

    return True, ""


class FileReadTool(BaseTool):
    def __init__(self):
        super().__init__()
        self.name = "file_read"
        self.description = "Read file contents from codebase"
        self.required_role = "manager"
        self.schema = {
            "required": ["path"],
            "properties": {
                "path": {"type": "string", "description": "Relative path from project root"}
            }
        }

    async def execute(self, args: Dict[str, Any], context: Dict[str, Any]) -> Dict[str, Any]:
        self.validate_args(args)
        path = args["path"]

        safe, error = is_safe_path(path, for_write=False)
        if not safe:
            return {"error": error, "path": path}

        full_path = os.path.join(PROJECT_ROOT, path)

        if not os.path.exists(full_path):
            return {"error": "File not found", "path": path}

        if not os.path.isfile(full_path):
            return {"error": "Not a file", "path": path}

        try:
            with open(full_path, "r", encoding="utf-8") as f:
                content = f.read()

            return {
                "success": True,
                "path": path,
                "content": content,
                "size": len(content),
                "lines": content.count('\n') + 1
            }
        except Exception as e:
            return {"error": str(e), "path": path}


class FileWriteTool(BaseTool):
    def __init__(self):
        super().__init__()
        self.name = "file_write"
        self.description = "Write or modify file in codebase"
        self.required_role = "owner"
        self.schema = {
            "required": ["path", "content"],
            "properties": {
                "path": {"type": "string"},
                "content": {"type": "string"}
            }
        }

    async def execute(self, args: Dict[str, Any], context: Dict[str, Any]) -> Dict[str, Any]:
        self.validate_args(args)
        path = args["path"]
        content = args["content"]

        safe, error = is_safe_path(path, for_write=True)
        if not safe:
            return {"error": error, "path": path}

        full_path = os.path.join(PROJECT_ROOT, path)

        os.makedirs(os.path.dirname(full_path), exist_ok=True)

        try:
            with open(full_path, "w", encoding="utf-8") as f:
                f.write(content)

            return {
                "success": True,
                "path": path,
                "bytes_written": len(content),
                "lines": content.count('\n') + 1
            }
        except Exception as e:
            return {"error": str(e), "path": path}

    async def rollback(self, args: Dict[str, Any], original_result: Dict[str, Any]) -> Dict[str, Any]:
        return {"status": "File write cannot be automatically rolled back"}


class FileListTool(BaseTool):
    def __init__(self):
        super().__init__()
        self.name = "file_list"
        self.description = "List files in directory"
        self.required_role = "analyst"
        self.schema = {
            "required": ["path"],
            "properties": {
                "path": {"type": "string"},
                "pattern": {"type": "string"}
            }
        }

    async def execute(self, args: Dict[str, Any], context: Dict[str, Any]) -> Dict[str, Any]:
        self.validate_args(args)
        path = args.get("path", ".")
        pattern = args.get("pattern", "*")

        safe, error = is_safe_path(path, for_write=False)
        if not safe:
            return {"error": error, "path": path}

        full_path = os.path.join(PROJECT_ROOT, path)

        if not os.path.exists(full_path):
            return {"error": "Directory not found", "path": path}

        if not os.path.isdir(full_path):
            return {"error": "Not a directory", "path": path}

        try:
            from pathlib import Path
            files = []
            for item in Path(full_path).glob(pattern):
                rel_path = os.path.relpath(item, PROJECT_ROOT)
                files.append({
                    "path": rel_path,
                    "name": item.name,
                    "type": "file" if item.is_file() else "directory",
                    "size": item.stat().st_size if item.is_file() else 0
                })

            return {
                "success": True,
                "path": path,
                "files": files,
                "count": len(files)
            }
        except Exception as e:
            return {"error": str(e), "path": path}


class LintCodeTool(BaseTool):
    def __init__(self):
        super().__init__()
        self.name = "lint_code"
        self.description = "Run linting on codebase"
        self.required_role = "manager"
        self.schema = {
            "properties": {
                "target": {"type": "string", "description": "Target to lint (web, admin, services, all)"}
            }
        }

    async def execute(self, args: Dict[str, Any], context: Dict[str, Any]) -> Dict[str, Any]:
        target = args.get("target", "all")

        results = []
        errors = []

        try:
            if target in ["web", "all"]:
                result = subprocess.run(
                    ["npm", "run", "lint"],
                    cwd=os.path.join(PROJECT_ROOT, "apps/web"),
                    capture_output=True,
                    text=True,
                    timeout=60
                )
                results.append({
                    "target": "web",
                    "success": result.returncode == 0,
                    "output": result.stdout + result.stderr
                })

            if target in ["admin", "all"]:
                result = subprocess.run(
                    ["npm", "run", "lint"],
                    cwd=os.path.join(PROJECT_ROOT, "apps/admin"),
                    capture_output=True,
                    text=True,
                    timeout=60
                )
                results.append({
                    "target": "admin",
                    "success": result.returncode == 0,
                    "output": result.stdout + result.stderr
                })

            return {
                "success": True,
                "results": results,
                "all_passed": all(r["success"] for r in results)
            }
        except Exception as e:
            return {"error": str(e), "results": results}


class RunTestsTool(BaseTool):
    def __init__(self):
        super().__init__()
        self.name = "run_tests"
        self.description = "Run test suites"
        self.required_role = "manager"
        self.schema = {
            "properties": {
                "target": {"type": "string", "description": "Test target (service name or 'all')"}
            }
        }

    async def execute(self, args: Dict[str, Any], context: Dict[str, Any]) -> Dict[str, Any]:
        target = args.get("target", "all")

        results = []

        try:
            if target == "all":
                result = subprocess.run(
                    ["npm", "run", "test"],
                    cwd=PROJECT_ROOT,
                    capture_output=True,
                    text=True,
                    timeout=300
                )
                results.append({
                    "target": "all",
                    "success": result.returncode == 0,
                    "output": result.stdout + result.stderr
                })
            else:
                service_path = os.path.join(PROJECT_ROOT, "services", target)
                if os.path.exists(service_path):
                    result = subprocess.run(
                        ["npm", "test"],
                        cwd=service_path,
                        capture_output=True,
                        text=True,
                        timeout=120
                    )
                    results.append({
                        "target": target,
                        "success": result.returncode == 0,
                        "output": result.stdout + result.stderr
                    })
                else:
                    return {"error": f"Service not found: {target}"}

            return {
                "success": True,
                "results": results,
                "all_passed": all(r["success"] for r in results)
            }
        except subprocess.TimeoutExpired:
            return {"error": "Tests timed out", "results": results}
        except Exception as e:
            return {"error": str(e), "results": results}


class ServiceRestartTool(BaseTool):
    def __init__(self):
        super().__init__()
        self.name = "service_restart"
        self.description = "Restart a microservice"
        self.required_role = "owner"
        self.schema = {
            "required": ["service"],
            "properties": {
                "service": {"type": "string", "description": "Service name to restart"}
            }
        }

    async def execute(self, args: Dict[str, Any], context: Dict[str, Any]) -> Dict[str, Any]:
        self.validate_args(args)
        service = args["service"]

        try:
            result = subprocess.run(
                ["docker", "compose", "restart", service],
                cwd=os.path.join(PROJECT_ROOT, "infra/docker"),
                capture_output=True,
                text=True,
                timeout=60
            )

            return {
                "success": result.returncode == 0,
                "service": service,
                "output": result.stdout + result.stderr
            }
        except subprocess.TimeoutExpired:
            return {"error": "Restart timed out", "service": service}
        except Exception as e:
            return {"error": str(e), "service": service}

    async def rollback(self, args: Dict[str, Any], original_result: Dict[str, Any]) -> Dict[str, Any]:
        return await self.execute(args, {})


class ApplyMigrationTool(BaseTool):
    def __init__(self):
        super().__init__()
        self.name = "apply_migration"
        self.description = "Run database migrations"
        self.required_role = "owner"
        self.schema = {
            "required": ["service"],
            "properties": {
                "service": {"type": "string", "description": "Service with migrations"}
            }
        }

    async def execute(self, args: Dict[str, Any], context: Dict[str, Any]) -> Dict[str, Any]:
        self.validate_args(args)
        service = args["service"]

        service_path = os.path.join(PROJECT_ROOT, "services", service)

        if not os.path.exists(service_path):
            return {"error": f"Service not found: {service}"}

        try:
            result = subprocess.run(
                ["npm", "run", "migrate"],
                cwd=service_path,
                capture_output=True,
                text=True,
                timeout=120
            )

            return {
                "success": result.returncode == 0,
                "service": service,
                "output": result.stdout + result.stderr
            }
        except subprocess.TimeoutExpired:
            return {"error": "Migration timed out", "service": service}
        except Exception as e:
            return {"error": str(e), "service": service}

    async def rollback(self, args: Dict[str, Any], original_result: Dict[str, Any]) -> Dict[str, Any]:
        return {"status": "Migration rollback requires manual intervention"}


class BuildProjectTool(BaseTool):
    def __init__(self):
        super().__init__()
        self.name = "build_project"
        self.description = "Build the entire project"
        self.required_role = "manager"
        self.schema = {
            "properties": {
                "target": {"type": "string", "description": "Build target (web, admin, services, all)"}
            }
        }

    async def execute(self, args: Dict[str, Any], context: Dict[str, Any]) -> Dict[str, Any]:
        target = args.get("target", "all")

        try:
            if target == "all":
                result = subprocess.run(
                    ["npm", "run", "build"],
                    cwd=PROJECT_ROOT,
                    capture_output=True,
                    text=True,
                    timeout=600
                )
            else:
                result = subprocess.run(
                    ["npm", "run", f"build:{target}"],
                    cwd=PROJECT_ROOT,
                    capture_output=True,
                    text=True,
                    timeout=300
                )

            return {
                "success": result.returncode == 0,
                "target": target,
                "output": result.stdout[-5000:] if len(result.stdout) > 5000 else result.stdout,
                "errors": result.stderr[-2000:] if len(result.stderr) > 2000 else result.stderr
            }
        except subprocess.TimeoutExpired:
            return {"error": "Build timed out", "target": target}
        except Exception as e:
            return {"error": str(e), "target": target}
