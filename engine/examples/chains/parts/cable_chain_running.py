from nurb import *


@assembly
def cable_chain_running(travel=0.0):
    """The cable chain as it runs: fixed end down, a U-turn, the moving end riding on top.

    travel: how far the moving end has gone, mm
    """
    return bend_chain(use("cable_chain"), travel)
