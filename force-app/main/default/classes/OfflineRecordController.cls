public with sharing class OfflineRecordController {

    @AuraEnabled(cacheable=false)
    public static List<RecordInfo> getRecentRecords() {
        List<RecordInfo> records = new List<RecordInfo>();

        try {
            // Get recent Accounts
            List<Account> accounts = [
                SELECT Id, Name
                FROM Account
                WITH SECURITY_ENFORCED
                ORDER BY LastViewedDate DESC NULLS LAST
                LIMIT 50
            ];

            for (Account acc : accounts) {
                records.add(new RecordInfo(acc.Id, acc.Name, 'Account'));
            }

            // Get recent Contacts
            List<Contact> contacts = [
                SELECT Id, Name
                FROM Contact
                WITH SECURITY_ENFORCED
                ORDER BY LastViewedDate DESC NULLS LAST
                LIMIT 50
            ];

            for (Contact con : contacts) {
                records.add(new RecordInfo(con.Id, con.Name, 'Contact'));
            }

            // Get recent Leads
            List<Lead> leads = [
                SELECT Id, Name
                FROM Lead
                WITH SECURITY_ENFORCED
                ORDER BY LastViewedDate DESC NULLS LAST
                LIMIT 50
            ];

            for (Lead ld : leads) {
                records.add(new RecordInfo(ld.Id, ld.Name, 'Lead'));
            }

        } catch (Exception e) {
            throw new AuraHandledException('Error fetching records: ' + e.getMessage());
        }

        return records;
    }

    public class RecordInfo {
        @AuraEnabled public String id;
        @AuraEnabled public String name;
        @AuraEnabled public String type;

        public RecordInfo(String id, String name, String type) {
            this.id = id;
            this.name = name;
            this.type = type;
        }
    }
}
