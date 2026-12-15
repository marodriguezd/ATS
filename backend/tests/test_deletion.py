"""Real deletion (audit X-17/BE-13): per-analysis, per-resume, per-job
and total wipe. The analyses table must not be write-only anymore.
"""

CV = (
    b"Alex Example\nalex@example.com | +34 600 111 222\n\nWORK EXPERIENCE\n"
    b"Built APIs.\n\nEDUCATION\nDAM.\n\nTECHNICAL SKILLS\nPython."
)


def _upload_and_audit(client) -> tuple[int, int]:
    r = client.post("/api/resumes/upload", files={"file": ("cv.txt", CV, "text/plain")})
    assert r.status_code == 200, r.text
    rid = r.json()["id"]
    a = client.post(
        "/api/audit/run", json={"resume_id": rid, "job_text": "We require Python."}
    )
    assert a.status_code == 200, a.text
    return rid, a.json()["analysis_id"]


def test_list_and_delete_single_analysis(client):
    rid, aid = _upload_and_audit(client)
    listed = client.get("/api/audit/analyses")
    assert listed.status_code == 200
    rows = listed.json()
    assert [row["id"] for row in rows] == [aid]
    assert rows[0]["resume_id"] == rid
    assert rows[0]["resume_title"]

    d = client.delete(f"/api/audit/analyses/{aid}")
    assert d.status_code == 200
    assert client.get("/api/audit/analyses").json() == []
    # The resume itself survives an analysis deletion.
    assert client.get(f"/api/resumes/{rid}").status_code == 200
    # Deleting again is a 404, not a fake success.
    assert client.delete(f"/api/audit/analyses/{aid}").status_code == 404


def test_delete_resume_cascades_its_analyses(client):
    rid, _aid = _upload_and_audit(client)
    d = client.delete(f"/api/resumes/{rid}")
    assert d.status_code == 200
    assert client.get(f"/api/resumes/{rid}").status_code == 404
    assert client.get("/api/audit/analyses").json() == []
    assert client.delete(f"/api/resumes/{rid}").status_code == 404


def test_delete_job_unlinks_but_keeps_analyses(client):
    j = client.post(
        "/api/jobs/", json={"title": "Backend", "raw_text": "We require Python."}
    )
    assert j.status_code == 200, j.text
    jid = j.json()["id"]
    r = client.post("/api/resumes/upload", files={"file": ("cv.txt", CV, "text/plain")})
    rid = r.json()["id"]
    a = client.post("/api/audit/run", json={"resume_id": rid, "job_id": jid})
    assert a.status_code == 200, a.text

    d = client.delete(f"/api/jobs/{jid}")
    assert d.status_code == 200
    assert client.get(f"/api/jobs/{jid}").status_code == 404
    rows = client.get("/api/audit/analyses").json()
    assert len(rows) == 1
    assert rows[0]["job_id"] is None
    assert client.delete(f"/api/jobs/{jid}").status_code == 404


def test_wipe_all_data(client):
    _upload_and_audit(client)
    client.post(
        "/api/jobs/", json={"title": "Backend", "raw_text": "We require Python."}
    )
    w = client.delete("/api/settings/data")
    assert w.status_code == 200
    body = w.json()
    assert body["status"] == "wiped"
    assert body["resumes"] == 1 and body["jobs"] == 1 and body["analyses"] == 1
    assert client.get("/api/resumes/").json() == []
    assert client.get("/api/jobs/").json() == []
    assert client.get("/api/audit/analyses").json() == []


def test_cors_preflight_allows_delete(client):
    # The deletion endpoints are useless to the browser client if the
    # CORS preflight rejects the DELETE method (regression: PR #10
    # added DELETE routes while allow_methods stayed GET/POST).
    r = client.options(
        "/api/audit/analyses/1",
        headers={
            "Origin": "http://localhost:3000",
            "Access-Control-Request-Method": "DELETE",
        },
    )
    assert r.status_code == 200, r.text
    assert "DELETE" in r.headers.get("access-control-allow-methods", "")
