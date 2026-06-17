import { LightningElement, wire, track } from 'lwc';
import chartjs from '@salesforce/resourceUrl/ChartJS';
import { loadScript } from 'lightning/platformResourceLoader';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';
import { refreshApex } from '@salesforce/apex';
import getJobStatusCounts from '@salesforce/apex/JobStatus.getJobStatusDetails';
import getJobStatusCount from '@salesforce/apex/JobStatus.getJobStatusCount';

const columns = [
    { label: 'Bench ID', fieldName: 'Name',minColumnWidth: 150, maxColumnWidth: 300 },
    { label: 'Job Title', fieldName: 'Job_Title__c',minColumnWidth: 150, maxColumnWidth: 300 },
    { label: 'Vendor Name', fieldName: 'Vendor_Account__c',minColumnWidth: 150, maxColumnWidth: 300 },
    { label: 'Client Name', fieldName: 'Client_Account__c',minColumnWidth: 150, maxColumnWidth: 300 },
    { label: 'Client Bill Rate', fieldName: 'Client_Bill_Rate__c' ,minColumnWidth: 150, maxColumnWidth: 300},
    { label: 'Pay Rate', fieldName: 'Pay_Rate__c',minColumnWidth: 150, maxColumnWidth: 300 },
    { label: 'Job Status', fieldName: 'Job_Status__c',minColumnWidth: 150, maxColumnWidth: 300 },
    { label: 'Job Posted On', fieldName: 'Job_Posted_On__c',minColumnWidth: 150, maxColumnWidth: 300 }
];

export default class JobStatusPieChartComponent extends LightningElement {
    // chart;
    // chartjsInitialized = false;
    // customStartDate = null;
    // customEndDate = null;
    // @track showChart = false;
    // @track showNoDataMessage = false;
    // @track calendarFilter = 'monthly';
    // @track selectedValue;
    // @track filteredData;
    // @track wiredJobStatusCountsResult;

    @track data = [];
    @track error;
    @track activeJobStatusCount = 0; // Initialize with 0 or null
    @track calendarFilter = 'monthly';
    @track selectedValue = this.getDefaultSelectedValue();
    @track customStartDate = null;
    @track customEndDate = null;
    @track showNoRecords = false; // Track whether to show no records message
    columns = columns;
    isChartJsInitialized = false;
    chartInstance; // Variable to hold the Chart.js instance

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
        { label: 'December', value: '12' },
    ];

    yearOptions = Array.from({ length: 1001 }, (_, i) => {
        const year = 2000 + i;
        return { label: year.toString(), value: year.toString() };
    });

    constructor() {
        super();
        this.selectedValue = this.getDefaultSelectedValue();
    }

    //new code line
    connectedCallback() {
        // Load Chart.js script when the component connects
        Promise.all([
            loadScript(this, chartjs)
        ])
        .then(() => {
            this.isChartJsInitialized = true;
            this.renderChart(); // Render the chart once Chart.js is loaded
        })
        .catch(error => {
            this.error = error;
        });
    }

    // @wire(getJobStatusCounts, { filter: '$calendarFilter', selectedValue: '$selectedValue', customStartDate: '$customStartDate', customEndDate: '$customEndDate' })
    // wiredJobStatusCounts(result) {
    //     this.wiredJobStatusCountsResult = result;
    //     if (result.data) {
    //         if (result.data.some(item => item.count != 0)) {
    //             this.showChart = true;
    //             console.log('Not equal to zero.');
    //             this.filteredData = result.data;
    //             if (this.chartjsInitialized) {
    //                 this.updateChart();
    //             }
    //         } else {
    //             console.log('zero data.');
    //             this.showChart = false;
    //         }
    //     } else if (result.error) {
    //         console.error('Error fetching job status counts:', result.error);
    //     }
    // }

    @wire(getJobStatusDetails, { filter: '$calendarFilter', selectedValue: '$selectedValue', customStartDate: '$customStartDate', customEndDate: '$customEndDate' })
    wiredJobStatusDetails({ error, data }) {
        if (data) {
            this.data = data.map(row => ({
                ...row,
                id: row.Client_Account__c // Assigning a unique key
            }));
            this.error = undefined;
            this.showNoRecords = this.data.length === 0; // Check if data is empty to show no records message
            console.log('Job Status Details fetched successfully:', this.data);
        } else if (error) {
            this.error = error;
            this.data = [];
            this.showNoRecords = true; // Show no records message on error
            console.error('Error fetching details:', error);
        }
        this.renderChart(); // Always attempt to render chart after data update
    }

    @wire(getJobStatusCount, { filter: '$calendarFilter', selectedValue: '$selectedValue', customStartDate: '$customStartDate', customEndDate: '$customEndDate' })
    wiredJobStatusCount({ error, data }) {
        if (data) {
            this.activeJobStatusCount = data; // Assuming data is a numeric count
            this.error = undefined;
            this.renderChart(); // Render the chart when count data is available
        } else if (error) {
            this.error = error;
            this.activeJobStatusCount = 0; // Handle error case, initialize with appropriate value
            console.error('Error fetching active Bench ID count:', error);
            this.renderChart(); // Attempt to render chart on error as well
        }
    }

    handleCalendarChange(event) {
        this.calendarFilter = event.detail.value;
        this.selectedValue = this.getDefaultSelectedValue();
        this.customStartDate = null; // Reset custom date inputs
        this.customEndDate = null;
    }

    handleValueChange(event) {
        this.selectedValue = event.detail.value;
    }

    handleCustomStartDateChange(event) {
        this.customStartDate = event.target.value;
    }

    handleCustomEndDateChange(event) {
        this.customEndDate = event.target.value;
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

    renderedCallback() {
        if (this.isChartJsInitialized && this.data && this.data.length > 0) {
            this.renderChart(); // Ensure chart is rendered when data is available
        }
    }

    renderChart() {
        if (!this.isChartJsInitialized) {
            return;
        }

        // Ensure the chart container is available in the DOM
        const chartContainer = this.template.querySelector('canvas.chart');
        if (!chartContainer) {
            return;
        }

        const ctx = chartContainer.getContext('2d');
        if (!ctx) {
            return;
        }

        if (this.chartInstance) {
            this.chartInstance.destroy(); // Destroy previous instance if exists
        }

        this.chartInstance = new window.Chart(ctx, {
            type: 'pie',
            data: {
                labels: ['Active Job IDs'],
                datasets: [{
                    data: [this.activeJobStatusCount],
                    backgroundColor: ['#FF6384'],
                }],
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
            }
        });
    }



    // config = {
    //     type: 'doughnut',
    //     data: {
    //         datasets: [{
    //             data: [],
    //             backgroundColor: [
    //                 //'rgb(255,99,132)',
    //                 'rgba(17,218,142,255)',
    //                 //'rgb(255,159,64)',
    //                 'rgba(255,176,124,255)',
    //                 'rgb(255,205,86)',
    //                 'rgb(75,192,192)',
    //             ],
    //             label: 'Job Status Counts'
    //         }],
    //         labels: []
    //     },
    //     options: {
    //         responsive: true,
    //         legend: {
    //             position: 'right'
    //         },
    //         animation: {
    //             animateScale: true,
    //             animateRotate: true
    //         }
    //     }
    // };

    // renderedCallback() {
    //     console.log('rendered Callback');
    //     if (this.chartjsInitialized) {
    //         console.log('chartjsInitialized Data::'+this.chartjsInitialized);
    //         this.updateChart();
    //         //return;
    //     }

    //     loadScript(this, chartjs)
    //         .then(() => {
    //             if (!window.Chart) {
    //                 throw new Error('Chart.js not loaded correctly');
    //             }
    //             console.log('Chart Loaded first time:');
    //             const canvas = this.template.querySelector('canvas.pie-chart');
    //             if (canvas) {
    //                 console.log('Canvas Loaded first time:');
    //                 const ctx = canvas.getContext('2d');
    //                 this.chart = new window.Chart(ctx, this.config);
    //                 this.chartjsInitialized = true;
    //                 this.updateChart(); // Initialize with existing data if available
    //             } else {
    //                 console.error('Canvas element not found');
    //             }
    //         })
    //         .catch(error => {
    //             this.dispatchEvent(
    //                 new ShowToastEvent({
    //                     title: 'Error loading ChartJS',
    //                     message: error.message,
    //                     variant: 'error',
    //                 }),
    //             );
    //         });
    // }

    // updateChart() {
    //     console.log('update Chart data');
    //     if (!this.chart) {
    //         console.error('Chart instance is not initialized');
    //         return;
    //     }

    //     if (!this.filteredData || !Array.isArray(this.filteredData)) {
    //         console.error('No valid data provided to initialize or update chart');
    //         return;
    //     }

    //     const labels = this.filteredData.map(record => record.status);
    //     const values = this.filteredData.map(record => record.count);

    //     this.chart.data.labels = labels;
    //     this.chart.data.datasets[0].data = values;
    //     this.chart.update();
    // }

    // handleCalendarChange(event) {
    //     this.calendarFilter = event.detail.value;
    //     this.selectedValue = (this.calendarFilter === 'daily' || this.calendarFilter === 'weekly') ? null : this.getDefaultSelectedValue();
    //     refreshApex(this.wiredJobStatusCountsResult);
    // }

    // handleValueChange(event) {
    //     this.selectedValue = event.detail.value;
    //     refreshApex(this.wiredJobStatusCountsResult);
    // }

    // handleCustomStartDateChange(event) {
    //     this.customStartDate = event.detail.value;
    //     refreshApex(this.wiredJobStatusCountsResult);
    // }

    // handleCustomEndDateChange(event) {
    //     this.customEndDate = event.detail.value;
    //     refreshApex(this.wiredJobStatusCountsResult);
    // }

    // getDefaultSelectedValue() {
    //     let today = new Date();
    //     return (this.calendarFilter === 'monthly') ? String(today.getMonth() + 1) : String(today.getFullYear());
    // }

    // get isMonthlyOrYearly() {
    //     return this.calendarFilter === 'monthly' || this.calendarFilter === 'yearly';
    // }

    // get options() {
    //     if (this.calendarFilter === 'monthly') {
    //         return this.monthOptions;
    //     } else if (this.calendarFilter === 'yearly') {
    //         return this.yearOptions;
    //     }
    //     return [];
    // }

    // get isCustom() {
    //     return this.calendarFilter === 'custom';
    // }

    // handleFilter() {
    //     refreshApex(this.wiredJobStatusCountsResult);
    // }
}