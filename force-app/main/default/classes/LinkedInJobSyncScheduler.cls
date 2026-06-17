global class LinkedInJobSyncScheduler implements Schedulable {
    global void execute(SchedulableContext sc) {
        LinkedInJobSyncService.syncJobs();
    }
}