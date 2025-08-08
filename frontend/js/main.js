// Remove the old static mock data.

// Navigation DOM Elements
const mobileMenuButton = document.getElementById('mobile-menu-button');
const mobileMenu = document.getElementById('mobile-menu');
const navDropdown = document.getElementById('nav-dropdown');
const navDropdownButton = document.getElementById('nav-dropdown-button');

// Navigation dropdown toggle
navDropdownButton?.addEventListener('click', () => {
    navDropdown.classList.toggle('hidden');
});

// Close dropdown when clicking outside
document.addEventListener('click', (e) => {
    if (!e.target.closest('#nav-dropdown-button') && !e.target.closest('#nav-dropdown')) {
        navDropdown?.classList.add('hidden');
    }
});

// Mobile menu toggle
mobileMenuButton?.addEventListener('click', () => {
    mobileMenu.classList.toggle('hidden');
});

// ---------------- Dynamic Section Initializations ----------------

// Example functions to initialize sections from your backend data.
// (You might have separate JS files for each page; here are examples for home page.)

// Animate counter function (same as before)
function animateCounter(id, endValue, duration = 1500) {
    const element = document.getElementById(id);
    let start = 0;
    const increment = endValue / (duration / 20);
    const counterInterval = setInterval(() => {
        start += increment;
        if (start >= endValue) {
            element.textContent = endValue;
            clearInterval(counterInterval);
        } else {
            element.textContent = Math.floor(start);
        }
    }, 20);
}

// ---------------- Update Dashboard Statistics Dynamically ----------------
async function updateDashboardStats() {
    try {
        // Active Disasters: count disasters with Status 'Active'
        const disastersRes = await fetch('http://localhost:3000/api/disasters');
        const disasters = await disastersRes.json();
        const activeDisastersCount = disasters.filter(d => d.Status === 'Active').length;

        // Available Shelters: count shelters with AvailabilityStatus 'Available'
        const sheltersRes = await fetch('http://localhost:3000/api/shelters');
        const shelters = await sheltersRes.json();
        const availableSheltersCount = shelters.filter(s => s.AvailabilityStatus === 'Available').length;

        // Active Volunteers: for simplicity, count all volunteers (or you can filter as needed)
        const volunteersRes = await fetch('http://localhost:3000/api/volunteers');
        const volunteers = await volunteersRes.json();
        const activeVolunteersCount = volunteers.length;

        // Pending Incidents: count incidents with Status 'Pending'
        const incidentsRes = await fetch('http://localhost:3000/api/incidentreports');
        const incidents = await incidentsRes.json();
        const pendingIncidentsCount = incidents.filter(i => i.Status === 'Pending').length;

        const stats = {
            activeDisasters: activeDisastersCount,
            availableShelters: availableSheltersCount,
            activeVolunteers: activeVolunteersCount,
            pendingIncidents: pendingIncidentsCount
        };

        Object.entries(stats).forEach(([key, value]) => {
            animateCounter(`${key}-count`, value);
        });
    } catch (error) {
        console.error('Error updating dashboard stats:', error);
    }
}

// ---------------- Other Section Initializations (Optional) ----------------

// Initialize other sections if needed (Disaster Tracking, Resource Management, etc.)
// For example, you could call initDisasterTracking(), initResourceManagement(), etc.
// if those sections are on your home page or if you reuse them across pages.

// ---------------- Form Handling ----------------
// For every form on the page, we add an event listener that shows an alert message
// and resets the form. This is just a placeholder – you can integrate with your API if needed.
document.querySelectorAll('form').forEach(form => {
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const formType = form.getAttribute('data-form-type') || 'Form';
        alert(`${formType} submitted successfully!`);
        form.reset();
    });
});

// ---------------- Initialization ----------------
document.addEventListener('DOMContentLoaded', () => {
    // Call your dynamic dashboard stats updater
    updateDashboardStats();
});
