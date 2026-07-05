$(document).ready(function() {
  // 1) Navbar toggle button
  $('#navbar-toggler').click(function() {
    $('#navbarNav').collapse('toggle');
  });

  // 2) Input field highlighting
  $('input, textarea, select').on('focus', function() {
    $(this).css({'border-color': '#28a745', 'box-shadow': '0 0 8px #28a745'});
  }).on('blur', function() {
    $(this).css({'border-color': '', 'box-shadow': ''});
  });

  // 3) Smooth scroll
  $('a[href^="#"]').on('click', function(event) {
    var target = this.hash;
    if (target) {
      event.preventDefault();
      $('html, body').animate({
        scrollTop: $(target).offset().top - 70
      }, 600);
    }
  });

  // 4) Show/hide extra info
  $('#toggleInfoBtn').click(function() {
    $('#extraInfo').slideToggle();
    let btnText = $(this).text() === 'Show Extra Info' ? 'Hide Extra Info' : 'Show Extra Info';
    $(this).text(btnText);
  });

  // 5) REAL AJAX form submission
  $('#patientForm').submit(function(event) {
    event.preventDefault();
    const $submitBtn = $(this).find('button[type="submit"]');
    const $responseMsg = $('#responseMessage');

    // Clear previous messages
    $responseMsg.removeClass('text-success text-danger').text('');

    // Validate required fields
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
      $responseMsg.text('Please fill all required fields').addClass('text-danger');
      return;
    }

    // Prepare data
    const formData = {
      PID: $('#PID').val().trim().toUpperCase(),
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

    // Disable button and show spinner
    $submitBtn.prop('disabled', true).html('<span class="spinner-border spinner-border-sm"></span> Saving...');

    // ACTUAL AJAX call to your backend
    $.ajax({
      url: 'http://localhost:3000/api/patients', // Your backend endpoint
      type: 'POST',
      contentType: 'application/json',
      data: JSON.stringify(formData),
      success: function(response) {
        // Show success message with view button
        $responseMsg.html(`
          <div class="alert alert-success">
            Patient ${response.PID} added successfully!
            <button id="viewPatientBtn" class="btn btn-sm btn-info ms-2">View Patient</button>
          </div>
        `);
        
        // Store PID for view button
        $('#viewPatientBtn').data('pid', response.PID);
        
        // Reset form
        $('#patientForm')[0].reset();
        $('#patientForm').removeClass('was-validated');
      },
      error: function(xhr) {
        const errorMsg = xhr.responseJSON?.error || 'Error adding patient';
        $responseMsg.text(errorMsg).addClass('text-danger');
      },
      complete: function() {
        $submitBtn.prop('disabled', false).text('Add Patient');
      }
    });
  });

  // View patient button handler
  $(document).on('click', '#viewPatientBtn', function() {
    const pid = $(this).data('pid');
    if (pid) {
    window.location.href = `viewPatients.html`;

    }
  });
});