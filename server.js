const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const patientRoutes = require('./routes/patientRoutes');

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// 🔗 MongoDB connection
mongoose.connect('mongodb+srv://patientAdmin:Group%4028@cluster0.mauqyvh.mongodb.net/patientsDB?retryWrites=true&w=majority', {
  useNewUrlParser: true,
  useUnifiedTopology: true
})
.then(() => console.log('✅ MongoDB Atlas connected!'))
.catch(err => console.error('❌ Connection error:', err));


// 🛣️ Use routes
app.use('/api', patientRoutes);

const PORT = 3000;
app.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));
