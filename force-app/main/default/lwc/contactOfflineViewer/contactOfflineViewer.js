import { LightningElement, api } from 'lwc';
import NAME_FIELD from '@salesforce/schema/Contact.Name';
import ACCOUNT_FIELD from '@salesforce/schema/Contact.AccountId';
import TITLE_FIELD from '@salesforce/schema/Contact.Title';
import PHONE_FIELD from '@salesforce/schema/Contact.Phone';
import MOBILE_FIELD from '@salesforce/schema/Contact.MobilePhone';
import EMAIL_FIELD from '@salesforce/schema/Contact.Email';
import OWNER_FIELD from '@salesforce/schema/Contact.OwnerId';
import REPORTS_TO_FIELD from '@salesforce/schema/Contact.ReportsToId';

export default class ContactOfflineViewer extends LightningElement {
    @api recordId;
    @api objectApiName;

    fields = [
        NAME_FIELD,
        ACCOUNT_FIELD,
        TITLE_FIELD,
        PHONE_FIELD,
        MOBILE_FIELD,
        EMAIL_FIELD,
        OWNER_FIELD,
        REPORTS_TO_FIELD
    ];
}
