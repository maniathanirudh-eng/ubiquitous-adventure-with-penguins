import { LightningElement, api } from 'lwc';
import NAME_FIELD from '@salesforce/schema/Visit__c.Name';
// Add your Visit__c custom fields here
// import CUSTOM_FIELD from '@salesforce/schema/Visit__c.CustomField__c';

export default class VisitOfflineViewer extends LightningElement {
    @api recordId;
    @api objectApiName;

    fields = [
        NAME_FIELD
        // Add your custom fields to the array
        // CUSTOM_FIELD
    ];
}
