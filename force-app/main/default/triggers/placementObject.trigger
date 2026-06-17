// trigger placementObject on Placement__c (before update, after insert, after update) {
//     if (Trigger.isBefore && Trigger.isUpdate) {
//         PlacementTriggerHandler.updatePlacementStatus(Trigger.new);
//     }
//     if (Trigger.isAfter) {
//         PlacementTriggerHandler.updateTalentBenchStatus(Trigger.new);
//         PlacementTriggerHandler.updateJobPostingStatus(Trigger.new); // Add this call
//     }
// }

trigger placementObject on Placement__c (before update, after insert, after update) {
    if (Trigger.isBefore && Trigger.isUpdate) {
        PlacementTriggerHandler.updatePlacementStatus(Trigger.new);
    }
    if (Trigger.isAfter) {
        PlacementTriggerHandler.updateTalentBenchStatus(Trigger.new);
        PlacementTriggerHandler.updateJobPostingStatus(Trigger.new);
    }
}
