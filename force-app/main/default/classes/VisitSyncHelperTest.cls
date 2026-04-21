/**
 * Test class for VisitSyncHelper
 * Validates photo linking from Visit to parent Account/Contact/Lead records
 */
@IsTest
private class VisitSyncHelperTest {

    @TestSetup
    static void setupTestData() {
        // Create test Account
        Account testAccount = new Account(Name = 'Test Account');
        insert testAccount;

        // Create test Contact
        Contact testContact = new Contact(
            FirstName = 'Test',
            LastName = 'Contact'
        );
        insert testContact;

        // Create test Lead
        Lead testLead = new Lead(
            FirstName = 'Test',
            LastName = 'Lead',
            Company = 'Test Company',
            Status = 'Open - Not Contacted'
        );
        insert testLead;
    }

    private static Id createVisitWithPhoto(Id parentId, String fieldName) {
        // Create Visit
        Visit__c visit = new Visit__c(Visit_Notes__c = 'Test visit notes');
        if (fieldName == 'Account__c') visit.Account__c = parentId;
        if (fieldName == 'Contact__c') visit.Contact__c = parentId;
        if (fieldName == 'Lead__c') visit.Lead__c = parentId;
        insert visit;

        // Create ContentVersion without FirstPublishLocationId
        ContentVersion cv = new ContentVersion();
        cv.Title = 'Test Photo';
        cv.PathOnClient = 'test.jpg';
        cv.VersionData = Blob.valueOf('Test photo content');
        insert cv;

        // Query ContentDocumentId
        cv = [SELECT ContentDocumentId FROM ContentVersion WHERE Id = :cv.Id LIMIT 1];

        // Manually link to Visit
        ContentDocumentLink link = new ContentDocumentLink();
        link.ContentDocumentId = cv.ContentDocumentId;
        link.LinkedEntityId = visit.Id;
        link.ShareType = 'V';
        link.Visibility = 'AllUsers';
        insert link;

        return visit.Id;
    }

    @IsTest
    static void testLinkPhotoToAccount() {
        // Query test Account
        Account acc = [SELECT Id FROM Account LIMIT 1];

        Test.startTest();
        Id visitId = createVisitWithPhoto(acc.Id, 'Account__c');
        VisitSyncHelper.linkPhotoToParentRecord(new List<Id>{ visitId });
        Test.stopTest();

        // Verify photo is linked to Account
        List<ContentDocumentLink> links = [
            SELECT Id
            FROM ContentDocumentLink
            WHERE LinkedEntityId = :acc.Id
        ];
        System.assertEquals(1, links.size(), 'Photo should be linked to Account');
    }

    @IsTest
    static void testLinkPhotoToContact() {
        // Query test Contact
        Contact con = [SELECT Id FROM Contact LIMIT 1];

        Test.startTest();
        Id visitId = createVisitWithPhoto(con.Id, 'Contact__c');
        VisitSyncHelper.linkPhotoToParentRecord(new List<Id>{ visitId });
        Test.stopTest();

        // Verify photo is linked to Contact
        List<ContentDocumentLink> links = [
            SELECT Id
            FROM ContentDocumentLink
            WHERE LinkedEntityId = :con.Id
        ];
        System.assertEquals(1, links.size(), 'Photo should be linked to Contact');
    }

    @IsTest
    static void testLinkPhotoToLead() {
        // Query test Lead
        Lead ld = [SELECT Id FROM Lead LIMIT 1];

        Test.startTest();
        Id visitId = createVisitWithPhoto(ld.Id, 'Lead__c');
        VisitSyncHelper.linkPhotoToParentRecord(new List<Id>{ visitId });
        Test.stopTest();

        // Verify photo is linked to Lead
        List<ContentDocumentLink> links = [
            SELECT Id
            FROM ContentDocumentLink
            WHERE LinkedEntityId = :ld.Id
        ];
        System.assertEquals(1, links.size(), 'Photo should be linked to Lead');
    }

    @IsTest
    static void testBulkLinking() {
        // Query test records
        Account acc = [SELECT Id FROM Account LIMIT 1];
        Contact con = [SELECT Id FROM Contact LIMIT 1];
        Lead ld = [SELECT Id FROM Lead LIMIT 1];

        Test.startTest();
        List<Id> visitIds = new List<Id>();
        visitIds.add(createVisitWithPhoto(acc.Id, 'Account__c'));
        visitIds.add(createVisitWithPhoto(con.Id, 'Contact__c'));
        visitIds.add(createVisitWithPhoto(ld.Id, 'Lead__c'));

        VisitSyncHelper.linkPhotoToParentRecord(visitIds);
        Test.stopTest();

        // Collect parent IDs
        Set<Id> parentIds = new Set<Id>{ acc.Id, con.Id, ld.Id };

        // Verify all parent records have photos
        List<ContentDocumentLink> links = [
            SELECT Id, LinkedEntityId
            FROM ContentDocumentLink
            WHERE LinkedEntityId IN :parentIds
        ];
        System.assertEquals(3, links.size(), 'All 3 parent records should have photos linked');
    }

    @IsTest
    static void testNoPhotoAttached() {
        // Create visit without photo
        Account acc = [SELECT Id FROM Account LIMIT 1];
        Visit__c visit = new Visit__c(
            Account__c = acc.Id,
            Visit_Notes__c = 'Visit without photo'
        );
        insert visit;

        Test.startTest();
        VisitSyncHelper.linkPhotoToParentRecord(new List<Id>{ visit.Id });
        Test.stopTest();

        // Should not throw error, no new links created
        List<ContentDocumentLink> links = [
            SELECT Id
            FROM ContentDocumentLink
            WHERE LinkedEntityId = :acc.Id
        ];
        System.assertEquals(0, links.size(), 'No photo should be linked when none exists on visit');
    }

    @IsTest
    static void testEmptyInputList() {
        Test.startTest();
        VisitSyncHelper.linkPhotoToParentRecord(new List<Id>());
        Test.stopTest();

        // Should handle gracefully without errors
        System.assert(true, 'Empty list should be handled without exceptions');
    }

    @IsTest
    static void testNullInputList() {
        Test.startTest();
        VisitSyncHelper.linkPhotoToParentRecord(null);
        Test.stopTest();

        // Should handle gracefully without errors
        System.assert(true, 'Null list should be handled without exceptions');
    }

    @IsTest
    static void testBulk200Records() {
        // Create 200 Accounts
        List<Account> accounts = new List<Account>();
        for (Integer i = 0; i < 200; i++) {
            accounts.add(new Account(Name = 'Bulk Account ' + i));
        }
        insert accounts;

        // Create 200 Visits with photos
        List<Visit__c> visits = new List<Visit__c>();
        for (Account acc : accounts) {
            visits.add(new Visit__c(
                Account__c = acc.Id,
                Visit_Notes__c = 'Bulk test visit'
            ));
        }
        insert visits;

        // Create one ContentVersion
        ContentVersion cv = new ContentVersion();
        cv.Title = 'Bulk Test Photo';
        cv.PathOnClient = 'bulk.jpg';
        cv.VersionData = Blob.valueOf('Bulk photo');
        insert cv;

        cv = [SELECT ContentDocumentId FROM ContentVersion WHERE Id = :cv.Id LIMIT 1];

        // Link to all visits
        List<ContentDocumentLink> links = new List<ContentDocumentLink>();
        for (Visit__c v : visits) {
            links.add(new ContentDocumentLink(
                ContentDocumentId = cv.ContentDocumentId,
                LinkedEntityId = v.Id,
                ShareType = 'V',
                Visibility = 'AllUsers'
            ));
        }
        insert links;

        // Get all visit IDs
        List<Id> visitIds = new List<Id>();
        for (Visit__c v : visits) {
            visitIds.add(v.Id);
        }

        Test.startTest();
        VisitSyncHelper.linkPhotoToParentRecord(visitIds);
        Test.stopTest();

        // Collect Account IDs
        Set<Id> accountIds = new Set<Id>();
        for (Account acc : accounts) {
            accountIds.add(acc.Id);
        }

        // Verify bulk processing succeeded
        List<ContentDocumentLink> parentLinks = [
            SELECT Id
            FROM ContentDocumentLink
            WHERE LinkedEntityId IN :accountIds
        ];
        System.assertEquals(200, parentLinks.size(), 'All 200 accounts should have photos linked');
    }
}
