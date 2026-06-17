import { LightningElement, track } from 'lwc';
import getPlacementsByDate from '@salesforce/apex/Hires.getPlacementsByDate';
import { loadScript } from 'lightning/platformResourceLoader';
import chartjs from '@salesforce/resourceUrl/ChartJS';

export default class GetPlacementsByDate extends LightningElement {
    @track filter = 'monthly';
    @track selectedValue = '6'; // Default to June for monthly filter
    @track results = [];
    @track error;
    chart;
    chartjsInitialized = false;

    filterOptions = [
        { label: 'Daily', value: 'daily' },
        { label: 'Weekly', value: 'weekly' },
        { label: 'Monthly', value: 'monthly' },
        { label: 'Yearly', value: 'yearly' }
    ];

    get monthOptions() {
        return [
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
    }

    get yearOptions() {
        const currentYear = new Date().getFullYear();
        const years = [];
        for (let year = 2020; year <= 2026; year++) {
            years.push({ label: String(year), value: String(year) });
        }
        return years.filter(option => option.value <= currentYear);
    }

    get isMonthly() {
        return this.filter === 'monthly';
    }

    get isYearly() {
        return this.filter === 'yearly';
    }

    handleFilterChange(event) {
        this.filter = event.target.value;
        if (this.isMonthly) {
            this.selectedValue = '6'; // Default to June
        } else if (this.isYearly) {
            this.selectedValue = String(new Date().getFullYear()); // Default to current year
        }
    }

    handleSelectedValueChange(event) {
        this.selectedValue = event.target.value;
    }

    handleGetPlacements() {
        getPlacementsByDate({ filter: this.filter, selectedValue: this.selectedValue })
            .then(result => {
                this.results = result;
                this.error = undefined;
                this.updateChart();
            })
            .catch(error => {
                this.error = error;
                this.results = [];
            });
    }

    renderedCallback() {
        if (this.chartjsInitialized) {
            this.updateChart();
            return;
        }
        this.chartjsInitialized = true;
        loadScript(this, chartjs)
            .then(() => {
                this.initializeChart();
            })
            .catch(error => {
                this.error = error;
            });
    }

    initializeChart() {
        const canvas = this.template.querySelector('canvas.barChart');
        if (!canvas) {
            return;
        }
        const ctx = canvas.getContext('2d');
        this.chart = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: [],
                datasets: [{
                    label: 'Hires',
                    data: [],
                    backgroundColor: 'rgba(54, 162, 235, 0.2)',
                    borderColor: 'rgba(54, 162, 235, 1)',
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                scales: {
                    x: { beginAtZero: true },
                    y: { beginAtZero: true }
                }
            }
        });
    }

    updateChart() {
        if (this.chart && this.results.length > 0) {
            let labels = [];
            let data = [];
            if (this.isMonthly) {
                // Assuming results contain counts per day in the month
                //labels = Array.from({ length: this.results.length }, (_, i) => `Day ${i + 1}`);
                data = this.results.map(result => result.expr0); // expr0 holds the count
            } else if (this.isYearly) {
                // Assuming results contain counts per month in the year
                //labels = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
                data = this.results.map(result => result.expr0); // expr0 holds the count
            } else {
                labels = this.results.map(result => new Date(result.Submitted_On__c).toLocaleDateString());
                data = this.results.map(result => result.expr0); // expr0 holds the count
            }
            this.chart.data.labels = labels;
            this.chart.data.datasets[0].data = data;
            this.chart.update();
        } else if (this.chart) {
            this.chart.data.labels = [];
            this.chart.data.datasets[0].data = [];
            this.chart.update();
        }
    }
}