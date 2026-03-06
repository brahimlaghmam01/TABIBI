<!DOCTYPE html>
<html dir="rtl" lang="ar">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>وصفة طبية - {{ $prescription->prescription_number }}</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: 'DejaVu Sans', sans-serif; font-size: 12px; line-height: 1.6; direction: rtl; }
        .container { max-width: 800px; margin: 0 auto; padding: 20px; }
        .header { text-align: center; border-bottom: 2px solid #0066cc; padding-bottom: 20px; margin-bottom: 20px; }
        .logo { font-size: 24px; font-weight: bold; color: #0066cc; }
        .prescription-number { font-size: 14px; color: #666; margin-top: 10px; }
        .doctor-info, .patient-info { margin-bottom: 20px; padding: 15px; background: #f5f5f5; border-radius: 8px; }
        .section-title { font-size: 14px; font-weight: bold; color: #0066cc; margin-bottom: 10px; }
        .info-row { display: flex; justify-content: space-between; margin-bottom: 5px; }
        .medications { margin: 20px 0; }
        .medication-item { padding: 15px; border: 1px solid #ddd; border-radius: 8px; margin-bottom: 10px; }
        .medication-name { font-size: 16px; font-weight: bold; color: #333; }
        .medication-details { margin-top: 10px; color: #666; }
        .medication-details span { display: block; margin-bottom: 5px; }
        .qr-section { text-align: center; margin-top: 30px; padding-top: 20px; border-top: 1px dashed #ccc; }
        .qr-code { width: 100px; height: 100px; margin: 10px auto; }
        .verification-text { font-size: 10px; color: #999; }
        .footer { margin-top: 30px; text-align: center; font-size: 10px; color: #999; }
        .signature-section { margin-top: 40px; display: flex; justify-content: space-between; }
        .signature-box { width: 200px; text-align: center; }
        .signature-line { border-top: 1px solid #333; margin-top: 50px; padding-top: 5px; }
        .valid-until { background: #fff3cd; padding: 10px; border-radius: 5px; margin-top: 15px; text-align: center; }
        .recommendations { background: #e7f3ff; padding: 15px; border-radius: 8px; margin-top: 20px; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <div class="logo">طبيبي - TABIBI</div>
            <div class="prescription-number">
                وصفة طبية رقم: {{ $prescription->prescription_number }}
            </div>
            <div style="font-size: 11px; color: #666; margin-top: 5px;">
                التاريخ: {{ $prescription->prescription_date }}
            </div>
        </div>

        <div class="doctor-info">
            <div class="section-title">معلومات الطبيب</div>
            <div class="info-row">
                <span>الاسم: د. {{ $prescription->doctor->user->name }}</span>
                <span>التخصص: {{ $prescription->doctor->specialty }}</span>
            </div>
            <div class="info-row">
                <span>العنوان: {{ $prescription->doctor->address ?? 'غير محدد' }}</span>
                <span>الهاتف: {{ $prescription->doctor->phone ?? 'غير محدد' }}</span>
            </div>
        </div>

        <div class="patient-info">
            <div class="section-title">معلومات المريض</div>
            <div class="info-row">
                <span>الاسم: {{ $prescription->patient->name }}</span>
                <span>البريد: {{ $prescription->patient->email }}</span>
            </div>
        </div>

        @if($prescription->diagnosis)
        <div class="recommendations">
            <div class="section-title">التشخيص</div>
            <p>{{ $prescription->diagnosis }}</p>
        </div>
        @endif

        <div class="medications">
            <div class="section-title">الأدوية الموصوفة</div>
            @foreach($prescription->items as $index => $item)
            <div class="medication-item">
                <div class="medication-name">{{ $index + 1 }}. {{ $item->medication_name }}</div>
                <div class="medication-details">
                    <span><strong>الجرعة:</strong> {{ $item->dosage }}</span>
                    <span><strong>التكرار:</strong> {{ $item->frequency }}</span>
                    <span><strong>المدة:</strong> {{ $item->duration }}</span>
                    @if($item->instructions)
                    <span><strong>تعليمات:</strong> {{ $item->instructions }}</span>
                    @endif
                    @if($item->quantity)
                    <span><strong>الكمية:</strong> {{ $item->quantity }}</span>
                    @endif
                </div>
            </div>
            @endforeach
        </div>

        @if($prescription->medical_recommendations)
        <div class="recommendations">
            <div class="section-title">توصيات طبية</div>
            <p>{{ $prescription->medical_recommendations }}</p>
        </div>
        @endif

        @if($prescription->valid_until)
        <div class="valid-until">
            <strong>صالحة حتى:</strong> {{ $prescription->valid_until }}
        </div>
        @endif

        <div class="signature-section">
            <div class="signature-box">
                <div class="signature-line">توقيع الطبيب</div>
            </div>
            <div class="signature-box">
                <div class="signature-line">ختم العيادة</div>
            </div>
        </div>

        <div class="qr-section">
            <div class="section-title">رمز التحقق</div>
            <img src="https://api.qrserver.com/v1/create-qr-code/?size=100x100&data={{ urlencode($qrCodeUrl) }}" class="qr-code" alt="QR Code">
            <div class="verification-text">
                امسح الرمز للتحقق من صحة الوصفة الطبية<br>
                {{ $qrCodeUrl }}
            </div>
        </div>

        <div class="footer">
            <p>هذه الوصفة الطبية صادرة عبر منصة طبيبي الإلكترونية</p>
            <p>للتحقق من صحة الوصفة، يرجى مسح رمز QR أو زيارة الرابط أعلاه</p>
        </div>
    </div>
</body>
</html>

