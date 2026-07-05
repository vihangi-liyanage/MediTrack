$(document).ready(function() {
    // Navbar toggle button (re-use from addPatient.js)
    $('#navbar-toggler').click(function() {
        $('#navbarNav').collapse('toggle');
    });

    // Handle Delete Patient Form Submission
    $('#deletePatientForm').submit(function(event) {
        event.preventDefault(); // Prevent default form submission

        const $submitBtn = $(this).find('button[type="submit"]');
        const $responseMsg = $('#responseMessage');
        const pid = $('#PID').val().trim().toUpperCase();

        // Clear previous messages
        $responseMsg.removeClass('text-success text-danger').text('');

        // Basic validation
        if (!pid) {
            $('#PID').addClass('is-invalid');
            $responseMsg.text('Please enter a Patient ID to delete.').addClass('text-danger');
            return;
        } else {
            $('#PID').removeClass('is-invalid');
        }

        // Disable button and show spinner
        $submitBtn.prop('disabled', true).html('<span class="spinner-border spinner-border-sm"></span> Deleting...');

        // AJAX DELETE request to your backend
        $.ajax({
            url: `http://localhost:3000/api/patients/${pid}`,
            type: 'DELETE',
            success: function(response) {
                $responseMsg.text(`Patient ${pid} deleted successfully!`).addClass('text-success');
                $('#deletePatientForm')[0].reset(); // Clear the form
                $('#deletePatientForm').removeClass('was-validated'); // Remove validation styles
            },
            error: function(xhr) {
                let errorMessage = 'Error deleting patient.';
                if (xhr.responseJSON && xhr.responseJSON.error) {
                    errorMessage = xhr.responseJSON.error; // Get error message from backend
                } else if (xhr.status === 404) {
                    errorMessage = `Patient with PID: ${pid} not found.`;
                } else if (xhr.status === 500) {
                    errorMessage = `Server error trying to delete patient ${pid}.`;
                }
                $responseMsg.text(errorMessage).addClass('text-danger');
                console.error('Error deleting patient:', xhr);
            },
            complete: function() {
                // Re-enable button and restore text
                $submitBtn.prop('disabled', false).text('Delete Patient');
            }
        });
    });
});