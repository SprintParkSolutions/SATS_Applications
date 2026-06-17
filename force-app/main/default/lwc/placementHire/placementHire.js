import { LightningElement, track, wire } from 'lwc';
import getPlacementCounts from '@salesforce/apex/placementHire.getPlacementCounts';
import { loadScript } from 'lightning/platformResourceLoader';
import CHART_JS from '@salesforce/resourceUrl/ChartJS';
import { refreshApex } from '@salesforce/apex';

export default class PlacementPieChart extends LightningElement {
    @track calendarFilter = 'last5Years'; // Default value
    @track selectedValue = '';
    @track customStartDate = null;
    @track customEndDate = null;
    @track monthOptions = [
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
    @track yearOptions = Array.from({ length: 1001 }, (_, i) => {
        const year = 2000 + i;
        return { label: year.toString(), value: year.toString() };
    });
    @track calendarOptions = [
        { label: 'Daily', value: 'daily' },
        { label: 'Weekly', value: 'weekly' },
        { label: 'Monthly', value: 'monthly' },
        { label: 'Yearly', value: 'yearly' },
        { label: 'Last 5 Years', value: 'last5Years' },
        { label: 'Custom', value: 'custom' }
    ];
    chartJs;
    chartJsLoaded = false;
    showNoRecords = false;
    @track placementCounts;
    @track wiredPlacementCountsResult;

    @wire(getPlacementCounts, { filter: '$calendarFilter', selectedValue: '$selectedValue', customStartDate: '$customStartDate', customEndDate: '$customEndDate' })
    wiredPlacementCounts(result) {
        this.wiredPlacementCountsResult = result;
        console.log('Wired Result:', result.label); // Log the entire result object
       // this.showNoRecords = result.data === undefined || result.label === undefined ;
    if (result.data) {
        console.log('Placement counts data:', result.data); // Check data
        this.placementCounts = result.data;
        if (this.chartJsLoaded) {
            this.renderChart();
        } else {
            this.fetchData();
        }
    } else if (result.error) {
        this.showNoRecords = true;
        // Log detailed error
        console.error('Error fetching placement counts:', result.error);
        const errorMessage = result.error.body?.message || 'Unknown error';
        
    }
}



    handleCalendarChange(event) {
        this.calendarFilter = event.detail.value;
        this.selectedValue = this.getDefaultSelectedValue();
        if (this.calendarFilter === 'daily' || this.calendarFilter === 'weekly') {
            this.selectedValue = null;
        }
        refreshApex(this.wiredPlacementCountsResult);
    }

    handleValueChange(event) {
        this.selectedValue = event.detail.value;
        refreshApex(this.wiredPlacementCountsResult);
    }

    handleCustomStartDateChange(event) {
        this.customStartDate = event.detail.value;
        refreshApex(this.wiredPlacementCountsResult);
    }

    handleCustomEndDateChange(event) {
        this.customEndDate = event.detail.value;
        refreshApex(this.wiredPlacementCountsResult);
    }

    applyFilter() {
        refreshApex(this.wiredPlacementCountsResult);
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

    get isLast5Years() {
        return this.calendarFilter === 'last5Years';
    }

    fetchData() {
        if (this.chartJsLoaded) {
            this.renderChart();
        } else {
            this.loadChartJs().then(() => {
                this.chartJsLoaded = true;
                this.renderChart();
            }).catch(error => {
                console.error('Error loading Chart.js library', error);
                
            });
        }
    }

    loadChartJs() {
        return loadScript(this, CHART_JS)
            .then(() => {
                console.log('Chart.js library loaded successfully.');
            })
            .catch(error => {
                console.error('Error loading Chart.js library', error);
               
            });
    }

    renderedCallback() {
        if (this.chartJsLoaded) {
            this.renderChart();
        } else {
            this.loadChartJs().then(() => {
                this.chartJsLoaded = true;
                this.renderChart();
            }).catch(error => {
                console.error('Error loading Chart.js library', error);
                
            });
        }
    }

    renderChart() {
        if (!this.chartJsLoaded || !this.placementCounts || this.placementCounts.length === 0) {
            console.error('Chart.js is not loaded or data is empty.');
           
            return;
        }

        const data = this.prepareChartData();
        const canvas = this.template.querySelector('canvas.pie-chart');
        if (canvas) {
            const ctx = canvas.getContext('2d');
            
            // Destroy previous chart instance if exists
            if (this.chartJs) {
                this.chartJs.destroy();
            }
            
            this.chartJs = new window.Chart(ctx, {
                type: 'pie',
                data: data,
                options: {
                    responsive: true,
                    plugins: {
                        legend: {
                            position: 'top',
                        },
                        tooltip: {
                            callbacks: {
                                label: function(tooltipItem) {
                                    return `${tooltipItem.label}: ${tooltipItem.raw}`;
                                }
                            }
                        }
                    }
                }
            });
        } else {
            console.error('Canvas element not found');
            
        }
    }

    prepareChartData() {
        const labels = [];
        const data = [];
        const colors = [];

        if (this.placementCounts && this.placementCounts.length) {
            const colorPalette = ['#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0', '#9966FF'];
            for (let i = 0; i < this.placementCounts.length; i++) {
                const countObj = this.placementCounts[i];
                labels.push(countObj.label);
                data.push(countObj.count);
                colors.push(colorPalette[i % colorPalette.length]); // Cycle through colors
            }
        } else {
            console.error('No data available in prepareChartData.');
            
        }

        return {
            labels: labels,
            datasets: [{
                label: 'Number of Placement Records',
                data: data,
                backgroundColor: colors
            }]
        };
    }
}