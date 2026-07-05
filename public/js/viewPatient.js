$(document).ready(async function () {
    // Navbar toggle button
    $('.navbar-toggler').click(function() {
        $('#navbarNav').collapse('toggle');
    });

    const $patientsTableBody = $('#patientsTable tbody');

    // Function to fetch and display all patients
    async function fetchAllPatients() {
        $patientsTableBody.html('<tr><td colspan="12" class="text-center text-info">Fetching all patient data...</td></tr>'); // Loading message

        try {
            const patients = await $.ajax({
                url: `http://localhost:3000/api/patients`,
                type: 'GET',
                dataType: 'json'
            });

            if (patients.length === 0) {
                $patientsTableBody.html('<tr><td colspan="12" class="text-center text-warning">No patients found in the database. Please add some!</td></tr>');
                return;
            }

            patients.sort((a, b) => {
                const getNumericPID = (pidString) => {
                    if (!pidString) return 0; // Handle cases of missing PID
                    const numericPart = parseInt(pidString.replace(/[^\d]/g, ''), 10);
                    return isNaN(numericPart) ? 0 : numericPart;
                };

                const pidA = getNumericPID(a.PID);
                const pidB = getNumericPID(b.PID);
                
                // Sort in descending order of PID numbers (newest ID first)
                return pidB - pidA;
            });

            let rowsHtml = '';
            patients.forEach(p => {
                // Format the LastVisitDate for display
                const lastVisitFormatted = p.LastVisitDate
                    ? new Date(p.LastVisitDate).toLocaleDateString() // e.g., "M/D/YYYY" or "DD/MM/YYYY" based on locale
                    : 'N/A';

                // Join array fields with a comma and space, or display '-' if empty/not an array
                const medicalConditions = Array.isArray(p.MedicalConditions) && p.MedicalConditions.length > 0 ? p.MedicalConditions.join(', ') : '-';
                const medications = Array.isArray(p.Medications) && p.Medications.length > 0 ? p.Medications.join(', ') : '-';
                const allergies = Array.isArray(p.Allergies) && p.Allergies.length > 0 ? p.Allergies.join(', ') : '-';

                // Build the table row HTML
                rowsHtml += `
                    <tr>
                        <td>${p.PID || '-'}</td>
                        <td>${p.FirstName || '-'}</td>
                        <td>${p.LastName || '-'}</td>
                        <td>${p.Email || '-'}</td>
                        <td>${p.NearCity || '-'}</td>
                        <td>${p.Doctor || '-'}</td>
                        <td>${p.Guardian || '-'}</td>
                        <td>${medicalConditions}</td>
                        <td>${medications}</td>
                        <td>${allergies}</td>
                        <td>${p.Status || '-'}</td>
                        <td>${lastVisitFormatted}</td>
                    </tr>
                `;
            });

            // Update the table body with the generated rows
            $patientsTableBody.html(rowsHtml);

        } catch (xhr) {
            // Error handling for AJAX request
            let errorMessage = 'An unexpected error occurred while fetching patients.';
            if (xhr.responseJSON && xhr.responseJSON.error) {
                errorMessage = xhr.responseJSON.error;
            } else if (xhr.status) {
                errorMessage = `Server error (Status: ${xhr.status}) while fetching patients. Please check your server console.`;
            }

            console.error('Error fetching all patients:', xhr); // Log the full XHR object for detailed debugging
            // Display error message in the table
            $patientsTableBody.html(
                `<tr><td colspan="12" class="text-center text-danger">${errorMessage}</td></tr>`
            );
        }
    }

    // Call the function to fetch and display all patients when the page loads
    fetchAllPatients();
});