// index.js
require('dotenv').config();
const express = require('express');
const mysql = require('mysql2/promise');
const app = express();
const port = process.env.PORT || 3000;

app.use(express.json());

// Create MySQL connection pool
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || 'summ2005',
  database: process.env.DB_NAME || 'disastermanagement',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});
const cors = require('cors');
app.use(cors());

/**********************
 * USER ENDPOINTS
 **********************/
app.get('/api/users', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM `User`');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
app.get('/api/users/:id', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM `User` WHERE UserID = ?', [req.params.id]);
    if (!rows.length) return res.status(404).json({ error: 'User not found' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
app.post('/api/users', async (req, res) => {
  try {
    const { Name, Email, Phone, UserType } = req.body;
    const [result] = await pool.query(
      'INSERT INTO `User` (Name, Email, Phone, UserType) VALUES (?, ?, ?, ?)',
      [Name, Email, Phone, UserType]
    );
    res.status(201).json({ UserID: result.insertId, Name, Email, Phone, UserType });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
app.put('/api/users/:id', async (req, res) => {
  try {
    const { Name, Email, Phone, UserType } = req.body;
    await pool.query(
      'UPDATE `User` SET Name = ?, Email = ?, Phone = ?, UserType = ? WHERE UserID = ?',
      [Name, Email, Phone, UserType, req.params.id]
    );
    res.json({ UserID: req.params.id, Name, Email, Phone, UserType });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
app.delete('/api/users/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM `User` WHERE UserID = ?', [req.params.id]);
    res.json({ message: 'User deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**********************
 * DISASTER ENDPOINTS
 **********************/
app.get('/api/disasters', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM Disaster');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
app.get('/api/disasters/:id', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM Disaster WHERE DisasterID = ?', [req.params.id]);
    if (!rows.length) return res.status(404).json({ error: 'Disaster not found' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
app.post('/api/disasters', async (req, res) => {
  try {
    const { Type, Location, Severity, DateTime, Status } = req.body;
    const [result] = await pool.query(
      'INSERT INTO Disaster (Type, Location, Severity, DateTime, Status) VALUES (?, ?, ?, ?, ?)',
      [Type, Location, Severity, DateTime, Status]
    );
    res.status(201).json({ DisasterID: result.insertId, Type, Location, Severity, DateTime, Status });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
app.put('/api/disasters/:id', async (req, res) => {
  try {
    const { Type, Location, Severity, DateTime, Status } = req.body;
    await pool.query(
      'UPDATE Disaster SET Type = ?, Location = ?, Severity = ?, DateTime = ?, Status = ? WHERE DisasterID = ?',
      [Type, Location, Severity, DateTime, Status, req.params.id]
    );
    res.json({ DisasterID: req.params.id, Type, Location, Severity, DateTime, Status });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
app.delete('/api/disasters/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM Disaster WHERE DisasterID = ?', [req.params.id]);
    res.json({ message: 'Disaster deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/***************************************
 * EMERGENCY RESPONSE TEAM ENDPOINTS
 ***************************************/
app.get('/api/emergencyteams', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM EmergencyResponseTeam');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
app.get('/api/emergencyteams/:id', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM EmergencyResponseTeam WHERE TeamID = ?', [req.params.id]);
    if (!rows.length) return res.status(404).json({ error: 'Team not found' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
app.post('/api/emergencyteams', async (req, res) => {
  try {
    const { TeamName, ContactNumber, AvailabilityStatus } = req.body;
    const [result] = await pool.query(
      'INSERT INTO EmergencyResponseTeam (TeamName, ContactNumber, AvailabilityStatus) VALUES (?, ?, ?)',
      [TeamName, ContactNumber, AvailabilityStatus]
    );
    res.status(201).json({ TeamID: result.insertId, TeamName, ContactNumber, AvailabilityStatus });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
app.put('/api/emergencyteams/:id', async (req, res) => {
  try {
    const { TeamName, ContactNumber, AvailabilityStatus } = req.body;
    await pool.query(
      'UPDATE EmergencyResponseTeam SET TeamName = ?, ContactNumber = ?, AvailabilityStatus = ? WHERE TeamID = ?',
      [TeamName, ContactNumber, AvailabilityStatus, req.params.id]
    );
    res.json({ TeamID: req.params.id, TeamName, ContactNumber, AvailabilityStatus });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
app.delete('/api/emergencyteams/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM EmergencyResponseTeam WHERE TeamID = ?', [req.params.id]);
    res.json({ message: 'Emergency response team deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/***************************************
 * TEAM SPECIALIZATION ENDPOINTS
 ***************************************/
app.get('/api/teamspecializations', async (req, res) => {
  try {
    // Optionally filter by teamId using query param ?teamId=
    let query = 'SELECT * FROM TeamSpecialization';
    const params = [];
    if (req.query.teamId) {
      query += ' WHERE TeamID = ?';
      params.push(req.query.teamId);
    }
    const [rows] = await pool.query(query, params);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
app.post('/api/teamspecializations', async (req, res) => {
  try {
    const { TeamID, Specialization } = req.body;
    await pool.query(
      'INSERT INTO TeamSpecialization (TeamID, Specialization) VALUES (?, ?)',
      [TeamID, Specialization]
    );
    res.status(201).json({ TeamID, Specialization });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
app.delete('/api/teamspecializations', async (req, res) => {
  try {
    // Expects query parameters: teamId and specialization
    const { teamId, specialization } = req.query;
    if (!teamId || !specialization)
      return res.status(400).json({ error: 'Missing teamId or specialization' });
    await pool.query(
      'DELETE FROM TeamSpecialization WHERE TeamID = ? AND Specialization = ?',
      [teamId, specialization]
    );
    res.json({ message: 'Team specialization deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**********************
 * RESOURCE ENDPOINTS
 **********************/
app.get('/api/resources', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM Resource');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
app.get('/api/resources/:id', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM Resource WHERE ResourceID = ?', [req.params.id]);
    if (!rows.length) return res.status(404).json({ error: 'Resource not found' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
app.post('/api/resources', async (req, res) => {
  try {
    const { ResourceType, Quantity, Location, Status } = req.body;
    const [result] = await pool.query(
      'INSERT INTO Resource (ResourceType, Quantity, Location, Status) VALUES (?, ?, ?, ?)',
      [ResourceType, Quantity, Location, Status]
    );
    res.status(201).json({ ResourceID: result.insertId, ResourceType, Quantity, Location, Status });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
app.put('/api/resources/:id', async (req, res) => {
  try {
    const { ResourceType, Quantity, Location, Status } = req.body;
    await pool.query(
      'UPDATE Resource SET ResourceType = ?, Quantity = ?, Location = ?, Status = ? WHERE ResourceID = ?',
      [ResourceType, Quantity, Location, Status, req.params.id]
    );
    res.json({ ResourceID: req.params.id, ResourceType, Quantity, Location, Status });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
app.delete('/api/resources/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM Resource WHERE ResourceID = ?', [req.params.id]);
    res.json({ message: 'Resource deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**********************
 * SHELTER ENDPOINTS
 **********************/
app.get('/api/shelters', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM Shelter');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
app.get('/api/shelters/:id', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM Shelter WHERE ShelterID = ?', [req.params.id]);
    if (!rows.length) return res.status(404).json({ error: 'Shelter not found' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
app.post('/api/shelters', async (req, res) => {
  try {
    const { Name, LocationStreet, LocationCity, Capacity, AvailabilityStatus } = req.body;
    const [result] = await pool.query(
      'INSERT INTO Shelter (Name, LocationStreet, LocationCity, Capacity, AvailabilityStatus) VALUES (?, ?, ?, ?, ?)',
      [Name, LocationStreet, LocationCity, Capacity, AvailabilityStatus]
    );
    res.status(201).json({ ShelterID: result.insertId, Name, LocationStreet, LocationCity, Capacity, AvailabilityStatus });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
app.put('/api/shelters/:id', async (req, res) => {
  try {
    const { Name, LocationStreet, LocationCity, Capacity, AvailabilityStatus } = req.body;
    await pool.query(
      'UPDATE Shelter SET Name = ?, LocationStreet = ?, LocationCity = ?, Capacity = ?, AvailabilityStatus = ? WHERE ShelterID = ?',
      [Name, LocationStreet, LocationCity, Capacity, AvailabilityStatus, req.params.id]
    );
    res.json({ ShelterID: req.params.id, Name, LocationStreet, LocationCity, Capacity, AvailabilityStatus });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
app.delete('/api/shelters/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM Shelter WHERE ShelterID = ?', [req.params.id]);
    res.json({ message: 'Shelter deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/*****************************
 * INCIDENT REPORT ENDPOINTS
 *****************************/
app.get('/api/incidentreports', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM IncidentReport');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
app.get('/api/incidentreports/:id', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM IncidentReport WHERE ReportID = ?', [req.params.id]);
    if (!rows.length) return res.status(404).json({ error: 'Incident report not found' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
app.post('/api/incidentreports', async (req, res) => {
  try {
    const { UserID, DisasterID, Description, DateTime, Status } = req.body;
    const [result] = await pool.query(
      'INSERT INTO IncidentReport (UserID, DisasterID, Description, DateTime, Status) VALUES (?, ?, ?, ?, ?)',
      [UserID, DisasterID, Description, DateTime, Status]
    );
    res.status(201).json({ ReportID: result.insertId, UserID, DisasterID, Description, DateTime, Status });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
app.put('/api/incidentreports/:id', async (req, res) => {
  try {
    const { UserID, DisasterID, Description, DateTime, Status } = req.body;
    await pool.query(
      'UPDATE IncidentReport SET UserID = ?, DisasterID = ?, Description = ?, DateTime = ?, Status = ? WHERE ReportID = ?',
      [UserID, DisasterID, Description, DateTime, Status, req.params.id]
    );
    res.json({ ReportID: req.params.id, UserID, DisasterID, Description, DateTime, Status });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
app.delete('/api/incidentreports/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM IncidentReport WHERE ReportID = ?', [req.params.id]);
    res.json({ message: 'Incident report deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**********************
 * VOLUNTEER ENDPOINTS
 **********************/
app.get('/api/volunteers', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM Volunteer');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
app.get('/api/volunteers/:id', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM Volunteer WHERE VolunteerID = ?', [req.params.id]);
    if (!rows.length) return res.status(404).json({ error: 'Volunteer not found' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
app.post('/api/volunteers', async (req, res) => {
  try {
    const { UserID, AvailabilityStatus } = req.body;
    const [result] = await pool.query(
      'INSERT INTO Volunteer (UserID, AvailabilityStatus) VALUES (?, ?)',
      [UserID, AvailabilityStatus]
    );
    res.status(201).json({ VolunteerID: result.insertId, UserID, AvailabilityStatus });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
app.put('/api/volunteers/:id', async (req, res) => {
  try {
    const { UserID, AvailabilityStatus } = req.body;
    await pool.query(
      'UPDATE Volunteer SET UserID = ?, AvailabilityStatus = ? WHERE VolunteerID = ?',
      [UserID, AvailabilityStatus, req.params.id]
    );
    res.json({ VolunteerID: req.params.id, UserID, AvailabilityStatus });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
app.delete('/api/volunteers/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM Volunteer WHERE VolunteerID = ?', [req.params.id]);
    res.json({ message: 'Volunteer deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/******************************
 * VOLUNTEER SKILLS ENDPOINTS
 ******************************/
app.get('/api/volunteerskills', async (req, res) => {
  try {
    // Optionally filter by volunteerId: /api/volunteerskills?volunteerId=1
    let query = 'SELECT * FROM VolunteerSkills';
    const params = [];
    if (req.query.volunteerId) {
      query += ' WHERE VolunteerID = ?';
      params.push(req.query.volunteerId);
    }
    const [rows] = await pool.query(query, params);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
app.post('/api/volunteerskills', async (req, res) => {
  try {
    const { VolunteerID, Skill } = req.body;
    await pool.query(
      'INSERT INTO VolunteerSkills (VolunteerID, Skill) VALUES (?, ?)',
      [VolunteerID, Skill]
    );
    res.status(201).json({ VolunteerID, Skill });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
app.delete('/api/volunteerskills', async (req, res) => {
  try {
    // Expects query parameters: volunteerId and skill
    const { volunteerId, skill } = req.query;
    if (!volunteerId || !skill) return res.status(400).json({ error: 'Missing volunteerId or skill' });
    await pool.query(
      'DELETE FROM VolunteerSkills WHERE VolunteerID = ? AND Skill = ?',
      [volunteerId, skill]
    );
    res.json({ message: 'Volunteer skill deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**********************
 * DONATION ENDPOINTS
 **********************/
app.get('/api/donations', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM Donation');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
app.get('/api/donations/:id', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM Donation WHERE DonationID = ?', [req.params.id]);
    if (!rows.length) return res.status(404).json({ error: 'Donation not found' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
app.post('/api/donations', async (req, res) => {
  try {
    const { DonorName, ResourceID, Quantity, DateTime } = req.body;
    const [result] = await pool.query(
      'INSERT INTO Donation (DonorName, ResourceID, Quantity, DateTime) VALUES (?, ?, ?, ?)',
      [DonorName, ResourceID, Quantity, DateTime]
    );
    res.status(201).json({ DonationID: result.insertId, DonorName, ResourceID, Quantity, DateTime });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
app.put('/api/donations/:id', async (req, res) => {
  try {
    const { DonorName, ResourceID, Quantity, DateTime } = req.body;
    await pool.query(
      'UPDATE Donation SET DonorName = ?, ResourceID = ?, Quantity = ?, DateTime = ? WHERE DonationID = ?',
      [DonorName, ResourceID, Quantity, DateTime, req.params.id]
    );
    res.json({ DonationID: req.params.id, DonorName, ResourceID, Quantity, DateTime });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
app.delete('/api/donations/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM Donation WHERE DonationID = ?', [req.params.id]);
    res.json({ message: 'Donation deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**********************
 * ALERT ENDPOINTS
 **********************/
app.get('/api/alerts', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM Alert');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
app.get('/api/alerts/:id', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM Alert WHERE AlertID = ?', [req.params.id]);
    if (!rows.length) return res.status(404).json({ error: 'Alert not found' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
app.post('/api/alerts', async (req, res) => {
  try {
    const { DisasterID, Message, DateTime, Status } = req.body;
    const [result] = await pool.query(
      'INSERT INTO Alert (DisasterID, Message, DateTime, Status) VALUES (?, ?, ?, ?)',
      [DisasterID, Message, DateTime, Status]
    );
    res.status(201).json({ AlertID: result.insertId, DisasterID, Message, DateTime, Status });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
app.put('/api/alerts/:id', async (req, res) => {
  try {
    const { DisasterID, Message, DateTime, Status } = req.body;
    await pool.query(
      'UPDATE Alert SET DisasterID = ?, Message = ?, DateTime = ?, Status = ? WHERE AlertID = ?',
      [DisasterID, Message, DateTime, Status, req.params.id]
    );
    res.json({ AlertID: req.params.id, DisasterID, Message, DateTime, Status });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
app.delete('/api/alerts/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM Alert WHERE AlertID = ?', [req.params.id]);
    res.json({ message: 'Alert deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**********************
 * EVACUEE ENDPOINTS
 **********************/
app.get('/api/evacuees', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM Evacuee');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
// Here we assume that EvacueeID is unique, even though the primary key is composite (EvacueeID, ShelterID)
app.get('/api/evacuees/:id', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM Evacuee WHERE EvacueeID = ?', [req.params.id]);
    if (!rows.length) return res.status(404).json({ error: 'Evacuee not found' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
app.post('/api/evacuees', async (req, res) => {
  try {
    const { ShelterID, Name, Age, HealthCondition } = req.body;
    const [result] = await pool.query(
      'INSERT INTO Evacuee (ShelterID, Name, Age, HealthCondition) VALUES (?, ?, ?, ?)',
      [ShelterID, Name, Age, HealthCondition]
    );
    res.status(201).json({ EvacueeID: result.insertId, ShelterID, Name, Age, HealthCondition });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
app.put('/api/evacuees/:id', async (req, res) => {
  try {
    const { ShelterID, Name, Age, HealthCondition } = req.body;
    await pool.query(
      'UPDATE Evacuee SET ShelterID = ?, Name = ?, Age = ?, HealthCondition = ? WHERE EvacueeID = ?',
      [ShelterID, Name, Age, HealthCondition, req.params.id]
    );
    res.json({ EvacueeID: req.params.id, ShelterID, Name, Age, HealthCondition });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
app.delete('/api/evacuees/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM Evacuee WHERE EvacueeID = ?', [req.params.id]);
    res.json({ message: 'Evacuee deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Start the server
app.listen(port, () => {
  console.log(`Backend server is running on port ${port}`);
});
