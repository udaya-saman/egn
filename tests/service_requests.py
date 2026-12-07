"""Exercise the offline service register, upgrade path and field desk with synthetic records."""

import csv
import os
import shutil
from pathlib import Path
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright

url = os.getenv("EGRAMA_TEST_URL", "http://localhost:3000/")
with TemporaryDirectory() as temp, sync_playwright() as pw:
    browser = pw.chromium.launch(
        executable_path=shutil.which("chromium"), args=["--no-sandbox"]
    )
    ctx = browser.new_context(
        viewport={"width": 390, "height": 844}, accept_downloads=True
    )
    page = ctx.new_page()
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto(url)
    page.locator(".hero-btn").wait_for()

    def click(action):
        page.locator(f'[data-action="{action}"]:visible').first.click()

    def field(name):
        return page.locator(f'dialog [name="{name}"]')

    def save():
        page.locator("dialog [type=submit]").click()

    def go(route):
        page.evaluate("(route)=>location.hash=route", route)
        page.wait_for_function("(route)=>location.hash==='#'+route", arg=route)

    def unlock():
        click("login")
        field("password").fill("test-workspace-password")
        save()
        page.locator(".shell").wait_for()

    # A pre-1.1 encrypted packet includes existing residents but no request array.
    page.evaluate("""async()=>{
      const vault=await import('./store.js');
      await vault.setup('field-officer','test-workspace-password',{division:'Test division',number:'007',officer:'Test officer'});
      await vault.change(s=>{delete s.requests;s.people.push({id:'resident-test',name:'Resident Example',household:'HH-001',address:'Test Road',subsidies:[]})});
      localStorage.setItem('egn-language','en');
    }""")
    page.reload()
    unlock()
    go("statistics/people")
    page.locator("#search").fill("HH-001")
    page.locator(".row-main").click()
    click("newrequest:resident-test")
    assert field("name").input_value() == "Resident Example"
    assert field("location").input_value() == "Test Road"
    field("category").select_option("Home birth notification")
    field("received").fill("2025-06-01")
    field("occurred").fill("2025-06-02")
    save()
    page.locator(".error:not(:empty)").wait_for()
    field("occurred").fill("2025-05-31")
    field("officeRef").fill("OFFICE-007")
    field("due").fill("2025-06-02")
    save()
    page.locator(".request-title").wait_for()
    request_id = (
        page.locator('dialog [data-action^="log:"]')
        .get_attribute("data-action")
        .split(":")[1]
    )
    reference = page.locator(".request-title small").inner_text()
    assert reference.startswith("EG-")
    click("close")
    go("dashboard")
    click("requestdetail:" + request_id)
    click("log:" + request_id)
    field("type").select_option("Referral")
    field("date").fill("2025-06-05")
    field("office").fill("Births and Deaths Registrar")
    field("note").fill("B23 report forwarded")
    field("due").fill("2025-06-10")
    save()
    page.locator(".timeline").get_by_text("B23 report forwarded").wait_for()
    click("log:" + request_id)
    field("type").select_option("Field visit")
    field("date").fill("2025-06-03")
    field("status").select_option("In review")
    field("location").fill("Test Road")
    field("note").fill("Earlier verification visit")
    save()
    assert page.locator(".request-title .stage").inner_text() == "Referred"
    events = page.locator(".timeline li")
    assert "B23 report forwarded" in events.first.inner_text()
    click("log:" + request_id)
    field("type").select_option("Outcome")
    field("date").fill("2025-06-08")
    field("note").fill("Receipt confirmed")
    save()
    page.locator(".request-title").get_by_text("Closed").wait_for()
    click("close")
    assert page.locator(".queue-list").count() == 0
    go("requests")
    click("reqfilter:closed")
    page.locator("#search").fill("OFFICE-007")
    page.locator(".request-row").get_by_text("Resident Example").wait_for()
    click("dutyguide")
    assert page.locator("dialog details").count() >= 12
    click("close")
    go("settings")
    click("backupmenu")
    click("backup")
    field("password").fill("test-backup-password")
    field("confirm").fill("test-backup-password")
    with page.expect_download() as dl:
        save()
    backup = Path(temp) / "backup.json"
    dl.value.save_as(backup)
    assert "Resident Example" not in backup.read_text()
    page.evaluate(
        """async()=>{const db=await import('./store.js');await db.change(s=>s.requests=[])}"""
    )
    click("backupmenu")
    click("restore")
    field("file").set_input_files(backup)
    field("password").fill("test-backup-password")
    save()
    page.get_by_text("Preview restore", exact=True).wait_for()
    for checkbox in page.locator("dialog input[type=checkbox]").all():
        checkbox.set_checked(checkbox.get_attribute("name") == "requests")
    save()
    page.locator("dialog[open]").wait_for(state="hidden")
    click("export")
    field("section").select_option("requests")
    field("format").select_option("CSV")
    with page.expect_download() as dl:
        save()
    report = Path(temp) / "report.csv"
    dl.value.save_as(report)
    with report.open(encoding="utf-8-sig", newline="") as stream:
        rows = list(csv.DictReader(stream))
    assert (
        len(rows) == 1
        and rows[0]["Stage"] == "Closed"
        and rows[0]["Event date"] == "2025-05-31"
    )
    assert (
        "B23 report forwarded" in rows[0]["Activity history"]
        and rows[0]["Local reference"] == reference
    )

    page.evaluate("navigator.serviceWorker.ready")
    page.wait_for_function("!!navigator.serviceWorker.controller")
    ctx.set_offline(True)
    page.reload()
    unlock()
    page.keyboard.press("/")
    field("sectionQuery").fill("requests")
    page.locator("dialog .find-link").click()
    if page.locator(".request-row").count() == 0:
        click("reqfilter:closed")
    click("requestdetail:" + request_id)
    assert "Receipt confirmed" in page.locator(".timeline").inner_text()
    click("close")
    for width in [320, 390, 768, 1024, 1440]:
        page.set_viewport_size({"width": width, "height": 844})
        for language in ["en", "si"]:
            if page.locator("html").get_attribute("lang") != language:
                click("lang")
            for route in [
                "dashboard",
                "requests",
                "statistics/people",
                "tasks",
                "settings",
            ]:
                go(route)
                page.wait_for_timeout(50)
                assert page.evaluate(
                    "document.documentElement.scrollWidth<=innerWidth"
                ), (width, language, route)
    assert not errors, errors
    browser.close()
    print(
        "Legacy vault, resident-linked intake, civil dates, case history, backdating, closure, filtering, selective restore, export, offline access and bilingual layouts passed"
    )
