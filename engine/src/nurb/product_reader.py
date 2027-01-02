"""What the page of a product in a shop says about it, in a process of its own: its name, its pictures and what it costs.

Like page_text.py: anybody can have written the page, so this process reads nothing else, reaches no network on a Mac or on
Linux, and is ended when it takes too long. Its address and the page come in, and one small JSON goes out.

A price counts only from what the shop itself writes down about this one product, and only when somebody who opens the page sees
the same number. Where a page leaves a doubt there is no price, and the reason instead.
"""

import html
import importlib.util
import json
import pathlib
import re
import sys
import urllib.parse

PICTURES, NUMBERS = 3, 800
ONES = {"Product", "ProductGroup", "ProductModel", "IndividualProduct"}
OTHERS = {"isRelatedTo", "isSimilarTo", "isAccessoryOrSparePartFor", "isConsumableFor", "itemListElement", "review"}  # what else such a page names
STOCK = {"instock": "in", "limitedavailability": "in", "onlineonly": "in", "instoreonly": "in", "outofstock": "out", "soldout": "out", "discontinued": "out",
         "backorder": "later", "preorder": "later", "presale": "later", "madetoorder": "later"}
PACK = re.compile(r"\bpack(?:ung)? (?:of|mit) (\d{1,4})\b|\bset of (\d{1,4})\b|\b(\d{1,4})[\s-]*(?:pack|pcs|pieces|count|batteries|stück|stk|er[- ]pack)\b", re.I)
FROM = re.compile(r"(?:\bab|\bfrom|\bas low as|\bstarting at|\bstarts at|\bà partir de|\bdesde)\s*(?:[$€£]|[A-Z]{3})?\s*$", re.I)
BY_SIZE = re.compile(r"\bzuschnitt\b|\bnach maß\b|\bcut to (?:size|length)\b|\bcustom (?:size|cut)\b|\bmade to measure\b", re.I)


def _all(value):
    return value if isinstance(value, list) else [] if value is None else [value]


def _plain(markup):
    return " ".join(html.unescape(re.sub(r"(?s)<[^>]*>", " ", str(markup or ""))).split())


def _kinds(one):
    return {str(kind).rsplit("/", 1)[-1] for kind in _all(one.get("@type"))}


def _amount(value):
    """12.5 from "12,50", "1.234,56" or 12.5."""
    said = re.sub(r"[^\d.,]", "", str("" if value is None else value))
    if "," in said and "." in said:
        said = said.replace(",", "") if said.rfind(".") > said.rfind(",") else said.replace(".", "").replace(",", ".")
    elif "," in said:
        said = said.replace(",", ".") if re.search(r",\d{1,2}$", said) else said.replace(",", "")
    try:
        number = float(said)
    except ValueError:
        return None
    return round(number, 4) if 0 < number < 1e6 else None


def _stock(value):
    return STOCK.get(re.sub(r"[\s_-]", "", str(value or "").rsplit("/", 1)[-1].lower()))


# ---------------------------------------------------------------- what the shop writes down for search engines


def _offers(given, version=""):
    out = []
    for one in _all(given):
        if not isinstance(one, dict):
            continue
        row = {"currency": one.get("priceCurrency"), "stock": _stock(one.get("availability")), "url": str(one.get("url") or ""), "version": str(one.get("name") or version or "")}
        if "AggregateOffer" in _kinds(one) or "lowPrice" in one:
            low, high = _amount(one.get("lowPrice")), _amount(one.get("highPrice"))
            if one.get("offers"):
                out += _offers(one["offers"], version)
            elif low:
                out.append({**row, "amount": low, "range": high not in (None, low)})
            continue
        amount = _amount(one.get("price"))
        for spec in _all(one.get("priceSpecification")):
            if not isinstance(spec, dict) or re.search(r"ListPrice|StrikethroughPrice", str(spec.get("priceType"))):
                continue
            least = spec.get("eligibleQuantity")
            if isinstance(least, dict) and (_amount(least.get("minValue") or least.get("value")) or 1) > 1:
                continue  # what one costs when somebody buys many
            amount = amount or _amount(spec.get("price"))
            row["currency"] = row["currency"] or spec.get("priceCurrency")
        if amount:
            out.append({**row, "amount": amount, "range": False})
    return out


def _pictures(one):
    found = [each.get("contentUrl") or each.get("url") if isinstance(each, dict) else each for each in _all(one.get("image"))]
    return [" ".join(link.split()) for link in found if isinstance(link, str) and link.strip()]


def _written(text):
    """[{"name", "offers", "pictures"}] of each product in the page's JSON."""
    out = []
    for block in re.findall(r"""<script\b[^>]*application/ld\+json[^>]*>(.*?)</script""", text, re.I | re.S):
        for said in (block, re.sub(r"[\x00-\x1f]+", " ", block), html.unescape(block)):
            try:
                todo = [json.loads(said)]
                break
            except (ValueError, RecursionError):
                todo = []
        while todo:
            one = todo.pop(0)
            if isinstance(one, list):
                todo = one + todo
            elif isinstance(one, dict) and _kinds(one) & ONES:
                versions = [each for each in _all(one.get("hasVariant")) if isinstance(each, dict)]
                out.append({"name": _plain(one.get("name")), "offers": _offers(one.get("offers"), one.get("name")) + [row for each in versions for row in _offers(each.get("offers"), each.get("name"))],
                            "pictures": _pictures(one) or [link for each in versions for link in _pictures(each)]})
            elif isinstance(one, dict):
                todo += [value for key, value in one.items() if key not in OTHERS and isinstance(value, (list, dict))]
    return out


def _attributes(tag):
    return {key.lower(): html.unescape(value) for key, _, value in re.findall(r"""([\w:-]+)\s*=\s*(["'])(.*?)\2""", tag, re.S)}


def _marked(text):
    """The same for a page that marks its product in the markup itself: the first of each, because others follow further down."""
    start = re.search(r"""itemtype\s*=\s*["']https?://schema\.org/Product["']""", text, re.I)
    if not start:
        return []
    said, pictures = {}, []
    for _, tag, inside in re.findall(r"<(\w+)\b([^>]*\bitemprop\s*=[^>]*)>([^<]*)", text[start.start():]):
        given = _attributes(tag)
        what, value = given.get("itemprop", "").lower(), given.get("content") or given.get("href") or given.get("src") or inside
        if what == "image":
            if "price" not in said:  # those of other products come after it
                pictures.append(value.strip())
        elif value.strip():
            said.setdefault(what, value.strip())
    amount = _amount(said.get("price"))
    offers = [{"amount": amount, "currency": said.get("pricecurrency"), "stock": _stock(said.get("availability")), "url": "", "version": "", "range": False}] if amount else []
    return [{"marked": True, "name": _plain(said.get("name")), "offers": offers, "pictures": [link for link in pictures if link]}]


def _shared(text):
    """What it gives to whoever shows a link to it. Its picture is often the shop's own, so it is none of the product's."""
    given = {}
    for tag in re.findall(r"<meta\b[^>]*>", text, re.I):
        one = _attributes(tag)
        given.setdefault((one.get("property") or one.get("name") or "").lower(), one.get("content", ""))
    for kind in ("product", "og"):
        if amount := _amount(given.get(f"{kind}:price:amount")):
            offer = {"amount": amount, "currency": given.get(f"{kind}:price:currency"), "stock": _stock(given.get(f"{kind}:availability")), "url": "", "version": "", "range": False}
            return [{"name": _plain(given.get("og:title")), "offers": [offer], "pictures": []}]
    return []


# ---------------------------------------------------------------- what somebody sees


def _seen(text):
    return _plain(re.sub(r"(?is)<(script|style|noscript|template)\b.*?</\1\s*>", " ", text))


def _places(amount, seen):
    """Where this number stands on the page, however it writes it."""
    usual = f"{amount:,.2f}"
    forms = {f"{amount:.2f}", usual, f"{amount:.2f}".replace(".", ","), usual.translate(str.maketrans(",.", ".,"))} | ({f"{amount:g}"} if amount == int(amount) or round(amount, 2) != amount else set())
    return [found.start() for form in forms for found in re.finditer(rf"(?<![\d.,]){re.escape(form)}(?!\d)", seen)]


def _price(offers, seen, url, name):
    """(what one of it costs, or None, and then why)."""
    if not offers:
        return None, "its page names no price"
    picked = re.search(r"[?&]variant=(\d+)", url)
    offers = [one for one in offers if picked and picked[1] in one["url"]] or offers
    if BY_SIZE.search(name):
        return None, "it is sold by its size"
    offers = [one for one in offers if not one["range"]]
    if not offers:
        return None, "it comes in versions that cost differently"
    offers = [one for one in offers if _places(one["amount"], seen)]
    if not offers:
        return None, "nobody sees that price on its page"
    each = None
    if len({(one["amount"], one["currency"]) for one in offers}) > 1:
        packs = [(_pack(one["version"]), n) for n, one in enumerate(offers)]
        if not all(many for many, _ in packs):
            return None, "it comes in versions that cost differently"
        each, n = min(packs)
        offers = [offers[n]]
    one = next((one for one in offers if one["stock"] == "in"), offers[0])
    first = min(_places(one["amount"], seen))  # further down it stands beside other products too
    if FROM.search(seen[max(0, first - 24):first]):
        return None, "its page only says from which price"
    if not re.fullmatch(r"[A-Z]{3}", str(one["currency"])):
        return None, "its page doesn't say in which money"
    return {"amount": one["amount"], "currency": one["currency"], "for": each or _pack(name) or 1, "stock": one["stock"]}, None


def _numbers(seen, url):
    """Each number of a part or a model that stands on the page, as one word: "KY-040" is ky040. A name that has one is told by it."""
    found = re.findall(r"[A-Za-z0-9]+(?:-[A-Za-z0-9]+)*", f"{urllib.parse.urlsplit(url).path} {seen}")
    return list(dict.fromkeys(word.replace("-", "").lower() for word in found if sum(letter.isdigit() for letter in word) > 1 and len(word) > 2))[:NUMBERS]


def _pack(name):
    found = PACK.search(name)
    return int(next(many for many in found.groups() if many)) or None if found else None


def read(page, url=""):
    text = page.decode("utf-8", "replace")
    headed, called = (_plain(found[1]) if (found := re.search(rf"(?is)<{tag}\b[^>]*>(.*?)</{tag}", text)) else "" for tag in ("h1", "title"))
    title = headed or called
    alike = lambda one: bool(one["name"]) and (one["name"].casefold() in title.casefold() or title.casefold() in one["name"].casefold())  # noqa: E731
    seen = _seen(text)
    numbers = _numbers(seen, url)
    found = _written(text)
    if not any(one["offers"] for one in found):
        found = _marked(text) or found
    if not any(one["offers"] for one in found):
        shared = _shared(text)
        found = [{**shared[0], "pictures": next((one["pictures"] for one in found if alike(one)), [])}] if shared else found
    if len(found) > 1:  # a page with more than one is about the one in its title, and a list of them about none
        found = ([one for one in found if alike(one) and one["offers"]] or [one for one in found if alike(one)])[:1]
        if not found:
            return {"name": title or None, "pictures": [], "numbers": numbers, "price": None, "why": "its page is about more than one product"}
    one = found[0] if found else {"name": "", "offers": [], "pictures": []}
    # A kit, a pack or another version is told from the name, and shops leave the last words out of what they write down.
    # Marked in the page itself, the first name can be its maker's.
    name = title if title and (not alike(one) if one.get("marked") else headed and one["name"].casefold() in title.casefold()) else one["name"] or title
    price, why = _price(one["offers"], seen, url, name)
    return {"name": name or None, "pictures": list(dict.fromkeys(one["pictures"]))[:PICTURES], "numbers": numbers, "price": price, "why": why}


if __name__ == "__main__":
    spec = importlib.util.spec_from_file_location("sandbox", pathlib.Path(__file__).with_name("sandbox.py"))
    walls = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(walls)
    walls.confine(read=[], write=[])
    address, _, page = sys.stdin.buffer.read().partition(b"\n")
    sys.stdout.buffer.write(json.dumps(read(page, address.decode("utf-8", "replace"))).encode())
