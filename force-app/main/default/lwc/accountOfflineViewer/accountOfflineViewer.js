import { LightningElement, api } from 'lwc';
import NAME_FIELD from '@salesforce/schema/Account.Name';
import PHONE_FIELD from '@salesforce/schema/Account.Phone';
import WEBSITE_FIELD from '@salesforce/schema/Account.Website';
import INDUSTRY_FIELD from '@salesforce/schema/Account.Industry';
import TYPE_FIELD from '@salesforce/schema/Account.Type';
import OWNER_FIELD from '@salesforce/schema/Account.OwnerId';
import PARENT_FIELD from '@salesforce/schema/Account.ParentId';
import FAX_FIELD from '@salesforce/schema/Account.Fax';
import EMPLOYEES_FIELD from '@salesforce/schema/Account.NumberOfEmployees';
import REVENUE_FIELD from '@salesforce/schema/Account.AnnualRevenue';
import DESCRIPTION_FIELD from '@salesforce/schema/Account.Description';
import BILLING_STREET_FIELD from '@salesforce/schema/Account.BillingStreet';
import BILLING_CITY_FIELD from '@salesforce/schema/Account.BillingCity';
import BILLING_STATE_FIELD from '@salesforce/schema/Account.BillingState';
import BILLING_POSTAL_CODE_FIELD from '@salesforce/schema/Account.BillingPostalCode';
import BILLING_COUNTRY_FIELD from '@salesforce/schema/Account.BillingCountry';

export default class AccountOfflineViewer extends LightningElement {
    @api recordId;
    @api objectApiName;

    fields = [
        NAME_FIELD,
        PHONE_FIELD,
        WEBSITE_FIELD,
        INDUSTRY_FIELD,
        TYPE_FIELD,
        OWNER_FIELD,
        PARENT_FIELD,
        FAX_FIELD,
        EMPLOYEES_FIELD,
        REVENUE_FIELD,
        DESCRIPTION_FIELD,
        BILLING_STREET_FIELD,
        BILLING_CITY_FIELD,
        BILLING_STATE_FIELD,
        BILLING_POSTAL_CODE_FIELD,
        BILLING_COUNTRY_FIELD
    ];
}