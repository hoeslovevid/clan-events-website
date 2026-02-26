(function () {
  const MAX_FASHION_FILES = 5;
  const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
  const MAX_SIZE_MB = 10;
  const MAX_SIZE_BYTES = MAX_SIZE_MB * 1024 * 1024;

  const form = document.getElementById('submission-form');
  const fashionInput = document.getElementById('fashion');
  const arsenalInput = document.getElementById('arsenal');
  const fashionList = document.getElementById('fashion-list');
  const arsenalList = document.getElementById('arsenal-list');
  const fashionError = document.getElementById('fashion-error');
  const arsenalError = document.getElementById('arsenal-error');
  const submitBtn = document.getElementById('submit-btn');
  const toast = document.getElementById('toast');

  function showToast(message, type) {
    toast.textContent = message;
    toast.className = 'toast visible ' + (type || 'success');
    toast.hidden = false;
    setTimeout(function () {
      toast.classList.remove('visible');
      toast.hidden = true;
    }, 4500);
  }

  function isValidFile(file) {
    if (!ACCEPTED_TYPES.includes(file.type)) return false;
    if (file.size > MAX_SIZE_BYTES) return false;
    return true;
  }

  function renderFileList(input, listEl, maxFiles) {
    listEl.innerHTML = '';
    const files = Array.from(input.files || []);
    if (files.length === 0) return;
    files.slice(0, maxFiles || 1).forEach(function (f) {
      const li = document.createElement('li');
      li.textContent = f.name + ' (' + (f.size / 1024).toFixed(1) + ' KB)';
      listEl.appendChild(li);
    });
    if (maxFiles && files.length > maxFiles) {
      const li = document.createElement('li');
      li.textContent = 'Only first ' + maxFiles + ' will be sent.';
      li.style.color = 'var(--text-muted)';
      listEl.appendChild(li);
    }
  }

  function setValidation(input, message) {
    input.setCustomValidity(message || '');
  }

  fashionInput.addEventListener('change', function () {
    fashionError.hidden = true;
    const files = Array.from(this.files);
    if (files.length === 0) {
      setValidation(this, 'Please add at least one fashion image.');
      renderFileList(this, fashionList, MAX_FASHION_FILES);
      return;
    }
    if (files.length > MAX_FASHION_FILES) {
      setValidation(this, 'Maximum ' + MAX_FASHION_FILES + ' images allowed.');
    } else {
      setValidation(this, '');
    }
    const invalid = files.find(function (f) { return !isValidFile(f); });
    if (invalid) {
      fashionError.textContent = 'Only images (PNG, JPG, WEBP, GIF) up to ' + MAX_SIZE_MB + ' MB each.';
      fashionError.hidden = false;
      setValidation(this, 'Invalid file.');
    }
    renderFileList(this, fashionList, MAX_FASHION_FILES);
  });

  arsenalInput.addEventListener('change', function () {
    arsenalError.hidden = true;
    if (!this.files || this.files.length === 0) {
      setValidation(this, 'Please add an Arsenal image.');
      arsenalList.innerHTML = '';
      return;
    }
    const file = this.files[0];
    if (!isValidFile(file)) {
      arsenalError.textContent = 'Only images (PNG, JPG, WEBP, GIF) up to ' + MAX_SIZE_MB + ' MB.';
      arsenalError.hidden = false;
      setValidation(this, 'Invalid file.');
    } else {
      setValidation(this, '');
    }
    renderFileList(this, arsenalList, 1);
  });

  [document.getElementById('fashion-zone'), document.getElementById('arsenal-zone')].forEach(function (zone, i) {
    var input = i === 0 ? fashionInput : arsenalInput;
    var listEl = i === 0 ? fashionList : arsenalList;
    zone.addEventListener('dragover', function (e) {
      e.preventDefault();
      zone.classList.add('dragover');
    });
    zone.addEventListener('dragleave', function () {
      zone.classList.remove('dragover');
    });
    zone.addEventListener('drop', function (e) {
      e.preventDefault();
      zone.classList.remove('dragover');
      if (e.dataTransfer.files.length) {
        input.files = e.dataTransfer.files;
        input.dispatchEvent(new Event('change', { bubbles: true }));
      }
    });
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!fashionInput.files || fashionInput.files.length === 0) {
      fashionError.textContent = 'Please add at least one fashion image.';
      fashionError.hidden = false;
      return;
    }
    if (fashionInput.files.length > MAX_FASHION_FILES) {
      fashionError.textContent = 'Maximum ' + MAX_FASHION_FILES + ' fashion images.';
      fashionError.hidden = false;
      return;
    }
    if (!arsenalInput.files || arsenalInput.files.length === 0) {
      arsenalError.textContent = 'Please add an Arsenal image.';
      arsenalError.hidden = false;
      return;
    }

    var formData = new FormData(form);
    submitBtn.disabled = true;
    submitBtn.querySelector('.btn-text').textContent = 'Sending…';

    fetch('/api/submit', {
      method: 'POST',
      body: formData
    })
      .then(function (res) {
        if (!res.ok) return res.json().then(function (d) { throw new Error(d.error || 'Submission failed'); });
        return res.json();
      })
      .then(function () {
        showToast('Entry submitted successfully. Good luck!', 'success');
        form.reset();
        fashionList.innerHTML = '';
        arsenalList.innerHTML = '';
        fashionError.hidden = true;
        arsenalError.hidden = true;
      })
      .catch(function (err) {
        showToast(err.message || 'Something went wrong. Try again.', 'error');
      })
      .finally(function () {
        submitBtn.disabled = false;
        submitBtn.querySelector('.btn-text').textContent = 'Submit Entry';
      });
  });
})();
