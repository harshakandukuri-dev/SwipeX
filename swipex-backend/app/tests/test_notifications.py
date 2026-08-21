import uuid
from .conftest import client


def _register(role: str):
    suffix = uuid.uuid4().hex[:8]
    payload = {
        "username": f"{role}_{suffix}",
        "email": f"{role}_{suffix}@example.com",
        "password": "password123",
        "full_name": f"Test {role.title()}",
        "role": role,
    }
    res = client.post("/api/v1/auth/register", json=payload)
    assert res.status_code == 201, res.text
    token = res.json()["access_token"]
    return {"Authorization": f"Bearer {token}"}


def test_new_applicant_notifies_recruiter():
    recruiter_headers = _register("recruiter")
    seeker_headers = _register("job_seeker")

    job_res = client.post(
        "/api/v1/jobs",
        json={"title": "Backend Engineer", "skills": ["Python"], "salary_min": 100000, "salary_max": 150000},
        headers=recruiter_headers,
    )
    assert job_res.status_code == 201, job_res.text
    job_id = job_res.json()["id"]

    swipe_res = client.post(
        "/api/v1/swipes",
        json={"job_id": job_id, "direction": "RIGHT"},
        headers=seeker_headers,
    )
    assert swipe_res.status_code == 201, swipe_res.text

    notif_res = client.get("/api/v1/notifications", headers=recruiter_headers)
    assert notif_res.status_code == 200
    notifs = notif_res.json()
    assert len(notifs) == 1
    assert notifs[0]["type"] == "NEW_APPLICANT"
    assert notifs[0]["is_read"] is False

    unread_res = client.get("/api/v1/notifications/unread-count", headers=recruiter_headers)
    assert unread_res.json()["unread"] == 1

    # mark as read
    mark_res = client.put(f"/api/v1/notifications/{notifs[0]['id']}/read", headers=recruiter_headers)
    assert mark_res.status_code == 200
    assert mark_res.json()["is_read"] is True

    unread_res_2 = client.get("/api/v1/notifications/unread-count", headers=recruiter_headers)
    assert unread_res_2.json()["unread"] == 0


def test_status_change_notifies_job_seeker():
    recruiter_headers = _register("recruiter")
    seeker_headers = _register("job_seeker")

    job_res = client.post(
        "/api/v1/jobs",
        json={"title": "Frontend Engineer", "skills": ["React"], "salary_min": 90000, "salary_max": 130000},
        headers=recruiter_headers,
    )
    job_id = job_res.json()["id"]

    client.post("/api/v1/swipes", json={"job_id": job_id, "direction": "RIGHT"}, headers=seeker_headers)

    applicants_res = client.get(f"/api/v1/applications/job/{job_id}", headers=recruiter_headers)
    application_id = applicants_res.json()[0]["id"]

    update_res = client.put(
        f"/api/v1/applications/{application_id}/status",
        json={"status": "SHORTLISTED"},
        headers=recruiter_headers,
    )
    assert update_res.status_code == 200, update_res.text

    notif_res = client.get("/api/v1/notifications", headers=seeker_headers)
    notifs = notif_res.json()
    status_notifs = [n for n in notifs if n["type"] == "STATUS_CHANGE"]
    assert len(status_notifs) == 1
    assert "SHORTLISTED" in status_notifs[0]["message"]
