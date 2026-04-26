// Listen for alarms
chrome.alarms.onAlarm.addListener(async (alarm) => {
    if (alarm.name.startsWith('reminder_')) {
        const reminderId = alarm.name.replace('reminder_', '');

        try {
            // Get reminders from storage
            const result = await chrome.storage.local.get(['reminders']);
            const reminders = result.reminders || [];
            const reminder = reminders.find(r => r.id === reminderId);

            if (reminder) {
                // Show the reminder popup in full screen
                await showReminderPopup(reminder);

                // Remove the reminder after showing
                const updatedReminders = reminders.filter(r => r.id !== reminderId);
                await chrome.storage.local.set({ reminders: updatedReminders });
            }
        } catch (error) {
            console.error('Error processing alarm:', error);
        }
    }
});

// Function to show the reminder popup in FULL SCREEN
async function showReminderPopup(reminder) {
    try {
        // Use a very large size that will fill most screens
        // Chrome will automatically adjust to available screen space
        await chrome.windows.create({
            url: `reminder.html?text=${encodeURIComponent(reminder.text)}`,
            type: 'popup',
            width: 1200,
            height: 800,
            focused: true
        });
    } catch (error) {
        console.error('Error creating popup:', error);
    }
}