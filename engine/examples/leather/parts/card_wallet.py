from nurb import *


@assembly
def card_wallet(tall=100.0, half=72.0, outside=1.4, inside=1.0, cards=2.5):
    """A wallet that folds over two pockets, with room for a few cards in each."""
    gap = 2 * inside + cards
    body = leather_fold([half, (180, gap / 2), half], tall, outside)
    pocket = leather(Rectangle(half - 8, tall), inside)
    low = Pos((half - 8) / 2, 0, 0) * pocket
    high = Pos(0, 0, gap - inside) * low
    pieces, threads = [low, high], []
    for n in (0, 1):
        body, pieces[n], thread = leather_stitch(body, pieces[n], along=leather_edge(pieces[n], 3.5, open="right"), spacing=3, thread=0.6)
        threads.append(thread)
    return [
        made(body, "leather", "Outside", material="vegetable-tanned leather"),
        *(made(piece, "leather", "Pocket", material="vegetable-tanned leather, thin") for piece in pieces), *threads,
    ]
