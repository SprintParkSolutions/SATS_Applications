// public with sharing class PlacementTriggerHandler {
//     // Method to update Placement Status to 'Inactive' in the Placement__c record
//     public static void updatePlacementStatus(List<Placement__c> placements) {
//         Date todayDate = Date.today();

//         for (Placement__c placement : placements) {
//             // Check if End Date matches today's date and update Placement Status
//             if (placement.End_Date__c != null && placement.End_Date__c == todayDate - 1) {
//                 placement.Placement_Status__c = 'Inactive';
//             }
//         }
//     }

//     // Method to update Bench Status in Talent_Bench__c based on Placement__c records
//     public static void updateTalentBenchStatus(List<Placement__c> placements) {
//         Date todayDate = Date.today();
//         Set<String> matchingBenchIds = new Set<String>();

//         // Collect Bench IDs from Placement records where the End Date matches today's date
//         for (Placement__c placement : placements) {
//             if (placement.End_Date__c != null && placement.End_Date__c == todayDate - 1) {
//                 matchingBenchIds.add(placement.Bench_ID__c);
//             }
//         }

//         // Exit early if no matching Bench IDs are found
//         if (matchingBenchIds.isEmpty()) {
//             return;
//         }

//         // Query Talent Bench records where Talent Bench ID matches the Bench ID in Placement
//         List<Talent_Bench__c> talentBenchesToUpdate = [
//             SELECT Id, Bench_Status__c, Name
//             FROM Talent_Bench__c
//             WHERE Name IN :matchingBenchIds
//         ];

//         // Update Bench Status to 'Active' for matched Talent Bench records
//         for (Talent_Bench__c talentBench : talentBenchesToUpdate) {
//             if (talentBench.Bench_Status__c != 'Active') {
//                 talentBench.Bench_Status__c = 'Active';
//             }
//         }

//         // Perform DML operations in try-catch to handle errors
//         try {
//             if (!talentBenchesToUpdate.isEmpty()) {
//                 update talentBenchesToUpdate;  // Update Talent Bench records
//             }
//         } catch (DmlException e) {
//             System.debug('Error updating Talent Bench records: ' + e.getMessage());
//         }
//     }

//     // Method to update Job Status in Job_Posting__c based on Placement__c records
//     public static void updateJobPostingStatus(List<Placement__c> placements) {
//         Date todayDate = Date.today();
//         Set<String> jobCodesToUpdate = new Set<String>();

//         // Collect Job Codes from Placement records where End Date matches today's date
//         for (Placement__c placement : placements) {
//             if (placement.End_Date__c != null && placement.End_Date__c == todayDate - 1) {
//                 jobCodesToUpdate.add(placement.Job_Code__c);
//             }
//         }

//         if (jobCodesToUpdate.isEmpty()) {
//             return;
//         }

//         // Query Job Posting records where Job Code matches the Job Code in Placement
//         List<Job_Posting__c> jobPostingsToUpdate = [
//             SELECT Id, Job_Status__c, Name
//             FROM Job_Posting__c
//             WHERE Name IN :jobCodesToUpdate
//             AND Job_Status__c = 'Active'
//         ];

//         // Update Job Status to 'Inactive' for matched Job Posting records
//         for (Job_Posting__c jobPosting : jobPostingsToUpdate) {
//             jobPosting.Job_Status__c = 'Inactive';
//         }

//         try {
//             if (!jobPostingsToUpdate.isEmpty()) {
//                 update jobPostingsToUpdate;  // Update Job Posting records
//             }
//         } catch (DmlException e) {
//             System.debug('Error updating Job Posting records: ' + e.getMessage());
//         }
//     }
// }

public with sharing class PlacementTriggerHandler {
    
    public static void updatePlacementStatus(List<Placement__c> placements) {
        Date comparisonDate = Date.today() + 1;

        for (Placement__c placement : placements) {
            // Update only if End Date is one day after today and status is 'Active'
            if (placement.End_Date__c != null && placement.End_Date__c == comparisonDate && placement.Placement_Status__c == 'Active') {
                placement.Placement_Status__c = 'Inactive';
            }
        }
    }

    public static void updateTalentBenchStatus(List<Placement__c> placements) {
        Date comparisonDate = Date.today() + 1;
        Set<String> matchingBenchIds = new Set<String>();

        // Collect Bench IDs from Placement records where the End Date is one day after today
        for (Placement__c placement : placements) {
            if (placement.End_Date__c != null && placement.End_Date__c == comparisonDate) {
                matchingBenchIds.add(placement.Bench_ID__c);
            }
        }

        if (matchingBenchIds.isEmpty()) {
            return;
        }

        List<Talent_Bench__c> talentBenchesToUpdate = [
            SELECT Id, Bench_Status__c, Name
            FROM Talent_Bench__c
            WHERE Name IN :matchingBenchIds
        ];

        for (Talent_Bench__c talentBench : talentBenchesToUpdate) {
            if (talentBench.Bench_Status__c != 'Active') {
                talentBench.Bench_Status__c = 'Active';
            }
        }

        try {
            if (!talentBenchesToUpdate.isEmpty()) {
                update talentBenchesToUpdate;
            }
        } catch (DmlException e) {
            System.debug('Error updating Talent Bench records: ' + e.getMessage());
        }
    }

    public static void updateJobPostingStatus(List<Placement__c> placements) {
        Date comparisonDate = Date.today() + 1;
        Set<String> jobCodesToUpdate = new Set<String>();

        // Collect Job Codes from Placement records where End Date is one day after today
        for (Placement__c placement : placements) {
            if (placement.End_Date__c != null && placement.End_Date__c == comparisonDate) {
                jobCodesToUpdate.add(placement.Job_Code__c);
            }
        }

        if (jobCodesToUpdate.isEmpty()) {
            return;
        }

        List<Job_Posting__c> jobPostingsToUpdate = [
            SELECT Id, Job_Status__c, Name
            FROM Job_Posting__c
            WHERE Name IN :jobCodesToUpdate
            AND Job_Status__c = 'Active'
        ];

        for (Job_Posting__c jobPosting : jobPostingsToUpdate) {
            jobPosting.Job_Status__c = 'Inactive';
        }

        try {
            if (!jobPostingsToUpdate.isEmpty()) {
                update jobPostingsToUpdate;
            }
        } catch (DmlException e) {
            System.debug('Error updating Job Posting records: ' + e.getMessage());
        }
    }
}
