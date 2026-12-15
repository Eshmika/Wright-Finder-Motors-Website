<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <title>Secure Document Upload – Wright Finder Motors</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <style>
        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; }
    </style>
</head>
<body class="min-h-screen bg-[#f4f3f7] text-slate-800 flex flex-col justify-between">
    <div class="py-10 px-4 sm:px-6">
        <div class="max-w-xl mx-auto bg-white rounded-2xl shadow-lg border border-slate-200 overflow-hidden">
            <!-- Header -->
            <div class="text-center px-6 py-8 text-white" style="background: linear-gradient(135deg, #2c1a4d 0%, #512b81 100%);">
                <h1 class="text-2xl font-extrabold tracking-wide">WRIGHT FINDER MOTORS</h1>
                <p class="mt-1.5 text-sm text-purple-200">Secure Document Portal</p>
            </div>

            <!-- Content -->
            <div class="p-6 sm:p-8">
                <div class="mb-6 pb-4 border-b border-slate-100">
                    <h2 class="text-lg font-bold text-[#2c1a4d]">Upload Requested Documents</h2>
                    <p class="text-xs text-slate-500 mt-1">
                        Request Reference: <span class="font-mono font-semibold text-[#512b81]">{{ $requestId }}</span>
                    </p>
                </div>

                <!-- Alert Banner -->
                <div id="alertBox" class="hidden mb-5 p-4 rounded-xl text-sm font-medium"></div>

                <!-- Upload Form -->
                <form id="uploadForm" class="space-y-5">
                    <div>
                        <label class="block text-sm font-semibold text-slate-700 mb-2">
                            Select Documents to Upload
                        </label>
                        <div id="dropZone"
                             class="border-2 border-dashed border-purple-300 hover:border-[#512b81] bg-[#faf9fd] rounded-xl p-6 text-center cursor-pointer transition">
                            <input type="file" id="fileInput" name="files[]" multiple class="hidden" />
                            <svg class="w-10 h-10 mx-auto text-[#512b81] mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8">
                                <path stroke-linecap="round" stroke-linejoin="round" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                            </svg>
                            <p class="text-sm font-semibold text-[#2c1a4d]">Click to browse or drag &amp; drop files here</p>
                            <p class="text-xs text-slate-500 mt-1">PDF, JPG, PNG, DOC, DOCX (max 20 MB per file)</p>
                        </div>
                    </div>

                    <!-- Selected Files List -->
                    <ul id="fileList" class="space-y-2 hidden"></ul>

                    <button type="submit" id="submitBtn"
                            class="w-full py-3.5 px-6 rounded-xl text-white font-bold text-sm shadow-md transition disabled:opacity-50 disabled:cursor-not-allowed"
                            style="background: linear-gradient(135deg, #512b81 0%, #2c1a4d 100%);">
                        Upload Documents
                    </button>
                </form>

                <p class="mt-6 text-center text-xs text-slate-400">
                    This is a secure connection. Your documents are transmitted directly to Wright Finder Motors.
                </p>
            </div>
        </div>
    </div>

    <footer class="py-4 text-center text-xs text-slate-400">
        &copy; {{ date('Y') }} Wright Finder Motors. All rights reserved.
    </footer>

    <script>
        const dropZone = document.getElementById('dropZone');
        const fileInput = document.getElementById('fileInput');
        const fileList = document.getElementById('fileList');
        const uploadForm = document.getElementById('uploadForm');
        const submitBtn = document.getElementById('submitBtn');
        const alertBox = document.getElementById('alertBox');

        let selectedFiles = [];

        dropZone.addEventListener('click', () => fileInput.click());

        dropZone.addEventListener('dragover', (e) => {
            e.preventDefault();
            dropZone.classList.add('border-[#512b81]', 'bg-purple-50');
        });

        dropZone.addEventListener('dragleave', () => {
            dropZone.classList.remove('border-[#512b81]', 'bg-purple-50');
        });

        dropZone.addEventListener('drop', (e) => {
            e.preventDefault();
            dropZone.classList.remove('border-[#512b81]', 'bg-purple-50');
            addFiles(e.dataTransfer.files);
        });

        fileInput.addEventListener('change', (e) => {
            addFiles(e.target.files);
            fileInput.value = '';
        });

        function addFiles(files) {
            for (const file of files) {
                selectedFiles.push(file);
            }
            renderFileList();
        }

        function removeFile(index) {
            selectedFiles.splice(index, 1);
            renderFileList();
        }

        function renderFileList() {
            fileList.innerHTML = '';
            if (selectedFiles.length === 0) {
                fileList.classList.add('hidden');
                return;
            }
            fileList.classList.remove('hidden');
            selectedFiles.forEach((file, idx) => {
                const li = document.createElement('li');
                li.className = 'flex items-center justify-between px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm';
                const sizeKb = (file.size / 1024).toFixed(1);
                li.innerHTML = `
                    <div class="truncate pr-3">
                        <span class="font-semibold text-slate-700">${file.name}</span>
                        <span class="text-xs text-slate-400 ml-1">(${sizeKb} KB)</span>
                    </div>
                    <button type="button" onclick="removeFile(${idx})" class="text-rose-500 hover:text-rose-700 font-bold text-xs px-2 py-1">Remove</button>
                `;
                fileList.appendChild(li);
            });
        }

        function showAlert(type, message) {
            alertBox.className = 'mb-5 p-4 rounded-xl text-sm font-medium ' + (
                type === 'success'
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                    : 'bg-rose-50 text-rose-800 border border-rose-200'
            );
            alertBox.textContent = message;
            alertBox.classList.remove('hidden');
        }

        uploadForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            if (selectedFiles.length === 0) {
                showAlert('error', 'Please select at least one document to upload.');
                return;
            }

            submitBtn.disabled = true;
            submitBtn.textContent = 'Uploading...';
            alertBox.classList.add('hidden');

            const formData = new FormData();
            selectedFiles.forEach((file) => formData.append('files[]', file));

            try {
                const res = await fetch("{{ route('document-upload.store', ['requestId' => $requestId]) }}", {
                    method: 'POST',
                    headers: {
                        'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]').getAttribute('content'),
                        'Accept': 'application/json',
                    },
                    body: formData,
                });

                const data = await res.json();
                if (res.ok && data.status === 'success') {
                    showAlert('success', data.message || 'Documents uploaded successfully! Thank you.');
                    selectedFiles = [];
                    renderFileList();
                } else {
                    showAlert('error', data.message || 'Failed to upload documents. Please try again.');
                }
            } catch (err) {
                showAlert('error', 'Network error while uploading. Please try again.');
            } finally {
                submitBtn.disabled = false;
                submitBtn.textContent = 'Upload Documents';
            }
        });
    </script>
</body>
</html>
