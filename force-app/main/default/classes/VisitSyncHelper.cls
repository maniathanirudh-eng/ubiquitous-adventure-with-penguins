/**
 * Helper class to link visit photos to parent Account, Contact, or Lead records.
 * Invoked by the Visit_AfterSave_SyncProcessor Flow after a Visit__c record syncs from mobile.
 */
public with sharing class VisitSyncHelper {

    @InvocableMethod(label='Link Visit Photo to Parent' description='Clones ContentDocumentLink from Visit to parent Account/Contact/Lead')
    public static void linkPhotoToParentRecord(List<Id> visitIds) {
        if (visitIds == null || visitIds.isEmpty()) {
            return;
        }

        // Query Visit records with parent lookups
        List<Visit__c> visits = [
            SELECT Id, Account__c, Contact__c, Lead__c
            FROM Visit__c
            WHERE Id IN :visitIds
        ];

        // Get existing ContentDocumentLinks for these Visit records
        List<ContentDocumentLink> visitLinks = [
            SELECT ContentDocumentId, LinkedEntityId
            FROM ContentDocumentLink
            WHERE LinkedEntityId IN :visitIds
        ];

        if (visitLinks.isEmpty()) {
            return; // No photos attached
        }

        // Build map of Visit Id -> ContentDocumentId
        Map<Id, Id> visitToContentDocMap = new Map<Id, Id>();
        for (ContentDocumentLink link : visitLinks) {
            visitToContentDocMap.put(link.LinkedEntityId, link.ContentDocumentId);
        }

        // Collect parent IDs and build mapping
        Set<Id> parentIds = new Set<Id>();
        Map<Id, Id> parentToContentDocMap = new Map<Id, Id>();

        for (Visit__c visit : visits) {
            Id contentDocId = visitToContentDocMap.get(visit.Id);
            if (contentDocId == null) {
                continue;
            }

            // Determine parent record
            Id parentId = null;
            if (visit.Account__c != null) {
                parentId = visit.Account__c;
            } else if (visit.Contact__c != null) {
                parentId = visit.Contact__c;
            } else if (visit.Lead__c != null) {
                parentId = visit.Lead__c;
            }

            if (parentId != null) {
                parentIds.add(parentId);
                parentToContentDocMap.put(parentId, contentDocId);
            }
        }

        if (parentIds.isEmpty()) {
            return;
        }

        // Check for existing links to avoid duplicates
        Set<String> existingLinks = new Set<String>();
        for (ContentDocumentLink existingLink : [
            SELECT ContentDocumentId, LinkedEntityId
            FROM ContentDocumentLink
            WHERE LinkedEntityId IN :parentIds
        ]) {
            existingLinks.add(String.valueOf(existingLink.ContentDocumentId) + '-' + String.valueOf(existingLink.LinkedEntityId));
        }

        // Create only new ContentDocumentLinks
        List<ContentDocumentLink> newLinks = new List<ContentDocumentLink>();
        for (Id parentId : parentToContentDocMap.keySet()) {
            Id contentDocId = parentToContentDocMap.get(parentId);
            String linkKey = String.valueOf(contentDocId) + '-' + String.valueOf(parentId);

            if (!existingLinks.contains(linkKey)) {
                ContentDocumentLink newLink = new ContentDocumentLink();
                newLink.ContentDocumentId = contentDocId;
                newLink.LinkedEntityId = parentId;
                newLink.ShareType = 'V'; // Viewer permission
                newLink.Visibility = 'AllUsers';
                newLinks.add(newLink);
            }
        }

        if (!newLinks.isEmpty()) {
            insert newLinks;
        }
    }
}
