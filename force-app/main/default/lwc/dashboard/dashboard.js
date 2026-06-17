import { LightningElement, wire } from 'lwc';
import getSubmittedCandidates from '@salesforce/apex/Dashboard.getSubmittedCandidates';

const columns = [
    { label: 'Submitted by', fieldName: 'Sales_Team_Member__c' },
    { label: 'Vendor Submission', fieldName: 'Candidate_Submitted__c' }
];

export default class Dashboard extends LightningElement {
    data = [];
    columns = columns;
    candidateData;

    // @wire(getSubmittedCandidates)
    // wiredCandidates({ error, data }) {
    //     console.log("data"+JSON.stringify(data));
    //     if (data) {
    //         this.candidate_list=data;
    //         console.log("candidate_list"+JSON.stringify(candidate_list));
    //         // this.data = data.map(record => ({
    //         //     id: record.Sales_Team_Member__c,
    //         //     salesTeamMember: record.Sales_Team_Member__c,
    //         //     candidateCount: record.get('expr0')
    //         // }));
    //     } else if (error) {
    //         console.log("Error Occurred",error);


    //     }
    // }
    @wire(getSubmittedCandidates)
    wiredCandidatesData({ error, data }) {
        if (data) {
            this.candidateData = data.map(row => ({
                ...row,
                id: row.Sales_Team_Member__c, // Assigning a unique key
                CandidateCount: row.Candidate_Submitted__c // Adding CandidateCount data
            }));
        } else if (error) {
            console.error('Error fetching submitted candidates:', +JSON.stringify(error));
        }
    }
}