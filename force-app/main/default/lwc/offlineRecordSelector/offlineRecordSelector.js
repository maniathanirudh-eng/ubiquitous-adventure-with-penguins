import { LightningElement, track } from 'lwc';
import getRecentRecords from '@salesforce/apex/OfflineRecordController.getRecentRecords';

const RECORDS_STORAGE_KEY = 'offline_available_records';

export default class OfflineRecordSelector extends LightningElement {
    @track searchTerm = '';
    @track allRecords = [];
    @track filteredResults = [];
    @track hasResults = false;
    @track isLoading = true;
    @track error = null;

    connectedCallback() {
        this.loadRecords();
    }

    async loadRecords() {
        try {
            this.isLoading = true;

            // Try to fetch from Salesforce if online
            if (navigator.onLine) {
                try {
                    const records = await getRecentRecords();
                    this.allRecords = records;
                    this.filteredResults = [];
                    this.hasResults = false;

                    // Cache to localStorage
                    localStorage.setItem(RECORDS_STORAGE_KEY, JSON.stringify(records));

                    this.isLoading = false;
                    return;
                } catch (error) {
                    console.log('Failed to fetch from server, trying cache:', error);
                }
            }

            // Fall back to localStorage
            const storedRecords = localStorage.getItem(RECORDS_STORAGE_KEY);
            if (storedRecords) {
                const records = JSON.parse(storedRecords);
                this.allRecords = records;
                this.filteredResults = [];
                this.hasResults = false;
            } else {
                this.error = 'No records available offline. Please view some Accounts, Contacts, or Leads while online first.';
                this.hasResults = false;
            }

            this.isLoading = false;
        } catch (error) {
            console.error('Error loading records:', error);
            this.error = 'Error loading records: ' + error.message;
            this.isLoading = false;
        }
    }

    get showAccounts() {
        return this.filteredResults.filter(r => r.type === 'Account').length > 0;
    }

    get showContacts() {
        return this.filteredResults.filter(r => r.type === 'Contact').length > 0;
    }

    get showLeads() {
        return this.filteredResults.filter(r => r.type === 'Lead').length > 0;
    }

    get accounts() {
        return this.filteredResults.filter(r => r.type === 'Account');
    }

    get contacts() {
        return this.filteredResults.filter(r => r.type === 'Contact');
    }

    get leads() {
        return this.filteredResults.filter(r => r.type === 'Lead');
    }

    get showNoResults() {
        return !this.isLoading && !this.hasResults && !this.error;
    }

    get searchResults() {
        return {
            accounts: this.accounts,
            contacts: this.contacts,
            leads: this.leads
        };
    }

    handleSearchInput(event) {
        this.searchTerm = event.target.value;
        this.filterResults();
    }

    filterResults() {
        if (!this.searchTerm || this.searchTerm.length < 2) {
            this.filteredResults = [];
            this.hasResults = false;
            return;
        }

        const searchKey = this.searchTerm.toLowerCase();
        this.filteredResults = this.allRecords.filter(record =>
            record.name.toLowerCase().includes(searchKey)
        );
        this.hasResults = this.filteredResults.length > 0;
    }

    handleRecordSelect(event) {
        const recordId = event.currentTarget.dataset.id;
        const recordName = event.currentTarget.dataset.name;
        const recordType = event.currentTarget.dataset.type;

        const selectEvent = new CustomEvent('recordselect', {
            detail: {
                recordId,
                recordName,
                recordType
            }
        });
        this.dispatchEvent(selectEvent);

        // Clear search and results
        this.searchTerm = '';
        this.filteredResults = [];
        this.hasResults = false;
    }
}
