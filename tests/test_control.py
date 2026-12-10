"""Tests du serveur de commandes du jeu."""
import socket

import pytest

from j5e.control.NetworkControler import ClientThread, NetworkControler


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


class RecordingGame:
    """Faux moteur : garde les appels recus."""

    def __init__(self):
        self.calls = []

    def change_ring_rotation(self, row, col):
        self.calls.append(("rotation", row, col))

    def set_current_lvl(self, idx):
        self.calls.append(("load_lvl", idx))


@pytest.mark.parametrize("cmd, call", [
    ("rotation&row=0&col=1", ("rotation", 0, 1)),
    ("load_lvl&idx=2", ("load_lvl", 2)),
])
def test_commands_from_admin_panel(cmd, call):
    # Les commandes telles que les envoient les boutons de la page
    game = RecordingGame()
    a, b = socket.socketpair()
    with a, b:
        ClientThread(a, game, None).parse_cmd(cmd)
    assert game.calls == [call]
