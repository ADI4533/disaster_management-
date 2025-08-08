// Global variable to store fetched incidents from the backend
let incidents = [];

// Fetch incidents from the backend API and update the global incidents variable
function loadIncidents() {
  fetch('http://localhost:3000/api/incidentreports')
    .then(response => {
      if (!response.ok) {
        throw new Error('Failed to fetch incidents.');
      }
      return response.json();
    })
    .then(data => {
      incidents = data;
      renderIncidentsList();
    })
    .catch(error => console.error('Error fetching incidents:', error));
}

// Render the incidents list applying filters for status and date range
function renderIncidentsList() {
  const incidentList = document.getElementById('incident-list');
  incidentList.innerHTML = '';

  let filteredIncidents = incidents;
  const filterStatus = document.getElementById('filter-incident-status').value;
  const filterFrom = document.getElementById('filter-incident-from').value;
  const filterTo = document.getElementById('filter-incident-to').value;

  if (filterStatus !== 'All') {
    filteredIncidents = filteredIncidents.filter(i => i.Status === filterStatus);
  }
  if (filterFrom) {
    filteredIncidents = filteredIncidents.filter(i => new Date(i.DateTime) >= new Date(filterFrom));
  }
  if (filterTo) {
    filteredIncidents = filteredIncidents.filter(i => new Date(i.DateTime) <= new Date(filterTo));
  }

  filteredIncidents.forEach(incident => {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td class="px-6 py-4 whitespace-nowrap">${incident.ReportID}</td>
      <td class="px-6 py-4 whitespace-nowrap">${incident.Description}</td>
      <td class="px-6 py-4 whitespace-nowrap">${incident.DateTime}</td>
      <td class="px-6 py-4 whitespace-nowrap">
        <span class="px-2 py-1 rounded ${
          incident.Status === 'Pending'
            ? 'bg-yellow-100 text-yellow-800'
            : incident.Status === 'Verified'
            ? 'bg-blue-100 text-blue-800'
            : 'bg-green-100 text-green-800'
        }">
          ${incident.Status}
        </span>
      </td>
      <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
        <button onclick="editIncident(${incident.ReportID})" class="text-blue-600 hover:text-blue-900 mr-3">Edit</button>
        <button onclick="deleteIncident(${incident.ReportID})" class="text-red-600 hover:text-red-900">Delete</button>
      </td>
    `;
    incidentList.appendChild(row);
  });
}

// Add a new incident by sending a POST request to the backend API
function addNewIncident(event) {
  event.preventDefault();
  const form = event.target;
  // Construct the new incident data; UserID and DisasterID default to null as these aren't set by the UI.
  const newIncident = {
    UserID: null,
    DisasterID: null,
    Description: form.description.value,
    DateTime: new Date().toISOString().slice(0, 19).replace('T', ' '),
    Status: form.status.value
  };

  fetch('http://localhost:3000/api/incidentreports', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(newIncident)
  })
    .then(response => {
      if (!response.ok) {
        throw new Error('Failed to add incident.');
      }
      return response.json();
    })
    .then(data => {
      document.getElementById('add-incident-modal').classList.add('hidden');
      form.reset();
      // Refresh the incidents list
      loadIncidents();
    })
    .catch(error => console.error('Error adding incident:', error));
}

// Populate the Edit Incident form with the selected incident data
function editIncident(id) {
  const incident = incidents.find(i => i.ReportID === id);
  if (incident) {
    document.getElementById('edit-incident-id').value = incident.ReportID;
    document.getElementById('edit-incident-description').value = incident.Description;
    document.getElementById('edit-incident-status').value = incident.Status;
    document.getElementById('edit-incident-modal').classList.remove('hidden');
  }
}

// Update an existing incident by sending a PUT request to the backend API
function updateIncident(event) {
  event.preventDefault();
  const id = document.getElementById('edit-incident-id').value;
  // Locate the existing incident so we can retain UserID and DisasterID
  const existingIncident = incidents.find(i => i.ReportID == id);
  if (!existingIncident) {
    console.error('Incident not found for updating.');
    return;
  }
  const updatedIncident = {
    UserID: existingIncident.UserID,           // Keep the same
    DisasterID: existingIncident.DisasterID,     // Keep the same
    Description: document.getElementById('edit-incident-description').value,
    DateTime: new Date().toISOString().slice(0, 19).replace('T', ' '),  // Update timestamp if desired
    Status: document.getElementById('edit-incident-status').value
  };

  fetch(`http://localhost:3000/api/incidentreports/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(updatedIncident)
  })
    .then(response => {
      if (!response.ok) {
        throw new Error('Failed to update incident.');
      }
      return response.json();
    })
    .then(data => {
      document.getElementById('edit-incident-modal').classList.add('hidden');
      // Refresh the list after update
      loadIncidents();
    })
    .catch(error => console.error('Error updating incident:', error));
}

// Delete an incident by sending a DELETE request to the backend API
function deleteIncident(id) {
  if (confirm('Are you sure you want to delete this incident?')) {
    fetch(`http://localhost:3000/api/incidentreports/${id}`, {
      method: 'DELETE'
    })
      .then(response => {
        if (!response.ok) {
          throw new Error('Failed to delete incident.');
        }
        return response.json();
      })
      .then(() => {
        // Refresh the list after deletion
        loadIncidents();
      })
      .catch(error => console.error('Error deleting incident:', error));
  }
}

// Re-render the list when filters are changed
function applyIncidentFilters() {
  renderIncidentsList();
}

// Set up event listeners when the DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  loadIncidents();
  document.getElementById('add-incident-form').addEventListener('submit', addNewIncident);
  document.getElementById('edit-incident-form').addEventListener('submit', updateIncident);
  document.getElementById('filter-incident-status').addEventListener('change', applyIncidentFilters);
  document.getElementById('filter-incident-from').addEventListener('change', applyIncidentFilters);
  document.getElementById('filter-incident-to').addEventListener('change', applyIncidentFilters);
});
