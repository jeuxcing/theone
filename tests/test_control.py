"""Tests du serveur de commandes du jeu."""
import socket

import pytest

from j5e.control.NetworkControler import NetworkControler


class DeadSocket:
    """Liaison vers un panneau admin arrete : l'envoi echoue comme dans la vraie vie."""

    def __init__(self, error):
        self.error = error
        self.closed = False

    def sendall(self, data):
        raise self.error

    def close(self):
        self.closed = True


@pytest.mark.parametrize("error", [ConnectionResetError(104, "Connection reset by peer"),
                                   BrokenPipeError(32, "Broken pipe")])
def test_dead_admin_panel_is_forgotten(error):
    ctrl = NetworkControler(game=None)
    dead = DeadSocket(error)
    alive_game_side, alive_panel_side = socket.socketpair()
    ctrl.update_sockets = [dead, alive_game_side]

    for _ in range(3):
        ctrl.send_update("{}")

    # Pas d'exception, la liaison morte est oubliee et fermee, l'autre panneau recoit tout
    assert ctrl.update_sockets == [alive_game_side]
    assert dead.closed
    alive_panel_side.settimeout(1)
    assert alive_panel_side.recv(100) == b"{}\n{}\n{}\n"
    alive_game_side.close()
    alive_panel_side.close()
