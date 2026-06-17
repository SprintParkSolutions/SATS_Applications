public with sharing class placementHire {
    @AuraEnabled(cacheable=true)
    public static List<PlacementCount> getPlacementCounts(String filter, String selectedValue, Date customStartDate, Date customEndDate) {
        Map<String, Date> dateRange = getDateRange(filter, selectedValue, customStartDate, customEndDate);
        Date startDate = dateRange.get('startDate');
        Date endDate = dateRange.get('endDate');

        List<AggregateResult> groupedResults;
        if (filter == 'last5Years') {
            groupedResults = [
                SELECT CALENDAR_YEAR(Submitted_On__c) year, COUNT(Id) totalCount
                FROM Placement__c
                WHERE Submitted_On__c >= :startDate AND Submitted_On__c <= :endDate
                GROUP BY CALENDAR_YEAR(Submitted_On__c)
                ORDER BY CALENDAR_YEAR(Submitted_On__c) DESC
            ];
        } else {
            groupedResults = [
                SELECT COUNT(Id) totalCount
                FROM Placement__c
                WHERE Submitted_On__c >= :startDate AND Submitted_On__c <= :endDate
            ];
        }

        List<PlacementCount> result = new List<PlacementCount>();
        List<Integer> includedYears = new List<Integer>();
        if (filter == 'last5Years') {
            for (AggregateResult ar : groupedResults) {
                Integer year = (Integer) ar.get('year');
                Integer count = (Integer) ar.get('totalCount');
                result.add(new PlacementCount(String.valueOf(year), count));
                includedYears.add(year);
            }
            Date today = Date.today();
            Integer currentYear = today.year();
            Integer last5Year = today.year() - 4;
            integer i;
            for(i=last5Year;i<=currentYear;i++){
                if(!includedYears.contains(i)){
                        result.add(new PlacementCount(String.valueOf(i), 0));
                }
            }
        } else {
            Integer count = (Integer) groupedResults[0].get('totalCount');
            result.add(new PlacementCount('Total Placements', count));
        }
       
        system.debug(result+'result**placementHires');
        return result;
    }

    private static Map<String, Date> getDateRange(String filter, String selectedValue, Date customStartDate, Date customEndDate) {
        Date today = Date.today();
        Date startDate;
        Date endDate;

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
        } else if (filter == 'last5Years') {
            Integer currentYear = today.year();
            startDate = Date.newInstance(currentYear - 4, 1, 1); // 5 years range including current year
            endDate = Date.newInstance(currentYear, 12, 31);
        } else {
            startDate = today; // Default to today if no valid filter
            endDate = today;
        }

        Map<String, Date> dateRange = new Map<String, Date>();
        dateRange.put('startDate', startDate);
        dateRange.put('endDate', endDate);
        system.debug(dateRange+'dateRange**placementHires');
        return dateRange;
    }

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

    public class PlacementCount {
        @AuraEnabled
        public String label { get; set; }
        @AuraEnabled
        public Integer count { get; set; }
        
        public PlacementCount(String label, Integer count) {
            this.label = label;
            this.count = count;
        }
    }
}