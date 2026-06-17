import { LightningElement, wire, track } from 'lwc';
import chartjs from '@salesforce/resourceUrl/ChartJS';
import { loadScript } from 'lightning/platformResourceLoader';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';
import { refreshApex } from '@salesforce/apex';
import getJobStatusCounts from '@salesforce/apex/JobStatus.getJobStatusCounts';

export default class JobStatusPieChartComponent extends LightningElement {
    chart;
    chartjsInitialized = false;
    customStartDate = null;
    customEndDate = null;
    @track showChart = false;
    @track showNoDataMessage = false;
    @track calendarFilter = 'monthly';
    @track selectedValue;
    @track filteredData;
    @track wiredJobStatusCountsResult;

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

    @wire(getJobStatusCounts, { filter: '$calendarFilter', selectedValue: '$selectedValue', customStartDate: '$customStartDate', customEndDate: '$customEndDate' })
    wiredJobStatusCounts(result) {
        this.wiredJobStatusCountsResult = result;
        if (result.data) {
            if (result.data.some(item => item.count != 0)) {
                this.showChart = true;
                console.log('Not equal to zero.');
                this.filteredData = result.data;
                if (this.chartjsInitialized) {
                    this.updateChart();
                }
            } else {
                console.log('zero data.');
                this.showChart = false;
            }
        } else if (result.error) {
            console.error('Error fetching job status counts:', result.error);
        }
    }

    config = {
        type: 'doughnut',
        data: {
            datasets: [{
                data: [],
                backgroundColor: [
                    'rgb(255,99,132)',
                    'rgb(255,159,64)',
                    'rgb(255,205,86)',
                    'rgb(75,192,192)',
                ],
                label: 'Job Status Counts'
            }],
            labels: []
        },
        options: {
            responsive: true,
            legend: {
                position: 'right'
            },
            animation: {
                animateScale: true,
                animateRotate: true
            }
        }
    };

    renderedCallback() {
        console.log('rendered Callback');
        if (this.chartjsInitialized) {
            console.log('chartjsInitialized Data::'+this.chartjsInitialized);
            this.updateChart();
            //return;
        }

        loadScript(this, chartjs)
            .then(() => {
                if (!window.Chart) {
                    throw new Error('Chart.js not loaded correctly');
                }
                console.log('Chart Loaded first time:');
                const canvas = this.template.querySelector('canvas.pie-chart');
                if (canvas) {
                    console.log('Canvas Loaded first time:');
                    const ctx = canvas.getContext('2d');
                    this.chart = new window.Chart(ctx, this.config);
                    this.chartjsInitialized = true;
                    this.updateChart(); // Initialize with existing data if available
                } else {
                    console.error('Canvas element not found');
                }
            })
            .catch(error => {
                this.dispatchEvent(
                    new ShowToastEvent({
                        title: 'Error loading ChartJS',
                        message: error.message,
                        variant: 'error',
                    }),
                );
            });
    }

    updateChart() {
        console.log('update Chart data');
        if (!this.chart) {
            console.error('Chart instance is not initialized');
            return;
        }

        if (!this.filteredData || !Array.isArray(this.filteredData)) {
            console.error('No valid data provided to initialize or update chart');
            return;
        }

        const labels = this.filteredData.map(record => record.status);
        const values = this.filteredData.map(record => record.count);

        this.chart.data.labels = labels;
        this.chart.data.datasets[0].data = values;
        this.chart.update();
    }

    handleCalendarChange(event) {
        this.calendarFilter = event.detail.value;
        this.selectedValue = (this.calendarFilter === 'daily' || this.calendarFilter === 'weekly') ? null : this.getDefaultSelectedValue();
        refreshApex(this.wiredJobStatusCountsResult);
    }

    handleValueChange(event) {
        this.selectedValue = event.detail.value;
        refreshApex(this.wiredJobStatusCountsResult);
    }

    handleCustomStartDateChange(event) {
        this.customStartDate = event.detail.value;
        refreshApex(this.wiredJobStatusCountsResult);
    }

    handleCustomEndDateChange(event) {
        this.customEndDate = event.detail.value;
        refreshApex(this.wiredJobStatusCountsResult);
    }

    getDefaultSelectedValue() {
        let today = new Date();
        return (this.calendarFilter === 'monthly') ? String(today.getMonth() + 1) : String(today.getFullYear());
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

    handleFilter() {
        refreshApex(this.wiredJobStatusCountsResult);
    }
}