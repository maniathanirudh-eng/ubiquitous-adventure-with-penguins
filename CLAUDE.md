# CLAUDE.md - Salesforce Offline Mobile Suite

## 1. Project Overview

* **Project Name:** Salesforce Offline Mobile Suite
* **Org Alias:** ClaudeProject
* **Salesforce API Version:** 66.0
* **Project Root:** force-app/main/default/
* **PRD Location:** ./PRD.md — always consult for feature intent before generating code

**Project Scope:** This project combines two complementary offline mobile features:
1. **Offline Record Viewing** - Read-only quick actions for viewing Account, Contact, Lead, Visit records while offline
2. **Offline Visit Check-In** - Global action for creating Visit records with notes and photos while offline

---

## 2. Org Authentication

* **Login command:** `sf org login web --alias ClaudeProject --set-default`
* **Always verify before deploying:** `sf org display --target-org ClaudeProject`
* **NEVER deploy to a production org. Developer Edition and sandboxes only.**

---

## 3. CLI Standards

* Always use `sf` commands — **NEVER** use legacy `sfdx` (deprecated)
* Always include `--target-org ClaudeProject` on every deploy/retrieve command
* **Preferred:** `sf project deploy start --source-dir force-app/main/default --target-org ClaudeProject`
* After every deployment, confirm with: `sf project deploy report`
* If deployment fails, read the **FULL** error output before attempting any fix

---

## 4. Deployment Order — Always Follow This Sequence

1. **Custom Objects and Fields** → `objects/`
2. **Apex Classes** → `classes/`
3. **Lightning Web Components** → `lwc/`
4. **Flows** → `flows/`
5. **Quick Actions** → `quickActions/`
6. **Page Layouts** → `layouts/`
7. **Flexipages** → `flexipages/`
8. **Permission Sets** → `permissionsets/` (if applicable)

**Never deploy a component before its dependencies exist in the org.**

---

## 5. Apex Coding Standards

* All Apex classes must declare `with sharing`
* All `@AuraEnabled` methods: try/catch throwing `AuraHandledException`
* All SOQL queries must include `WITH SECURITY_ENFORCED`
* Never put SOQL inside a loop — always bulkify
* Never hardcode record IDs — use Custom Labels or Custom Metadata
* Every Apex class must have a corresponding test class before deployment

### 5a. Apex Test Class Requirements

* **Naming:** `[ClassName]Test.cls`
* Use `@TestSetup` for all test data — never create data inside test methods
* **Minimum coverage:** 85%
* Include: positive test, negative test, bulk test (200 records) per method
* Never use `@isTest(SeeAllData=true)`
* Wrap DML in `Test.startTest()` / `Test.stopTest()` blocks

---

## 6. LWC Standards

* All LWC must use SLDS utility classes — no custom CSS unless unavoidable
* Use `lightning-card` as outermost container on dashboard components
* Use `lightning-datatable` for tabular data — never build custom HTML tables
* Component folder names: camelCase (e.g., `leadStatusDashboard`)
* Never hardcode record IDs, picklist values, or org-specific strings in JS

### 6a. THREE-STATE REQUIREMENT (mandatory)

Every data LWC must handle:
1. **Loading** — show `<lightning-spinner>`
2. **Error** — show user-friendly message (not raw JS error)
3. **No data** — show empty state with explanatory text

### 6b. LWC Meta File — Required Configuration

Every `.js-meta.xml` must include:
```xml
<isExposed>true</isExposed>
<targets>
    <target>lightning__AppPage</target>
    <target>lightning__RecordPage</target>
</targets>
```

**Missing `isExposed=true` means the component will NOT appear in App Builder.**

### 6c. Offline LWC Requirements

**For Offline Viewing Components (Read-Only):**
* Use `lightning-record-form` with `layout-type="Full"` and `mode="readonly"`
* Target: `lightning__RecordAction` with `actionType="ScreenAction"`
* **DO NOT** use `@wire(getApexMethod)` — will fail offline
* All fields on page layout **must** be included in Briefcase configuration

**For Offline Check-In Components (Write):**
* Use `lightning/uiRecordApi` → `createRecord` for drafting records
* Use `@wire(graphql)` from `lightning/uiGraphQLApi` for local data queries
* Use `@salesforce/mobile-capabilities` for camera access
* Target: `lightning__GlobalAction` for global quick actions

---

## 7. Salesforce Flow Standards

* All Flows must use API version 66.0
* **EVERY** Flow element **MUST** have its Description field populated — no exceptions
* Flow API naming: `ObjectName_FlowPurpose` (e.g., `Visit_AfterSave_SyncProcessor`)
* Prefer Before-Save Flows when no cross-object DML is needed
* Every element that can fail **MUST** have a Fault Path
* Never hardcode picklist values or dates in Flow formulas

---

## 8. Custom Fields and Objects

* Custom field API names: `PascalCase__c` (e.g., `Follow_Up_Date__c`)
* Save to: `force-app/main/default/objects/[Object]/fields/[Field].field-meta.xml`
* Every custom field metadata file must include a `<description>` tag
* Always deploy custom fields before Apex or Flow that references them

---

## 9. Quick Actions Standards

### Record-Level Quick Actions (Offline Viewers)
* Naming: `[Object].View_Offline_Details`
* Type: Lightning Component
* Target Component: Corresponding viewer LWC
* Add to page layout's "Salesforce Mobile and Lightning Experience Actions" section

### Global Quick Actions (Offline Check-In)
* Naming: `Offline_Check_In`
* Type: Lightning Component
* Target Component: `c:globalOfflineVisitCheckIn`
* Add to Global Publisher Layout

---

## 10. Briefcase Configuration Requirements

**Critical for Offline Functionality:**
* Briefcase must include **ALL** fields present on page layouts
* If a field is on the layout but not in Briefcase, it will render blank offline
* Recommended limits: 500 records per object type
* Filter by "My Accounts", "My Contacts", "My Leads" or territory criteria

**Briefcase Name:** `Field Sales Offline Data`

---

## 11. Error Recovery Protocol

### When deployment fails:
1. Read the **COMPLETE** error — do not truncate
2. Categorize: metadata syntax / dependency / compile / permission error
3. Fix root cause — never patch around it
4. Re-deploy only affected component, then run `sf project deploy report`

### When Apex test fails:
* Run: `sf apex run test --class-names [Name] --result-format human --code-coverage`
* Fix source class logic first, then re-run. Never fix tests artificially.

### When offline component fails:
1. Verify Briefcase includes all required fields
2. Check component targets correct action type
3. Test in Airplane Mode with properly primed cache
4. Check browser console for LDS/GraphQL errors

---

## 12. Protected Files — Do Not Modify

* `sfdx-project.json` — only if explicitly instructed
* `.forceignore` — only if explicitly instructed
* `PRD.md` — this is the product specification, read-only
* `CLAUDE.md` — only update when coding standards genuinely change

---

## 13. Session Startup Protocol

At the start of **EVERY** Claude Code session, before generating any code:

1. Read `PRD.md` — understand what we are building and acceptance criteria
2. Read `CLAUDE.md` — confirm coding standards you will apply
3. Verify org: `sf org display --target-org ClaudeProject`
4. Confirm understanding with a brief summary before writing any code

---

## 14. Prompt and Plan Behaviour

* If a prompt is ambiguous, ask **ONE** clarifying question before proceeding
* Always show a plan before making file changes — wait for explicit approval
* Never generate placeholder comments, TODO stubs, or incomplete methods
* If a feature is not in `PRD.md`, flag it and ask before implementing
* Reference PRD section numbers (FR-A1, FR-B3, etc.) in plans to show alignment

---

## 15. Testing Requirements

### Manual Testing Checklist

**Offline Viewing:**
- [ ] Enable Airplane Mode
- [ ] Navigate to Account/Contact/Lead/Visit record
- [ ] Tap "View Offline Details" quick action
- [ ] Verify all fields display correctly
- [ ] Verify load time < 1.5 seconds

**Offline Check-In:**
- [ ] Enable Airplane Mode
- [ ] Tap "Offline Check-In" from global actions
- [ ] Search for Account/Contact/Lead
- [ ] Enter visit notes
- [ ] Capture photo (optional)
- [ ] Save and verify success message
- [ ] Re-enable connectivity
- [ ] Verify Visit record synced with notes and photo

### Automated Testing

* All Apex test classes must achieve 85%+ coverage
* Test classes: `VisitSyncHelperTest`, `OfflineRecordControllerTest`
* Run: `sf apex run test --test-level RunLocalTests --code-coverage --result-format human`

---

## 16. Project-Specific Architecture Notes

### Module A: Offline Viewing (Read-Only)
* **Components:** `accountOfflineViewer`, `visitOfflineViewer`, `leadOfflineViewer`, `contactOfflineViewer`
* **Pattern:** `lightning-record-form` with `layout-type="Full"` and `mode="readonly"`
* **Target:** `lightning__RecordAction`
* **Data Source:** Briefcase cache via LDS

### Module B: Offline Check-In (Write)
* **Container:** `globalOfflineVisitCheckIn`
* **Child:** `offlineRecordSelector`
* **Pattern:** GraphQL for search, LDS `createRecord` for drafts, Mobile Capabilities for camera
* **Target:** `lightning__GlobalAction`
* **Data Flow:** Draft → Offline Queue → Auto-sync → Server Flow + Apex

### Server-Side Automation
* **Flow:** `Visit_AfterSave_SyncProcessor` (updates parent Last Visited Date)
* **Apex:** `VisitSyncHelper.linkPhotoToParentRecord` (clones ContentDocumentLink to parent)

---

## 17. Common Pitfalls & Solutions

| Pitfall | Solution |
| :--- | :--- |
| Quick action not appearing in mobile | Verify `isExposed=true` and correct target in `.js-meta.xml` |
| Fields blank in offline viewer | Add missing fields to Briefcase configuration |
| Component fails offline | Replace Apex wire calls with LDS or GraphQL |
| Photo not appearing on parent record | Verify `VisitSyncHelper` Apex runs and ContentDocumentLink clones correctly |
| Search returns no results | Verify Briefcase is primed and assigned to user's profile |
| Draft not syncing | Check offline queue status in Salesforce Mobile app settings |

---

**Version:** 1.0  
**Last Updated:** April 2026  
**Maintained By:** Salesforce Mobile Enablement Team
