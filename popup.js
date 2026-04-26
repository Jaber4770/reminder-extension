let reminders = [];

// DOM Elements
const dateInput = document.getElementById('reminderDate');
const timeInput = document.getElementById('reminderTime');
const confirmDateTimeBtn = document.getElementById('confirmDateTime');
const timeStatus = document.getElementById('timeStatus');
const reminderText = document.getElementById('reminderText');
const setReminderBtn = document.getElementById('setReminder');

let selectedDateTime = null;
let selectedDateTimeStamp = null;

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
      <div class="reminder-text" style="font-size:14px;">${escapeHtml(reminder.text)}</div>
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

// Confirm date and time
if (confirmDateTimeBtn) {
    confirmDateTimeBtn.addEventListener('click', () => {
        const date = dateInput.value;
        const time = timeInput.value;

        if (!date || !time) {
            alert('Please select both date and time');
            return;
        }

        const dateTimeString = `${date}T${time}`;
        const selectedTime = new Date(dateTimeString).getTime();
        const now = Date.now();

        if (isNaN(selectedTime)) {
            alert('Please select a valid date and time');
            return;
        }

        if (selectedTime <= now) {
            alert('Please select a future date and time');
            return;
        }

        selectedDateTime = dateTimeString;
        selectedDateTimeStamp = selectedTime;
        const formattedDate = new Date(dateTimeString).toLocaleString();
        timeStatus.textContent = `✓ Time confirmed: ${formattedDate}`;
        timeStatus.className = 'time-status confirmed';

        // Visual feedback on confirm button
        confirmDateTimeBtn.style.background = '#10b981';
        setTimeout(() => {
            confirmDateTimeBtn.style.background = '';
        }, 500);
    });
}

// Set a new reminder
async function setReminder() {
    const text = reminderText.value.trim();

    if (!text) {
        alert('Please enter a reminder message');
        return;
    }

    if (!selectedDateTime || !selectedDateTimeStamp) {
        alert('Please select and confirm a date and time using the "Confirm" button');
        return;
    }

    const reminderTime = selectedDateTimeStamp;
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
    try {
        await chrome.alarms.create(`reminder_${reminder.id}`, {
            when: reminderTime
        });
        console.log('Alarm set for:', new Date(reminderTime).toLocaleString());
    } catch (error) {
        console.error('Failed to set alarm:', error);
        alert('Failed to set reminder. Please try again.');
        reminders.pop();
        await saveReminders();
        return;
    }

    // Clear form
    reminderText.value = '';
    dateInput.value = '';
    timeInput.value = '';
    selectedDateTime = null;
    selectedDateTimeStamp = null;
    timeStatus.textContent = '';
    timeStatus.className = 'time-status';

    displayReminders();

    // Show success message
    alert('✓ Reminder set successfully for ' + new Date(reminderTime).toLocaleString());
}

// Helper function to escape HTML
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Event listeners
setReminderBtn.addEventListener('click', setReminder);

// Load reminders when popup opens
loadReminders();