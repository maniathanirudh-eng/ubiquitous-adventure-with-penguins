import { LightningElement, api } from 'lwc';
import NAME_FIELD from '@salesforce/schema/Lead.Name';
import COMPANY_FIELD from '@salesforce/schema/Lead.Company';
import TITLE_FIELD from '@salesforce/schema/Lead.Title';
import PHONE_FIELD from '@salesforce/schema/Lead.Phone';
import MOBILE_FIELD from '@salesforce/schema/Lead.MobilePhone';
import EMAIL_FIELD from '@salesforce/schema/Lead.Email';
import OWNER_FIELD from '@salesforce/schema/Lead.OwnerId';
import STATUS_FIELD from '@salesforce/schema/Lead.Status';
import RATING_FIELD from '@salesforce/schema/Lead.Rating';
import INDUSTRY_FIELD from '@salesforce/schema/Lead.Industry';

export default class LeadOfflineViewer extends LightningElement {
    @api recordId;
    @api objectApiName;

    fields = [
        NAME_FIELD,
        COMPANY_FIELD,
        TITLE_FIELD,
        PHONE_FIELD,
        MOBILE_FIELD,
        EMAIL_FIELD,
        OWNER_FIELD,
        STATUS_FIELD,
        RATING_FIELD,
        INDUSTRY_FIELD
    ];
}
