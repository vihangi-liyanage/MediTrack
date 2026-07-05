const mongoose = require('mongoose');

const patientSchema = new mongoose.Schema({
  PID: { type: String, required: true, unique: true },
  FirstName: { type: String, required: true },
  LastName: { type: String, required: true },
  Email: { type: String, required: true },
  NearCity: { type: String, required: true },
  Doctor: { type: String, required: true },
  Guardian: { type: String },
  MedicalConditions: { type: [String] },
  Medications: { type: [String] },
  Allergies: { type: [String] },
  Status: { type: String, default: "Alive" },
  LastVisitDate: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Patient', patientSchema);