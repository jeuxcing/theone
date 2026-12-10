"""Tests du panneau admin : la page web doit etre servie quel que soit le dossier de lancement."""
import pytest

from j5e.admin.AdminFlask import ServerFlask


@pytest.fixture
def client(tmp_path, monkeypatch):
    # Lancement depuis un dossier quelconque, pas depuis theone/
    monkeypatch.chdir(tmp_path)
    server = ServerFlask(port=0)
    server.init()
    yield server.app.test_client()
    server.stop()


def test_index_served(client):
    response = client.get("/")
    assert response.status_code == 200
    assert b"<script src=\"main.js\">" in response.data


@pytest.mark.parametrize("name", ["grid.js", "controller.js", "push.js", "main.js", "grid.css"])
def test_static_files_served(client, name):
    assert client.get(f"/{name}").status_code == 200


@pytest.fixture
def server(tmp_path, monkeypatch):
    monkeypatch.chdir(tmp_path)
    server = ServerFlask(port=0)
    server.init()
    yield server
    server.stop()


def as_text(chunk):
    return chunk.decode() if isinstance(chunk, bytes) else chunk


def open_sse(client):
    """Ouvre le flux comme le ferait une page : renvoie la reponse et ses morceaux."""
    response = client.get("/abonnementSSE", buffered=False)
    return response, iter(response.response)


def test_sse_opens_without_waiting_for_the_game(server):
    response, chunks = open_sse(server.app.test_client())
    # Un commentaire SSE arrive tout de suite : la page sait que la connexion est ouverte
    assert as_text(next(chunks)).startswith(":")
    response.close()


def test_connected_pages_get_every_message(server):
    pages = [open_sse(server.app.test_client()) for _ in range(2)]
    for _, chunks in pages:
        next(chunks)
    server.broadcast('{"etat": 1}')
    for response, chunks in pages:
        assert as_text(next(chunks)) == 'data: {"etat": 1}\n\n'
        response.close()


def test_no_backlog_when_no_page_is_open(server):
    # Messages envoyes par le jeu alors qu'aucune page n'est ouverte
    for i in range(100):
        server.broadcast(f'{{"etat": {i}}}')
    response, chunks = open_sse(server.app.test_client())
    next(chunks)
    # La page ne recoit pas l'historique : seulement les messages suivants
    server.broadcast('{"etat": "nouveau"}')
    assert as_text(next(chunks)) == 'data: {"etat": "nouveau"}\n\n'
    response.close()
