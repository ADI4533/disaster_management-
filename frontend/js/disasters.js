// disasters.js

// Global variable to store fetched disasters from the DB
let disastersData = [];

// Fetch disasters from the backend and update the UI
function loadDisasters() {
  fetch('http://localhost:3000/api/disasters')
    .then(response => {
      if (!response.ok) {
        throw new Error('Failed to fetch disasters');
      }
      return response.json();
    })
    .then(data => {
      disastersData = data; // store live data
      const disasterList = document.getElementById('disaster-list');
      if (disasterList) {
        disasterList.innerHTML = '';
        data.forEach(disaster => {
          const row = document.createElement('tr');
          row.innerHTML = `
            <td class="px-6 py-4 whitespace-nowrap">
              <div class="text-sm font-medium text-gray-900">${disaster.Type}</div>
            </td>
            <td class="px-6 py-4 whitespace-nowrap">
              <div class="text-sm text-gray-900">${disaster.Location}</div>
            </td>
            <td class="px-6 py-4 whitespace-nowrap">
              <div class="text-sm text-gray-900">${disaster.Severity}</div>
            </td>
            <td class="px-6 py-4 whitespace-nowrap">
              <div class="text-sm text-gray-900">${disaster.DateTime}</div>
            </td>
            <td class="px-6 py-4 whitespace-nowrap">
              <span class="status-badge ${getStatusClass(disaster.Status)}">
                ${disaster.Status}
              </span>
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
              <button onclick="editDisaster(${disaster.DisasterID})" class="text-blue-600 hover:text-blue-900 mr-3">Edit</button>
              <button onclick="deleteDisaster(${disaster.DisasterID})" class="text-red-600 hover:text-red-900">Delete</button>
            </td>
          `;
          disasterList.appendChild(row);
        });
      }
    })
    .catch(error => console.error('Error fetching disasters:', error));
}

// Return a CSS class based on the disaster's status
function getStatusClass(status) {
  switch (status) {
    case 'Ongoing':
      return 'status-active';
    case 'Resolved':
      return 'status-resolved';
    default:
      return '';
  }
}

// Add a new disaster by sending a POST request to the backend
function addNewDisaster(event) {
  event.preventDefault();
  console.log("Add Disaster form submitted."); // Debug log

  const form = event.target;
  const newDisaster = {
    Type: form.type.value,
    Location: form.location.value,
    Severity: form.severity.value,
    DateTime: new Date().toISOString().slice(0, 19).replace('T', ' '),
    Status: 'Ongoing'
  };
  console.log("New Disaster Object:", newDisaster); // Debug log

  fetch('http://localhost:3000/api/disasters', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(newDisaster)
  })
    .then(response => {
      if (!response.ok) {
        throw new Error('Failed to add disaster');
      }
      return response.json();
    })
    .then(data => {
      console.log('Disaster added to DB:', data);
      // Hide the add modal and reset the form
      document.getElementById('add-disaster-modal').classList.add('hidden');
      form.reset();
      // Reload the disasters list to reflect the new record
      loadDisasters();
    })
    .catch(error => console.error('Error adding disaster:', error));
}

// Delete a disaster using the DELETE endpoint
function deleteDisaster(id) {
  if (confirm('Are you sure you want to delete this disaster?')) {
    fetch(`http://localhost:3000/api/disasters/${id}`, {
      method: 'DELETE'
    })
      .then(response => {
        if (!response.ok) {
          throw new Error('Failed to delete disaster');
        }
        return response.json();
      })
      .then(data => {
        console.log('Disaster deleted:', data);
        loadDisasters();
      })
      .catch(error => console.error('Error deleting disaster:', error));
  }
}

// Open the edit modal and populate the form with the selected disaster's data
function editDisaster(id) {
  const disaster = disastersData.find(d => d.DisasterID === id);
  if (disaster) {
    document.getElementById('edit-disaster-id').value = disaster.DisasterID;
    document.getElementById('edit-disaster-type').value = disaster.Type;
    document.getElementById('edit-disaster-location').value = disaster.Location;
    document.getElementById('edit-disaster-severity').value = disaster.Severity;
    document.getElementById('edit-disaster-status').value = disaster.Status;
    document.getElementById('edit-disaster-modal').classList.remove('hidden');
  } else {
    console.error("Disaster with ID " + id + " not found for editing.");
  }
}

// Update an existing disaster using the PUT endpoint
function updateDisaster(event) {
  event.preventDefault();
  const id = document.getElementById('edit-disaster-id').value;
  const updatedDisaster = {
    Type: document.getElementById('edit-disaster-type').value,
    Location: document.getElementById('edit-disaster-location').value,
    Severity: document.getElementById('edit-disaster-severity').value,
    // For simplicity, we update DateTime to current timestamp
    DateTime: new Date().toISOString().slice(0, 19).replace('T', ' '),
    Status: document.getElementById('edit-disaster-status').value
  };
  fetch(`http://localhost:3000/api/disasters/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(updatedDisaster)
  })
    .then(response => {
      if (!response.ok) {
        throw new Error('Failed to update disaster');
      }
      return response.json();
    })
    .then(data => {
      console.log('Disaster updated:', data);
      document.getElementById('edit-disaster-modal').classList.add('hidden');
      loadDisasters();
    })
    .catch(error => console.error('Error updating disaster:', error));
}

// Initialize the page: load disasters and set up event listeners for forms
document.addEventListener('DOMContentLoaded', () => {
  loadDisasters();

  const addForm = document.getElementById('add-disaster-form');
  if (addForm) {
    addForm.addEventListener('submit', addNewDisaster);
  } else {
    console.error('Add disaster form not found. Check your HTML element ID.');
  }

  const editForm = document.getElementById('edit-disaster-form');
  if (editForm) {
    editForm.addEventListener('submit', updateDisaster);
  } else {
    console.error('Edit disaster form not found. Check your HTML element ID.');
  }
});
