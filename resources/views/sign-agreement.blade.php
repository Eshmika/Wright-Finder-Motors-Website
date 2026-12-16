<!DOCTYPE html>
<html lang="en">

<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <title>Vehicle Purchase Agreement – Wright Finder Motors</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <style>
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
        }
    </style>
</head>

<body class="min-h-screen bg-[#f4f3f7] text-slate-800 py-8 px-4">
    <div class="max-w-3xl mx-auto bg-white rounded-2xl shadow-lg border border-slate-200 overflow-hidden">
        <!-- Header -->
        <div class="text-center px-6 py-8 text-white" style="background: linear-gradient(135deg, #170a3d 0%, #3a1f62 100%);">
            <h1 class="text-2xl font-extrabold tracking-wide">WRIGHT FINDER MOTORS</h1>
            <p class="mt-1.5 text-sm text-purple-200">Vehicle Purchase &amp; Loan Agreement Portal</p>
        </div>

        <div class="p-6 sm:p-8 space-y-6">
            @if (!empty($error))
            <div class="p-4 rounded-xl bg-rose-50 text-rose-700 border border-rose-200 text-sm font-medium">
                {{ $error }}
            </div>
            @elseif (is_array($agreement) && ($agreement['alreadySigned'] ?? false))
            <div class="p-6 rounded-xl bg-emerald-50 border border-emerald-200 text-center space-y-2">
                <h2 class="text-lg font-bold text-emerald-800">Agreement Already Signed</h2>
                <p class="text-sm text-emerald-700">
                    The purchase agreement for Stock # <strong>{{ $carId }}</strong> has already been signed and recorded.
                </p>
                @if (!empty($agreement['pdfUrl']))
                <a href="{{ $agreement['pdfUrl'] }}" target="_blank"
                    class="inline-block mt-2 px-5 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700">
                    View Signed Agreement PDF
                </a>
                @endif
            </div>
            @else
            @php
            $vehicleInfo = is_array($agreement) ? ($agreement['vehicle'] ?? $agreement) : [];
            $clientName = $vehicleInfo['CLIENT NAME'] ?? $vehicleInfo['clientName'] ?? 'Valued Client';
            $vehicleTitle = trim(($vehicleInfo['Year'] ?? '') . ' ' . ($vehicleInfo['Car Name'] ?? '') . ' ' . ($vehicleInfo['Model'] ?? ''));
            $vin = $vehicleInfo['VIN'] ?? $vehicleInfo['vin'] ?? 'N/A';
            $price = $vehicleInfo['Price'] ?? $vehicleInfo['price'] ?? 'As Agreed';
            @endphp

            <div class="bg-[#f6f4fa] border-l-4 border-[#3a1f62] p-4 rounded-r-xl grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                <div><span class="font-bold text-slate-600">Stock #:</span> <span class="font-semibold text-slate-900">{{ $carId }}</span></div>
                <div><span class="font-bold text-slate-600">Client Name:</span> <span class="font-semibold text-slate-900">{{ $clientName }}</span></div>
                <div><span class="font-bold text-slate-600">Vehicle:</span> <span class="font-semibold text-slate-900">{{ $vehicleTitle ?: 'Vehicle #' . $carId }}</span></div>
                <div><span class="font-bold text-slate-600">VIN:</span> <span class="font-semibold text-slate-900">{{ $vin }}</span></div>
            </div>

            <div class="p-4 rounded-xl border border-slate-200 bg-slate-50 text-xs text-slate-600 leading-relaxed max-h-48 overflow-y-auto space-y-2">
                <p class="font-bold text-slate-800 text-sm">Terms &amp; Conditions of Vehicle Purchase Agreement</p>
                <p>By signing below, the Buyer acknowledges and agrees to purchase the above-described vehicle from Wright Finder Motors under the agreed financing and payment terms.</p>
                <p>The Buyer confirms that all personal and financial information provided is accurate and agrees to maintain active comprehensive/collision auto insurance listing Wright Finder Motors as lienholder until the balance is paid in full.</p>
            </div>

            <div id="signAlert" class="hidden p-4 rounded-xl text-sm font-medium"></div>

            <form id="signForm" class="space-y-4">
                <div>
                    <label class="block text-xs font-bold text-slate-700 mb-1.5">Full Legal Name *</label>
                    <input type="text" id="signerName" required value="{{ $clientName !== 'Valued Client' ? $clientName : '' }}"
                        placeholder="Enter your full legal name"
                        class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#3a1f62]/30" />
                </div>

                <div>
                    <div class="flex items-center justify-between mb-1.5">
                        <label class="block text-xs font-bold text-slate-700">Draw Your Signature Below *</label>
                        <button type="button" id="clearSigBtn" class="text-xs font-bold text-rose-600 hover:underline">Clear Signature</button>
                    </div>
                    <canvas id="sigCanvas" class="w-full h-44 border-2 border-dashed border-slate-300 rounded-xl bg-white cursor-crosshair touch-none"></canvas>
                </div>

                <button type="submit" id="submitSignBtn"
                    class="w-full py-3.5 px-6 rounded-xl text-white font-bold text-sm shadow-md transition disabled:opacity-50"
                    style="background: linear-gradient(135deg, #3a1f62 0%, #170a3d 100%);">
                    Sign &amp; Submit Agreement
                </button>
            </form>
            @endif
        </div>
    </div>

    <script>
        const canvas = document.getElementById('sigCanvas');
        if (canvas) {
            const ctx = canvas.getContext('2d');
            let drawing = false;
            let hasDrawn = false;

            function resizeCanvas() {
                const rect = canvas.getBoundingClientRect();
                canvas.width = rect.width;
                canvas.height = rect.height;
                ctx.lineWidth = 2.5;
                ctx.lineCap = 'round';
                ctx.strokeStyle = '#170a3d';
            }
            resizeCanvas();

            function getPos(e) {
                const rect = canvas.getBoundingClientRect();
                const clientX = e.touches ? e.touches[0].clientX : e.clientX;
                const clientY = e.touches ? e.touches[0].clientY : e.clientY;
                return {
                    x: clientX - rect.left,
                    y: clientY - rect.top
                };
            }

            const start = (e) => {
                drawing = true;
                hasDrawn = true;
                const p = getPos(e);
                ctx.beginPath();
                ctx.moveTo(p.x, p.y);
            };
            const move = (e) => {
                if (!drawing) return;
                e.preventDefault();
                const p = getPos(e);
                ctx.lineTo(p.x, p.y);
                ctx.stroke();
            };
            const end = () => {
                drawing = false;
            };

            canvas.addEventListener('mousedown', start);
            canvas.addEventListener('mousemove', move);
            window.addEventListener('mouseup', end);
            canvas.addEventListener('touchstart', start, {
                passive: false
            });
            canvas.addEventListener('touchmove', move, {
                passive: false
            });
            window.addEventListener('touchend', end);

            document.getElementById('clearSigBtn').addEventListener('click', () => {
                ctx.clearRect(0, 0, canvas.width, canvas.height);
                hasDrawn = false;
            });

            document.getElementById('signForm').addEventListener('submit', async (e) => {
                e.preventDefault();
                const alertBox = document.getElementById('signAlert');
                const btn = document.getElementById('submitSignBtn');
                const signerName = document.getElementById('signerName').value.trim();

                if (!hasDrawn) {
                    alertBox.className = 'p-4 rounded-xl text-sm font-medium bg-rose-50 text-rose-700 border border-rose-200';
                    alertBox.textContent = 'Please draw your signature before submitting.';
                    alertBox.classList.remove('hidden');
                    return;
                }

                btn.disabled = true;
                btn.textContent = 'Submitting Agreement...';
                alertBox.classList.add('hidden');

                try {
                    const res = await fetch("{{ route('agreement.submit', ['carId' => $carId]) }}", {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                            'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]').getAttribute('content'),
                            'Accept': 'application/json',
                        },
                        body: JSON.stringify({
                            signerName,
                            signature: canvas.toDataURL('image/png'),
                        }),
                    });
                    const data = await res.json();
                    if (res.ok && data.status === 'success') {
                        alertBox.className = 'p-4 rounded-xl text-sm font-medium bg-emerald-50 text-emerald-800 border border-emerald-200';
                        alertBox.textContent = data.message || 'Agreement signed and submitted successfully!';
                        alertBox.classList.remove('hidden');
                        document.getElementById('signForm').classList.add('hidden');
                    } else {
                        alertBox.className = 'p-4 rounded-xl text-sm font-medium bg-rose-50 text-rose-700 border border-rose-200';
                        alertBox.textContent = data.message || 'Failed to submit signature.';
                        alertBox.classList.remove('hidden');
                    }
                } catch {
                    alertBox.className = 'p-4 rounded-xl text-sm font-medium bg-rose-50 text-rose-700 border border-rose-200';
                    alertBox.textContent = 'Network error. Please try again.';
                    alertBox.classList.remove('hidden');
                } finally {
                    btn.disabled = false;
                    btn.textContent = 'Sign & Submit Agreement';
                }
            });
        }
    </script>
</body>

</html>