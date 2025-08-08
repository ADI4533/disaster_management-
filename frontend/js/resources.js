// Global variable to store fetched resources from the DB
let resources = [];

// Function to fetch resources from the backend API and store them in 'resources'
function loadResources() {
  fetch('http://localhost:3000/api/resources')
    .then(response => {
      if (!response.ok) {
        throw new Error('Failed to fetch resources.');
      }
      return response.json();
    })
    .then(data => {
      resources = data;
      renderResourcesList();
    })
    .catch(error => console.error('Error fetching resources:', error));
}

// Function to render the resource list with applied filters
function renderResourcesList() {
  const resourceList = document.getElementById('resource-list');
  resourceList.innerHTML = '';

  // Apply filters
  const filterType = document.getElementById('filter-type').value;
  const filterStatus = document.getElementById('filter-status').value;

  let filteredResources = resources;
  if (filterType !== 'All') {
    filteredResources = filteredResources.filter(r => r.ResourceType === filterType);
  }
  if (filterStatus !== 'All') {
    filteredResources = filteredResources.filter(r => r.Status === filterStatus);
  }

  filteredResources.forEach(resource => {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td class="px-6 py-4 whitespace-nowrap">${resource.ResourceType}</td>
      <td class="px-6 py-4 whitespace-nowrap">${resource.Quantity}</td>
      <td class="px-6 py-4 whitespace-nowrap">${resource.Location}</td>
      <td class="px-6 py-4 whitespace-nowrap">
        <span class="px-2 py-1 rounded ${
          resource.Status === 'Available'
            ? 'bg-green-100 text-green-800'
            : 'bg-red-100 text-red-800'
        }">
          ${resource.Status}
        </span>
      </td>
      <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
        <button onclick="editResource(${resource.ResourceID})" class="text-blue-600 hover:text-blue-900 mr-3">Edit</button>
        <button onclick="deleteResource(${resource.ResourceID})" class="text-red-600 hover:text-red-900">Delete</button>
      </td>
    `;
    resourceList.appendChild(row);
  });
}

// Add new resource record by calling the backend API
function addNewResource(event) {
  event.preventDefault();
  const form = event.target;
  const newResource = {
    ResourceType: form.type.value,
    Quantity: parseInt(form.quantity.value, 10),
    Location: form.location.value,
    Status: form.status.value
  };

  fetch('http://localhost:3000/api/resources', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(newResource)
  })
    .then(response => {
      if (!response.ok) {
        throw new Error('Failed to add resource.');
      }
      return response.json();
    })
    .then(data => {
      // Optionally, push new resource to the local array
      resources.push(data);
      document.getElementById('add-resource-modal').classList.add('hidden');
      form.reset();
      renderResourcesList();
    })
    .catch(error => console.error('Error adding resource:', error));
}

// Populate edit form with the resource data
function editResource(id) {
  const resource = resources.find(r => r.ResourceID === id);
  if (resource) {
    document.getElementById('edit-resource-id').value = resource.ResourceID;
    document.getElementById('edit-resource-type').value = resource.ResourceType;
    document.getElementById('edit-resource-quantity').value = resource.Quantity;
    document.getElementById('edit-resource-location').value = resource.Location;
    document.getElementById('edit-resource-status').value = resource.Status;
    document.getElementById('edit-resource-modal').classList.remove('hidden');
  } else {
    console.error('Resource not found for editing with ID:', id);
  }
}

// Update resource record via API call
function updateResource(event) {
  event.preventDefault();
  const id = document.getElementById('edit-resource-id').value;
  const updatedResource = {
    ResourceType: document.getElementById('edit-resource-type').value,
    Quantity: parseInt(document.getElementById('edit-resource-quantity').value, 10),
    Location: document.getElementById('edit-resource-location').value,
    Status: document.getElementById('edit-resource-status').value
  };

  fetch(`http://localhost:3000/api/resources/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(updatedResource)
  })
    .then(response => {
      if (!response.ok) {
        throw new Error('Failed to update resource.');
      }
      return response.json();
    })
    .then(data => {
      // Update the resource in the local array
      const index = resources.findIndex(r => r.ResourceID == id);
      if (index !== -1) {
        resources[index] = data;
      }
      document.getElementById('edit-resource-modal').classList.add('hidden');
      renderResourcesList();
    })
    .catch(error => console.error('Error updating resource:', error));
}

// Delete resource record via API call
function deleteResource(id) {
  if (confirm('Are you sure you want to delete this resource?')) {
    fetch(`http://localhost:3000/api/resources/${id}`, {
      method: 'DELETE'
    })
      .then(response => {
        if (!response.ok) {
          throw new Error('Failed to delete resource.');
        }
        return response.json();
      })
      .then(() => {
        // Remove the deleted resource from the local array
        resources = resources.filter(r => r.ResourceID !== id);
        renderResourcesList();
      })
      .catch(error => console.error('Error deleting resource:', error));
  }
}

// Apply filters when they change
function applyResourceFilters() {
  renderResourcesList();
}

// When DOM is ready set up event listeners and load initial data
document.addEventListener('DOMContentLoaded', () => {
  loadResources();
  document.getElementById('add-resource-form').addEventListener('submit', addNewResource);
  document.getElementById('edit-resource-form').addEventListener('submit', updateResource);
  document.getElementById('filter-type').addEventListener('change', applyResourceFilters);
  document.getElementById('filter-status').addEventListener('change', applyResourceFilters);
});
