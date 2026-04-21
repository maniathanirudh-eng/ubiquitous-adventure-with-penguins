# Product Requirements Document: Salesforce Offline Mobile Suite

## Executive Summary

The **Salesforce Offline Mobile Suite** is a comprehensive offline-first mobile solution that empowers field sales representatives to both **view** and **create** critical CRM data while operating in areas with poor or no cellular connectivity. This suite combines two complementary features:

1. **Offline Record Viewing** - Read-only quick actions for instant access to Account, Contact, Lead, and Visit details
2. **Offline Visit Check-In** - Global action to create Visit records with notes and photos while offline

---

## 1. Problem Statement

Field sales representatives frequently operate in areas with poor or no cellular connectivity. This creates two critical challenges:

1. **Inability to Access Information**: Reps cannot quickly view critical data for Accounts, Visits, Leads, and Contacts when offline, lacking the context needed to execute their jobs effectively.

2. **Inability to Log Activities**: Reps cannot log visits, capture meeting notes, or attach site photos in real-time, leading to data loss, delayed system updates, and reduced productivity.

While Briefcase Builder is caching records in the background, reps need both optimized, mobile-friendly interfaces to **view** existing data and reliable tools to **create** new Visit records offline.

---

## 2. Goals & Success Metrics

### Goals

* Provide instantaneous, read-only access to Account, Visit, Lead, and Contact details offline via tailored LWC Quick Actions
* Enable sales reps to seamlessly check in to Account, Contact, and Lead visits without an active internet connection
* Ensure the offline UI mirrors the online experience for viewing records
* Reduce friction of post-visit administrative work by capturing notes and photos at the point of action
* Ensure zero data loss by reliably queueing offline actions and automatically syncing them when connectivity is restored

### Success Metrics

* **Adoption:** 80% of active field reps use offline actions (viewing or check-in) at least once per week
* **Performance:** LWC Quick Action load time < 1.5 seconds while in Airplane Mode
* **Reliability:** 0% crash rate or "data unavailable" errors for records properly primed by Briefcase
* **Sync Success Rate:** 99%+ of offline-drafted Visit records successfully sync to the server without conflict errors
* **Time-to-Log:** Reduce average time between physical visit ending and Visit record creation by 50%

---

## 3. User Personas

| Persona | Description | Primary Needs |
| :--- | :--- | :--- |
| **Field Sales Representative** | Always on the go, focuses on building relationships, frequently operates in dead zones | Fast, one-tap solution to view meeting context AND log visits with notes/photos regardless of cell service |
| **Sales Manager** | Manages field rep teams, relies on data to track territory coverage | Accurate, timely data on account visits and assurance that team isn't blocked by technology |

---

## 4. Functional Requirements

### Module A: Offline Record Viewing (Read-Only Quick Actions)

| ID | Feature | Description | Priority |
| :--- | :--- | :--- | :--- |
| **FR-A1** | **Offline Account View Action** | Quick action on Account record that opens LWC displaying full read-only Account layout identical to online view | High |
| **FR-A2** | **Offline Visit View Action** | Quick action on Visit__c record displaying full read-only layout identical to online view | High |
| **FR-A3** | **Offline Lead View Action** | Quick action on Lead record displaying full read-only Lead layout identical to online view | Medium |
| **FR-A4** | **Offline Contact View Action** | Quick action on Contact record displaying full read-only Contact layout identical to online view | High |
| **FR-A5** | **Offline State Indicator** | Rely on standard Salesforce mobile offline banner or subtle LWC UI badge reminding user they're viewing cached data | Low |

### Module B: Offline Visit Check-In (Write Capability)

| ID | Feature | Description | Priority | Acceptance Criteria |
| :--- | :--- | :--- | :--- | :--- |
| **FR-B1** | **Offline Availability** | Check-in component fully accessible and functional in Salesforce Mobile App Plus while offline | High | User can open "Offline Check-In" action in Airplane Mode without network timeout errors |
| **FR-B2** | **Global Action Entry** | Launch check-in flow via Global Quick Action available anywhere in app | High | "Offline Check-In" button visible on mobile app landing page and initializes empty form with disabled Save button |
| **FR-B3** | **Independent Offline Record Lookup** | Search for Account, Contact, or Lead using locally primed data; selections are independent | High | User types 2+ characters, GraphQL query executes against local cache, results grouped by object type in accordions |
| **FR-B4** | **Visit Details & Notes** | Input text notes detailing visit outcome | High | User can enter up to 32,000 characters; Save button enabled only after target record selected |
| **FR-B5** | **Optional Photo Capture** | Launch device camera, take one picture, attach to pending Visit record | Medium | Camera launches via native capability, one image stored as base64, photo optional for save |
| **FR-B6** | **Draft Queuing & Sync** | Visit record, notes, and photo saved as drafts locally and auto-synced when device reconnects | High | LDS queues Visit__c draft and ContentVersion to offline queue; auto-syncs on reconnection; record appears with notes and photo on desktop |

---

## 5. Technical Requirements

### 5.1 Custom Object & Field Metadata

**Visit Custom Object** (if not already created):
* **Object API Name:** `Visit__c`
* **Object Label:** Visit
* **Custom Fields:**
  * `Account__c` | Type: `Lookup(Account)`
  * `Contact__c` | Type: `Lookup(Contact)`
  * `Lead__c` | Type: `Lookup(Lead)`
  * `Check_In_Time__c` | Type: `Datetime` (Default: `NOW()`)
  * `Visit_Notes__c` | Type: `LongTextArea` (Length: 32,000)

### 5.2 Lightning Web Component (LWC) Metadata

#### Module A: Offline Viewers (Read-Only)

All viewer components target `lightning__RecordAction` with `actionType="ScreenAction"`:

* **`accountOfflineViewer`** - Account read-only viewer using `lightning-record-form` with `layout-type="Full"` and `mode="readonly"`
* **`visitOfflineViewer`** - Visit read-only viewer
* **`leadOfflineViewer`** - Lead read-only viewer
* **`contactOfflineViewer`** - Contact read-only viewer

**Critical Dependency:** Briefcase rules **must** include all fields present on assigned page layouts.

#### Module B: Offline Check-In (Write)

* **`globalOfflineVisitCheckIn`** (Container)
  * Target: `lightning__GlobalAction`
  * Role: Manages overall state, LDS draft generation (`createRecord`), camera hardware invocation via `@salesforce/mobile-capabilities`
  
* **`offlineRecordSelector`** (Child)
  * Role: Handles search input, uses `@wire(graphql)` adapter to query local offline database for Account, Contact, Lead records
  * Emits: `CustomEvent` (e.g., `recordselect`) passing selected `Id` and `ObjectApiName` to container

**Data Fetching Rules:**
* **Do NOT** use `@wire(getApexMethod)` - will fail offline
* **Use:** `lightning-record-form`, `lightning-record-view-form`, or `lightning/uiGraphQLApi` for offline-compatible data access

### 5.3 Quick Actions Metadata

#### Module A: Record-Level Quick Actions (Viewers)

* `Account.View_Offline_Details` → LWC: `accountOfflineViewer`
* `Visit__c.View_Offline_Details` → LWC: `visitOfflineViewer`
* `Lead.View_Offline_Details` → LWC: `leadOfflineViewer`
* `Contact.View_Offline_Details` → LWC: `contactOfflineViewer`

**Deployment:** Add to "Salesforce Mobile and Lightning Experience Actions" section of relevant mobile page layouts

#### Module B: Global Quick Action (Check-In)

* **API Name:** `Offline_Check_In`
* **Action Type:** Lightning Web Component
* **LWC Target:** `c:globalOfflineVisitCheckIn`
* **Placement:** Global Publisher Layout (accessible from mobile app bottom navigation)

### 5.4 Server-Side Automation (Post-Sync Execution)

When mobile device regains connectivity, drafted Visit records and ContentVersions are pushed to the server:

* **Flow API Name:** `Visit_AfterSave_SyncProcessor`
  * **Type:** Record-Triggered Flow
  * **Trigger:** A Visit__c record is created
  * **Optimization:** Actions and Related Records (After-Save)
  * **Role:** Updates "Last Visited Date" on parent Account/Contact/Lead based on `Check_In_Time__c`

* **Apex Class:** `VisitSyncHelper`
  * **Method:** `@InvocableMethod(label='Link Visit Photo to Parent') public static void linkPhotoToParentRecord(List<Id> visitIds)`
  * **Role:** Called by After-Save Flow; queries `ContentDocumentLink` and clones it to roll photo up to parent Account/Contact/Lead

* **Apex Controller:** `OfflineRecordController`
  * **Role:** Provides server-side support for record operations (if needed for future enhancements)

### 5.5 Page Layouts

Modified to include View_Offline_Details quick actions in mobile actions section:
* `Account-Account Layout.layout-meta.xml`
* `Contact-Contact Layout.layout-meta.xml`
* `Lead-Lead Layout.layout-meta.xml`
* `Visit__c-Visit Layout.layout-meta.xml`

### 5.6 Flexipages

* **`Visit_Record_Page_Default`** - Record Page for viewing synced Visit records with notes and photos on desktop

### 5.7 Briefcase Builder Configuration

**Briefcase Name:** `Field Sales Offline Data`

**Configuration:**
* **Account Rules:** Filter by "My Accounts" or territory criteria. Limit: Up to 500 records
* **Contact Rules:** Filter by "My Contacts" or territory criteria. Limit: Up to 500 records
* **Lead Rules:** Filter by "My Leads" or territory criteria. Limit: Up to 500 records
* **Visit Rules:** Include recent Visits to ensure viewing capability
* **Field Requirements:** Include ALL fields from page layouts to prevent blank fields offline

---

## 6. Error Handling & Edge Cases

| Scenario | System Logic | UI Behavior & Resolution |
| :--- | :--- | :--- |
| **Zero Records Found** | `@wire(graphql)` returns empty array `[]` | Display `<lightning-illustration>` with "No offline records found for '[Search Term]'". Prompt user to try different search or verify Briefcase settings |
| **GraphQL Query Failure** | `@wire(graphql)` returns error object due to cache corruption | Display inline error using `reduceErrors`. Show "Data Retrieval Error: [Message]" with "Retry Search" button |
| **Camera Capability Failure** | `CameraService` fails to launch (permissions denied, full storage) | Catch promise rejection, display warning below camera button: "Unable to access camera or device storage." Camera button disables but user can still save text notes |
| **Draft Creation Failure** | `generateRecordInputForCreate` or `createRecord` fails | Hide form, display critical error: "Unable to initialize draft record. Please restart the Salesforce mobile app." Disable Save button |
| **Save Button Spamming** | User taps Save multiple times | Set Save button to `disabled={true}` and show `<lightning-spinner>` on first tap. Ensures only one Visit draft queued |
| **Viewer Component - Field Not Cached** | Field exists on layout but not in Briefcase | Field renders blank. Admin must add field to Briefcase configuration |
| **Viewer Component - Layout Load Failure** | `lightning-record-form` fails to load | Display error message: "Unable to load record details offline." User must wait until online |

---

## 7. Out of Scope

### Module A: Offline Viewing
* Briefcase configuration and limits (assumed pre-configured)
* Offline editing/creating via viewer components (strictly read-only)
* Related list navigation (deep-linking to prevent cache-miss errors)

### Module B: Offline Check-In
* Multiple photo attachments (limited to 1 per visit)
* Dependent lookup filtering (Contact filtering based on Account)
* GPS/geolocation enforcement
* Multi-visit planning or bulk logging
* Complex conflict resolution UIs (relies on standard Salesforce Mobile offline conflict resolution)

---

## 8. Testing Strategy

### Offline Viewing Testing
1. Enable Airplane Mode
2. Navigate to Account/Contact/Lead/Visit record
3. Tap "View Offline Details" quick action
4. Verify all layout fields display correctly
5. Verify load time < 1.5 seconds

### Offline Check-In Testing
1. Enable Airplane Mode
2. Tap "Offline Check-In" from global actions
3. Search for Account/Contact/Lead (verify results)
4. Enter visit notes
5. Optionally capture photo
6. Save and verify success message
7. Re-enable connectivity
8. Verify Visit record synced with all data including photo

### Server-Side Testing
1. Create test Visit records that sync from mobile
2. Verify Flow executes and updates parent record "Last Visited Date"
3. Verify Apex properly links photo to parent Account/Contact/Lead
4. Verify VisitSyncHelperTest achieves 85%+ coverage

---

## 9. Documentation & Training

* **Admin Guide:** Briefcase configuration requirements, quick action setup, layout modifications
* **User Guide:** How to use offline viewers and check-in feature in the field
* **Developer Guide:** Architecture overview, LWC offline patterns, server-side automation flow
* **Troubleshooting Guide:** Common issues (cache not primed, camera permissions, sync failures)

---

## 10. Deployment Checklist

- [ ] Deploy Visit__c custom object and fields
- [ ] Deploy Apex classes (VisitSyncHelper, OfflineRecordController) with tests
- [ ] Deploy all LWC components (viewers + check-in components)
- [ ] Deploy quick actions (record-level + global)
- [ ] Deploy Flow (Visit_AfterSave_SyncProcessor)
- [ ] Update page layouts to include quick actions
- [ ] Deploy flexipage for Visit record page
- [ ] Configure Briefcase Builder rules
- [ ] Assign Briefcase to Sales Rep profiles
- [ ] Test offline functionality end-to-end
- [ ] Train users on offline capabilities
- [ ] Monitor sync success rates post-launch

---

**Version:** 1.0  
**Last Updated:** April 2026  
**Product Owner:** Salesforce Mobile Enablement Team
