"""Thin Flagsmith Admin API client (standard library only).

!!! VERIFY BEFORE FIRST --apply !!!
Every endpoint path the tooling uses lives in ENDPOINTS below. They are based on the
existing scripts/bootstrap_flagsmith.py (which worked against this installation) and
on public Flagsmith Admin API conventions. The prerequisite ("dependencies") endpoints
belong to the feat/flag-dependency-atlas-c29e fork — confirm their exact paths, HTTP
methods and response shapes in /home/ubuntu/flagsmith-dev before running in apply mode.
Run `python3 scripts/provision.py --probe` to print what each read endpoint returns.

Secrets: the admin token is read from the environment and never printed.
"""

from __future__ import annotations

import json
import os
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path
from typing import Any, Iterator

# --------------------------------------------------------------------------- endpoints
# {env} = environment API key (client-side key), {pid} = project id, {fid} = feature id,
# {pre} = prerequisite feature id, {fs} = feature-state id.
ENDPOINTS = {
    "organisations": "/api/v1/organisations/",
    "projects": "/api/v1/projects/",                       # GET ?organisation=, POST {name, organisation}
    "project": "/api/v1/projects/{pid}/",
    "environments": "/api/v1/environments/",               # GET ?project=, POST {name, project}
    "tags": "/api/v1/projects/{pid}/tags/",                # GET, POST {label, color}
    "features": "/api/v1/projects/{pid}/features/",        # GET (paginated), POST
    "feature": "/api/v1/projects/{pid}/features/{fid}/",   # PATCH {description, tags}
    "feature_states": "/api/v1/environments/{env}/featurestates/",          # GET ?feature=
    "feature_state": "/api/v1/environments/{env}/featurestates/{fs}/",      # PATCH {enabled, feature_state_value}
    # ---- fork-specific (VERIFY) ----
    "dependencies": "/api/v1/environments/{env}/features/{fid}/dependencies/",            # GET list
    "dependency": "/api/v1/environments/{env}/features/{fid}/dependencies/{pre}/",        # POST create, DELETE remove
    # ---- SDK (public, environment key header) ----
    "sdk_flags": "flags/",                                  # relative to FLAGSMITH_SDK_URL
}

RETRY_STATUS = {429, 502, 503, 504}


def load_dotenv(path: Path) -> None:
    """Load KEY=VALUE lines into os.environ without overriding existing values or printing them."""
    if not path.exists():
        return
    for line in path.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        k, v = line.split("=", 1)
        os.environ.setdefault(k.strip(), v.strip().strip('"').strip("'"))


class ApiError(RuntimeError):
    def __init__(self, method: str, path: str, status: int, body: Any):
        super().__init__(f"{method} {path} -> HTTP {status}: {str(body)[:500]}")
        self.status = status
        self.body = body


class FlagsmithAdmin:
    def __init__(
        self,
        base_url: str,
        token: str,
        *,
        auth_scheme: str = "Token",
        sdk_url: str | None = None,
        dry_run: bool = True,
        pace: float = 0.05,
        retries: int = 4,
        verbose: bool = False,
    ):
        self.base = base_url.rstrip("/")
        self._token = token
        self.auth_scheme = auth_scheme
        self.sdk_url = (sdk_url or f"{self.base}/api/v1/").rstrip("/") + "/"
        self.dry_run = dry_run
        self.pace = pace
        self.retries = retries
        self.verbose = verbose
        self.mutations: list[dict] = []
        self.request_count = 0

    @classmethod
    def from_env(cls, *, dry_run: bool, verbose: bool = False) -> "FlagsmithAdmin":
        load_dotenv(Path(__file__).resolve().parent.parent / ".env")
        base = os.environ.get("FLAGSMITH_API_URL", "http://127.0.0.1:8000")
        base = base[: -len("/api/v1")] if base.rstrip("/").endswith("/api/v1") else base
        token = os.environ.get("FLAGSMITH_ADMIN_TOKEN") or os.environ.get("FLAGSMITH_API_TOKEN")
        if not token:
            print("Set FLAGSMITH_ADMIN_TOKEN (see .env.example). Token is never printed.", file=sys.stderr)
            raise SystemExit(2)
        return cls(
            base,
            token,
            auth_scheme=os.environ.get("FLAGSMITH_AUTH_SCHEME", "Token"),
            sdk_url=os.environ.get("FLAGSMITH_SDK_URL"),
            dry_run=dry_run,
            verbose=verbose,
        )

    # ------------------------------------------------------------------ transport

    def _url(self, path: str, params: dict | None = None) -> str:
        url = path if path.startswith("http") else f"{self.base}{path}"
        if params:
            sep = "&" if "?" in url else "?"
            url += sep + urllib.parse.urlencode({k: v for k, v in params.items() if v is not None})
        return url

    def request(self, method: str, path: str, body: Any = None, params: dict | None = None,
                headers: dict | None = None, auth: bool = True) -> Any:
        url = self._url(path, params)
        h = {"Accept": "application/json", "Content-Type": "application/json"}
        if auth:
            h["Authorization"] = f"{self.auth_scheme} {self._token}"
        h.update(headers or {})
        data = json.dumps(body).encode() if body is not None else None
        attempt = 0
        while True:
            attempt += 1
            self.request_count += 1
            if self.pace:
                time.sleep(self.pace)
            req = urllib.request.Request(url, data=data, headers=h, method=method)
            try:
                with urllib.request.urlopen(req, timeout=60) as resp:
                    raw = resp.read().decode()
                    if self.verbose:
                        print(f"    {method} {path} -> {resp.status}")
                    return json.loads(raw) if raw else {}
            except urllib.error.HTTPError as e:
                raw = e.read().decode(errors="replace")
                try:
                    parsed = json.loads(raw)
                except json.JSONDecodeError:
                    parsed = raw
                if e.code in RETRY_STATUS and attempt <= self.retries:
                    time.sleep(min(2 ** attempt, 20))
                    continue
                raise ApiError(method, path, e.code, parsed) from None
            except urllib.error.URLError as e:
                if attempt <= self.retries:
                    time.sleep(min(2 ** attempt, 20))
                    continue
                raise ApiError(method, path, 0, str(e.reason)) from None

    def mutate(self, method: str, path: str, body: Any = None, *, describe: str) -> Any:
        self.mutations.append({"method": method, "path": path, "describe": describe, "dry_run": self.dry_run})
        if self.dry_run:
            print(f"  [dry-run] {describe}")
            return None
        print(f"  [apply]   {describe}")
        return self.request(method, path, body)

    def paginate(self, path: str, params: dict | None = None) -> Iterator[dict]:
        params = dict(params or {})
        params.setdefault("page_size", 100)
        page: Any = self.request("GET", path, params=params)
        while True:
            if isinstance(page, list):
                yield from page
                return
            yield from page.get("results", [])
            nxt = page.get("next")
            if not nxt:
                return
            page = self.request("GET", nxt)

    # ------------------------------------------------------------------ resources

    def organisations(self) -> list[dict]:
        return list(self.paginate(ENDPOINTS["organisations"]))

    def projects(self, organisation_id: int | None = None) -> list[dict]:
        return list(self.paginate(ENDPOINTS["projects"], {"organisation": organisation_id}))

    def create_project(self, name: str, organisation_id: int) -> dict | None:
        return self.mutate("POST", ENDPOINTS["projects"], {"name": name, "organisation": organisation_id},
                           describe=f"create project {name!r} in organisation {organisation_id}")

    def environments(self, project_id: int) -> list[dict]:
        return list(self.paginate(ENDPOINTS["environments"], {"project": project_id}))

    def create_environment(self, name: str, project_id: int) -> dict | None:
        return self.mutate("POST", ENDPOINTS["environments"], {"name": name, "project": project_id},
                           describe=f"create environment {name!r}")

    def tags(self, project_id: int) -> list[dict]:
        return list(self.paginate(ENDPOINTS["tags"].format(pid=project_id)))

    def create_tag(self, project_id: int, label: str, color: str) -> dict | None:
        return self.mutate("POST", ENDPOINTS["tags"].format(pid=project_id), {"label": label, "color": color},
                           describe=f"create tag {label!r}")

    def features(self, project_id: int) -> list[dict]:
        return list(self.paginate(ENDPOINTS["features"].format(pid=project_id)))

    def create_feature(self, project_id: int, payload: dict) -> dict | None:
        return self.mutate("POST", ENDPOINTS["features"].format(pid=project_id), payload,
                           describe=f"create feature {payload['name']!r}")

    def update_feature(self, project_id: int, feature_id: int, payload: dict, name: str) -> dict | None:
        return self.mutate("PATCH", ENDPOINTS["feature"].format(pid=project_id, fid=feature_id), payload,
                           describe=f"update feature {name!r} ({', '.join(payload)})")

    def environment_feature_states(self, env_key: str) -> list[dict]:
        """Environment-default feature states only (no identity / segment overrides)."""
        rows = self.paginate(ENDPOINTS["feature_states"].format(env=env_key))
        return [r for r in rows if not r.get("identity") and not r.get("feature_segment")]

    def update_feature_state(self, env_key: str, fs_id: int, payload: dict, describe: str) -> dict | None:
        return self.mutate("PATCH", ENDPOINTS["feature_state"].format(env=env_key, fs=fs_id), payload,
                           describe=describe)

    def dependencies(self, env_key: str, feature_id: int) -> list[dict]:
        res = self.request("GET", ENDPOINTS["dependencies"].format(env=env_key, fid=feature_id))
        if isinstance(res, dict):
            return res.get("results", res.get("dependencies", []))
        return res

    def add_dependency(self, env_key: str, feature_id: int, prereq_id: int, describe: str) -> Any:
        return self.mutate("POST", ENDPOINTS["dependency"].format(env=env_key, fid=feature_id, pre=prereq_id),
                           describe=describe)

    def remove_dependency(self, env_key: str, feature_id: int, prereq_id: int, describe: str) -> Any:
        return self.mutate("DELETE", ENDPOINTS["dependency"].format(env=env_key, fid=feature_id, pre=prereq_id),
                           describe=describe)

    def sdk_flags(self, env_key: str) -> list[dict]:
        """Effective flags as served to SDKs for the environment (no identity)."""
        return self.request("GET", self.sdk_url + ENDPOINTS["sdk_flags"], auth=False,
                            headers={"X-Environment-Key": env_key})


def dependency_prereq_id(row: Any) -> int | None:
    """Extract the prerequisite feature id from one dependency list row.

    VERIFY against the fork's serializer and adjust if the shape differs.
    """
    if isinstance(row, int):
        return row
    if not isinstance(row, dict):
        return None
    for key in ("prerequisite", "prerequisite_feature", "depends_on", "prerequisite_id", "feature"):
        v = row.get(key)
        if isinstance(v, int):
            return v
        if isinstance(v, dict) and isinstance(v.get("id"), int):
            return v["id"]
    return None


def feature_state_feature_id(row: dict) -> int | None:
    f = row.get("feature")
    if isinstance(f, int):
        return f
    if isinstance(f, dict):
        return f.get("id")
    return None
