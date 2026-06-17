import { LightningElement, track } from 'lwc';
import getAllScannerReportFiles from '@salesforce/apex/File.getAllScannerReportFiles';
import getCSVFileContent from '@salesforce/apex/File.getCSVFileContent';
import getCategoryCounts from '@salesforce/apex/File.getCategoryCounts';
import getEngineCounts from '@salesforce/apex/File.getEngineCounts';
import getSeverityCounts from '@salesforce/apex/File.getSeverityCounts';

export default class CsvTable extends LightningElement {
    @track data = [];
    @track columns = [];
    @track error;
    @track fileOptions = [];
    @track categoryOptions = [];
    @track engineOptions = [];
    @track ruleOptions = [];
    @track selectedFileId;
    @track selectedCategory;
    @track selectedEngine;
    @track selectedRule;
    @track isCategoryDisabled = false;
    @track isEngineDisabled = false;
    @track isRuleDisabled = false;

    @track categoryCounts = [];
    @track engineCounts = [];
    @track severityCounts = [];

    @track categoryCountColumns = [
        { label: 'Category', fieldName: 'category' },
        { label: 'Count', fieldName: 'count' }
    ];
    
    @track engineCountColumns = [
        { label: 'Engine', fieldName: 'engine' },
        { label: 'Count', fieldName: 'count' }
    ];

    @track severityCountColumns = [
        { label: 'Severity', fieldName: 'severity' },
        { label: 'Count', fieldName: 'count' }
    ];

    // Initialize options
    categoryOptions = [
        { label: 'Design', value: 'Design' },
        { label: 'Best Practices', value: 'Best Practices' },
        { label: 'Security', value: 'Security' },
        { label: 'Performance', value: 'Performance' },
        { label: 'Documentation', value: 'Documentation' },
        { label: 'Code Style', value: 'Code Style'}
    ];

    engineOptions = [
        { label: 'PMD', value: 'PMD' },
        { label: 'Design', value: 'Design' },
        // Add other options as needed
    ];

    ruleOptions = [
        { label: 'ApexDoc', value: 'ApexDoc' },
        { label: 'ExcessiveParameterList', value: 'ExcessiveParameterList' },
        { label: 'AvoidDebugStatements', value: 'AvoidDebugStatements' },
        { label: 'DebugsShouldUseLoggingLevel', value: 'DebugsShouldUseLoggingLevel' },
        { label: 'ApexSOQLInjection', value: 'ApexSOQLInjection' },
        { label: 'CyclomaticComplexity', value: 'CyclomaticComplexity' },
        { label: 'ApexCRUDViolation', value: 'ApexCRUDViolation' },
        { label: 'StdCyclomaticComplexity', value: 'StdCyclomaticComplexity' },
        { label: 'NcssMethodCount', value: 'NcssMethodCount' },
        { label: 'CognitiveComplexity', value: 'CognitiveComplexity' },
        { label: 'UnusedLocalVariable', value: 'UnusedLocalVariable' },
        { label: 'IfStmtsMustUseBraces', value: 'IfStmtsMustUseBraces' },
        { label: 'IfElseStmtsMustUseBraces', value: 'IfElseStmtsMustUseBraces' }
    ];

    connectedCallback() {
        this.loadFileOptions();
    }

    loadFileOptions() {
        getAllScannerReportFiles()
            .then(files => {
                this.fileOptions = files.map(file => ({
                    label: file.label,
                    value: file.id
                }));
            })
            .catch(error => {
                this.error = 'Error loading file options: ' + (error.body.message || error.message);
            });
    }

    handleFileChange(event) {
        this.selectedFileId = event.detail.value;
        this.loadFileData();
        this.loadCategoryCounts(); // Load category counts when file is selected
        this.loadEngineCounts(); // Load engine counts when file is selected
        this.loadSeverityCounts(); // Load severity counts when file is selected
    }

    handleCategoryChange(event) {
        this.selectedCategory = event.detail.value;
        this.isCategoryDisabled = true; // Disable category filter after selection
        this.loadFileData();
    }

    handleEngineChange(event) {
        this.selectedEngine = event.detail.value;
        this.isEngineDisabled = true; // Disable engine filter after selection
        this.loadFileData();
    }

    handleRuleChange(event) {
        this.selectedRule = event.detail.value;
        this.isRuleDisabled = true; // Disable rule filter after selection
        this.loadFileData();
    }

    resetFilters() {
        this.selectedFileId = '';
        this.selectedCategory = '';
        this.selectedEngine = '';
        this.selectedRule = '';
        this.isCategoryDisabled = false; // Re-enable category filter
        this.isEngineDisabled = false; // Re-enable engine filter
        this.isRuleDisabled = false; // Re-enable rule filter
        
        // Clear the data
        this.data = [];
        this.categoryCounts = [];
        this.engineCounts = [];
        this.severityCounts = [];
    }

    loadFileData() {
        if (this.selectedFileId) {
            getCSVFileContent({ 
                fileId: this.selectedFileId, 
                categorySearch: this.selectedCategory || '', 
                engineSearch: this.selectedEngine || '',     
                ruleSearch: this.selectedRule || ''          
            })
            .then(result => {
                const csvData = atob(result); // Decode base64
                this.processCSVData(csvData);
            })
            .catch(error => {
                this.error = 'Error loading CSV data: ' + (error.body.message || error.message);
            });
        }
    }

    loadCategoryCounts() {
        if (this.selectedFileId) {
            getCategoryCounts({ fileId: this.selectedFileId })
                .then(counts => {
                    this.categoryCounts = Object.entries(counts).map(([category, count]) => ({
                        category,
                        count
                    }));
                })
                .catch(error => {
                    this.error = 'Error loading category counts: ' + (error.body.message || error.message);
                });
        }
    }

    loadEngineCounts() {
        if (this.selectedFileId) {
            getEngineCounts({ fileId: this.selectedFileId })
                .then(counts => {
                    this.engineCounts = Object.entries(counts).map(([engine, count]) => ({
                        engine,
                        count
                    }));
                })
                .catch(error => {
                    this.error = 'Error loading engine counts: ' + (error.body.message || error.message);
                });
        }
    }

    loadSeverityCounts() {
        if (this.selectedFileId) {
            getSeverityCounts({ fileId: this.selectedFileId })
                .then(counts => {
                    // Check the counts received from the server
                    console.log('Received severity counts:', counts);
                    
                    this.severityCounts = Object.entries(counts).map(([severity, count]) => ({
                        severity,
                        count
                    }));
                })
                .catch(error => {
                    this.error = 'Error loading severity counts: ' + (error.body.message || error.message);
                });
        }
    }
    

    processCSVData(csvData) {
    if (!csvData) {
        this.data = [];
        this.columns = [];
        return;
    }

    const rows = csvData.split('\n').filter(row => row.trim() !== ''); // Filter out empty rows

    if (rows.length > 0) {
        const headers = rows[0].split(',').map(header => header.trim());
        this.columns = headers.map(header => ({ label: header, fieldName: header }));
        this.data = rows.slice(1).map(row => {
            const values = row.split(',').map(value => value.trim());
            const obj = {};
            headers.forEach((header, index) => {
                obj[header] = values[index] || ''; // Handle missing values
            });
            return obj;
        });
    } else {
        this.data = [];
        this.columns = [];
    }
}

}