# Post-Deployment Setup Guide
## Salesforce Offline Mobile Suite

**Org:** offline mobile test org (amaniath@sdoapr26.demo)  
**Deployment Date:** April 21, 2026  
**Status:** ✅ All metadata deployed successfully

---

## ✅ Completed Steps

1. **Metadata Deployment** - All 31 components deployed
2. **Flow Activation** - Visit_AfterSave_SyncProcessor is ACTIVE
3. **Quick Actions** - All offline viewer and check-in actions created
4. **Apex Classes** - VisitSyncHelper, OfflineRecordController, and test class deployed
5. **LWC Components** - All 6 offline components deployed

---

## 📋 Required Manual Configuration Steps

### Step 1: Configure Briefcase for Offline Data Sync

**What:** Briefcase allows users to download records to their mobile device for offline access.

**How to Configure:**

1. Navigate to **Setup** → Search for **Briefcase Builder**
2. Click **New Briefcase Configuration**
3. Enter the following details:
   - **Name:** `Field Sales Offline Data`
   - **Description:** `Offline access for Accounts, Contacts, Leads, and Visits`

4. **Add Objects and Records:**

   **Account:**
   - Click **+ Add Object** → Select **Account**
   - **Record Filter:** `My Accounts` OR use custom filter: `OwnerId = [Current User]`
   - **Max Records:** `500`
   - **Required Fields:** All fields on Account Layout + these critical fields:
     - Name, Type, Industry, Phone, BillingStreet, BillingCity, BillingState, BillingPostalCode
   - **Related Objects:** Include Contacts, Opportunities

   **Contact:**
   - Click **+ Add Object** → Select **Contact**
   - **Record Filter:** `My Contacts` OR `AccountId IN [Synced Accounts]`
   - **Max Records:** `1000`
   - **Required Fields:** All fields on Contact Layout + these critical fields:
     - FirstName, LastName, Email, Phone, MobilePhone, Title, AccountId

   **Lead:**
   - Click **+ Add Object** → Select **Lead**
   - **Record Filter:** `My Leads` OR `OwnerId = [Current User] AND Status != 'Converted'`
   - **Max Records:** `500`
   - **Required Fields:** All fields on Lead Layout + these critical fields:
     - FirstName, LastName, Company, Email, Phone, MobilePhone, Status, Industry

   **Visit__c:**
   - Click **+ Add Object** → Select **Visit__c**
   - **Record Filter:** `CreatedById = [Current User]`
   - **Max Records:** `1000`
   - **Required Fields:**
     - Account__c, Contact__c, Lead__c, Check_In_Time__c, Visit_Notes__c

5. Click **Save & Activate**

---

### Step 2: Assign Briefcase to Users

**Option A: Via Profile Assignment**
1. Go to **Setup** → **Profiles**
2. Select the profile (e.g., `Sales User`, `System Administrator`)
3. Click **Edit**
4. Under **Custom Briefcase Configurations**, enable `Field Sales Offline Data`
5. Click **Save**

**Option B: Via Permission Set (Recommended)**
1. Go to **Setup** → **Permission Sets** → Click **New**
2. **Label:** `Offline Mobile Access`
3. **API Name:** `Offline_Mobile_Access`
4. Click **Save**
5. Click **Assigned Apps** → **Edit** → Enable:
   - Salesforce Mobile App
6. Click **Custom Briefcase Configurations** → **Edit** → Enable:
   - `Field Sales Offline Data`
7. Click **Save**
8. Click **Manage Assignments** → **Add Assignments** → Select users → **Assign**

---

### Step 3: Grant Object and Field Permissions

**Required Permissions for Visit__c:**

1. Navigate to **Setup** → **Object Manager** → **Visit__c**
2. Click **Permission Sets** or **Profiles** (depending on your security model)

**For each relevant Profile/Permission Set, grant:**
- **Read** permission on Visit__c
- **Create** permission on Visit__c
- **Edit** permission on Visit__c (for offline sync updates)
- **View All** OR **Modify All** (if users need to see all visits, not just owned)

**Field-Level Security:**
- Ensure all Visit__c fields are **Visible** and **Editable**:
  - Account__c
  - Contact__c
  - Lead__c
  - Check_In_Time__c
  - Visit_Notes__c

**Quick Method via Permission Set:**
1. Go to **Setup** → **Permission Sets** → Select `Offline_Mobile_Access` (created in Step 2)
2. Click **Object Settings** → **Visit__c**
3. Click **Edit**
4. Enable:
   - ✅ Read
   - ✅ Create
   - ✅ Edit
   - ✅ View All (optional)
5. Under **Field Permissions**, set all fields to:
   - ✅ Read Access
   - ✅ Edit Access
6. Click **Save**

---

### Step 4: Add Quick Actions to Global Publisher Layout

**This makes the "Offline Check-In" action available from anywhere in the mobile app.**

1. Navigate to **Setup** → Search for **Global Actions**
2. Click **Publisher Layouts**
3. Click **Global Layout** (or your custom global layout)
4. Click **Quick Actions** in the Salesforce Mobile and Lightning Experience Actions section
5. Drag `Visit__c.create` from the available actions to the mobile layout
6. **Recommended order:**
   - New Event
   - New Task
   - **Visit__c.create** ← Add here
   - Log a Call
7. Click **Save**

---

### Step 5: Test Offline Functionality in Salesforce Mobile App

**Prerequisites:**
- User has been assigned the Briefcase configuration
- User has been granted Visit__c permissions
- User has the Salesforce Mobile app installed (iOS or Android)

**Testing Offline Viewing:**

1. **Prime the Briefcase:**
   - Open Salesforce Mobile app
   - Navigate to **Settings** → **Offline**
   - Tap **Get Ready for Offline**
   - Wait for sync to complete (shows "Ready for Offline")

2. **Enable Airplane Mode** (to simulate offline)

3. **Test Record Viewer Quick Actions:**
   - Navigate to an **Account** record
   - Tap the actions menu (•••)
   - Select **View Offline Details**
   - ✅ Verify: All fields display correctly without loading spinners

4. **Repeat for:**
   - Contact record → **View Offline Details**
   - Lead record → **View Offline Details**
   - Visit record → **View Offline Details**

**Testing Offline Check-In:**

1. **While still in Airplane Mode:**
   - Tap the **+** button (global actions)
   - Select **Offline Check-In** (Visit__c.create action)

2. **Fill in the form:**
   - Search for an Account, Contact, or Lead (from cached data)
   - Enter **Visit Notes** (e.g., "Discussed Q2 pipeline")
   - Optionally capture a photo
   - Tap **Save**

3. **Verify offline draft:**
   - Check **Offline Queue** in mobile app settings
   - Should see the Visit record pending sync

4. **Re-enable connectivity:**
   - Turn off Airplane Mode
   - Wait for auto-sync OR manually tap **Sync Now**

5. **Verify in org:**
   - Open Salesforce in browser
   - Navigate to **Visit__c** tab
   - Find the newly synced Visit record
   - ✅ Verify: Parent record (Account/Contact/Lead) is linked
   - ✅ Verify: Photo appears under Files on Visit record
   - ✅ Verify: Photo also appears on parent record (via Flow automation)

---

### Step 6: Monitor and Verify Apex Test Coverage

**Run this command to verify test coverage:**

```bash
cd "/Users/amaniath/claude-projects/Salesforce Offline Mobile Suite"
sf apex run test --class-names VisitSyncHelperTest --target-org "offline mobile test org" --result-format human --code-coverage
```

**Expected Results:**
- ✅ All tests pass (0 failures)
- ✅ Coverage ≥ 85% for VisitSyncHelper
- ✅ Coverage ≥ 75% for OfflineRecordController

**If tests fail or coverage is low:**
- Check debug logs for errors
- Verify Visit__c custom object permissions
- Ensure Account, Contact, Lead standard objects are accessible

---

## 🎯 Validation Checklist

Before rolling out to users, verify:

- [ ] Briefcase configuration created and activated
- [ ] Briefcase assigned to users via Profile or Permission Set
- [ ] Visit__c object permissions granted (Read, Create, Edit)
- [ ] All Visit__c field-level security set to Visible and Editable
- [ ] Global publisher layout includes Visit__c.create action
- [ ] Mobile app can prime Briefcase successfully
- [ ] Offline viewer quick actions work without errors
- [ ] Offline check-in creates Visit records that sync correctly
- [ ] Photos uploaded offline sync to both Visit and parent record
- [ ] Apex tests pass with adequate coverage
- [ ] Flow (Visit_AfterSave_SyncProcessor) is Active

---

## 🔧 Troubleshooting Common Issues

### Issue: Quick actions don't appear in mobile app
**Solution:** 
- Verify `isExposed=true` in LWC meta files (already configured)
- Check page layout includes the quick action
- Ensure user has permissions to the object

### Issue: Fields appear blank in offline viewer
**Solution:**
- Add missing fields to Briefcase configuration
- Re-prime Briefcase: Settings → Offline → Clear Cache → Get Ready for Offline

### Issue: Offline check-in fails to save
**Solution:**
- Verify Visit__c Create permission
- Check field-level security for all fields
- Review mobile app debug logs

### Issue: Photo doesn't appear on parent record
**Solution:**
- Verify Flow is Active (already confirmed)
- Check VisitSyncHelper Apex class has access to ContentDocumentLink
- Review Flow debug logs in Setup → Flows → Visit_AfterSave_SyncProcessor

### Issue: Drafts stuck in offline queue
**Solution:**
- Check network connectivity
- Manually tap "Sync Now" in mobile app settings
- Check for validation rule conflicts on Visit__c

---

## 📞 Support Resources

- **Project Documentation:** [README.md](./README.md)
- **Product Requirements:** [PRD.md](./PRD.md)
- **Coding Standards:** [CLAUDE.md](./CLAUDE.md)
- **Merge Summary:** [MERGE_SUMMARY.md](./MERGE_SUMMARY.md)

---

**Setup Guide Version:** 1.0  
**Last Updated:** April 21, 2026  
**Next Review:** After user acceptance testing
