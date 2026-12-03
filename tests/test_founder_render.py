import json
import httpx
import pytest
from scripts import founder_render


def service_api():
    state = {"HELIO_FOUNDER_USER_IDS": "usr_existing123", "HELIO_FOUNDER_TOTP_SECRETS": json.dumps({"usr_existing123": "EXISTING_PRIVATE_TEST_SECRET"})}
    writes = []
    def handler(request):
        if request.url.path == "/v1/services/srv-test":
            return httpx.Response(200, json={"name": "Test app", "ownerId": "tea-test"})
        key = request.url.path.rsplit("/", 1)[1]
        if request.method == "PUT":
            writes.append(key); state[key] = json.loads(request.content)["value"]
        return httpx.Response(200, json={"key": key, "value": state[key]})
    return state, writes, httpx.Client(base_url="https://api.render.com/v1", transport=httpx.MockTransport(handler))


def test_preview_is_read_only_and_apply_preserves_existing_founders(capsys):
    state, writes, client = service_api()
    with client:
        founder_render.configure(client, "srv-test", "tea-test", "usr_new123456", "PRIVATE_TEST_SECRET")
        assert writes == []
        founder_render.configure(client, "srv-test", "tea-test", "usr_new123456", "PRIVATE_TEST_SECRET", apply=True)
    assert writes == ["HELIO_FOUNDER_TOTP_SECRETS", "HELIO_FOUNDER_USER_IDS"]
    assert set(state["HELIO_FOUNDER_USER_IDS"].split(",")) == {"usr_existing123", "usr_new123456"}
    assert json.loads(state["HELIO_FOUNDER_TOTP_SECRETS"])["usr_existing123"] == "EXISTING_PRIVATE_TEST_SECRET"
    assert "SECRET" not in capsys.readouterr().out


def test_wrong_workspace_and_accidental_key_rotation_are_rejected():
    state, writes, client = service_api()
    with client:
        with pytest.raises(ValueError):
            founder_render.configure(client, "srv-test", "tea-other", "usr_new123456", "PRIVATE_TEST_SECRET", apply=True)
        with pytest.raises(ValueError):
            founder_render.configure(client, "srv-test", "tea-test", "usr_existing123", "DIFFERENT_SECRET", apply=True)
    assert writes == []


def test_partial_failure_never_grants_user_id():
    writes=[]
    def handler(request):
        if request.url.path == "/v1/services/srv-test": return httpx.Response(200,json={"ownerId":"tea-test"})
        if request.method == "GET": return httpx.Response(404)
        writes.append(request.url.path.rsplit("/",1)[1]); return httpx.Response(500)
    with httpx.Client(base_url="https://api.render.com/v1", transport=httpx.MockTransport(handler)) as client:
        with pytest.raises(ValueError):
            founder_render.configure(client,"srv-test","tea-test","usr_new123456","PRIVATE_TEST_SECRET",apply=True)
    assert writes == ["HELIO_FOUNDER_TOTP_SECRETS"]
