"""Run against an HTTP-served eGrama checkout in a disposable browser context."""

from playwright.sync_api import sync_playwright
import pathlib, json
import os
import shutil
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
URL = os.getenv("EGRAMA_TEST_URL", "http://localhost:3000/")
with tempfile.TemporaryDirectory() as temp, sync_playwright() as pw:
    b = pw.chromium.launch(
        executable_path=shutil.which("chromium"), args=["--no-sandbox"]
    )
    c = b.new_context(viewport={"width": 1440, "height": 960}, accept_downloads=True)
    p = c.new_page()
    errors = []
    p.on("pageerror", lambda e: errors.append(str(e)))
    p.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    p.goto(URL)
    p.wait_for_selector("h1")
    p.evaluate("document.fonts.ready")
    p.locator("[data-action=lang]").click()
    p.locator(".hero-btn").click()
    p.locator("[name=lookup]").fill("LK1103005")
    p.locator("[data-code=LK1103005]").click()
    p.locator("[name=number]").fill("001")
    p.get_by_role("button", name="Continue", exact=True).click()
    for n, v in {
        "officer": "Test Officer",
        "phone": "0771234567",
        "username": "test",
        "password": "test-only-password",
        "confirm": "test-only-password",
    }.items():
        p.locator(f"[name={n}]").fill(v)
    p.locator("button[type=submit]").click()
    p.wait_for_selector("dialog dl")
    p.locator("dialog .primary").click()
    print("Profile setup passed")

    def click(a):
        p.locator(f'[data-action="{a}"]').first.click()

    def go(k):
        p.evaluate("(k)=>location.hash=k", k)
        p.wait_for_timeout(100)

    def submit():
        p.locator("dialog button[type=submit]").click()
        p.wait_for_selector("dialog[open]", state="hidden")

    def fill(k, v):
        p.locator(f'dialog [name="{k}"]').fill(v)

    go("statistics")
    click("editstats:human")
    fill("Family count", "0")
    fill("Male 0–18", "18")
    submit()
    click("tab:people")
    click("add:people")
    fill("name", "Test Resident")
    fill("nic", "123456789V")
    fill("phone", "0771234567")
    p.locator("[name=subsidies]").first.check()
    submit()
    p.locator("#search").fill("123456789")
    assert p.locator(".row-main").count() == 1
    p.locator("[name=subfilter]").nth(1).check()
    assert not p.locator(".row-main").count()
    for k in ["land", "social"]:
        click("tab:" + k)
        click("editstats:" + k)
        p.locator("dialog input[type=number]").first.fill(
            "12.5" if k == "land" else "5"
        )
        submit()
    print("Demographics, land, social and search passed")
    go("contacts")
    click("add:contacts")
    fill("name", "Test Contact")
    fill("phone", "0711111111")
    submit()
    assert p.locator('a[href="tel:0711111111"]').count()
    go("institutions")
    click("add:institutions")
    fill("name", "Test registration")
    p.locator("[name=category]").select_option("Civil registrations")
    fill("count", "3")
    submit()
    p.get_by_text("Test registration").wait_for()
    go("tasks")
    click("add:tasks")
    fill("name", "Test field visit")
    fill("due", "2027-01-01")
    fill("description", "Verify field notes")
    p.locator("[name=photo]").set_input_files(str(ROOT / "assets/icon-180.png"))
    submit()
    p.locator(".row-main").click()
    p.locator('[data-action^="done:"]').click()
    p.get_by_text("Completed", exact=False).last.wait_for()
    print("Contacts, institutions, tasks and photo passed")
    from reportlab.pdfgen import canvas

    w = canvas.Canvas(str(Path(temp) / "fixture.pdf"))
    w.drawString(60, 600, "Test fixture")
    w.save()
    go("documents")
    click("add:documents")
    fill("name", "Local circular")
    p.locator("[name=file]").set_input_files(str(Path(temp) / "fixture.pdf"))
    submit()
    p.locator(".row-main").click()
    p.locator('[data-action^="pdf:"]').click()
    p.locator("object").wait_for(state="attached")
    click("close")
    go("settings")
    click("backupmenu")
    click("backup")
    fill("password", "backup-fixture-password")
    fill("confirm", "backup-fixture-password")
    with p.expect_download() as dl:
        submit()
    dl.value.save_as(str(Path(temp) / "backup.json"))
    assert (
        "Test Resident" not in pathlib.Path(str(Path(temp) / "backup.json")).read_text()
    )
    click("backupmenu")
    click("restore")
    p.locator("[name=file]").set_input_files(str(Path(temp) / "backup.json"))
    fill("password", "backup-fixture-password")
    p.locator("dialog button[type=submit]").click()
    p.get_by_text("Preview restore", exact=True).wait_for()
    submit()
    for fmt in ["CSV", "Excel"]:
        click("export")
        p.locator("[name=section]").select_option("people")
        p.locator("[name=format]").select_option(fmt)
        with p.expect_download() as dl:
            submit()
        dl.value.save_as(
            str(Path(temp) / ("report.xlsx" if fmt == "Excel" else "report.csv"))
        )
    print("PDF viewer, backup/restore and exports passed")
    click("security")
    click("pin")
    fill("password", "test-only-password")
    fill("pin", "123456")
    submit()
    click("lock")
    click("login")
    fill("password", "incorrect-password")
    p.locator("dialog button[type=submit]").click()
    p.get_by_text("Incorrect credential or damaged file").wait_for()
    fill("password", "123456")
    submit()
    p.evaluate("navigator.serviceWorker.ready")
    p.wait_for_function("!!navigator.serviceWorker.controller")
    c.set_offline(True)
    p.reload()
    click("login")
    fill("password", "test-only-password")
    submit()
    go("tasks")
    p.get_by_text("Test field visit").wait_for()
    p.set_viewport_size({"width": 360, "height": 800})
    go("dashboard")
    for k in [
        "dashboard",
        "statistics",
        "tasks",
        "contacts",
        "registry",
        "documents",
        "help",
        "settings",
        "institutions",
    ]:
        go(k)
        assert p.evaluate("document.documentElement.scrollWidth<=innerWidth"), k
    assert not errors, errors
    c.close()
    b.close()
    print("Lock, PIN, offline reload and responsive navigation passed")
