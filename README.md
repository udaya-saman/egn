# eGrama

A Sinhala-first, installable field workspace for Grama Niladharis in Sri Lanka. Open the [application](https://udaya-saman.github.io/egn/), select **English** if desired, and use **Set up division**. Search by Sinhala name, English name or P-code. Confirm the local GN division number with the office. The P-code and local number are separate identifiers.

## Run and deploy

Serve the repository with `python3 -m http.server 3000` and open localhost on port 3000. This repository publishes the root of the `gh-pages` branch. After verifying changes on `main`, fast-forward the release branch with `git push origin main:gh-pages`. All runtime paths are relative and navigation uses URL fragments. On Android use the browser's Install app command. On iOS use Safari → Share → Add to Home Screen. Allow the first online load to finish before working offline.

## Field desk and service requests

The Field desk brings due tasks and service follow-ups into one queue, using the Sri Lankan calendar date. Use the top navigation on a desktop or the bottom navigation on a phone. **All sections** (mobile **Menu**) opens the full directory. The desk links directly to residents and open work. Appearance settings offer four text sizes. Press **/** to find a section by its English or Sinhala name.

Create a service request from the desk or an existing resident. Record the date received, applicant or project, site, office reference and follow-up date. Each entry has its own local tracking number. Record visits, findings, referrals, receiving offices and outcomes in its dated history. A backdated activity preserves the current stage and follow-up. Closing a request removes it from the open queue. The new register participates in encrypted local and Drive backups, selective restore and report exports. Older workspaces open with an empty request register.

The in-app **Duty guide** contains bilingual summaries and links to official sources. Its workflows support local tracking. Formal certificates, legal registration and agency decisions follow the responsible office’s procedure.

| Workflow | Official basis |
| --- | --- |
| Residence and dependent confirmation for attestation | [Ministry of Foreign Affairs – GN certificates and DS 4](https://www.mfa.gov.lk/grama-niladari-certificates) |
| Home birth and home death notifications | [Registrar General – home births and B23](https://www.rgd.gov.lk/web/index.php/en/component/content/article/birth-registration?Itemid=135&catid=10%3Abirth) and [home deaths and B24](https://www.rgd.gov.lk/web/index.php?Itemid=244&id=46&lang=en&option=com_content&view=article) |
| NIC applications using the GN certification route | [Department for Registration of Persons – certifying officers and countersignature](https://drp.gov.lk/en/normal.php) |
| Household electoral enumeration | [Election Commission – registration process](https://elections.gov.lk/en/voters/voters_registration_process_E.html) |
| Civil administration, welfare referrals and development monitoring | [Sri Lanka Grama Niladhari Service Minute, section 4](https://documents.gov.lk/view/extra-gazettes/2024/8/2395-49_E.pdf#page=2) |
| Income recommendations and state land site reports | [Nawagaththegama DS citizen charter](https://www.nawagaththegama.ds.gov.lk/index.php/en/) and [Western Province Land Commissioner’s FAQ](https://landdept.wp.gov.lk/en/faq/). Confirm the local procedure for the request. |
| Disaster relief referrals | [National Disaster Relief Services Centre – official application forms](https://www.ndrsc.gov.lk/web/index.php?id=5&lang=en&option=com_phocadownload&view=category) |

## Working with records

* Enter household, age, sex, ethnicity, religion, housing, employment, land and welfare statistics. An em dash means a figure has not been entered. Resident records are maintained separately from reported aggregates and the electoral list.
* Search residents by name, NIC or phone and combine subsidy filters. Maintain DS information, civil registration notes and counts, officer contacts, vacancies and responsibilities.
* Plan and complete field tasks, set priorities and reminders, and attach photos. Store office-supplied PDF circulars and forms locally for offline viewing. Download the PDF if the browser uses an external viewer.
* Manage appearance, device notifications, accounts, PINs and supported platform passkeys in Settings. A password is required to create the first local administrator. Other local users can maintain field records. Administrators manage division identity, Google connections, account creation and backup operations.
* Without Google configuration, import an authorized UTF-8 electoral CSV from the register screen. A downloadable blank template uses the same headers as Sheets. The app validates the extract and previews its matching count before replacing local records.
* Generate CSV, Excel or printable PDF reports. For PDF choose **Save as PDF** in the print dialog. A supporting device can share CSV and Excel files through its share sheet.
* Download a password-encrypted backup before clearing browser data or changing devices. For recovery on another device, set up a workspace with the matching division name and number, select the backup and its password, review the preview, and restore selected sections. Changed-section backups can follow a full backup. Restore the full copy first and subsequent changes in order. Accounts, device preferences and Google tokens are device-specific. A lost password cannot be recovered by GitHub.

## Optional private Google connection

The app works locally without a Google account. The deployment contains no electoral dataset, OAuth credentials or official PDF library.

1. In the office's Google Cloud project enable the **Google Sheets API** and **Google Drive API**, configure the OAuth consent screen and authorized users, and create a Web application OAuth client. Register the exact web origin, for this deployment `https://udaya-saman.github.io`. Google origin rules exclude the project path. For development use the localhost origin and port.
2. In Settings → Google services enter the **public web client ID**, spreadsheet ID, worksheet range and sync frequency. Save, reopen the settings and sign in. Never enter a client secret. Grant the operator read access to the private spreadsheet. The app requests Sheets read-only access and Drive application-data access.
3. Use a header row with **electorID**, **fullName** and **divisionNumber**. When the workspace has a directory P-code and a pcode column is present, only rows with that exact code match. Rows with blank codes are skipped. Optional fields include nameSinhala, address, gender, dateOfBirth, age, nic and phone. Format identifiers as plain text to preserve leading zeroes. Division numbers must match the configured local number. Scope the worksheet range to the relevant secretariat, since local numbers may recur elsewhere. Duplicate or incomplete electors in the matched division reject the entire update.
4. Use Electoral register → Update data and confirm the matching count. Make electoral edits in the Sheet. Automatic sync skips empty matches. Drive backups store encrypted files in the signed-in account's private app-data folder. Sign-in tokens remain in memory.
5. Scheduled sync, backup and reminders run while the app is open and unlocked, subject to browser scheduling. Mobile operating systems can suspend inactive apps. Background delivery after the app closes requires a separate notification service.

## Storage and security

The local database uses IndexedDB. A random AES-256-GCM data key encrypts the workspace. Each account wraps that key using PBKDF2-SHA-256 with 600,000 iterations, a random salt and authenticated encryption. Writes use a transaction and a revision check to reject stale sessions. A lock discards the in-memory key and tab unlock capability. By default, reloading the page locks it. A user can explicitly retain unlock across reloads in the same tab or turn off the inactivity lock. PDF attachments are individually encrypted and updated atomically with the record index. Device authentication requires a platform authenticator that supports the WebAuthn PRF extension. An encrypted backup uses its own password and salt. The public repository serves application assets only. Access to an unlocked device grants access to the records visible there. GitHub Pages projects on the same account share an origin, so host only trusted applications on that origin.

## Data provenance

The bundled directory contains 14,043 GN divisions across 339 DS divisions from the Survey Department of Sri Lanka, published by OCHA ROAP / HDX as *Sri Lanka – Subnational Administrative Boundaries*, COD-AB v03. The source lists boundaries dated August 2022. Names, P-codes, parent areas and available division references were extracted from the workbook and packaged for offline lookup. The workbook omits names for 65 coded entries. Search those entries by P-code and enter the office-confirmed name during setup. Confirm current boundaries and local numbers with the responsible office. The landscape is illustrative. eGrama makes no claim of government endorsement. [Dataset](https://data.humdata.org/dataset/cod-ab-lka) · [CC BY 3.0 IGO](https://creativecommons.org/licenses/by/3.0/igo/)

Bundled fonts and Lucide icons include their respective licenses in assets/.

## Verification

Run the directory and electoral parser checks with Node 22 or later.

```sh
node --test tests/registry.test.mjs
```

The browser suites use disposable Chromium contexts and synthetic records. Install Python Playwright and ReportLab in a development environment and make Chromium available. Start the local HTTP server, then run the suites. Set `EGRAMA_TEST_URL` when testing a subdirectory deployment. Google provider responses in the second suite are simulated.

```sh
python tests/field_workflows.py
python tests/sync_and_access.py
python tests/service_requests.py
python tests/navigation_and_recovery.py
```
