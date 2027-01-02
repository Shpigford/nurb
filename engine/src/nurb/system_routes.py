"""What the screen that publishes a system works with. Nothing here leaves the computer, as under `/publishing` of a part."""

import base64
import hashlib
import io
import json

from starlette.responses import JSONResponse, Response
from starlette.routing import Route

from . import db, goes_with, in_use, many_designs, publish_desk, published, saved_sizes, share, stand_ins, system_desk, system_on, system_texts
from .project_files import Refused


def _its(conn, project_id):
    project, system = db.get_project(conn, project_id), system_desk._of(conn, project_id)
    if project is None or system is None:
        raise Refused("This isn’t a system any more.")
    link = conn.execute("SELECT * FROM system_links WHERE project_id = ? AND made = 'other'", (project_id,)).fetchone()
    return project, system, "other" if link else "own"


def told(conn, project_id):
    """The screen as it opens, before anything is made ready."""
    project, system, made = _its(conn, project_id)
    parts, first = system_desk.parts_of(conn, project_id, system, made)
    many = many_designs.is_many(system)
    words, needs = system_desk.draft(project_id), goes_with.Needs(conn, project_id)
    buy = system["base"]["name"] if system["base"] and system["base"]["how"] == "bought" else None
    drawn = buy and system_desk.bought(conn, project_id)
    return {
        "empty": [] if many else stand_ins.empty(system, conn, project_id, parts),
        "title": project["name"], "words": words, "found": system_desk.keep(project_id, words) if words else [], "whole": system["whole"], "facts": system_desk.facts(system), "invented": system["invented"],
        "parts": [one.told() | system_texts.told(one.row["id"]) | {"needs": needs.told(needs.of(one.row["name"]))} for one in parts], "first": [one.told() | {"test": system_desk._is_test(one.row["name"]), "said": system_desk.first_said(one, one.run and _size(one.run))} for one in first],
        "nc": (under := system_on.below(conn, project_id)) is not None and under["license"] == published.LICENSES[1],
        "buy": buy, "buy_picture": f"data:image/png;base64,{base64.b64encode(drawn).decode()}" if drawn else None,
    }


def _size(run):
    return json.loads(run["stats"] or "{}").get("bbox")


def picture(conn, project_id, ids):
    """The whole with these parts in it, as its page shows it, or None."""
    from . import wholes

    if many_designs.is_many(system_desk._of(conn, project_id)):
        pngs = [_by_itself(conn, run) for id in ids[: many_designs.SHOWN] if (run := db.latest_ok_run(conn, id)) is not None]
        return pngs[0] if len(ids) == 1 and pngs else many_designs.picture(pngs) if pngs else None
    runs = {id: run for id in ids if (run := db.latest_ok_run(conn, id)) is not None}
    key = "public-" + hashlib.sha256(json.dumps([wholes.VERSION, system_desk._shared(conn, project_id), sorted((id, run["id"]) for id, run in runs.items())], sort_keys=True).encode()).hexdigest()[:32]
    if png := saved_sizes.kept(key, False):
        return png
    glb, _ = wholes.public(conn, project_id, list(runs))
    if glb is None:
        return None
    from . import engine_run

    with engine_run.store_released():
        png = share.cutout(glb)
        saved_sizes.keep(key, False, png)
    return png


def _by_itself(conn, run):
    """One design as its page shows it, small enough for a list of a hundred."""
    from PIL import Image

    from . import engine_run

    key = f"design-{run['id']}"
    if png := saved_sizes.kept(key, False):
        return png
    (source,) = conn.execute("SELECT source FROM part_revisions WHERE id = ?", (run["revision_id"],)).fetchone()
    with engine_run.store_released():
        shot = Image.open(io.BytesIO(share.cutout(in_use.scene(run["glb"], source, public=True)))).convert("RGBA")
        shot.thumbnail((480, 480), Image.LANCZOS)
        shot.save(out := io.BytesIO(), "PNG")
        saved_sizes.keep(key, False, png := out.getvalue())
    return png


def routes(on_desk, body_of, answering, refused):
    async def shown(request):
        return JSONResponse(await on_desk(lambda conn: told(conn, request.path_params["project_id"])))

    async def words(request):
        sent = await body_of(request)
        return JSONResponse({"found": await on_desk(lambda conn: system_desk.keep(_its(conn, request.path_params["project_id"])[0]["id"], sent))})

    async def text(request):
        sent = await body_of(request)
        if not isinstance(sent.get("about"), str):
            raise refused(422, "A text is words.")
        found = await on_desk(lambda conn: system_texts.keep(conn, _its(conn, request.path_params["project_id"])[0]["id"], request.path_params["part_id"], sent["about"], sent.get("drafted") is True))
        return JSONResponse({"found": found})

    async def texts_seen(request):
        await on_desk(lambda conn: system_texts.seen(conn, _its(conn, request.path_params["project_id"])[0]["id"]))
        return JSONResponse({})

    async def texts_asked(request):
        sent = await body_of(request)
        ids = [one for one in sent.get("parts") or () if isinstance(one, str)]
        return JSONResponse({"portions": await on_desk(lambda conn: system_texts.asked(conn, _its(conn, request.path_params["project_id"])[0]["id"], ids))})

    async def ready(request):
        sent = await body_of(request)
        return JSONResponse(await on_desk(lambda conn: system_desk.ready(conn, _its(conn, request.path_params["project_id"])[0]["id"], sent.get("part"))))

    async def pack(request):
        sent = await body_of(request)
        ids = [one for one in sent.get("parts") or () if isinstance(one, str)]

        def work(conn):
            project, system, made = _its(conn, request.path_params["project_id"])
            if sent.get("whole") is True and made == "own":
                ids.extend(one.row["id"] for one in system_desk.parts_of(conn, project["id"], system)[1])
            return {"stamp": system_desk.stamp(conn, project["id"], ids, system_desk.draft(project["id"]))}

        return JSONResponse(await on_desk(work))

    async def whole(request):
        ids = [one for one in request.query_params.get("parts", "").split(",") if one]
        png = await on_desk(lambda conn: picture(conn, _its(conn, request.path_params["project_id"])[0]["id"], ids))
        if png is None:
            raise refused(404, "Nothing in it goes together yet.")
        return Response(png, media_type="image/png", headers={"Cache-Control": "no-store"})

    async def photo(request):
        data = await request.body()
        if len(data) > 60 * 1024 * 1024:
            raise refused(413, "This photo is too big. Make it smaller first.")
        id = await on_desk(lambda conn: _its(conn, request.path_params["project_id"])[0]["id"])
        return JSONResponse({"name": await on_desk(lambda: publish_desk.add_photo(id, data), store=False)}, status_code=201)

    async def photo_shown(request):
        id = await on_desk(lambda conn: _its(conn, request.path_params["project_id"])[0]["id"])
        data = publish_desk.photo(id, request.path_params["name"])
        if data is None:
            raise refused(404, "no such photo")
        return Response(data, media_type="image/jpeg", headers={"Cache-Control": "no-store"})

    async def film(request):
        data, part, path = await request.body(), request.path_params["part_id"], f"{request.path_params['film']}.mp4"
        project = await on_desk(lambda conn: _its(conn, request.path_params["project_id"])[0]["id"])
        await on_desk(lambda: system_desk.add_film(project, part, path, request.query_params.get("title", ""), data), store=False)
        return JSONResponse({}, status_code=201)

    at = "/api/projects/{project_id}/publishing"
    return [
        Route(at, endpoint=answering(shown)),
        Route(f"{at}/words", endpoint=answering(words), methods=["PUT"]),
        Route(f"{at}/texts/seen", endpoint=answering(texts_seen), methods=["POST"]),
        Route(f"{at}/texts/asked", endpoint=answering(texts_asked), methods=["POST"]),
        Route(f"{at}/texts/{{part_id}}", endpoint=answering(text), methods=["PUT"]),
        Route(f"{at}/ready", endpoint=answering(ready), methods=["POST"]),
        Route(f"{at}/pack", endpoint=answering(pack), methods=["POST"]),
        Route(f"{at}/whole.png", endpoint=answering(whole)),
        Route(f"{at}/videos/{{part_id}}/{{film}}.mp4", endpoint=answering(film), methods=["PUT"]),
        Route(f"{at}/photos", endpoint=answering(photo), methods=["POST"]),
        Route(f"{at}/photos/{{name}}.jpg", endpoint=answering(photo_shown)),
    ]
