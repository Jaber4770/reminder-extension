// Listen for alarms
chrome.alarms.onAlarm.addListener(async (alarm) => {
    if (alarm.name.startsWith('reminder_')) {
        const reminderId = alarm.name.replace('reminder_', '');

        // Get reminders from storage
        const result = await chrome.storage.local.get(['reminders']);
        const reminders = result.reminders || [];
        const reminder = reminders.find(r => r.id === reminderId);

        if (reminder) {
            // Show the reminder popup
            await showReminderPopup(reminder);

            // Remove the reminder after showing
            const updatedReminders = reminders.filter(r => r.id !== reminderId);
            await chrome.storage.local.set({ reminders: updatedReminders });
        }
    }
});

// Function to show the reminder popup
async function showReminderPopup(reminder) {
    // Create a new window for the reminder
    const popupWidth = 500;
    const popupHeight = 500;

    // Calculate center position
    const screenWidth = screen.width;
    const screenHeight = screen.height;
    const left = (screenWidth - popupWidth) / 2;
    const top = (screenHeight - popupHeight) / 2;

    // Create the popup window
    chrome.windows.create({
        url: `reminder.html?text=${encodeURIComponent(reminder.text)}`,
        type: 'popup',
        width: popupWidth,
        height: popupHeight,
        left: Math.max(0, left),
        top: Math.max(0, top)
    });
}