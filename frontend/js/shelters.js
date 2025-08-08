// Global variable to store fetched shelters from the DB
let shelters = [];

// Fetch shelters from the backend API and store them in "shelters"
function loadShelters() {
  fetch('http://localhost:3000/api/shelters')
    .then(response => {
      if (!response.ok) {
        throw new Error('Failed to fetch shelters.');
      }
      return response.json();
    })
    .then(data => {
      shelters = data;
      renderSheltersList();
    })
    .catch(error => console.error('Error fetching shelters:', error));
}

// Function to render the shelters list with applied filters
function renderSheltersList() {
  const shelterList = document.getElementById('shelter-list');
  shelterList.innerHTML = '';

  // Apply filters
  const filterAvailability = document.getElementById('filter-availability').value;
  const filterCity = document.getElementById('filter-city').value.trim().toLowerCase();

  let filteredShelters = shelters;
  if (filterAvailability && filterAvailability !== 'All') {
    filteredShelters = filteredShelters.filter(shelter => shelter.AvailabilityStatus === filterAvailability);
  }
  if (filterCity) {
    filteredShelters = filteredShelters.filter(shelter => shelter.LocationCity.toLowerCase().includes(filterCity));
  }

  filteredShelters.forEach(shelter => {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td class="px-6 py-4 whitespace-nowrap">${shelter.Name}</td>
      <td class="px-6 py-4 whitespace-nowrap">${shelter.LocationStreet}</td>
      <td class="px-6 py-4 whitespace-nowrap">${shelter.LocationCity}</td>
      <td class="px-6 py-4 whitespace-nowrap">${shelter.Capacity}</td>
      <td class="px-6 py-4 whitespace-nowrap">
        <span class="px-2 py-1 rounded ${
          shelter.AvailabilityStatus === 'Available'
            ? 'bg-green-100 text-green-800'
            : 'bg-red-100 text-red-800'
        }">
          ${shelter.AvailabilityStatus}
        </span>
      </td>
      <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
        <button onclick="editShelter(${shelter.ShelterID})" class="text-blue-600 hover:text-blue-900 mr-3">Edit</button>
        <button onclick="deleteShelter(${shelter.ShelterID})" class="text-red-600 hover:text-red-900">Delete</button>
      </td>
    `;
    shelterList.appendChild(row);
  });
}

// Add new shelter record via the backend API
function addNewShelter(event) {
  event.preventDefault();
  const form = event.target;
  const newShelter = {
    Name: form.name.value,
    LocationStreet: form.street.value,
    LocationCity: form.city.value,
    Capacity: parseInt(form.capacity.value, 10),
    AvailabilityStatus: form.availability.value
  };

  fetch('http://localhost:3000/api/shelters', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(newShelter)
  })
    .then(response => {
      if (!response.ok) {
        throw new Error('Failed to add shelter.');
      }
      return response.json();
    })
    .then(data => {
      // Optionally add the new shelter to the local array
      shelters.push(data);
      document.getElementById('add-shelter-modal').classList.add('hidden');
      form.reset();
      renderSheltersList();
    })
    .catch(error => console.error('Error adding shelter:', error));
}

// Populate the edit form with shelter data
function editShelter(id) {
  const shelter = shelters.find(s => s.ShelterID === id);
  if (shelter) {
    document.getElementById('edit-shelter-id').value = shelter.ShelterID;
    document.getElementById('edit-shelter-name').value = shelter.Name;
    document.getElementById('edit-shelter-street').value = shelter.LocationStreet;
    document.getElementById('edit-shelter-city').value = shelter.LocationCity;
    document.getElementById('edit-shelter-capacity').value = shelter.Capacity;
    document.getElementById('edit-shelter-availability').value = shelter.AvailabilityStatus;
    document.getElementById('edit-shelter-modal').classList.remove('hidden');
  } else {
    console.error('Shelter not found for editing with ID:', id);
  }
}

// Update the shelter record via the backend API
function updateShelter(event) {
  event.preventDefault();
  const id = document.getElementById('edit-shelter-id').value;
  const updatedShelter = {
    Name: document.getElementById('edit-shelter-name').value,
    LocationStreet: document.getElementById('edit-shelter-street').value,
    LocationCity: document.getElementById('edit-shelter-city').value,
    Capacity: parseInt(document.getElementById('edit-shelter-capacity').value, 10),
    AvailabilityStatus: document.getElementById('edit-shelter-availability').value
  };

  fetch(`http://localhost:3000/api/shelters/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(updatedShelter)
  })
    .then(response => {
      if (!response.ok) {
        throw new Error('Failed to update shelter.');
      }
      return response.json();
    })
    .then(data => {
      // Update the shelter in the local array using the returned data
      const index = shelters.findIndex(s => s.ShelterID == id);
      if (index !== -1) {
        shelters[index] = data;
      }
      document.getElementById('edit-shelter-modal').classList.add('hidden');
      renderSheltersList();
    })
    .catch(error => console.error('Error updating shelter:', error));
}

// Delete a shelter record via the backend API
function deleteShelter(id) {
  if (confirm('Are you sure you want to delete this shelter?')) {
    fetch(`http://localhost:3000/api/shelters/${id}`, {
      method: 'DELETE'
    })
      .then(response => {
        if (!response.ok) {
          throw new Error('Failed to delete shelter.');
        }
        return response.json();
      })
      .then(() => {
        // Remove the deleted shelter from the local array
        shelters = shelters.filter(s => s.ShelterID !== id);
        renderSheltersList();
      })
      .catch(error => console.error('Error deleting shelter:', error));
  }
}

// Update the UI when filters change
function applyFilters() {
  renderSheltersList();
}

// Initialize event listeners and load initial shelters data on DOMContentLoaded
document.addEventListener('DOMContentLoaded', () => {
  loadShelters();
  document.getElementById('add-shelter-form').addEventListener('submit', addNewShelter);
  document.getElementById('edit-shelter-form').addEventListener('submit', updateShelter);
  document.getElementById('filter-availability').addEventListener('change', applyFilters);
  document.getElementById('filter-city').addEventListener('input', applyFilters);
});
