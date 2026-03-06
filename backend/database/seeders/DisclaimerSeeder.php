<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Disclaimer;

class DisclaimerSeeder extends Seeder
{
    public function run(): void
    {
        $disclaimers = [
            [
                'type' => 'teleconsultation',
                'title_ar' => 'شروط الاستشارة عن بعد',
                'title_fr' => 'Conditions de téléconsultation',
                'content_ar' => 'أفهم أن الاستشارة عن بعد لا تحل محل الفحص الطبي المباشر. قد يطلب الطبيب زيارة شخصية إذا لزم الأمر. المعلومات المقدمة هي للأغراض الاستشارية فقط.',
                'content_fr' => 'Je comprends que la téléconsultation ne remplace pas un examen médical en personne. Le médecin peut demander une visite en personne si nécessaire. Les informations fournies sont à titre consultatif uniquement.',
                'is_required' => true,
                'is_active' => true,
                'sort_order' => 1,
            ],
            [
                'type' => 'home_visit',
                'title_ar' => 'شروط الزيارة المنزلية',
                'title_fr' => 'Conditions de visite à domicile',
                'content_ar' => 'أوافق على استقبال الطبيب في منزلي وأتعهد بتوفير بيئة آمنة ومناسبة للفحص الطبي. أفهم أن بعض الفحوصات قد تتطلب زيارة العيادة.',
                'content_fr' => 'J\'accepte de recevoir le médecin à mon domicile et je m\'engage à fournir un environnement sûr et approprié pour l\'examen médical. Je comprends que certains examens peuvent nécessiter une visite au cabinet.',
                'is_required' => true,
                'is_active' => true,
                'sort_order' => 2,
            ],
            [
                'type' => 'prescription',
                'title_ar' => 'شروط الوصفة الإلكترونية',
                'title_fr' => 'Conditions de prescription électronique',
                'content_ar' => 'أفهم أن الوصفة الإلكترونية صالحة قانونياً وأتعهد باستخدامها وفقاً للتعليمات الطبية. يجب التحقق من صحة الوصفة قبل صرف الأدوية.',
                'content_fr' => 'Je comprends que l\'ordonnance électronique est légalement valide et je m\'engage à l\'utiliser conformément aux instructions médicales. La validité de l\'ordonnance doit être vérifiée avant la délivrance des médicaments.',
                'is_required' => true,
                'is_active' => true,
                'sort_order' => 3,
            ],
            [
                'type' => 'privacy',
                'title_ar' => 'سياسة الخصوصية',
                'title_fr' => 'Politique de confidentialité',
                'content_ar' => 'أوافق على جمع ومعالجة بياناتي الشخصية والطبية وفقاً لسياسة الخصوصية. يتم حماية بياناتي وفقاً للقوانين المعمول بها.',
                'content_fr' => 'J\'accepte la collecte et le traitement de mes données personnelles et médicales conformément à la politique de confidentialité. Mes données sont protégées conformément aux lois en vigueur.',
                'is_required' => true,
                'is_active' => true,
                'sort_order' => 4,
            ],
            [
                'type' => 'terms',
                'title_ar' => 'شروط الاستخدام',
                'title_fr' => 'Conditions d\'utilisation',
                'content_ar' => 'أوافق على شروط استخدام المنصة وأتعهد بالالتزام بها. أفهم أن المنصة تعمل كوسيط بين المرضى والأطباء.',
                'content_fr' => 'J\'accepte les conditions d\'utilisation de la plateforme et je m\'engage à les respecter. Je comprends que la plateforme agit comme intermédiaire entre les patients et les médecins.',
                'is_required' => true,
                'is_active' => true,
                'sort_order' => 5,
            ],
        ];

        foreach ($disclaimers as $disclaimer) {
            Disclaimer::updateOrCreate(
                ['type' => $disclaimer['type']],
                $disclaimer
            );
        }
    }
}

