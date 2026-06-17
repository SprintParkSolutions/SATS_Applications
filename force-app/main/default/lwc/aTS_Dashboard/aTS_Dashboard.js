import { LightningElement, wire, track } from 'lwc';
import getSubmittedCandidates from '@salesforce/apex/Dashboard.getSubmittedCandidates';
import getJobInformationForSubmittedCandidates from '@salesforce/apex/Dashboard.getJobInformationForSubmittedCandidates';

const columns = [
    { label: 'Submitted by', fieldName: 'Sales_Team_Member__c' },
    {
        label: "Vendor Submission@@",
        fieldName: "Candidate_Submitted__c",
        type: "customUrlButton",
        typeAttributes: {
            label: { fieldName: "Candidate_Submitted__c" },
            rowId: { fieldName: "id" }
        }
    },
    {
        label: 'Vendor Submission322',
        fieldName: 'Candidate_Submitted__c',
        type: 'button',
        typeAttributes: {
            label: { fieldName: 'Candidate_Submitted__c' },
            name: 'candidateSubmitted',
            title: 'Click to open modal',
            variant: 'base'
        }
    }
];

export default class ATS_Dashboard extends LightningElement {
    @track candidateData;
    @track columns = columns;
    @track isModalOpen = false;
    @track modalData;
    @track modalColumns = [
        { label: 'Vendor Name', fieldName: 'Vendor_Name__c' },
        { label: 'Submitted By', fieldName: 'Submitted_By__c' }
        // Add more columns as necessary
    ];

    @wire(getSubmittedCandidates)
    wiredCandidates({ error, data }) {
        if (data) {
            this.candidateData = data.map(row => ({
                ...row,
                id: row.Sales_Team_Member__c // Assigning a unique key
            }));
        } else if (error) {
            console.error('Error fetching submitted candidates:', error);
        }
    }

    handleUrlClick(event) {
        const salesTeamMember = this.candidateData.find(row => row.id === event.detail.rowId).Sales_Team_Member__c;
        this.fetchModalData(salesTeamMember);
    }

    fetchModalData(salesTeamMember) {
        getJobInformationForSubmittedCandidates({ salesTeamMember })
            .then(result => {
                this.modalData = result;
                this.isModalOpen = true; // Open the modal after data is fetched
            })
            .catch(error => {
                console.error('Error fetching modal data:', error);
            });
    }

    closeModal() {
        this.isModalOpen = false;
    }
}