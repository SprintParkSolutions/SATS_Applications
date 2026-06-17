public with sharing class Client_Score_Card {
    @AuraEnabled(cacheable=true)
    public static List<AggregateResult> getJobPostingsByClient() {
        return [
            SELECT Client_Account__c, COUNT(Id) jobCount
            FROM Job_Posting__c
            GROUP BY Client_Account__c
        ];
    }
}