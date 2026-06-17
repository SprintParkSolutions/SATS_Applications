import { LightningElement, wire, track } from 'lwc';
import getSubmittedCandidates from '@salesforce/apex/Dashboard.getSubmittedCandidates';

const columns = [
    { label: 'Recruiter', fieldName: 'Sales_Team_Member__c' },
    { label: 'Submissions', fieldName: 'Job_Submitted__c' }
];

export default class ATS_Dashboard extends LightningElement {
        data = [];
        error;
        calendarFilter = 'monthly';
        selectedValue = this.getDefaultSelectedValue();
        columns = columns;
        customStartDate = null;
        customEndDate = null;
        @track isModalOpen = false;

        calendarOptions = [
            { label: 'Daily', value: 'daily' },
            { label: 'Weekly', value: 'weekly' },
            { label: 'Monthly', value: 'monthly' },
            { label: 'Yearly', value: 'yearly' },
            { label: 'Custom', value: 'custom' }
        ];
    
        monthOptions = [
            { label: 'January', value: '1' },
            { label: 'February', value: '2' },
            { label: 'March', value: '3' },
            { label: 'April', value: '4' },
            { label: 'May', value: '5' },
            { label: 'June', value: '6' },
            { label: 'July', value: '7' },
            { label: 'August', value: '8' },
            { label: 'September', value: '9' },
            { label: 'October', value: '10' },
            { label: 'November', value: '11' },
            { label: 'December', value: '12' }
        ];
    
        yearOptions = Array.from({ length: 1001 }, (_, i) => {
            const year = 2000 + i;
            return { label: year.toString(), value: year.toString() };
        });
    
        @wire(getSubmittedCandidates, { filter: '$calendarFilter', selectedValue: '$selectedValue', customStartDate: '$customStartDate', customEndDate: '$customEndDate' })
        wiredCandidates({ error, data }) {
            if (data) {
                this.data = data.map(row => ({
                    ...row,
                    id: row.Sales_Team_Member__c // Assigning a unique key
                }));
                this.error = undefined;
                console.log('Candidates fetched successfully:', this.data);
            } else if (error) {
                this.error = error;
                this.data = [];
                console.error('Error fetching submitted candidates:', error);
            }
        }
    
        handleCalendarChange(event) {
            this.calendarFilter = event.detail.value;
            this.selectedValue = this.getDefaultSelectedValue();
        }
    
        handleValueChange(event) {
            this.selectedValue = event.detail.value;
        }

        handleCustomStartDateChange(event) {
            this.customStartDate = event.detail.value;
        }
    
        handleCustomEndDateChange(event) {
            this.customEndDate = event.detail.value;
        }
    
        getDefaultSelectedValue() {
            let today = new Date();
            if (this.calendarFilter === 'monthly') {
                return String(today.getMonth() + 1); // Default to current month
            } else if (this.calendarFilter === 'yearly') {
                return String(today.getFullYear()); // Default to current year
            }
            return null;
        }
    
        get isMonthlyOrYearly() {
            return this.calendarFilter === 'monthly' || this.calendarFilter === 'yearly';
        }
    
        get options() {
            if (this.calendarFilter === 'monthly') {
                return this.monthOptions;
            } else if (this.calendarFilter === 'yearly') {
                return this.yearOptions;
            }
            return [];
        }

        get isCustom() {
            return this.calendarFilter === 'custom';
        }
        handleMaximize() {
            this.isModalOpen = true;
        }
    
        handleCloseModal() {
            this.isModalOpen = false;
        }
        closeModal() {
            this.isModalOpen = false;
        }

        get tableHeightStyle() {
            // Calculate the height based on the number of rows in the table
            const rowHeight = 30; // Average height for each row
            const headerHeight = 50; // Height for the table header
            const maxTableHeight = 150; // Max height limit for the table
    
            const calculatedHeight = this.data.length * rowHeight + headerHeight;
    
            return `height: ${Math.min(calculatedHeight, maxTableHeight)}px;`;
        }
    
}