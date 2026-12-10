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
