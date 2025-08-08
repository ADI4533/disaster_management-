// Mock data for donations based on the DB schema
let donations = [
    {
      DonationID: 1,
      DonorName: 'Alice Johnson',
      ResourceType: 'Food',
      Quantity: 200,
      DateTime: '2024-02-22 11:00'
    },
    {
      DonationID: 2,
      DonorName: 'Bob Lee',
      ResourceType: 'Medical Supplies',
      Quantity: 50,
      DateTime: '2024-02-21 16:30'
    }
  ];
  
  // Function to render donations list with filters
  function renderDonationsList() {
    const donationList = document.getElementById('donation-list');
    donationList.innerHTML = '';
  
    let filteredDonations = donations;
    const filterResource = document.getElementById('filter-donation-resource').value;
    const filterDonor = document.getElementById('filter-donation-donor').value.trim().toLowerCase();
  
    if (filterResource !== 'All') {
      filteredDonations = filteredDonations.filter(d => d.ResourceType === filterResource);
    }
    if (filterDonor) {
      filteredDonations = filteredDonations.filter(d => d.DonorName.toLowerCase().includes(filterDonor));
    }
  
    filteredDonations.forEach(donation => {
      const row = document.createElement('tr');
      row.innerHTML = `
        <td class="px-6 py-4 whitespace-nowrap">${donation.DonationID}</td>
        <td class="px-6 py-4 whitespace-nowrap">${donation.DonorName}</td>
        <td class="px-6 py-4 whitespace-nowrap">${donation.ResourceType}</td>
        <td class="px-6 py-4 whitespace-nowrap">${donation.Quantity}</td>
        <td class="px-6 py-4 whitespace-nowrap">${donation.DateTime}</td>
        <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
          <button onclick="editDonation(${donation.DonationID})" class="text-blue-600 hover:text-blue-900 mr-3">Edit</button>
          <button onclick="deleteDonation(${donation.DonationID})" class="text-red-600 hover:text-red-900">Delete</button>
        </td>
      `;
      donationList.appendChild(row);
    });
  }
  
  // Add new donation record
  function addNewDonation(event) {
    event.preventDefault();
    const form = event.target;
    const newDonation = {
      DonationID: donations.length > 0 ? Math.max(...donations.map(d => d.DonationID)) + 1 : 1,
      DonorName: form.donorName.value,
      ResourceType: form.resourceType.value,
      Quantity: parseInt(form.quantity.value, 10),
      DateTime: new Date().toISOString().slice(0, 19).replace('T', ' ')
    };
    donations.push(newDonation);
    document.getElementById('add-donation-modal').classList.add('hidden');
    form.reset();
    renderDonationsList();
  }
  
  // Populate the edit form with donation data
  function editDonation(id) {
    const donation = donations.find(d => d.DonationID === id);
    if (donation) {
      document.getElementById('edit-donation-id').value = donation.DonationID;
      document.getElementById('edit-donation-donor').value = donation.DonorName;
      document.getElementById('edit-donation-resource').value = donation.ResourceType;
      document.getElementById('edit-donation-quantity').value = donation.Quantity;
      document.getElementById('edit-donation-modal').classList.remove('hidden');
    }
  }
  
  // Update an existing donation record
  function updateDonation(event) {
    event.preventDefault();
    const id = parseInt(document.getElementById('edit-donation-id').value, 10);
    const index = donations.findIndex(d => d.DonationID === id);
    if (index !== -1) {
      donations[index].DonorName = document.getElementById('edit-donation-donor').value;
      donations[index].ResourceType = document.getElementById('edit-donation-resource').value;
      donations[index].Quantity = parseInt(document.getElementById('edit-donation-quantity').value, 10);
      document.getElementById('edit-donation-modal').classList.add('hidden');
      renderDonationsList();
    }
  }
  
  // Delete a donation record
  function deleteDonation(id) {
    if (confirm('Are you sure you want to delete this donation?')) {
      donations = donations.filter(d => d.DonationID !== id);
      renderDonationsList();
    }
  }
  
  // Apply filters
  function applyDonationFilters() {
    renderDonationsList();
  }
  
  document.addEventListener('DOMContentLoaded', () => {
    renderDonationsList();
    document.getElementById('add-donation-form').addEventListener('submit', addNewDonation);
    document.getElementById('edit-donation-form').addEventListener('submit', updateDonation);
    document.getElementById('filter-donation-resource').addEventListener('change', applyDonationFilters);
    document.getElementById('filter-donation-donor').addEventListener('input', applyDonationFilters);
  });
  