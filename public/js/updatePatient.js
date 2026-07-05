$(document).ready(function() {
    // Navbar toggle button
    $('.navbar-toggler').click(function() {
        $('#navbarNav').collapse('toggle');
    });

    const $searchTypePID = $('#searchTypePID');
    const $searchTypeFirstName = $('#searchTypeFirstName');
    const $pidSearchGroup = $('#pidSearchGroup');
    const $firstNameSearchGroup = $('#firstNameSearchGroup');
    const $searchPIDInput = $('#searchPID');
    const $searchFirstNameInput = $('#searchFirstName');
    const $searchPatientForm = $('#searchPatientForm');
    const $searchResponseMessage = $('#searchResponseMessage');
    const $searchResults = $('#searchResults');
    const $patientList = $('#patientList');
    const $updateFormSection = $('#updateFormSection');
    const $currentPIDDisplay = $('#currentPIDDisplay');
    const $updatePatientForm = $('#updatePatientForm');
    const $updateResponseMessage = $('#updateResponseMessage');

    let currentPatientPID = null; 

    // Function to clear messages
    function clearMessages() {
        $searchResponseMessage.removeClass('text-success text-danger text-info').text('');
        $updateResponseMessage.removeClass('text-success text-danger').text('');
        $searchResults.hide(); 
        $patientList.empty(); 
    }

    // Toggle search input fields based on radio button selection
    $('input[name="searchType"]').change(function() {
        clearMessages();
        $searchPIDInput.val('').removeClass('is-invalid');
        $searchFirstNameInput.val('').removeClass('is-invalid');
        $updateFormSection.slideUp(); 

        if ($(this).val() === 'PID') {
            $pidSearchGroup.show();
            $firstNameSearchGroup.hide();
            $searchPIDInput.prop('required', true);
            $searchFirstNameInput.prop('required', false);
        } else {
            $pidSearchGroup.hide();
            $firstNameSearchGroup.show();
            $searchPIDInput.prop('required', false);
            $searchFirstNameInput.prop('required', true);
        }
    });

    // Handle search patient form submission
    $searchPatientForm.submit(async function(event) {
        event.preventDefault();
        clearMessages();

        const searchType = $('input[name="searchType"]:checked').val();
        let searchTerm = '';
        let url = '';

        if (searchType === 'PID') {
            searchTerm = $searchPIDInput.val().trim().toUpperCase();
            if (!searchTerm) {
                $searchPIDInput.addClass('is-invalid');
                $searchResponseMessage.text('Please enter a Patient ID to search.').addClass('text-danger');
                return;
            }
            url = `http://localhost:3000/api/patients/${searchTerm}`; // Direct PID lookup
        } else { 
            searchTerm = $searchFirstNameInput.val().trim();
            if (!searchTerm) {
                $searchFirstNameInput.addClass('is-invalid');
                $searchResponseMessage.text('Please enter a First Name to search.').addClass('text-danger');
                return;
            }
            url = `http://localhost:3000/api/patients/search?FirstName=${encodeURIComponent(searchTerm)}`; // Flexible search by First Name
        }

        $searchResponseMessage.text('Searching...').addClass('text-info');
        $('#searchBtn').prop('disabled', true).html('<span class="spinner-border spinner-border-sm"></span> Searching...');
        $updateFormSection.slideUp(); // Hide update form while searching

        try {
            let patients = [];
            if (searchType === 'PID') {
                const patient = await $.ajax({ url: url, type: 'GET', dataType: 'json' });
                if (patient) patients.push(patient); // Wrap single patient in an array for consistent handling
            } else { // FirstName search
                patients = await $.ajax({ url: url, type: 'GET', dataType: 'json' });
            }

            if (patients.length > 0) {
                $searchResponseMessage.text('Patient(s) found!').addClass('text-success');

                if (patients.length === 1) {
                    // Automatically load if only one patient found
                    loadPatientForUpdate(patients[0]);
                } else {
                    // Show list for selection if multiple patients found
                    $patientList.empty();
                    patients.forEach(patient => {
                        $patientList.append(`
                            <li class="list-group-item d-flex justify-content-between align-items-center">
                                ${patient.PID} - ${patient.FirstName} ${patient.LastName} (${patient.Email})
                                <button class="btn btn-sm btn-outline-primary select-patient-btn" data-pid="${patient.PID}">Select</button>
                            </li>
                        `);
                    });
                    $searchResults.slideDown();
                }
            } else {
                $searchResponseMessage.text(`No patient found with ${searchType === 'PID' ? 'Patient ID' : 'First Name'} "${searchTerm}".`).addClass('text-danger');
                $updateFormSection.slideUp();
                $searchResults.slideUp();
            }

        } catch (xhr) {
            const errorMsg = xhr.responseJSON?.error || `Error searching for patient with ${searchType === 'PID' ? 'Patient ID' : 'First Name'} "${searchTerm}".`;
            $searchResponseMessage.text(errorMsg).addClass('text-danger');
            $updateFormSection.slideUp(); // Hide update form on error
            $searchResults.slideUp();
        } finally {
            $('#searchBtn').prop('disabled', false).text('Search Patient');
        }
    });

    // Handle selection of patient from search results list
    $(document).on('click', '.select-patient-btn', async function() {
        const selectedPID = $(this).data('pid');
        clearMessages();
        $searchResponseMessage.text('Loading patient...').addClass('text-info');
        try {
            const patient = await $.ajax({
                url: `http://localhost:3000/api/patients/${selectedPID}`,
                type: 'GET',
                dataType: 'json'
            });
            if (patient) {
                loadPatientForUpdate(patient);
                $searchResponseMessage.text('Patient loaded for update.').addClass('text-success');
            } else {
                $searchResponseMessage.text('Failed to load selected patient.').addClass('text-danger');
            }
        } catch (xhr) {
            const errorMsg = xhr.responseJSON?.error || 'Error loading selected patient.';
            $searchResponseMessage.text(errorMsg).addClass('text-danger');
        }
    });

    // Function to populate the update form
    function loadPatientForUpdate(patient) {
        currentPatientPID = patient.PID; // Store PID
        $currentPIDDisplay.text(patient.PID);
        $('#PID').val(patient.PID); // Read-only PID field

        // Populate other fields
        $('#FirstName').val(patient.FirstName || '');
        $('#LastName').val(patient.LastName || '');
        $('#Email').val(patient.Email || '');
        $('#NearCity').val(patient.NearCity || '');
        $('#Doctor').val(patient.Doctor || '');
        $('#Guardian').val(patient.Guardian || '');
        $('#MedicalConditions').val(Array.isArray(patient.MedicalConditions) ? patient.MedicalConditions.join('\n') : patient.MedicalConditions || '');
        $('#Medications').val(Array.isArray(patient.Medications) ? patient.Medications.join('\n') : patient.Medications || '');
        $('#Allergies').val(Array.isArray(patient.Allergies) ? patient.Allergies.join('\n') : patient.Allergies || '');
        $('#Status').val(patient.Status || '');
        $('#LastVisitDate').val(patient.LastVisitDate ? new Date(patient.LastVisitDate).toISOString().split('T')[0] : '');

        $updateFormSection.slideDown(); // Show the update form
        $searchResults.slideUp(); // Hide selection list
    }


    // Handle update patient form submission
    $updatePatientForm.submit(async function(event) {
        event.preventDefault();
        clearMessages();

        // Basic form validation for required fields
        let isValid = true;
        $(this).find('[required]').each(function() {
            if (!$(this).val().trim()) {
                $(this).addClass('is-invalid');
                isValid = false;
            } else {
                $(this).removeClass('is-invalid');
            }
        });

        if (!isValid) {
            $updateResponseMessage.text('Please fill all required fields.').addClass('text-danger');
            return;
        }

        if (!currentPatientPID) {
            $updateResponseMessage.text('No patient selected for update. Please search and select a patient first.').addClass('text-danger');
            return;
        }

        const $submitBtn = $(this).find('button[type="submit"]');
        $submitBtn.prop('disabled', true).html('<span class="spinner-border spinner-border-sm"></span> Updating...');

        const updatedData = {
            FirstName: $('#FirstName').val().trim(),
            LastName: $('#LastName').val().trim(),
            Email: $('#Email').val().trim(),
            NearCity: $('#NearCity').val().trim(),
            Doctor: $('#Doctor').val().trim(),
            Guardian: $('#Guardian').val().trim(),
            MedicalConditions: $('#MedicalConditions').val().split('\n').map(item => item.trim()).filter(Boolean),
            Medications: $('#Medications').val().split('\n').map(item => item.trim()).filter(Boolean),
            Allergies: $('#Allergies').val().split('\n').map(item => item.trim()).filter(Boolean),
            Status: $('#Status').val(),
            LastVisitDate: $('#LastVisitDate').val()
        };

        try {
            const response = await $.ajax({
                url: `http://localhost:3000/api/patients/${currentPatientPID}`, // Use the stored PID
                type: 'PUT', // Use PUT for updates
                contentType: 'application/json',
                data: JSON.stringify(updatedData)
            });

            $updateResponseMessage.html(`
                <div class="alert alert-success">
                    Patient ${response.PID} updated successfully!
                    <button id="viewUpdatedPatientBtn" class="btn btn-sm btn-info ms-2" data-pid="${response.PID}">View Updated Patient</button>
                </div>
            `);
            
            // Clear and reset forms after successful update
            $updateFormSection.slideUp(); 
            $searchPatientForm[0].reset(); 
            $searchPatientForm.removeClass('was-validated');
            $searchPIDInput.removeClass('is-invalid');
            $searchFirstNameInput.removeClass('is-invalid');
            $searchTypePID.prop('checked', true).trigger('change'); 

            $searchResponseMessage.text('Patient updated. Search for another patient or view all.').addClass('text-success');

        } catch (xhr) {
            const errorMsg = xhr.responseJSON?.error || 'Error updating patient.';
            $updateResponseMessage.text(errorMsg).addClass('text-danger');
        } finally {
            $submitBtn.prop('disabled', false).text('Update Patient');
        }
    });

    // Handle click on "View Updated Patient" button
    $(document).on('click', '#viewUpdatedPatientBtn', function() {
        window.location.href = `viewPatients.html`; 
    });

    // Initialize search type to PID on page load
    $searchTypePID.trigger('change');
});