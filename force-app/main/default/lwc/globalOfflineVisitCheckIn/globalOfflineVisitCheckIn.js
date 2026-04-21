import { LightningElement, track } from 'lwc';
import { createRecord, generateRecordInputForCreate } from 'lightning/uiRecordApi';
import { CloseActionScreenEvent } from 'lightning/actions';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';
import { NavigationMixin } from 'lightning/navigation';
import VISIT_OBJECT from '@salesforce/schema/Visit__c';
import VISIT_NOTES_FIELD from '@salesforce/schema/Visit__c.Visit_Notes__c';
import ACCOUNT_FIELD from '@salesforce/schema/Visit__c.Account__c';
import CONTACT_FIELD from '@salesforce/schema/Visit__c.Contact__c';
import LEAD_FIELD from '@salesforce/schema/Visit__c.Lead__c';

const STORAGE_KEY = 'offline_visits_queue';
const SYNC_LOCK_KEY = 'offline_visits_syncing';

export default class GlobalOfflineVisitCheckIn extends NavigationMixin(LightningElement) {
    @track selectedRecord = null;
    @track visitNotes = '';
    @track photoBase64 = null;
    @track hasPhoto = false;
    @track isSaving = false;
    @track error = null;
    @track isOnline = navigator.onLine;
    @track pendingVisits = [];
    @track isSyncing = false;
    @track syncStatus = '';

    syncAttempted = false;

    connectedCallback() {
        // Listen for online/offline events
        window.addEventListener('online', this.handleOnlineStatusChange.bind(this));
        window.addEventListener('offline', this.handleOnlineStatusChange.bind(this));

        // Load pending visits for display
        this.loadPendingVisits();

        // Try to sync any queued visits if we're online (only once per component instance)
        if (this.isOnline && !this.syncAttempted) {
            this.syncAttempted = true;
            // Delay sync slightly to let component fully initialize
            setTimeout(() => {
                this.syncQueuedVisits();
            }, 1000);
        }
    }

    disconnectedCallback() {
        window.removeEventListener('online', this.handleOnlineStatusChange.bind(this));
        window.removeEventListener('offline', this.handleOnlineStatusChange.bind(this));
    }

    handleOnlineStatusChange() {
        const wasOffline = !this.isOnline;
        this.isOnline = navigator.onLine;

        // Only trigger sync when transitioning from offline to online
        if (this.isOnline && wasOffline) {
            setTimeout(() => {
                this.syncQueuedVisits();
            }, 1000);
        }
    }

    get saveButtonDisabled() {
        return !this.selectedRecord || this.isSaving;
    }

    get selectedRecordLabel() {
        return this.selectedRecord
            ? `${this.selectedRecord.recordType}: ${this.selectedRecord.recordName}`
            : 'No record selected';
    }

    get statusMessage() {
        return this.isOnline ? 'Online - will save to Salesforce' : 'Offline - will queue for sync';
    }

    get hasPendingVisits() {
        return this.pendingVisits && this.pendingVisits.length > 0;
    }

    get pendingVisitCount() {
        return this.pendingVisits.length;
    }

    loadPendingVisits() {
        try {
            const queueJson = localStorage.getItem(STORAGE_KEY);
            if (queueJson) {
                const queue = JSON.parse(queueJson);
                this.pendingVisits = queue.map((visit, index) => ({
                    id: `pending-${index}`,
                    recordName: visit.selectedRecord.recordName,
                    recordType: visit.selectedRecord.recordType,
                    notes: visit.visitNotes ? visit.visitNotes.substring(0, 50) + (visit.visitNotes.length > 50 ? '...' : '') : 'No notes',
                    timestamp: new Date(visit.timestamp).toLocaleString(),
                    hasPhoto: visit.hasPhoto
                }));
            } else {
                this.pendingVisits = [];
            }
        } catch (error) {
            console.error('Error loading pending visits:', error);
            this.pendingVisits = [];
        }
    }

    handleRecordSelect(event) {
        this.selectedRecord = {
            recordId: event.detail.recordId,
            recordName: event.detail.recordName,
            recordType: event.detail.recordType
        };
        this.error = null;
    }

    handleNotesChange(event) {
        this.visitNotes = event.target.value;
    }

    async handleCameraClick() {
        try {
            const fileInput = document.createElement('input');
            fileInput.type = 'file';
            fileInput.accept = 'image/*';
            fileInput.capture = 'environment';

            fileInput.onchange = async (event) => {
                const file = event.target.files[0];
                if (file) {
                    const reader = new FileReader();
                    reader.onloadend = () => {
                        this.photoBase64 = reader.result.split(',')[1];
                        this.hasPhoto = true;
                    };
                    reader.readAsDataURL(file);
                }
            };

            fileInput.click();
        } catch (error) {
            this.error = 'Unable to access camera: ' + error.message;
        }
    }

    handleRemovePhoto() {
        this.photoBase64 = null;
        this.hasPhoto = false;
    }

    async handleSave() {
        if (!this.selectedRecord) {
            this.error = 'Please select a record first';
            return;
        }

        this.isSaving = true;
        this.error = null;

        try {
            const visitData = {
                selectedRecord: this.selectedRecord,
                visitNotes: this.visitNotes,
                photoBase64: this.photoBase64,
                hasPhoto: this.hasPhoto,
                timestamp: new Date().toISOString()
            };

            if (this.isOnline) {
                // Try to save directly if online
                await this.createVisitRecord(visitData);
            } else {
                // Queue for later if offline
                this.queueVisit(visitData);

                this.dispatchEvent(
                    new ShowToastEvent({
                        title: 'Queued for Sync',
                        message: 'Visit will be saved when you are back online',
                        variant: 'info'
                    })
                );
            }

            // Reset state
            this.isSaving = false;

            // Small delay before closing to ensure toast is visible
            setTimeout(() => {
                // Try to close the action screen
                this.dispatchEvent(new CloseActionScreenEvent());

                // Also navigate to home as backup
                this[NavigationMixin.Navigate]({
                    type: 'standard__namedPage',
                    attributes: {
                        pageName: 'home'
                    }
                });
            }, 500);

        } catch (error) {
            console.error('Save error:', error);

            // If save fails (maybe lost connection), queue it
            if (!this.isOnline || error.message.includes('network') || error.message.includes('offline')) {
                const visitData = {
                    selectedRecord: this.selectedRecord,
                    visitNotes: this.visitNotes,
                    photoBase64: this.photoBase64,
                    hasPhoto: this.hasPhoto,
                    timestamp: new Date().toISOString()
                };

                this.queueVisit(visitData);

                this.dispatchEvent(
                    new ShowToastEvent({
                        title: 'Queued for Sync',
                        message: 'Visit queued and will sync when online',
                        variant: 'warning'
                    })
                );

                this.isSaving = false;

                setTimeout(() => {
                    this.dispatchEvent(new CloseActionScreenEvent());
                }, 500);
            } else {
                this.error = 'Error saving visit: ' + error.message;
                this.isSaving = false;
            }
        }
    }

    queueVisit(visitData) {
        try {
            // Get existing queue
            const queueJson = localStorage.getItem(STORAGE_KEY);
            const queue = queueJson ? JSON.parse(queueJson) : [];

            // Add new visit
            queue.push(visitData);

            // Save back to localStorage
            localStorage.setItem(STORAGE_KEY, JSON.stringify(queue));

            console.log('Visit queued. Total in queue:', queue.length);

            // Refresh pending visits display
            this.loadPendingVisits();
        } catch (error) {
            console.error('Error queuing visit:', error);
            this.error = 'Could not queue visit: ' + error.message;
        }
    }

    async syncQueuedVisits() {
        this.isSyncing = true;
        this.syncStatus = 'Checking sync lock...';

        // Check if sync is already in progress
        const syncInProgress = localStorage.getItem(SYNC_LOCK_KEY);
        if (syncInProgress) {
            this.syncStatus = 'Sync already in progress';
            this.isSyncing = false;
            return;
        }

        try {
            this.syncStatus = 'Loading queue...';
            const queueJson = localStorage.getItem(STORAGE_KEY);

            if (!queueJson) {
                this.syncStatus = 'No queue found in storage';
                this.isSyncing = false;
                return;
            }

            const queue = JSON.parse(queueJson);
            this.syncStatus = `Found ${queue.length} visits in queue`;

            if (queue.length === 0) {
                this.syncStatus = 'Queue is empty';
                this.isSyncing = false;
                return;
            }

            // Set sync lock
            localStorage.setItem(SYNC_LOCK_KEY, 'true');
            this.syncStatus = `Syncing ${queue.length} visits...`;

            const syncedIndices = [];
            const errors = [];

            // Try to sync each queued visit
            for (let i = 0; i < queue.length; i++) {
                try {
                    this.syncStatus = `Syncing visit ${i + 1} of ${queue.length}...`;
                    await this.createVisitRecord(queue[i]);
                    syncedIndices.push(i);
                } catch (error) {
                    const errorMsg = error.body?.message || error.message || JSON.stringify(error);
                    errors.push(`Visit ${i + 1}: ${errorMsg}`);
                }
            }

            // Remove successfully synced visits from queue
            if (syncedIndices.length > 0) {
                const remainingQueue = queue.filter((_, index) => !syncedIndices.includes(index));
                localStorage.setItem(STORAGE_KEY, JSON.stringify(remainingQueue));

                // Refresh pending visits display
                this.loadPendingVisits();

                this.dispatchEvent(
                    new ShowToastEvent({
                        title: 'Sync Complete',
                        message: `${syncedIndices.length} visit(s) synced successfully`,
                        variant: 'success'
                    })
                );

                this.syncStatus = `Successfully synced ${syncedIndices.length} of ${queue.length} visits`;
            } else {
                this.syncStatus = 'No visits were successfully synced. Errors: ' + errors.join('; ');

                this.dispatchEvent(
                    new ShowToastEvent({
                        title: 'Sync Failed',
                        message: 'Could not sync visits. Check details.',
                        variant: 'error'
                    })
                );
            }

        } catch (error) {
            this.syncStatus = 'Sync error: ' + error.message;

            this.dispatchEvent(
                new ShowToastEvent({
                    title: 'Sync Error',
                    message: error.message,
                    variant: 'error'
                })
            );
        } finally {
            // Always clear sync lock
            localStorage.removeItem(SYNC_LOCK_KEY);
            this.isSyncing = false;
        }
    }

    async createVisitRecord(visitData) {
        try {
            const fields = {};
            fields[VISIT_NOTES_FIELD.fieldApiName] = visitData.visitNotes;

            // Set the appropriate lookup field
            if (visitData.selectedRecord.recordType === 'Account') {
                fields[ACCOUNT_FIELD.fieldApiName] = visitData.selectedRecord.recordId;
            } else if (visitData.selectedRecord.recordType === 'Contact') {
                fields[CONTACT_FIELD.fieldApiName] = visitData.selectedRecord.recordId;
            } else if (visitData.selectedRecord.recordType === 'Lead') {
                fields[LEAD_FIELD.fieldApiName] = visitData.selectedRecord.recordId;
            }

            const recordInput = { apiName: VISIT_OBJECT.objectApiName, fields };

            // Create Visit record
            const visit = await createRecord(recordInput);

            // Handle photo if captured
            if (visitData.hasPhoto && visitData.photoBase64) {
                await this.attachPhotoToVisit(visit.id, visitData.photoBase64);
            }

            this.dispatchEvent(
                new ShowToastEvent({
                    title: 'Success',
                    message: 'Visit saved successfully',
                    variant: 'success'
                })
            );

            return visit;
        } catch (error) {
            console.error('Error creating visit record:', error);
            throw error;
        }
    }

    async attachPhotoToVisit(visitId, photoBase64) {
        try {
            const contentVersionFields = {
                Title: 'Visit Photo',
                PathOnClient: 'visit-photo.jpg',
                VersionData: photoBase64,
                FirstPublishLocationId: visitId
            };

            await createRecord({
                apiName: 'ContentVersion',
                fields: contentVersionFields
            });
        } catch (error) {
            console.error('Error attaching photo:', error);
        }
    }

    handleManualSync() {
        this.syncStatus = 'Starting sync...';
        if (this.isOnline && this.hasPendingVisits) {
            this.syncQueuedVisits();
        } else {
            this.syncStatus = `Cannot sync: Online=${this.isOnline}, HasPending=${this.hasPendingVisits}`;
        }
    }

    handleCancel() {
        this.dispatchEvent(new CloseActionScreenEvent());
    }
}
