"""Local admin panel for the portfolio.

Run:  python admin.py
Then open http://127.0.0.1:5000/admin/   (the website itself is at http://127.0.0.1:5000/)

This panel only runs on your own computer. GitHub Pages serves just the docs/ folder.
"""
import json
import os
import re
import shutil
import threading
import uuid
import webbrowser
from pathlib import Path

from flask import (Flask, abort, flash, get_flashed_messages, redirect,
                   render_template_string, request, send_from_directory, url_for)

try:
    from PIL import Image, ImageOps
except ImportError:  # works without Pillow too, but images are not resized
    Image = None

ROOT = Path(__file__).parent.resolve()
SITE = ROOT / "docs"
DATA = SITE / "data" / "data.js"
IMG = SITE / "images" / "projects"
PLACEHOLDER = "images/placeholder.svg"
ALLOWED = {".jpg", ".jpeg", ".png", ".webp", ".gif", ".svg"}

TOOLS = ["AutoCAD", "Revit", "SketchUp", "Rhino", "Grasshopper", "ArchiCAD", "3ds Max", "Lumion", "Enscape",
         "V-Ray", "D5 Render", "Twinmotion", "Photoshop", "Illustrator", "InDesign", "Hand drafting",
         "Physical model", "Microsoft Office"]
TYPES = ["Residential", "Commercial", "Public", "Cultural", "Educational", "Healthcare", "Religious",
         "Mixed-use", "Landscape", "Interior", "Conceptual"]

app = Flask(__name__, static_folder=None)
app.secret_key = "local-admin-only"
app.config["MAX_CONTENT_LENGTH"] = 300 * 1024 * 1024
app.config["SEND_FILE_MAX_AGE_DEFAULT"] = 0


# ---------- data ----------
def load():
    text = DATA.read_text(encoding="utf-8")
    return json.loads(text[text.index("{"): text.rindex("}") + 1])


def save(data):
    DATA.write_text("window.PORTFOLIO = " + json.dumps(data, indent=2, ensure_ascii=False) + ";\n", encoding="utf-8")


def slugify(text):
    return re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-") or "project"


def lines(text):
    return [l.strip() for l in (text or "").splitlines() if l.strip()]


def drop(rel):
    target = (SITE / rel).resolve()
    if IMG.resolve() in target.parents and target.is_file():
        target.unlink()


def store(fs, folder, stem):
    """Save an uploaded image (resized to max 2000 px when Pillow is installed). Returns the file name or None."""
    ext = Path(fs.filename).suffix.lower()
    if ext not in ALLOWED:
        return None
    folder.mkdir(parents=True, exist_ok=True)
    if Image and ext != ".svg":
        im = ImageOps.exif_transpose(Image.open(fs.stream)).convert("RGB")
        im.thumbnail((2000, 2000))
        name = stem + ".jpg"
        im.save(folder / name, "JPEG", quality=85, optimize=True)
    else:
        name = stem + ext
        fs.save(folder / name)
    return name


# ---------- layout ----------
BASE = """<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>{{ title }} | Portfolio admin</title>
<style>
body{font:16px/1.5 system-ui,Segoe UI,Arial,sans-serif;margin:0;background:#f3f4f2;color:#1a1c1e}
header{background:#1a1c1e;color:#fff;padding:.8rem 1.5rem;display:flex;gap:1.5rem;align-items:center;flex-wrap:wrap}
header a{color:#fff;text-decoration:none}header b{margin-right:auto}
main{max-width:56rem;margin:1.5rem auto;padding:0 1rem}
.msg{background:#dfe9dc;border:1px solid #9bb594;padding:.6rem 1rem;margin-bottom:1rem}
label{display:block;font-weight:600;margin:1rem 0 .25rem}
input[type=text],input[type=email],input[type=number],textarea,select{width:100%;padding:.55rem;border:1px solid #b9bdbb;font:inherit;background:#fff}
textarea{min-height:7rem}
.row{display:grid;grid-template-columns:1fr 1fr;gap:1rem}
.hint{color:#5c6165;font-size:.9rem;font-weight:400}
.checks{display:flex;flex-wrap:wrap;gap:.4rem 1.2rem}.checks label{font-weight:400;margin:0;display:flex;gap:.35rem;align-items:center}
button,.btn{background:#2b4ba0;color:#fff;border:0;padding:.6rem 1.2rem;font:inherit;cursor:pointer;text-decoration:none;display:inline-block}
.btn.alt{background:#fff;color:#1a1c1e;border:1px solid #b9bdbb}.danger{background:#a33}
table{width:100%;border-collapse:collapse;background:#fff}td,th{padding:.6rem;border-bottom:1px solid #dcdfdd;text-align:left;vertical-align:middle}
td img{width:90px;height:60px;object-fit:cover;display:block;background:#ddd}
.thumbs{display:flex;flex-wrap:wrap;gap:.8rem}.thumbs label{font-weight:400;margin:0}.thumbs img{width:110px;height:75px;object-fit:cover;display:block}
form.inline{display:inline}
</style></head><body>
<header><b>Portfolio admin</b><a href="{{ url_for('dashboard') }}">Projects</a><a href="{{ url_for('profile') }}">Profile</a><a href="/" target="_blank">Open website</a></header>
<main>{% for m in msgs %}<div class="msg">{{ m }}</div>{% endfor %}{{ body|safe }}</main></body></html>"""


def page(title, tpl, **ctx):
    body = render_template_string(tpl, **ctx)
    return render_template_string(BASE, title=title, body=body, msgs=get_flashed_messages())


# ---------- site (preview) ----------
@app.route("/")
def site_home():
    return send_from_directory(SITE, "index.html")


@app.route("/<path:p>")
def site_file(p):
    return send_from_directory(SITE, p)


# ---------- admin: projects ----------
DASH = """<h1>Projects</h1><p><a class="btn" href="{{ url_for('project_new') }}">Add project</a></p>
{% if projects %}<table><tr><th></th><th>Title</th><th>Year</th><th>Type</th><th></th></tr>
{% for p in projects %}<tr><td><img src="/{{ p.cover }}" alt=""></td><td>{{ p.title }}</td><td>{{ p.year }}</td><td>{{ p.type }}</td>
<td><a class="btn alt" href="{{ url_for('project_edit', pid=p.id) }}">Edit</a>
<form class="inline" method="post" action="{{ url_for('project_delete', pid=p.id) }}" onsubmit="return confirm('Delete {{ p.title }}?')"><button class="danger">Delete</button></form></td></tr>{% endfor %}</table>
{% else %}<p>No projects yet.</p>{% endif %}"""

FORM = """<h1>{{ 'Edit project' if p.id else 'Add project' }}</h1>
<form method="post" enctype="multipart/form-data">
<label>Title</label><input type="text" name="title" value="{{ p.title }}" required>
<div class="row"><div><label>Year</label><input type="text" name="year" value="{{ p.year }}" placeholder="2025" required></div>
<div><label>Semester <span class="hint">(optional, e.g. 4.1)</span></label><input type="text" name="semester" value="{{ p.semester }}"></div></div>
<div class="row"><div><label>Type</label><input type="text" name="type" list="types" value="{{ p.type }}" placeholder="Residential"><datalist id="types">{% for t in types %}<option value="{{ t }}">{% endfor %}</datalist></div>
<div><label>Location</label><input type="text" name="location" value="{{ p.location }}" placeholder="City or site"></div></div>
<label>One-line summary</label><input type="text" name="summary" value="{{ p.summary }}">
<label>Description <span class="hint">(leave a blank line between paragraphs)</span></label><textarea name="description">{{ p.description }}</textarea>
<label>Tools used</label><div class="checks">{% for t in tools %}<label><input type="checkbox" name="tools" value="{{ t }}" {{ 'checked' if t in p.tools }}>{{ t }}</label>{% endfor %}</div>
<label>Other tools <span class="hint">(comma separated)</span></label><input type="text" name="other_tools" value="{{ other }}">
<label>Cover image {% if p.id %}<span class="hint">(upload only to replace the current one)</span>{% endif %}</label><input type="file" name="cover" accept="image/*">
<label>Gallery images <span class="hint">(plans, sections, renders, model photos; you can select many files)</span></label><input type="file" name="gallery" accept="image/*" multiple>
{% if p.images %}<label>Remove gallery images</label><div class="thumbs">{% for im in p.images %}<label><img src="/{{ im }}" alt=""><input type="checkbox" name="remove" value="{{ im }}"> remove</label>{% endfor %}</div>{% endif %}
<p style="margin-top:1.5rem"><button>Save project</button> <a class="btn alt" href="{{ url_for('dashboard') }}">Cancel</a></p></form>"""


def apply_project(p, form, files):
    p["title"] = form.get("title", "").strip()
    for k in ("year", "semester", "type", "location", "summary", "description"):
        p[k] = form.get(k, "").strip()
    other = [t.strip() for t in form.get("other_tools", "").split(",") if t.strip()]
    p["tools"] = form.getlist("tools") + other
    folder = IMG / p["id"]
    imgs = p.setdefault("images", [])
    for rel in form.getlist("remove"):
        if rel in imgs:
            imgs.remove(rel)
            drop(rel)
    up = files.get("cover")
    if up and up.filename:
        n = store(up, folder, "cover-" + uuid.uuid4().hex[:6])
        if n:
            if p.get("cover") and p["cover"] != PLACEHOLDER:
                drop(p["cover"])
            p["cover"] = f"images/projects/{p['id']}/{n}"
    for g in files.getlist("gallery"):
        if g and g.filename:
            n = store(g, folder, "img-" + uuid.uuid4().hex[:6])
            if n:
                imgs.append(f"images/projects/{p['id']}/{n}")
    if not p.get("cover"):
        p["cover"] = imgs.pop(0) if imgs else PLACEHOLDER


def form_view(p):
    other = ", ".join(t for t in p.get("tools", []) if t not in TOOLS)
    return page("Project", FORM, p=p, tools=TOOLS, types=TYPES, other=other)


@app.route("/admin/")
def dashboard():
    return page("Projects", DASH, projects=load()["projects"])


@app.route("/admin/project/new", methods=["GET", "POST"])
def project_new():
    blank = dict(id="", title="", year="", semester="", type="", location="", summary="", description="", tools=[], images=[], cover="")
    if request.method == "GET":
        return form_view(blank)
    data = load()
    title = request.form.get("title", "").strip()
    base = slugify(title)
    pid, n = base, 2
    while any(x["id"] == pid for x in data["projects"]) or (IMG / pid).exists():
        pid, n = f"{base}-{n}", n + 1
    p = dict(blank, id=pid)
    apply_project(p, request.form, request.files)
    data["projects"].insert(0, p)
    save(data)
    flash(f"Added: {p['title']}")
    return redirect(url_for("dashboard"))


@app.route("/admin/project/<pid>", methods=["GET", "POST"])
def project_edit(pid):
    data = load()
    p = next((x for x in data["projects"] if x["id"] == pid), None)
    if not p:
        abort(404)
    if request.method == "GET":
        return form_view(p)
    apply_project(p, request.form, request.files)
    save(data)
    flash(f"Saved: {p['title']}")
    return redirect(url_for("dashboard"))


@app.post("/admin/project/<pid>/delete")
def project_delete(pid):
    data = load()
    data["projects"] = [x for x in data["projects"] if x["id"] != pid]
    save(data)
    if re.fullmatch(r"[a-z0-9-]+", pid):
        shutil.rmtree(IMG / pid, ignore_errors=True)
    flash("Project deleted")
    return redirect(url_for("dashboard"))


# ---------- admin: profile ----------
PROFILE = """<h1>Profile</h1><form method="post" enctype="multipart/form-data">
<div class="row"><div><label>Full name</label><input type="text" name="name" value="{{ p.name }}"></div>
<div><label>Title</label><input type="text" name="title" value="{{ p.title }}"></div></div>
<div class="row"><div><label>Status</label><input type="text" name="status" value="{{ p.status }}"></div>
<div><label>University</label><input type="text" name="university" value="{{ p.university }}"></div></div>
<div class="row"><div><label>Email</label><input type="email" name="email" value="{{ p.email }}"></div>
<div><label>Phone</label><input type="text" name="phone" value="{{ p.phone }}"></div></div>
<div class="row"><div><label>City, country</label><input type="text" name="location" value="{{ p.location }}"></div>
<div><label>LinkedIn link</label><input type="text" name="linkedin" value="{{ p.linkedin }}"></div></div>
<div class="row"><div><label>Instagram link</label><input type="text" name="instagram" value="{{ p.instagram }}"></div>
<div><label>Behance link <span class="hint">(optional)</span></label><input type="text" name="behance" value="{{ p.behance }}"></div></div>
<label>Short intro (home page)</label><input type="text" name="intro" value="{{ p.intro }}">
<label>Bio <span class="hint">(blank line between paragraphs)</span></label><textarea name="bio" style="min-height:12rem">{{ p.bio }}</textarea>
<label>Portrait photo <span class="hint">(optional)</span></label><input type="file" name="portrait" accept="image/*">
<label>Education <span class="hint">(one per line: Degree | Institution | Period)</span></label><textarea name="education">{{ education }}</textarea>
<label>Software and skills <span class="hint">(one group per line: Group: item, item)</span></label><textarea name="software">{{ software }}</textarea>
<label>Awards and workshops <span class="hint">(one per line)</span></label><textarea name="awards">{{ awards }}</textarea>
<label>Languages <span class="hint">(comma separated)</span></label><input type="text" name="languages" value="{{ languages }}">
<p style="margin-top:1.5rem"><button>Save profile</button></p></form>"""


@app.route("/admin/profile", methods=["GET", "POST"])
def profile():
    data = load()
    p = data["profile"]
    if request.method == "POST":
        f = request.form
        for k in ("name", "title", "status", "university", "email", "phone", "location",
                  "linkedin", "instagram", "behance", "intro", "bio"):
            p[k] = f.get(k, "").strip()
        p["education"] = [dict(zip(("degree", "institution", "period"), [x.strip() for x in (l.split("|") + ["", ""])[:3]]))
                          for l in lines(f.get("education"))]
        p["software"] = [{"group": g.strip(), "items": [i.strip() for i in items.split(",") if i.strip()]}
                         for g, items in (l.split(":", 1) for l in lines(f.get("software")) if ":" in l)]
        p["awards"] = lines(f.get("awards"))
        p["languages"] = [x.strip() for x in f.get("languages", "").split(",") if x.strip()]
        up = request.files.get("portrait")
        if up and up.filename:
            n = store(up, SITE / "images", "portrait-" + uuid.uuid4().hex[:6])
            if n:
                p["portrait"] = "images/" + n
        save(data)
        flash("Profile saved")
        return redirect(url_for("profile"))
    return page("Profile", PROFILE, p=p,
                education="\n".join(" | ".join([e.get("degree", ""), e.get("institution", ""), e.get("period", "")]) for e in p.get("education", [])),
                software="\n".join(f"{g['group']}: {', '.join(g['items'])}" for g in p.get("software", [])),
                awards="\n".join(p.get("awards", [])), languages=", ".join(p.get("languages", [])))


if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    threading.Timer(1.0, lambda: webbrowser.open(f"http://127.0.0.1:{port}/admin/")).start()
    app.run(host="127.0.0.1", port=port, debug=False)
