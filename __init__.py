import os
import json
from urllib.parse import quote

from aiohttp import web
from server import PromptServer

NODE_DIR = os.path.dirname(os.path.realpath(__file__))
IMAGES_DIR = os.path.join(NODE_DIR, "images")
ROUTE = "/larian-yana/artist-switcher"
IMAGE_EXTENSIONS = {".png", ".jpg", ".jpeg", ".webp", ".gif"}

os.makedirs(IMAGES_DIR, exist_ok=True)


def _tag(filename, relative_path):
    return {
        "name": os.path.splitext(filename)[0],
        "image": ROUTE + "/images/" + quote(relative_path.replace("\\", "/")),
    }


def _tags_in(directory, relative):
    tags = []
    for filename in sorted(os.listdir(directory), key=str.casefold):
        full = os.path.join(directory, filename)
        if os.path.isfile(full) and os.path.splitext(filename)[1].lower() in IMAGE_EXTENSIONS:
            rel = os.path.join(relative, filename) if relative else filename
            tags.append(_tag(filename, rel))
    return tags


def _collect(directory, relative, sections):
    tags = _tags_in(directory, relative)
    if tags:
        sections.append({
            "title": relative.replace("\\", "/") or None,
            "tags": tags,
        })

    for entry in sorted(os.listdir(directory), key=str.casefold):
        full = os.path.join(directory, entry)
        if os.path.isdir(full):
            child = os.path.join(relative, entry) if relative else entry
            _collect(full, child, sections)


def _sections():
    sections = []
    _collect(IMAGES_DIR, "", sections)
    return sections


@PromptServer.instance.routes.get(ROUTE + "/list")
async def artist_switcher_list(request):
    return web.json_response({"sections": _sections()})


PromptServer.instance.app.router.add_static(ROUTE + "/images", IMAGES_DIR)


class LarianYanaArtistSwitcher:
    @classmethod
    def INPUT_TYPES(cls):
        return {"required": {"data": ("STRING", {"default": "", "multiline": True})}}

    RETURN_TYPES = ("STRING",)
    RETURN_NAMES = ("string",)
    FUNCTION = "execute"
    CATEGORY = "LarianYana"

    def execute(self, data):
        try:
            state = json.loads(data) if data else {}
        except (ValueError, TypeError):
            state = {}
        tag = state.get("tag") or ""
        if not tag:
            return ("",)
        prefix = state.get("prefix") or ""
        postfix = state.get("postfix") or ""
        tag = tag.replace("_", " ").replace("(", "\\(").replace(")", "\\)")
        return (prefix + tag + postfix,)


NODE_CLASS_MAPPINGS = {"LarianYanaArtistSwitcher": LarianYanaArtistSwitcher}
NODE_DISPLAY_NAME_MAPPINGS = {"LarianYanaArtistSwitcher": "Artist Switcher"}
WEB_DIRECTORY = "./web"
__all__ = ["NODE_CLASS_MAPPINGS", "NODE_DISPLAY_NAME_MAPPINGS", "WEB_DIRECTORY"]