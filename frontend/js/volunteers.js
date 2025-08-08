// Global variable to store merged volunteer data from the backend
let volunteers = [];

/**
 * Load volunteers by fetching volunteer records, user info, and volunteer skills.
 * Merge the data so that each volunteer object contains:
 * - VolunteerID, UserID, AvailabilityStatus (from /api/volunteers)
 * - Name, Email, Phone (from /api/users)
 * - Skills (from /api/volunteerskills)
 */
async function loadVolunteers() {
  try {
    const [volRes, userRes, skillsRes] = await Promise.all([
      fetch('http://localhost:3000/api/volunteers'),
      fetch('http://localhost:3000/api/users'),
      fetch('http://localhost:3000/api/volunteerskills')
    ]);
    if (!volRes.ok || !userRes.ok || !skillsRes.ok) {
      throw new Error('Error fetching data from one or more endpoints.');
    }
    const volData = await volRes.json();
    const userData = await userRes.json();
    const skillsData = await skillsRes.json();

    // Merge the data
    volunteers = volData.map(v => {
      const user = userData.find(u => u.UserID === v.UserID);
      const volunteerSkills = skillsData
        .filter(s => s.VolunteerID == v.VolunteerID)
        .map(s => s.Skill);
      return {
        VolunteerID: v.VolunteerID,
        UserID: v.UserID,
        AvailabilityStatus: v.AvailabilityStatus,
        Name: user ? user.Name : '',
        Email: user ? user.Email : '',
        Phone: user ? user.Phone : '',
        Skills: volunteerSkills
      };
    });
    renderVolunteersList();
  } catch (error) {
    console.error('Error loading volunteers:', error);
  }
}

/**
 * Render the volunteers list applying filters (Availability and Skill)
 */
function renderVolunteersList() {
  const volunteerList = document.getElementById('volunteer-list');
  volunteerList.innerHTML = '';

  let filteredVolunteers = volunteers;
  const filterAvailability = document.getElementById('filter-availability').value;
  const filterSkill = document.getElementById('filter-skill').value.trim().toLowerCase();

  if (filterAvailability && filterAvailability !== 'All') {
    filteredVolunteers = filteredVolunteers.filter(
      vol => vol.AvailabilityStatus === filterAvailability
    );
  }
  if (filterSkill) {
    filteredVolunteers = filteredVolunteers.filter(vol =>
      vol.Skills.some(skill => skill.toLowerCase().includes(filterSkill))
    );
  }

  filteredVolunteers.forEach(vol => {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td class="px-6 py-4 whitespace-nowrap">${vol.Name}</td>
      <td class="px-6 py-4 whitespace-nowrap">${vol.Email}</td>
      <td class="px-6 py-4 whitespace-nowrap">${vol.Phone}</td>
      <td class="px-6 py-4 whitespace-nowrap">
        <span class="px-2 py-1 rounded ${
          vol.AvailabilityStatus === 'Available'
            ? 'bg-green-100 text-green-800'
            : 'bg-red-100 text-red-800'
        }">
          ${vol.AvailabilityStatus}
        </span>
      </td>
      <td class="px-6 py-4 whitespace-nowrap">${vol.Skills.join(', ')}</td>
      <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
        <button onclick="editVolunteer(${vol.VolunteerID})" class="text-blue-600 hover:text-blue-900 mr-3">Edit</button>
        <button onclick="deleteVolunteer(${vol.VolunteerID})" class="text-red-600 hover:text-red-900">Delete</button>
      </td>
    `;
    volunteerList.appendChild(row);
  });
}

/**
 * Add a new volunteer.
 * 1. Create a user record via POST /api/users with the provided Name, Email, Phone.
 * 2. Using the returned UserID, create a volunteer record via POST /api/volunteers.
 * 3. If skills are provided (comma-separated), add each via POST /api/volunteerskills.
 */
async function addNewVolunteer(event) {
  event.preventDefault();
  const form = event.target;
  const skillsInput = form.skills.value;
  const skillsArray = skillsInput ? skillsInput.split(',').map(s => s.trim()).filter(s => s) : [];
  const availability = form.availability.value;

  // Create user record (assuming UserType 'Volunteer')
  const newUser = {
    Name: form.name.value,
    Email: form.email.value,
    Phone: form.phone.value,
    UserType: 'Volunteer'
  };

  try {
    const userRes = await fetch('http://localhost:3000/api/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newUser)
    });
    if (!userRes.ok) {
      throw new Error('Failed to add user.');
    }
    const userData = await userRes.json();

    // Create volunteer record using returned UserID
    const newVolunteerData = {
      UserID: userData.UserID,
      AvailabilityStatus: availability
    };
    const volRes = await fetch('http://localhost:3000/api/volunteers', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newVolunteerData)
    });
    if (!volRes.ok) {
      throw new Error('Failed to add volunteer.');
    }
    const volData = await volRes.json();

    // Add skills if provided
    for (const skill of skillsArray) {
      await fetch('http://localhost:3000/api/volunteerskills', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ VolunteerID: volData.VolunteerID, Skill: skill })
      });
    }
    document.getElementById('add-volunteer-modal').classList.add('hidden');
    form.reset();
    loadVolunteers();
  } catch (e) {
    console.error(e);
  }
}

/**
 * Populate the edit form with volunteer data.
 */
function editVolunteer(id) {
  const volunteer = volunteers.find(v => v.VolunteerID === id);
  if (volunteer) {
    document.getElementById('edit-volunteer-id').value = volunteer.VolunteerID;
    document.getElementById('edit-volunteer-name').value = volunteer.Name;
    document.getElementById('edit-volunteer-email').value = volunteer.Email;
    document.getElementById('edit-volunteer-phone').value = volunteer.Phone;
    document.getElementById('edit-volunteer-availability').value = volunteer.AvailabilityStatus;
    document.getElementById('edit-volunteer-skills').value = volunteer.Skills.join(', ');
    document.getElementById('edit-volunteer-modal').classList.remove('hidden');
  }
}

/**
 * Update an existing volunteer.
 * 1. Update the user record (via PUT /api/users/:id) for Name, Email, Phone.
 * 2. Update the volunteer record (via PUT /api/volunteers/:volunteerID) for AvailabilityStatus.
 * 3. Update skills: First delete all current skills, then add the new list.
 */
async function updateVolunteer(event) {
  event.preventDefault();
  const volunteerID = document.getElementById('edit-volunteer-id').value;
  const volunteer = volunteers.find(v => v.VolunteerID == volunteerID);
  if (!volunteer) {
    console.error('Volunteer not found');
    return;
  }
  const userID = volunteer.UserID;
  const updatedAvailability = document.getElementById('edit-volunteer-availability').value;

  const updatedUser = {
    Name: document.getElementById('edit-volunteer-name').value,
    Email: document.getElementById('edit-volunteer-email').value,
    Phone: document.getElementById('edit-volunteer-phone').value,
    UserType: 'Volunteer'
  };

  try {
    // Update user info
    const userRes = await fetch(`http://localhost:3000/api/users/${userID}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updatedUser)
    });
    if (!userRes.ok) {
      throw new Error('Failed to update user info.');
    }

    // Update volunteer availability
    const updatedVolunteerData = {
      UserID: userID,
      AvailabilityStatus: updatedAvailability
    };
    const volRes = await fetch(`http://localhost:3000/api/volunteers/${volunteerID}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updatedVolunteerData)
    });
    if (!volRes.ok) {
      throw new Error('Failed to update volunteer info.');
    }

    // Update skills:
    // First, delete all current skills for this volunteer
    for (const skill of volunteer.Skills) {
      await fetch(`http://localhost:3000/api/volunteerskills?volunteerId=${volunteerID}&skill=${encodeURIComponent(skill)}`, {
        method: 'DELETE'
      });
    }
    // Then, add new skills from the edit form
    const newSkillsInput = document.getElementById('edit-volunteer-skills').value;
    const newSkillsArray = newSkillsInput ? newSkillsInput.split(',').map(s => s.trim()).filter(s => s) : [];
    for (const skill of newSkillsArray) {
      await fetch('http://localhost:3000/api/volunteerskills', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ VolunteerID: volunteerID, Skill: skill })
      });
    }
    document.getElementById('edit-volunteer-modal').classList.add('hidden');
    loadVolunteers();
  } catch (e) {
    console.error(e);
  }
}

/**
 * Delete a volunteer by calling DELETE /api/volunteers/:id.
 * (You may also choose to delete the user record if desired.)
 */
async function deleteVolunteer(id) {
  if (confirm('Are you sure you want to delete this volunteer?')) {
    try {
      const res = await fetch(`http://localhost:3000/api/volunteers/${id}`, {
        method: 'DELETE'
      });
      if (!res.ok) {
        throw new Error('Failed to delete volunteer.');
      }
      loadVolunteers();
    } catch (e) {
      console.error(e);
    }
  }
}

/**
 * Re-render the list when filter inputs change.
 */
function applyFilters() {
  renderVolunteersList();
}

// Set up event listeners on DOMContentLoaded
document.addEventListener('DOMContentLoaded', () => {
  loadVolunteers();
  document.getElementById('add-volunteer-form').addEventListener('submit', addNewVolunteer);
  document.getElementById('edit-volunteer-form').addEventListener('submit', updateVolunteer);
  document.getElementById('filter-availability').addEventListener('change', applyFilters);
  document.getElementById('filter-skill').addEventListener('input', applyFilters);
});
