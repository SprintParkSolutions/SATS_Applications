public with sharing class JobStatus {
   // @AuraEnabled(cacheable=true)
    //public static List<JobStatusCount> getJobStatusCounts(String filter, String selectedValue, Date customStartDate, Date customEndDate) {
      //  Date today = Date.today();
        //Date startDate;
        //Date endDate;

     //   if (filter == 'daily') {
            // startDate = today;
            // endDate = today;
    //     } else if (filter == 'weekly') {
    //         startDate = today.toStartOfWeek();
    //         endDate = startDate.addDays(6);
    //     } else if (filter == 'monthly') {
    //         Integer month = Integer.valueOf(selectedValue);
    //         Integer year = today.year();
    //         startDate = Date.newInstance(year, month, 1);
    //         endDate = Date.newInstance(year, month, daysInMonth(year, month));
    //     } else if (filter == 'yearly') {
    //         Integer year = Integer.valueOf(selectedValue);
    //         startDate = Date.newInstance(year, 1, 1);
    //         endDate = Date.newInstance(year, 12, 31);
    //     } else if (filter == 'custom') {
    //         if (customStartDate != null && customEndDate != null) {
    //             startDate = customStartDate;
    //             endDate = customEndDate;
    //         } else {
    //             throw new IllegalArgumentException('Custom dates must be provided for the custom filter');
    //         }
    //     }
    //     else {
    //         startDate = today; // Default to today if no valid filter
    //         endDate = today;
    //     }

    //     System.debug('Entering getJobStatusCounts method'); // Debug statement
    //     Map<String, Integer> statusCounts = new Map<String, Integer>{
    //         'Active' => 0,
    //         'Inactive' => 0
    //     };
        
    //     String query = 'SELECT Job_Status__c, COUNT(Id) FROM Job_Posting__c WHERE CreatedDate >= :startDate AND CreatedDate <= :endDate GROUP BY Job_Status__c';
    //     AggregateResult[] groupedResults = Database.query(query);
        
    //     for (AggregateResult ar : groupedResults) {
    //         String status = (String) ar.get('Job_Status__c');
    //         Integer count = Integer.valueOf(ar.get('expr0'));
    //         System.debug('Status: ' + status + ', Count: ' + count); // Debug statement
    //         if (statusCounts.containsKey(status)) {
    //             statusCounts.put(status, count);
    //         }
    //     }
        
    //     System.debug('Final status counts: ' + statusCounts); // Debug statement
        
    //     // Transform the map into a list of JobStatusCount objects
    //     List<JobStatusCount> result = new List<JobStatusCount>();
    //     for (String status : statusCounts.keySet()) {
    //         result.add(new JobStatusCount(status, statusCounts.get(status)));
    //     }
        
    //     return result;
    // }
    
    // public class JobStatusCount {
    //     @AuraEnabled
    //     public String status { get; set; }
    //     @AuraEnabled
    //     public Integer count { get; set; }
        
    //     public JobStatusCount(String status, Integer count) {
    //         this.status = status;
    //         this.count = count;
    //     }
    // }

    // // Helper method to get the number of days in a month for a given year and month
    // public static Integer daysInMonth(Integer year, Integer month) {
    //     if (month == 1 || month == 3 || month == 5 || month == 7 || month == 8 || month == 10 || month == 12) {
    //         return 31;
    //     } else if (month == 4 || month == 6 || month == 9 || month == 11) {
    //         return 30;
    //     } else if (month == 2) {
    //         // Check for leap year
    //         if ((year/4 == 0 && year/100 != 0) || (year/ 400 == 0)) {
    //             return 29;
    //         } else {
    //             return 28;
    //         }
    //     } else {
    //         throw new IllegalArgumentException('Invalid month: ' + month);
    //     }
    // }

    @AuraEnabled(cacheable=true)
    public static List<JobStatusCount> getJobStatusDetails(String filter, String selectedValue, Date customStartDate, Date customEndDate) {
        Map<String, Date> dateRange = getDateRange(filter, selectedValue, customStartDate, customEndDate);
        Date startDate = dateRange.get('startDate');
        Date endDate = dateRange.get('endDate');

        system.debug('Start Date: ' + startDate + ', End Date: ' + endDate);

        String query = 'SELECT Name, Job_Title__c, Vendor_Account__c, Client_Account__c, Client_Bill_Rate__c, Pay_Rate__c, Job_Status__c, Job_Posted_On__c FROM Job_Posting__c WHERE CreatedDate >= :startDate AND CreatedDate <= :endDate';
        List<JobStatusCount> results = Database.query(query);
        return results;
    }

    @AuraEnabled(cacheable=true)

    public static Integer getJobStatusCount(String filter, String selectedValue, Date customStartDate, Date customEndDate) {
        Map<String, Date> dateRange = getDateRange(filter, selectedValue, customStartDate, customEndDate);
        Date startDate = dateRange.get('startDate');
        Date endDate = dateRange.get('endDate');

        // Query to get the count of Job Code where Bench_Status is Active
        String countQuery = 'SELECT COUNT() FROM Job_Posting__c WHERE Job_Status__c = \'Active\' AND CreatedDate >= :startDate AND CreatedDate <= :endDate';
        Integer count = Database.countQuery(countQuery);
        return count;
    }

    private static Map<String, Date> getDateRange(String filter, String selectedValue, Date customStartDate, Date customEndDate) {
        Date today = Date.today();
        Date startDate;
        Date endDate;

        // Determine the date range based on the filter
        if (filter == 'daily') {
            startDate = today;
            endDate = today;
        } else if (filter == 'weekly') {
            startDate = today.toStartOfWeek();
            endDate = startDate.addDays(6);
        } else if (filter == 'monthly') {
            Integer month = Integer.valueOf(selectedValue);
            Integer year = today.year();
            startDate = Date.newInstance(year, month, 1);
            endDate = Date.newInstance(year, month, daysInMonth(year, month));
        } else if (filter == 'yearly') {
            Integer year = Integer.valueOf(selectedValue);
            startDate = Date.newInstance(year, 1, 1);
            endDate = Date.newInstance(year, 12, 31);
        } else if (filter == 'custom') {
            if (customStartDate != null && customEndDate != null) {
                startDate = customStartDate;
                endDate = customEndDate;
            } else {
                throw new IllegalArgumentException('Custom dates must be provided for the custom filter');
            }
        } else {
            startDate = today; // Default to today if no valid filter
            endDate = today;
        }

        Map<String, Date> dateRange = new Map<String, Date>();
        dateRange.put('startDate', startDate);
        dateRange.put('endDate', endDate);
        return dateRange;
    }

    // Helper method to get the number of days in a month for a given year and month
    public static Integer daysInMonth(Integer year, Integer month) {
        if (month == 1 || month == 3 || month == 5 || month == 7 || month == 8 || month == 10 || month == 12) {
            return 31;
        } else if (month == 4 || month == 6 || month == 9 || month == 11) {
            return 30;
        } else if (month == 2) {
            return Date.isLeapYear(year) ? 29 : 28;
        } else {
            throw new IllegalArgumentException('Invalid month: ' + month);
        }
    }
}