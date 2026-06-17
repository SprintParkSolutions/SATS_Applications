public with sharing class Job_Status {
    @AuraEnabled(cacheable=true)
    public static Map<String, Integer> getJobStatusCounts() {
        Map<String, Integer> statusCounts = new Map<String, Integer>{
            'Active' => 0,
            'In-Active' => 0
        };
        
        AggregateResult[] groupedResults = [
            SELECT Job_Status__c, COUNT(Id)
            FROM Job_Posting__c
            GROUP BY Job_Status__c
        ];
        
        for (AggregateResult ar : groupedResults) {
            String status = (String)ar.get('Job_Status__c');
            Integer count = (Integer)ar.get('expr0');
            if (statusCounts.containsKey(status)) {
                statusCounts.put(status, count);
            }
        }
        
        return statusCounts;
    }
}