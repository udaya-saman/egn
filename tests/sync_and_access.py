"""Run against an HTTP-served eGrama checkout in a disposable browser context."""

from playwright.sync_api import sync_playwright
import json, pathlib
import os
import shutil
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
URL = os.getenv("EGRAMA_TEST_URL", "http://localhost:3000/")
with tempfile.TemporaryDirectory() as temp, sync_playwright() as test:
    b = test.chromium.launch(
        executable_path=shutil.which("chromium"), args=["--no-sandbox"]
    )
    c = b.new_context(viewport={"width": 390, "height": 844}, accept_downloads=True)
    p = c.new_page()
    errors = []
    p.on("pageerror", lambda e: errors.append(str(e)))
    p.goto(URL)
    p.wait_for_selector("h1")
    p.evaluate(
        """async()=>{const db=await import('./store.js');await db.setup('officer','test-private-pass',{division:'Test GN',number:'007',secretariat:'Test DS',district:'Test district',province:'Test province',officer:'Test Officer'});localStorage.setItem('egn-language','en')}"""
    )

    def click(a):
        p.locator(f'[data-action="{a}"]').first.click()

    def fill(k, v):
        p.locator(f'dialog [name="{k}"]').fill(v)

    def submit():
        p.locator("dialog [type=submit]").click()

    def saved():
        submit()
        p.locator("dialog[open]").wait_for(state="hidden")

    def go(k):
        p.evaluate("(k)=>location.hash=k", k)
        p.wait_for_timeout(70)

    def login(p, user="officer", pw="test-private-pass"):
        p.locator("[data-action=login]").click()
        p.locator("[name=username]").select_option(user)
        p.locator("[name=password]").fill(pw)
        p.locator("[type=submit]").click()
        p.locator("dialog[open]").wait_for(state="hidden")

    p.reload()
    login(p)
    go("registry")

    def csv(data):
        click("importregistry")
        p.locator("[name=file]").set_input_files(
            {"name": "office.csv", "mimeType": "text/csv", "buffer": data.encode()}
        )
        submit()

    headers = "electorID,fullName,divisionNumber,nic,address\r\n"
    csv(
        headers
        + '0001,"Resident, One",007,012345678V,"Line 1\nLine 2"\r\n0002,Other Area,008,,'
    )
    p.get_by_text("1 matching electors").wait_for()
    saved()
    click("elector")
    assert p.locator("dialog").get_by_text("Line 1 Line 2").is_visible()
    click("close")
    for bad in [
        headers + "0001,First,007,,\n0001,Duplicate,007,,",
        headers + "0001,Other,008,,",
        "name\nInvalid",
        headers + '1,"Unclosed,007,,',
    ]:
        csv(bad)
        p.locator(".error:not(:empty)").wait_for()
        click("close")
        assert p.locator("tbody tr").count() == 1
    print(
        "CSV quoting, division scoping, duplicate, missing headers, empty match and failure atomicity passed"
    )
    go("settings")
    click("google-config")
    fill("clientId", "123-test.apps.googleusercontent.com")
    fill("sheetId", "fixture")
    saved()
    c.route(
        "https://accounts.google.com/gsi/client",
        lambda r: r.fulfill(
            content_type="application/javascript",
            body="""window.google={accounts:{oauth2:{initTokenClient(options){return {requestAccessToken(){options.callback({access_token:'synthetic-test-token',expires_in:3600})}}},revoke(t,done){done()}}}}""",
        ),
    )
    mode = {"http": 200}

    def sheets(r):
        assert r.request.headers.get("authorization") == "Bearer synthetic-test-token"
        r.fulfill(
            status=mode["http"],
            json={
                "values": [
                    ["electorID", "fullName", "divisionNumber"],
                    ["9", "Remote fixture", "007"],
                    ["8", "Excluded", "008"],
                ]
            },
        )

    c.route("https://sheets.googleapis.com/**", sheets)
    click("google-config")
    click("connect")
    p.locator("dialog[open]").wait_for(state="hidden")
    go("registry")
    click("sync")
    p.get_by_text("1 matching electors").wait_for()
    saved()
    p.get_by_text("Remote fixture").wait_for()
    mode["http"] = 403
    click("sync")
    p.get_by_text("Google service returned HTTP 403").wait_for()
    assert p.locator("tbody tr").count() == 1
    p.get_by_text("Remote fixture").wait_for()
    go("settings")
    remote = {}

    def upload(r):
        assert r.request.method == "POST"
        body = r.request.post_data
        assert "Remote fixture" not in body
        import re

        remote.update(json.loads(re.search(r'\{"format":"eGrama-1".*?\}', body)[0]))
        r.fulfill(json={"id": "backup-id", "name": "eGrama-test.json"})

    c.route("https://www.googleapis.com/upload/drive/**", upload)
    c.route(
        "https://www.googleapis.com/drive/v3/files?**",
        lambda r: r.fulfill(
            json={"files": [{"id": "backup-id", "name": "eGrama-test.json"}]}
        ),
    )
    c.route(
        "https://www.googleapis.com/drive/v3/files/backup-id?alt=media",
        lambda r: r.fulfill(json=remote),
    )
    click("backupmenu")
    click("drivebackup")
    fill("password", "private-backup-pass")
    fill("confirm", "private-backup-pass")
    saved()
    click("backupmenu")
    click("driverestore")
    fill("password", "private-backup-pass")
    submit()
    p.get_by_text("Preview restore", exact=True).wait_for()
    saved()
    print(
        "Google Sheets success and denied access, encrypted Drive upload, listing and restore passed with mocked providers"
    )
    click("security")
    p.locator("[name=remember]").check()
    saved()
    p.reload()
    p.wait_for_selector(".shell")
    click("lock")
    p.locator(".lock-screen").wait_for()
    login(p)
    click("security")
    click("account")
    fill("name", "assistant")
    fill("password", "local-user-password")
    saved()
    click("lock")
    login(p, "assistant", "local-user-password")
    click("google-config")
    p.get_by_text("Administrator access required").wait_for()
    assert not p.locator("dialog[open]").count()
    click("lock")
    login(p)
    # Two independently unlocked tabs must never silently overwrite edits.
    second = c.new_page()
    second.goto(URL)
    login(second)
    p.evaluate(
        """async()=>{const db=await import('./store.js');await db.change(s=>{s.stats['Family count']=73})}"""
    )
    stale = second.evaluate(
        """async()=>{const db=await import('./store.js');try{await db.change(s=>{s.stats['Family count']=19});return false}catch(e){return e.message.includes('Another session')}}"""
    )
    assert stale
    got = p.evaluate(
        """async()=>{const db=await import('./store.js');db.lock();await db.unlock('officer','test-private-pass');return db.state.stats['Family count']}"""
    )
    assert got == 73
    assert not errors, errors
    print(
        "Session persistence, explicit lock, restricted account and stale-write rejection passed"
    )
    b.close()
