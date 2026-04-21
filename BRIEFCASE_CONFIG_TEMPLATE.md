# Briefcase Configuration Template
## Field Sales Offline Data

**Quick Reference Guide for Configuring Offline Data Sync**

---

## Configuration Overview

| Setting | Value |
|---------|-------|
| **Name** | Field Sales Offline Data |
| **Description** | Offline access for field sales team to view and create records |
| **Total Objects** | 4 (Account, Contact, Lead, Visit__c) |
| **Estimated Total Records** | ~3,000 records |
| **Estimated Download Size** | ~15-25 MB (varies by attachments) |

---

## Object 1: Account

### Basic Settings
- **Object:** Account
- **Max Records:** 500
- **Sort By:** LastModifiedDate (Descending)

### Record Filter (Choose ONE)
```
Option A (My Accounts):
OwnerId = $User.Id

Option B (My Team's Accounts):
OwnerId IN ($User.Id, [Team Member IDs])

Option C (Territory-Based):
Territory__c = $User.Territory__c

Recommended: Option A (My Accounts)
```

### Required Fields (Minimum)
```
✅ Standard Fields:
- Id
- Name
- Type
- Industry
- Phone
- Website
- BillingStreet
- BillingCity
- BillingState
- BillingPostalCode
- BillingCountry
- ShippingStreet (if different from Billing)
- ShippingCity
- ShippingState
- ShippingPostalCode
- OwnerId
- CreatedDate
- LastModifiedDate

✅ Custom Fields (if on layout):
- All fields visible on "Account Layout"
```

### Related Objects to Include
- ✅ Contacts (via AccountId relationship)
- ✅ Opportunities (via AccountId relationship)
- ⚠️ Limit: 50 related records per Account

---

## Object 2: Contact

### Basic Settings
- **Object:** Contact
- **Max Records:** 1,000
- **Sort By:** LastModifiedDate (Descending)

### Record Filter (Choose ONE)
```
Option A (Related to My Accounts):
AccountId IN [Synced Accounts]

Option B (My Contacts Only):
OwnerId = $User.Id

Option C (Combination):
(AccountId IN [Synced Accounts]) OR (OwnerId = $User.Id)

Recommended: Option C (Combination)
```

### Required Fields (Minimum)
```
✅ Standard Fields:
- Id
- FirstName
- LastName
- Name (full name)
- Email
- Phone
- MobilePhone
- Title
- Department
- AccountId
- MailingStreet
- MailingCity
- MailingState
- MailingPostalCode
- OwnerId
- CreatedDate
- LastModifiedDate

✅ Custom Fields (if on layout):
- All fields visible on "Contact Layout"
```

---

## Object 3: Lead

### Basic Settings
- **Object:** Lead
- **Max Records:** 500
- **Sort By:** LastModifiedDate (Descending)

### Record Filter (Choose ONE)
```
Option A (My Leads):
OwnerId = $User.Id AND IsConverted = false

Option B (My Active Leads):
OwnerId = $User.Id AND IsConverted = false AND Status IN ('Open', 'Contacted', 'Qualified')

Option C (Territory-Based):
Territory__c = $User.Territory__c AND IsConverted = false

Recommended: Option A (My Leads)
```

### Required Fields (Minimum)
```
✅ Standard Fields:
- Id
- FirstName
- LastName
- Name (full name)
- Company
- Title
- Email
- Phone
- MobilePhone
- Status
- Rating
- LeadSource
- Industry
- Street
- City
- State
- PostalCode
- Country
- OwnerId
- IsConverted
- CreatedDate
- LastModifiedDate

✅ Custom Fields (if on layout):
- All fields visible on "Lead Layout"
```

---

## Object 4: Visit__c (Custom Object)

### Basic Settings
- **Object:** Visit__c
- **Max Records:** 1,000
- **Sort By:** CreatedDate (Descending)

### Record Filter
```
Option A (My Visits Only):
CreatedById = $User.Id

Option B (Last 90 Days):
CreatedDate = LAST_N_DAYS:90

Option C (Combination - Recommended):
CreatedById = $User.Id OR OwnerId = $User.Id

Recommended: Option C (Combination)
```

### Required Fields (ALL)
```
✅ Custom Fields:
- Id
- Name (auto-number)
- Account__c (lookup)
- Contact__c (lookup)
- Lead__c (lookup)
- Check_In_Time__c (datetime)
- Visit_Notes__c (long text)
- OwnerId
- CreatedById
- CreatedDate
- LastModifiedDate

⚠️ IMPORTANT: Include ALL fields from "Visit Layout"
```

### Related Objects to Include
- ✅ Files (ContentDocumentLinks) - for photo attachments
- ⚠️ Limit: 10 files per Visit record

---

## Step-by-Step Briefcase Setup

### Step 1: Navigate to Briefcase Builder
1. Login to Salesforce Setup
2. Quick Find: `Briefcase Builder`
3. Click **New Briefcase Configuration**

### Step 2: Enter Basic Information
```
Name: Field Sales Offline Data
Description: Offline access for field sales team to view and create records
```

### Step 3: Add Account Object
1. Click **+ Add Object**
2. Select **Account**
3. Set **Max Records:** `500`
4. Set **Filter:** `OwnerId = $User.Id`
5. **Select Fields:** Click "Select Fields" → Choose all fields from template above
6. **Include Related:** Check "Contacts" and "Opportunities"
7. Click **Save**

### Step 4: Add Contact Object
1. Click **+ Add Object**
2. Select **Contact**
3. Set **Max Records:** `1000`
4. Set **Filter:** `(AccountId IN [Synced Accounts]) OR (OwnerId = $User.Id)`
5. **Select Fields:** Click "Select Fields" → Choose all fields from template above
6. Click **Save**

### Step 5: Add Lead Object
1. Click **+ Add Object**
2. Select **Lead**
3. Set **Max Records:** `500`
4. Set **Filter:** `OwnerId = $User.Id AND IsConverted = false`
5. **Select Fields:** Click "Select Fields" → Choose all fields from template above
6. Click **Save**

### Step 6: Add Visit__c Object
1. Click **+ Add Object**
2. Select **Visit__c**
3. Set **Max Records:** `1000`
4. Set **Filter:** `CreatedById = $User.Id OR OwnerId = $User.Id`
5. **Select Fields:** Click "Select Fields" → **SELECT ALL FIELDS**
6. **Include Related:** Check "Files (ContentDocumentLinks)"
7. Click **Save**

### Step 7: Review and Activate
1. Review all 4 objects are added correctly
2. Verify total record count estimate (should be ~3,000 records)
3. Click **Save**
4. Click **Activate**
5. ✅ Status should show "Active"

---

## Assign Briefcase to Users

### Method 1: Via Permission Set (Recommended)

1. **Create Permission Set:**
   - Setup → Permission Sets → New
   - Label: `Offline Mobile Access`
   - License: Salesforce (or Sales Cloud User)
   - Save

2. **Assign Briefcase:**
   - In Permission Set, go to **Custom Briefcase Configurations**
   - Click **Edit**
   - Enable: `Field Sales Offline Data`
   - Save

3. **Grant Visit__c Permissions:**
   - In Permission Set, go to **Object Settings** → **Visit__c**
   - Click **Edit**
   - Enable: Read, Create, Edit
   - Under Field Permissions: Enable Read & Edit for ALL fields
   - Save

4. **Assign to Users:**
   - Click **Manage Assignments**
   - Click **Add Assignments**
   - Select users (or use a list view)
   - Click **Assign**

### Method 2: Via Profile

1. **Edit Profile:**
   - Setup → Profiles → [Select Profile]
   - Click **Edit**

2. **Enable Briefcase:**
   - Scroll to **Custom Briefcase Configurations**
   - Enable: `Field Sales Offline Data`
   - Save

3. **Grant Visit__c Permissions:**
   - In Profile, go to **Object Settings** → **Visit__c**
   - Enable: Read, Create, Edit, View All
   - Enable all field-level security
   - Save

---

## Testing the Briefcase

### Test 1: Prime Briefcase
1. Open Salesforce Mobile App
2. Tap **☰** menu → **Settings**
3. Tap **Offline**
4. Tap **Get Ready for Offline**
5. Wait for sync (progress bar should complete)
6. ✅ Verify: "Ready for Offline" message appears

### Test 2: Verify Data Downloaded
1. In Settings → Offline
2. Tap **View Offline Data**
3. Check each object:
   - Account: Should see your accounts
   - Contact: Should see related contacts
   - Lead: Should see your leads
   - Visit: Should see your visits (if any exist)
4. ✅ Verify: Record counts match expectations

### Test 3: Test Offline Mode
1. **Enable Airplane Mode**
2. Navigate to an Account record
3. ✅ Verify: Record details load instantly (no spinners)
4. Check Contact records related to Account
5. ✅ Verify: All fields display correctly
6. Navigate to Lead records
7. ✅ Verify: Lead details are accessible

### Test 4: Create Offline Record
1. **While in Airplane Mode:**
2. Tap **+** (global actions)
3. Select **Offline Check-In**
4. Search for an Account (should show cached data)
5. Enter visit notes
6. Capture a photo (optional)
7. Tap **Save**
8. ✅ Verify: Success message appears
9. Navigate to Settings → Offline → **View Queue**
10. ✅ Verify: Draft Visit appears in queue

### Test 5: Sync After Reconnection
1. **Disable Airplane Mode**
2. Wait 30-60 seconds for auto-sync (or tap "Sync Now")
3. ✅ Verify: Draft disappears from queue
4. Open Salesforce in browser
5. Navigate to Visit__c tab
6. ✅ Verify: New Visit record exists with correct data
7. Open the Visit record
8. ✅ Verify: Photo appears under Files
9. Open the parent Account/Contact/Lead
10. ✅ Verify: Photo also appears under Files (via Flow)

---

## Troubleshooting

### Issue: "No Briefcase Configuration Assigned"
**Solution:**
- Check user has permission set assigned OR profile includes Briefcase
- Verify Briefcase is "Active" status
- Log out and log back in to mobile app

### Issue: "Get Ready for Offline" Fails
**Solution:**
- Check user has Read access to all objects (Account, Contact, Lead, Visit__c)
- Verify record filters don't exclude all records
- Check network connectivity during initial prime
- Try "Clear Cache" then "Get Ready for Offline" again

### Issue: Some Fields Appear Blank Offline
**Solution:**
- Field was not included in Briefcase field selection
- Add the field to Briefcase config
- Re-prime: Clear Cache → Get Ready for Offline

### Issue: Too Many Records / Slow Download
**Solution:**
- Reduce Max Records per object
- Tighten record filters (e.g., last 90 days instead of all time)
- Remove unnecessary fields from field selection
- Limit related records per parent

### Issue: Offline Drafts Stuck in Queue
**Solution:**
- Check Visit__c Create permission
- Verify all required fields are filled
- Check for validation rules blocking insert
- Manually tap "Sync Now" in Settings → Offline

---

## Best Practices

### Record Limits
- ✅ Start conservative (500 Accounts, 1000 Contacts)
- ✅ Monitor download times and adjust as needed
- ✅ Aim for < 5 minutes initial download time

### Field Selection
- ✅ Include all fields visible on page layouts
- ✅ Include fields used in formulas or workflows
- ⚠️ Avoid including massive rich text fields unless necessary

### Filters
- ✅ Use "My Records" filters for sales reps
- ✅ Use territory-based filters for regional teams
- ✅ Exclude inactive/archived records

### Maintenance
- 🔄 Review Briefcase configs quarterly
- 🔄 Remove unused fields as layouts change
- 🔄 Adjust record limits based on user feedback

---

**Template Version:** 1.0  
**Last Updated:** April 21, 2026  
**Compatible With:** Salesforce Mobile App (iOS/Android)
