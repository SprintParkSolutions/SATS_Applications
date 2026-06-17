public with sharing class Sell_Rate {
    
    @AuraEnabled(cacheable=true)
    public static String getFormattedSellRate() {
        try {
            // Query to get the most recent Job Posting record
            Job_Posting__c recentJobPosting = [
                SELECT Id, Client_Bill_Rate__c
                FROM Job_Posting__c
                ORDER BY CreatedDate DESC
                LIMIT 1
            ];
            
            // Check if we have a Job Posting record
            if (recentJobPosting != null && recentJobPosting.Client_Bill_Rate__c != null) {
                // Retrieve the Client Bill Rate
                String clientBillRate = String.valueOf(recentJobPosting.Client_Bill_Rate__c);
                
                // Format the Sell Rate
                String sellRate = 'USD/' + clientBillRate + '/Hourly/C2C';
                
                // Return the formatted Sell Rate
                return sellRate;
            } else {
                // Handle the case where no Client Bill Rate is found or it is null
                return 'USD/0/Hourly/C2C'; // Default value
            }
        } catch (Exception e) {
            // Log the exception and return a default value
            System.debug('Error in getFormattedSellRate: ' + e.getMessage());
            return 'USD/0/Hourly/C2C';
        }
    }
}