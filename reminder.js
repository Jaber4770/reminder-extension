// reminder.js - External JavaScript file for the reminder popup

document.addEventListener('DOMContentLoaded', () => {
    // Get the reminder text from URL parameters
    const urlParams = new URLSearchParams(window.location.search);
    const reminderText = urlParams.get('text');

    if (reminderText) {
        document.getElementById('reminderMessage').textContent = reminderText;
    }

    // Set up close button event listener
    const closeButton = document.getElementById('closeButton');
    if (closeButton) {
        closeButton.addEventListener('click', () => {
            window.close();
        });
    }

    // Auto-close after 30 seconds
    setTimeout(() => {
        window.close();
    }, 30000);

    // Close on Escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            window.close();
        }
    });
});