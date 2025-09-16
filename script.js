const summarizeBtn = document.getElementById('summarizeBtn');
const fileInput = document.getElementById('inputFile');
const resultDiv = document.getElementById('result');
const fileStatus = document.getElementById('fileStatus');
const saveBtn = document.getElementById('saveBtn');
let selectedFilePath = '';

// ✅ File validation
fileInput.addEventListener('change', () => {
  const file = fileInput.files[0];
  if (!file) return;

  const ext = file.name.split('.').pop().toLowerCase();

  if (['pdf', 'docx', 'txt'].includes(ext)) {
    fileStatus.innerText = '✅ Valid File';
    fileStatus.style.color = 'green';
    selectedFilePath = file.path;
  } else if (['xls', 'xlsx', 'png', 'jpg', 'jpeg'].includes(ext)) {
    fileStatus.innerText = '⚠️ Unsupported: Excel/Image files not allowed';
    fileStatus.style.color = 'orange';
    selectedFilePath = '';
  } else {
    fileStatus.innerText = '❌ Invalid File Type';
    fileStatus.style.color = 'red';
    selectedFilePath = '';
  }
});

// ✅ Summarize click
summarizeBtn.addEventListener('click', async () => {
  const level = document.querySelector('input[name=\"precision\"]:checked').value;
  const mode = document.querySelector('input[name=\"mode\"]:checked').value;
  const model = document.querySelector('select[name=\"model\"]').value;

  if (!selectedFilePath) {
    alert('🚫 Please choose a valid input file.');
    return;
  }

  resultDiv.innerText = '⏳ Summarizing... Please wait...';

  const response = await window.electronAPI.summarizeFile({
    filePath: selectedFilePath,
    model,
    level,
    mode
  });

  if (response.error) {
    alert('❌ Error: ' + response.error);
    resultDiv.innerText = '';
  } else {
    resultDiv.innerText = response.summary;
  }
});

// ✅ Save summary
saveBtn.addEventListener('click', async () => {
  const content = resultDiv.innerText;
  if (!content) {
    alert('⚠️ Nothing to save.');
    return;
  }

  const res = await window.electronAPI.saveSummary(content);
  if (res.success) {
    alert('✅ Summary saved successfully.');
  } else {
    alert('❌ Save cancelled.');
  }
});
