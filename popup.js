let reminders = [];

// Load reminders from storage
async function loadReminders() {
    const result = await chrome.storage.local.get(['reminders']);
    reminders = result.reminders || [];
    displayReminders();
}

// Save reminders to storage
async function saveReminders() {
    await chrome.storage.local.set({ reminders: reminders });
}

// Display reminders in the popup
function displayReminders() {
    const container = document.getElementById('remindersContainer');

    if (reminders.length === 0) {
        container.innerHTML = '<div class="no-reminders">No active reminders</div>';
        return;
    }

    container.innerHTML = reminders.map((reminder, index) => `
    <div class="reminder-item">
      <div class="reminder-text">${escapeHtml(reminder.text)}</div>
      <div class="reminder-time">${new Date(reminder.time).toLocaleString()}</div>
      <button class="delete-btn" data-index="${index}">×</button>
    </div>
  `).join('');

    // Add delete event listeners
    document.querySelectorAll('.delete-btn').forEach(btn => {
        btn.addEventListener('click', async (e) => {
            const index = parseInt(btn.dataset.index);
            await deleteReminder(index);
        });
    });
}

// Delete a reminder
async function deleteReminder(index) {
    const reminder = reminders[index];

    // Clear the alarm
    await chrome.alarms.clear(`reminder_${reminder.id}`);

    reminders.splice(index, 1);
    await saveReminders();
    displayReminders();
}

// Set a new reminder
async function setReminder() {
    const text = document.getElementById('reminderText').value.trim();
    const dateTime = document.getElementById('reminderTime').value;

    if (!text) {
        alert('Please enter a reminder message');
        return;
    }

    if (!dateTime) {
        alert('Please set a date and time');
        return;
    }

    const reminderTime = new Date(dateTime).getTime();
    const now = Date.now();

    if (reminderTime <= now) {
        alert('Please set a future date and time');
        return;
    }

    const reminder = {
        id: Date.now().toString(),
        text: text,
        time: reminderTime
    };

    reminders.push(reminder);
    await saveReminders();

    // Set Chrome alarm
    const delayInMinutes = (reminderTime - now) / (1000 * 60);
    await chrome.alarms.create(`reminder_${reminder.id}`, {
        when: reminderTime
    });

    // Clear form
    document.getElementById('reminderText').value = '';
    document.getElementById('reminderTime').value = '';

    displayReminders();
}

// Helper function to escape HTML
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Event listeners
document.getElementById('setReminder').addEventListener('click', setReminder);

// Load reminders when popup opens
loadReminders();