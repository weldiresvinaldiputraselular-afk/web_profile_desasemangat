// =====================================================================
// public/js/admin.js
// Script untuk panel admin: toggle sidebar, preview upload, konfirmasi hapus
// =====================================================================

document.addEventListener('DOMContentLoaded', function () {

  // ---------------- TOGGLE SIDEBAR (MOBILE) ----------------
  var toggleBtn = document.getElementById('toggleSidebar');
  var sidebar = document.getElementById('adminSidebar');
  if (toggleBtn && sidebar) {
    toggleBtn.addEventListener('click', function () {
      sidebar.classList.toggle('show');
    });
  }

  // ---------------- AUTO CLOSE ALERT ----------------
  document.querySelectorAll('.alert').forEach(function (alertEl) {
    setTimeout(function () {
      var bsAlert = bootstrap.Alert.getOrCreateInstance(alertEl);
      if (bsAlert) bsAlert.close();
    }, 6000);
  });

  // ---------------- KONFIRMASI HAPUS DATA ----------------
  document.querySelectorAll('.form-delete-confirm').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      var msg = form.dataset.confirmMsg || 'Apakah Anda yakin ingin menghapus data ini? Tindakan ini tidak dapat dibatalkan.';
      if (!confirm(msg)) {
        e.preventDefault();
      }
    });
  });

  // ---------------- PREVIEW GAMBAR SEBELUM UPLOAD ----------------
  document.querySelectorAll('input[type="file"][data-preview]').forEach(function (input) {
    input.addEventListener('change', function () {
      var previewId = input.dataset.preview;
      var previewEl = document.getElementById(previewId);
      if (!previewEl || !input.files || !input.files[0]) return;
      var file = input.files[0];
      if (file.type === 'application/pdf') {
        previewEl.innerHTML = '<div class="text-muted small mt-2"><i class="bi bi-file-earmark-pdf text-danger"></i> ' + file.name + '</div>';
        return;
      }
      var reader = new FileReader();
      reader.onload = function (e) {
        previewEl.innerHTML = '<img src="' + e.target.result + '" class="current-file-preview" alt="Preview">';
      };
      reader.readAsDataURL(file);
    });
  });

});
