// Mock data
const mockDisasters = [
    { type: 'Flood', location: 'River Valley', severity: 'High', datetime: '2024-02-20 10:30', status: 'Active' },
    { type: 'Fire', location: 'Forest Hills', severity: 'Medium', datetime: '2024-02-19 15:45', status: 'Contained' }
];

const mockResources = [
    { type: 'Food', quantity: 1000, unit: 'kg', location: 'Central Warehouse' },
    { type: 'Medical Supplies', quantity: 500, unit: 'boxes', location: 'Hospital A' }
];

const mockShelters = [
    { name: 'Community Center', address: '123 Main St', city: 'Springfield', capacity: 200, available: 150 },
    { name: 'School Gym', address: '456 Oak Ave', city: 'Springfield', capacity: 150, available: 100 }
];

const mockTeams = [
    { name: 'Alpha Team', contact: '555-0123', specialty: 'Search and Rescue', available: true },
    { name: 'Beta Team', contact: '555-0124', specialty: 'Medical Response', available: true }
];

// DOM Elements
const mobileMenuButton = document.getElementById('mobile-menu-button');
const mobileMenu = document.getElementById('mobile-menu');

// Mobile menu toggle
mobileMenuButton.addEventListener('click', () => {
    mobileMenu.classList.toggle('hidden');
});

// Initialize disaster tracking
function initDisasterTracking() {
    const disasterList = document.getElementById('disaster-list');
    mockDisasters.forEach(disaster => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td class="px-6 py-4">${disaster.type}</td>
            <td class="px-6 py-4">${disaster.location}</td>
            <td class="px-6 py-4">${disaster.severity}</td>
            <td class="px-6 py-4">${disaster.datetime}</td>
            <td class="px-6 py-4">
                <span class="px-2 py-1 rounded ${disaster.status === 'Active' ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'}">
                    ${disaster.status}
                </span>
            </td>
        `;
        disasterList.appendChild(row);
    });
}

// Initialize resource management
function initResourceManagement() {
    const resourceList = document.getElementById('resource-list');
    mockResources.forEach(resource => {
        const card = document.createElement('div');
        card.className = 'bg-white p-6 rounded-lg shadow-md';
        card.innerHTML = `
            <h3 class="text-xl font-semibold mb-2">${resource.type}</h3>
            <p class="text-gray-600">Quantity: ${resource.quantity} ${resource.unit}</p>
            <p class="text-gray-600">Location: ${resource.location}</p>
        `;
        resourceList.appendChild(card);
    });
}

// Initialize shelter management
function initShelterManagement() {
    const shelterList = document.getElementById('shelter-list');
    mockShelters.forEach(shelter => {
        const card = document.createElement('div');
        card.className = 'bg-white p-6 rounded-lg shadow-md';
        card.innerHTML = `
            <h3 class="text-xl font-semibold mb-2">${shelter.name}</h3>
            <p class="text-gray-600">${shelter.address}</p>
            <p class="text-gray-600">${shelter.city}</p>
            <div class="mt-4">
                <div class="flex justify-between mb-1">
                    <span>Capacity</span>
                    <span>${shelter.available}/${shelter.capacity}</span>
                </div>
                <div class="w-full bg-gray-200 rounded-full h-2">
                    <div class="bg-blue-600 h-2 rounded-full" style="width: ${(shelter.available/shelter.capacity)*100}%"></div>
                </div>
            </div>
        `;
        shelterList.appendChild(card);
    });
}

// Initialize emergency response teams
function initResponseTeams() {
    const teamsList = document.getElementById('teams-list');
    mockTeams.forEach(team => {
        const card = document.createElement('div');
        card.className = 'bg-white p-6 rounded-lg shadow-md';
        card.innerHTML = `
            <h3 class="text-xl font-semibold mb-2">${team.name}</h3>
            <p class="text-gray-600">Specialty: ${team.specialty}</p>
            <p class="text-gray-600">Contact: ${team.contact}</p>
            <p class="mt-2">
                <span class="px-2 py-1 rounded ${team.available ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}">
                    ${team.available ? 'Available' : 'Unavailable'}
                </span>
            </p>
        `;
        teamsList.appendChild(card);
    });
}

// Form handling
document.getElementById('volunteer-form').addEventListener('submit', (e) => {
    e.preventDefault();
    alert('Volunteer registration submitted successfully!');
    e.target.reset();
});

document.getElementById('incident-form').addEventListener('submit', (e) => {
    e.preventDefault();
    alert('Incident report submitted successfully!');
    e.target.reset();
});

document.getElementById('donation-form').addEventListener('submit', (e) => {
    e.preventDefault();
    alert('Donation recorded successfully!');
    e.target.reset();
});

// Initialize all sections
document.addEventListener('DOMContentLoaded', () => {
    initDisasterTracking();
    initResourceManagement();
    initShelterManagement();
    initResponseTeams();
});