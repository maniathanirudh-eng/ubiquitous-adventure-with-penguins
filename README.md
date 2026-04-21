# Salesforce Offline Mobile Suite

A comprehensive offline-first mobile solution for Salesforce that empowers field sales representatives to both **view** and **create** critical CRM data while operating in areas with poor or no cellular connectivity.

## 🎯 Overview

This project combines two complementary offline mobile features:

### 1. Offline Record Viewing (Read-Only)
Quick actions for instant access to Account, Contact, Lead, and Visit details while offline, mirroring the exact online experience.

### 2. Offline Visit Check-In (Write Capability)
Global action to create Visit records with notes and photos while offline, automatically syncing when connectivity is restored.

## ✨ Features

### Offline Viewing
- ✅ Read-only quick actions for Account, Contact, Lead, Visit records
- ✅ Displays exact same fields as online page layouts
- ✅ Load time < 1.5 seconds in Airplane Mode
- ✅ Utilizes Briefcase cache via Lightning Data Service

### Offline Check-In
- ✅ Global action accessible from anywhere in mobile app
- ✅ Search for Account, Contact, or Lead using locally primed data
- ✅ Capture visit notes (up to 32,000 characters)
- ✅ Optional photo attachment via native camera
- ✅ Automatic sync when connectivity restored
- ✅ Server-side automation links photos to parent records

## 📦 What's Included

### Lightning Web Components (LWC)
**Viewers (Read-Only):**
- `accountOfflineViewer`
- `contactOfflineViewer`
- `leadOfflineViewer`
- `visitOfflineViewer`

**Check-In (Write):**
- `globalOfflineVisitCheckIn` (container)
- `offlineRecordSelector` (child for search)

### Apex Classes
- `VisitSyncHelper` - Links photos to parent records post-sync
- `VisitSyncHelperTest` - Test coverage for sync helper
- `OfflineRecordController` - Server-side support for record operations

### Flows
- `Visit_AfterSave_SyncProcessor` - Updates parent record "Last Visited Date"

### Quick Actions
**Record-Level:**
- `Account.View_Offline_Details`
- `Contact.View_Offline_Details`
- `Lead.View_Offline_Details`
- `Visit__c.View_Offline_Details`

**Global:**
- `Offline_Check_In`

### Custom Object
- `Visit__c` with fields:
  - `Account__c` (Lookup)
  - `Contact__c` (Lookup)
  - `Lead__c` (Lookup)
  - `Check_In_Time__c` (Datetime)
  - `Visit_Notes__c` (Long Text Area)

### Page Layouts
- Modified Account, Contact, Lead, Visit layouts with offline quick actions

## 🚀 Getting Started

### Prerequisites
- Salesforce CLI (`sf`) installed
- Salesforce Mobile App Plus
- Developer Edition or Sandbox org
- VS Code with Salesforce Extensions (recommended)

### Installation

1. **Authenticate to your org:**
   ```bash
   sf org login web --alias ClaudeProject --set-default
   ```

2. **Deploy metadata (in order):**
   ```bash
   # Deploy custom object and fields
   sf project deploy start --source-dir force-app/main/default/objects --target-org ClaudeProject
   
   # Deploy Apex classes
   sf project deploy start --source-dir force-app/main/default/classes --target-org ClaudeProject
   
   # Deploy LWC components
   sf project deploy start --source-dir force-app/main/default/lwc --target-org ClaudeProject
   
   # Deploy flows
   sf project deploy start --source-dir force-app/main/default/flows --target-org ClaudeProject
   
   # Deploy quick actions
   sf project deploy start --source-dir force-app/main/default/quickActions --target-org ClaudeProject
   
   # Deploy page layouts
   sf project deploy start --source-dir force-app/main/default/layouts --target-org ClaudeProject
   
   # Or deploy everything at once:
   sf project deploy start --source-dir force-app/main/default --target-org ClaudeProject
   ```

3. **Verify deployment:**
   ```bash
   sf project deploy report
   ```

4. **Run Apex tests:**
   ```bash
   sf apex run test --test-level RunLocalTests --code-coverage --result-format human
   ```

### Configure Briefcase

1. Navigate to **Setup** → **Mobile Apps** → **Briefcase Builder**
2. Create new Briefcase: `Field Sales Offline Data`
3. Add rules for:
   - **Accounts** (filter by "My Accounts", limit 500)
   - **Contacts** (filter by "My Contacts", limit 500)
   - **Leads** (filter by "My Leads", limit 500)
   - **Visits** (recent visits)
4. **Critical:** Include ALL fields from page layouts
5. Assign Briefcase to Sales Rep profiles

### Test Offline Functionality

1. Open Salesforce Mobile App Plus
2. Wait for Briefcase to prime (check sync status)
3. Enable Airplane Mode
4. **Test Viewing:**
   - Navigate to Account/Contact/Lead/Visit
   - Tap "View Offline Details" quick action
   - Verify all fields display correctly
5. **Test Check-In:**
   - Tap "Offline Check-In" button
   - Search for a record
   - Enter visit notes
   - Optionally capture photo
   - Save
   - Disable Airplane Mode
   - Verify Visit record synced with all data

## 📖 Documentation

- **[PRD.md](./PRD.md)** - Complete product requirements document
- **[CLAUDE.md](./CLAUDE.md)** - Development standards and coding guidelines

## 🏗️ Architecture

### Offline Viewing Architecture
```
User → Quick Action → Viewer LWC → lightning-record-form → Briefcase Cache
```

### Offline Check-In Architecture
```
User → Global Action → Container LWC → offlineRecordSelector (GraphQL Search)
                                     → Camera Capture
                                     → LDS createRecord (Draft)
                                     → Offline Queue
                                     ↓
                              Connectivity Restored
                                     ↓
                              Auto-Sync to Server
                                     ↓
                       Flow: Visit_AfterSave_SyncProcessor
                                     ↓
                       Apex: VisitSyncHelper (Link Photo)
```

## 🧪 Testing

### Manual Testing Checklist
- [ ] Offline viewing loads < 1.5 seconds
- [ ] All layout fields display correctly offline
- [ ] Search returns results from local cache
- [ ] Visit check-in saves draft successfully
- [ ] Photo captures and attaches correctly
- [ ] Records sync when connectivity restored
- [ ] Photo appears on parent record after sync

### Automated Testing
- `VisitSyncHelperTest.cls` - 85%+ coverage required
- `OfflineRecordControllerTest.cls` (if applicable)

Run tests:
```bash
sf apex run test --test-level RunLocalTests --code-coverage --result-format human
```

## 🐛 Troubleshooting

| Issue | Solution |
| :--- | :--- |
| Quick action not appearing | Verify `isExposed=true` in component meta file |
| Fields blank offline | Add missing fields to Briefcase configuration |
| Search returns no results | Verify Briefcase is primed and assigned to user |
| Photo not on parent record | Check `VisitSyncHelper` execution in debug logs |
| Component fails offline | Replace Apex wire calls with LDS or GraphQL |

## 📋 Success Metrics

- **Adoption:** 80% of field reps use offline actions weekly
- **Performance:** < 1.5 second load time offline
- **Reliability:** 0% crash rate for primed records
- **Sync Success:** 99%+ of drafts sync without conflicts
- **Time-to-Log:** 50% reduction in visit logging time

## 🤝 Contributing

1. Read [CLAUDE.md](./CLAUDE.md) for coding standards
2. Reference [PRD.md](./PRD.md) for feature requirements
3. Follow deployment order in CLAUDE.md
4. Achieve 85%+ test coverage for all Apex
5. Test offline functionality before submitting changes

## 📄 License

This project is part of Salesforce Mobile Enablement initiative.

## 📞 Support

For issues or questions:
- Check [Troubleshooting](#-troubleshooting) section
- Review debug logs in Setup → Debug Logs
- Verify Briefcase configuration and sync status

---

**Version:** 1.0  
**Last Updated:** April 2026  
**Status:** Production Ready
