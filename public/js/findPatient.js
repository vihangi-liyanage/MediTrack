$(document).ready(function() {
    // Navbar toggle button
    $('.navbar-toggler').click(function() {
        $('#navbarNav').collapse('toggle');
    });

    const $findPatientForm = $('#findPatientForm');
    const $searchPatientsBtn = $('#searchPatientsBtn');
    const $searchResponseMessage = $('#searchResponseMessage');
    const $patientsSearchResultsTableBody = $('#patientsSearchResultsTable tbody');

    // Input groups and fields
    const $inputGroups = {
        PID: $('#inputGroupPID'),
        FirstName: $('#inputGroupFirstName'),
        LastName: $('#inputGroupLastName'),
        Email: $('#inputGroupEmail'),
        NearCity: $('#inputGroupNearCity'),
        Doctor: $('#inputGroupDoctor'),
        Guardian: $('#inputGroupGuardian')
    };

    const $inputFields = {
        PID: $('#searchInputPID'),
        FirstName: $('#searchInputFirstName'),
        LastName: $('#searchInputLastName'),
        Email: $('#searchInputEmail'),
        NearCity: $('#searchInputNearCity'),
        Doctor: $('#searchInputDoctor'),
        Guardian: $('#searchInputGuardian')
    };

    // Function to clear messages and table content
    function clearResults() {
        $searchResponseMessage.removeClass('text-success text-danger text-info').text('');
        $patientsSearchResultsTableBody.html('<tr><td colspan="12" class="text-center">Select a search type and enter a value to find patients.</td></tr>');
    }

    // Function to show/hide input groups based on selected radio button
    $('input[name="searchType"]').change(function() {
        clearResults(); // Clear results when search type changes

        const selectedType = $(this).val();

        // Hide all input groups and remove required attribute
        for (const key in $inputGroups) {
            $inputGroups[key].hide();
            $inputFields[key].prop('required', false).val('').removeClass('is-invalid');
        }

        // Show the selected input group and add required attribute
        if ($inputGroups[selectedType]) {
            $inputGroups[selectedType].show();
            $inputFields[selectedType].prop('required', true);
        }
    });

    // Initial setup: trigger change for PID to show its input by default
    $('input[name="searchType"]:checked').trigger('change');

    // Handle search form submission
    $findPatientForm.submit(async function(event) {
        event.preventDefault();
        clearResults(); // Clear previous results before new search

        const selectedType = $('input[name="searchType"]:checked').val();
        const searchValue = $inputFields[selectedType].val().trim();

        // Basic validation for the active input field
        if (!searchValue) {
            $searchResponseMessage.text(`Please enter a value for ${selectedType.replace(/([A-Z])/g, ' $1').trim()}.`).addClass('text-danger');
            $inputFields[selectedType].addClass('is-invalid');
            return;
        } else {
            $inputFields[selectedType].removeClass('is-invalid');
        }

        const searchCriteria = {};
        // Construct search criteria based on the selected type
        searchCriteria[selectedType] = searchValue;

        $searchResponseMessage.text('Searching...').addClass('text-info');
        $searchPatientsBtn.prop('disabled', true).html('<span class="spinner-border spinner-border-sm"></span> Searching...');

        try {
            const queryString = $.param(searchCriteria); 
            const patients = await $.ajax({
                url: `http://localhost:3000/api/patients/search?${queryString}`,
                type: 'GET',
                dataType: 'json'
            });

            if (patients.length === 0) {
                $patientsSearchResultsTableBody.html('<tr><td colspan="12" class="text-center text-warning">No patient found matching your criteria.</td></tr>');
                $searchResponseMessage.text('No patient found.').addClass('text-info');
            } else {
                let rowsHtml = '';
                patients.forEach(p => {
                    const lastVisitFormatted = p.LastVisitDate
                        ? new Date(p.LastVisitDate).toLocaleDateString()
                        : 'N/A';

                    const medicalConditions = Array.isArray(p.MedicalConditions) && p.MedicalConditions.length > 0 ? p.MedicalConditions.join(', ') : '-';
                    const medications = Array.isArray(p.Medications) && p.Medications.length > 0 ? p.Medications.join(', ') : '-';
                    const allergies = Array.isArray(p.Allergies) && p.Allergies.length > 0 ? p.Allergies.join(', ') : '-';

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
                $patientsSearchResultsTableBody.html(rowsHtml);
                $searchResponseMessage.text(`Found ${patients.length} patient(s).`).addClass('text-success');
            }

        } catch (xhr) {
            let errorMessage = 'An unexpected error occurred during search.';
            if (xhr.responseJSON && xhr.responseJSON.error) {
                errorMessage = xhr.responseJSON.error;
            } else if (xhr.status) {
                errorMessage = `Server error (Status: ${xhr.status}) during search. Please check server console.`;
            }
            console.error('Error searching patients:', xhr);
            $searchResponseMessage.text(errorMessage).addClass('text-danger');
            $patientsSearchResultsTableBody.html(`<tr><td colspan="12" class="text-center text-danger">Error: ${errorMessage}</td></tr>`);
        } finally {
            $searchPatientsBtn.prop('disabled', false).text('Find Patient');
        }
    });

    // Handle form validation on input for Bootstrap
    $findPatientForm.on('input', 'input[type="text"], input[type="email"]', function() {
        if ($(this).val().trim()) {
            $(this).removeClass('is-invalid');
        }
    });
});