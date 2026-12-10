"""Regression checks for the mobile desk, session recovery and restore validation."""

import json
import os
import shutil

from playwright.sync_api import sync_playwright


url = os.getenv("EGRAMA_TEST_URL", "http://localhost:3000/")
with sync_playwright() as test:
    browser = test.chromium.launch(executable_path=shutil.which("chromium"))
    page = browser.new_page(viewport={"width": 320, "height": 720})
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto(url)
    page.locator(".hero-btn").wait_for()
    page.evaluate("""async () => {
      const db = await import('./store.js');
      await db.setup('officer','test-workspace-password',{division:'Example', number:'01'});
      await db.change(s => {s.prefs.size = 'extra large'; s.prefs.theme = 'dark';});
      localStorage.setItem('egn-language','en');
      sessionStorage.setItem('eGrama-tab-session','partial');
    }""")
    page.reload()
    page.get_by_role("button", name="Unlock workspace").click()
    page.locator('[name=password]').fill("test-workspace-password")
    page.locator('[type=submit]').click()
    page.locator(".shell").wait_for()
    assert page.evaluate("sessionStorage.getItem('eGrama-tab-session')") is None

    def action(name):
        page.locator(f'[data-action="{name}"]:visible').first.click()

    action("menu")
    page.locator('dialog a[href="#statistics/people"]').click()
    search = page.locator("#search")
    search.fill("ර")
    assert search.evaluate("el => el === document.activeElement")
    search.press("End")
    search.press("Backspace")
    assert search.input_value() == ""
    action("tab:land")
    page.wait_for_url("**/#statistics/land")
    page.go_back()
    search.wait_for()
    page.locator('.mobile-dock a[href="#requests"]').click()
    action("reqfilter:closed")
    page.locator('.mobile-dock a[href="#dashboard"]').click()
    page.locator('.figure[href="#requests/open"]').click()
    assert page.locator('[data-action="reqfilter:"]').get_attribute("aria-pressed") == "true"

    for lang in ["en", "si"]:
        if lang != page.locator("html").get_attribute("lang"):
            action("lang")
        for section in ["dashboard", "requests", "statistics", "statistics/people",
                        "registry", "documents", "contacts", "institutions", "tasks",
                        "help", "settings"]:
            page.evaluate("(k) => location.hash = k", section)
            page.wait_for_function("(k) => location.hash === '#' + k", arg=section)
            page.locator("main h1").wait_for()
            page.wait_for_timeout(40)
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), (lang, section)
    action("lang")
    action("backupmenu")
    action("restore")
    packet = page.evaluate("""async () => {
      const db = await import('./store.js');
      return db.protect('test-backup-password', {version:1, division:'01',
        divisionName:'Example', created:new Date().toISOString(),
        data:{contacts:[{id:'old-contact',name:'Example',phone:123}]}});
    }""")
    page.locator('dialog [name=file]').set_input_files({
        "name": "invalid-backup.json", "mimeType": "application/json",
        "buffer": json.dumps(packet).encode(),
    })
    page.locator("dialog [name=password]").fill("test-backup-password")
    page.locator("dialog [type=submit]").click()
    page.locator("dialog .error:not(:empty)").wait_for()
    assert page.locator("dialog .error").inner_text() == "Invalid records: contacts"
    assert page.evaluate("async () => (await import('./store.js')).state.contacts.length") == 0
    action("close")
    # A queued action belongs to the account session that requested it.
    assert page.evaluate("""async () => {
      const db = await import('./store.js');
      let release, started;
      const hold = new Promise(ok => release=ok);
      const ready = new Promise(ok => started=ok);
      const first=db.change(async () => {started();await hold;}).catch(() => {});
      await ready;
      const waiting=db.change(s => s.contacts.push({id:'queued',name:'Test'})).then(()=>false,()=>true);
      db.lock();
      await db.unlock('officer','test-workspace-password');
      release();
      await first;
      return (await waiting) && db.state.contacts.length===0;
    }""")
    # Recheck the division when an officer confirms an import preview.
    assert page.evaluate("""async () => {
      const db = await import('./store.js');
      const {registryImport} = await import('./google.js');
      const preview = registryImport('CSV')([
        ['electorID','fullName','divisionNumber'], ['01','Test elector','01']]);
      await db.change(s => {s.profile.number='02';});
      try {await preview.save(); return false;} catch {return db.state.registry.length===0;}
    }""")
    assert page.evaluate("""async () => {
      const {localDay}=await import('./ui.js');
      return localDay(new Date('2025-12-31T18:30:00Z'))==='2026-01-01';
    }""")
    assert not errors, errors
    browser.close()
    print("Tab recovery, cross-session writes, mobile menu, search focus, history, request shortcuts, large text and malformed restore passed")
